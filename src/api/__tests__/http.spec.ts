import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { configureAuthHooks, createHttp } from '../http'
import { setLocale } from '@/i18n'
import { createMemoryStorage } from '@/test/helpers'
import { tokenStorage } from '@/utils/tokenStorage'
import { toApiError } from '@/utils/apiError'

type Handler = (config: InternalAxiosRequestConfig) => { status: number; data?: unknown }

/** Подменяет сетевой адаптер axios: так мы тестируем реальные interceptors без сети. */
function instanceWith(handler: Handler) {
  const seen: InternalAxiosRequestConfig[] = []
  const adapter: AxiosAdapter = async (config) => {
    seen.push(config)
    const { status, data } = handler(config)
    const response = { data, status, statusText: '', headers: {}, config }
    if (status >= 200 && status < 300) return response
    throw new AxiosError('fail', String(status), config, null, response)
  }
  const http = createHttp()
  http.defaults.adapter = adapter
  return { http, seen }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', createMemoryStorage())
  setLocale('tk')
})

afterEach(() => {
  configureAuthHooks(null)
  vi.unstubAllGlobals()
})

describe('http: заголовки', () => {
  it('добавляет Lang и Accept; без токена нет Authorization', async () => {
    const { http, seen } = instanceWith(() => ({ status: 200, data: {} }))
    await http.get('/x')
    expect(seen[0]?.headers.get('Lang')).toBe('tk')
    expect(seen[0]?.headers.get('Accept')).toBe('application/json')
    expect(seen[0]?.headers.get('Authorization')).toBeFalsy()
  })

  it('Lang следует за выбранным языком', async () => {
    const { http, seen } = instanceWith(() => ({ status: 200, data: {} }))
    setLocale('ru')
    await http.get('/x')
    expect(seen[0]?.headers.get('Lang')).toBe('ru')
  })

  it('добавляет Bearer-токен, кроме запросов со skipAuth', async () => {
    tokenStorage.setToken('abc')
    const { http, seen } = instanceWith(() => ({ status: 200, data: {} }))
    await http.get('/x')
    await http.post('/v2/auth/request-otp', {}, { skipAuth: true })
    expect(seen[0]?.headers.get('Authorization')).toBe('Bearer abc')
    expect(seen[1]?.headers.get('Authorization')).toBeFalsy()
  })
})

describe('http: 401 → refresh', () => {
  it('один раз обновляет токен и повторяет запрос с новым токеном', async () => {
    tokenStorage.setToken('old')
    const refreshSession = vi.fn(async () => {
      tokenStorage.setToken('new')
      return true
    })
    const onSessionExpired = vi.fn()
    configureAuthHooks({ refreshSession, onSessionExpired })

    const { http, seen } = instanceWith((config) =>
      config.headers.get('Authorization') === 'Bearer new'
        ? { status: 200, data: { ok: true } }
        : { status: 401 },
    )

    const response = await http.get('/profile')
    expect(response.data).toEqual({ ok: true })
    expect(refreshSession).toHaveBeenCalledTimes(1)
    expect(onSessionExpired).not.toHaveBeenCalled()
    expect(seen).toHaveLength(2)
  })

  it('параллельные 401 делят один refresh', async () => {
    tokenStorage.setToken('old')
    const refreshSession = vi.fn(async () => {
      tokenStorage.setToken('new')
      return true
    })
    configureAuthHooks({ refreshSession, onSessionExpired: vi.fn() })
    const { http } = instanceWith((config) =>
      config.headers.get('Authorization') === 'Bearer new'
        ? { status: 200, data: {} }
        : { status: 401 },
    )

    await Promise.all([http.get('/a'), http.get('/b'), http.get('/c')])
    expect(refreshSession).toHaveBeenCalledTimes(1)
  })

  it('если refresh не удался: вызывается onSessionExpired и ошибка пробрасывается', async () => {
    tokenStorage.setToken('old')
    const onSessionExpired = vi.fn()
    configureAuthHooks({ refreshSession: async () => false, onSessionExpired })
    const { http } = instanceWith(() => ({ status: 401 }))

    await expect(http.get('/profile')).rejects.toMatchObject({ response: { status: 401 } })
    expect(onSessionExpired).toHaveBeenCalledTimes(1)
  })

  it('повторный 401 после refresh не зацикливается', async () => {
    tokenStorage.setToken('old')
    const refreshSession = vi.fn(async () => true)
    const onSessionExpired = vi.fn()
    configureAuthHooks({ refreshSession, onSessionExpired })
    const { http, seen } = instanceWith(() => ({ status: 401 }))

    await expect(http.get('/profile')).rejects.toBeTruthy()
    expect(refreshSession).toHaveBeenCalledTimes(1)
    expect(seen).toHaveLength(2)
  })

  it('401 без токена или со skipAuth не запускает refresh', async () => {
    const refreshSession = vi.fn(async () => true)
    configureAuthHooks({ refreshSession, onSessionExpired: vi.fn() })
    const { http } = instanceWith(() => ({ status: 401 }))

    await expect(http.get('/profile')).rejects.toBeTruthy()
    tokenStorage.setToken('t')
    await expect(http.post('/v2/auth/verify-otp', {}, { skipAuth: true })).rejects.toBeTruthy()
    expect(refreshSession).not.toHaveBeenCalled()
  })
})

describe('toApiError', () => {
  function axiosError(status: number | null, data?: unknown, headers: Record<string, string> = {}) {
    const config = { headers: {} } as InternalAxiosRequestConfig
    const response = status === null ? undefined : { status, data, statusText: '', headers, config }
    return new AxiosError(
      'x',
      status === null ? 'ERR_NETWORK' : String(status),
      config,
      null,
      response,
    )
  }

  it('сеть и таймаут', () => {
    expect(toApiError(axiosError(null)).kind).toBe('network')
    const timeout = axiosError(null)
    timeout.code = 'ECONNABORTED'
    expect(toApiError(timeout).kind).toBe('timeout')
  })

  it('429 с Retry-After', () => {
    expect(toApiError(axiosError(429, {}, { 'retry-after': '42' }))).toMatchObject({
      kind: 'rate_limited',
      retryAfter: 42,
    })
  })

  it('422 берёт message сервера', () => {
    expect(toApiError(axiosError(422, { success: false, message: 'Неверный код' }))).toMatchObject({
      kind: 'validation',
      message: 'Неверный код',
    })
  })

  it('422 «Validation failed» заменяется текстом поля', () => {
    const error = toApiError(
      axiosError(422, {
        message: 'Validation failed',
        errors: { phone: ['Номер слишком короткий'] },
      }),
    )
    expect(error.message).toBe('Номер слишком короткий')
  })

  it('404 и 5xx', () => {
    expect(toApiError(axiosError(404, {})).kind).toBe('not_found')
    expect(toApiError(axiosError(503, {})).kind).toBe('server')
  })
})
