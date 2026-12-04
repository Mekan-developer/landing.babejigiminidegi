import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AppUser, AuthData } from '@/api/types'
import { createMemoryStorage } from '@/test/helpers'

const api = vi.hoisted(() => ({
  requestOtp: vi.fn(),
  verifyOtp: vi.fn(),
  refresh: vi.fn(),
}))

vi.mock('@/api/auth.api', () => api)
vi.mock('@/api/profile.api', () => ({ fetchProfile: vi.fn() }))

import { useAuthStore } from '../auth'
import { useSubscriptionStore } from '../subscription'

function user(overrides: Partial<AppUser> = {}): AppUser {
  return {
    id: 7,
    full_name: null,
    phone: '+99362724494',
    email: null,
    status: 'active',
    subscription_status: 'active',
    subscription_starts_at: '2026-01-01 10:00:00',
    subscription_ends_at: '2026-02-01 10:00:00',
    subscription_activated_by: 'payment',
    ...overrides,
  }
}

function authData(overrides: Partial<AuthData> = {}): AuthData {
  return { user: user(), token: 'jwt-1', token_type: 'bearer', expires_in: 3600, ...overrides }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', createMemoryStorage())
  setActivePinia(createPinia())
  Object.values(api).forEach((fn) => fn.mockReset())
})

describe('auth store', () => {
  it('изначально не авторизован', () => {
    const auth = useAuthStore()
    expect(auth.isAuthenticated).toBe(false)
    expect(auth.phone).toBeNull()
  })

  it('восстанавливает сессию из localStorage', () => {
    localStorage.setItem('em_token', 'saved')
    localStorage.setItem('em_user', JSON.stringify({ id: 1, phone: '+99365000000' }))
    setActivePinia(createPinia())
    const auth = useAuthStore()
    expect(auth.isAuthenticated).toBe(true)
    expect(auth.phone).toBe('+99365000000')
  })

  it('requestOtp просто вызывает API и возвращает ответ (включая delivery)', async () => {
    api.requestOtp.mockResolvedValue({
      success: true,
      delivery: 'manual',
      delivery_message: 'см. поддержку',
    })
    const auth = useAuthStore()
    const response = await auth.requestOtp('+99362724494')
    expect(api.requestOtp).toHaveBeenCalledWith({ phone: '+99362724494' })
    expect(response.delivery).toBe('manual')
  })

  it('verifyOtp сохраняет токен, номер, is_new и статус подписки', async () => {
    api.verifyOtp.mockResolvedValue({ success: true, data: authData({ is_new: true }) })
    const auth = useAuthStore()
    await auth.verifyOtp('+99362724494', '123456')

    expect(api.verifyOtp).toHaveBeenCalledWith({ phone: '+99362724494', code: '123456' })
    expect(auth.isAuthenticated).toBe(true)
    expect(auth.isNew).toBe(true)
    expect(auth.phone).toBe('+99362724494')
    expect(localStorage.getItem('em_token')).toBe('jwt-1')
    expect(useSubscriptionStore().isActive).toBe(true)
  })

  it('verifyOtp с ошибкой не меняет состояние', async () => {
    api.verifyOtp.mockRejectedValue(new Error('422'))
    const auth = useAuthStore()
    await expect(auth.verifyOtp('+99362724494', '000000')).rejects.toThrow()
    expect(auth.isAuthenticated).toBe(false)
    expect(localStorage.getItem('em_token')).toBeNull()
  })

  it('refreshSession: успех обновляет токен', async () => {
    api.verifyOtp.mockResolvedValue({ success: true, data: authData() })
    api.refresh.mockResolvedValue({ success: true, data: authData({ token: 'jwt-2' }) })
    const auth = useAuthStore()
    await auth.verifyOtp('+99362724494', '123456')

    expect(await auth.refreshSession()).toBe(true)
    expect(auth.token).toBe('jwt-2')
    expect(localStorage.getItem('em_token')).toBe('jwt-2')
  })

  it('refreshSession: ошибка или пустой токен возвращают false', async () => {
    const auth = useAuthStore()
    api.refresh.mockRejectedValueOnce(new Error('401'))
    expect(await auth.refreshSession()).toBe(false)
    api.refresh.mockResolvedValueOnce({ success: true, data: {} })
    expect(await auth.refreshSession()).toBe(false)
  })

  it('logout очищает токен, пользователя и подписку (без запроса на сервер)', async () => {
    api.verifyOtp.mockResolvedValue({ success: true, data: authData() })
    const auth = useAuthStore()
    await auth.verifyOtp('+99362724494', '123456')

    auth.logout()
    expect(auth.isAuthenticated).toBe(false)
    expect(auth.phone).toBeNull()
    expect(localStorage.getItem('em_token')).toBeNull()
    expect(localStorage.getItem('em_user')).toBeNull()
    expect(useSubscriptionStore().isKnown).toBe(false)
  })
})
