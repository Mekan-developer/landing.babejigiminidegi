import axios, { type AxiosInstance } from 'axios'
import { appConfig } from '@/config/app.config'
import { getLocale } from '@/i18n'
import { tokenStorage } from '@/utils/tokenStorage'

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Не добавлять Authorization и не пытаться обновлять токен при 401 */
    skipAuth?: boolean
    /** Внутренний флаг: запрос уже повторялся после refresh */
    _retried?: boolean
  }
}

export interface AuthHooks {
  /** Пробует обновить токен. true, если получилось. */
  refreshSession: () => Promise<boolean>
  /** Вызывается, когда сессию восстановить не удалось */
  onSessionExpired: () => void
}

let hooks: AuthHooks | null = null
let refreshing: Promise<boolean> | null = null

export function configureAuthHooks(next: AuthHooks | null): void {
  hooks = next
  refreshing = null
}

export function createHttp(): AxiosInstance {
  const instance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
    timeout: appConfig.http.timeoutMs,
    headers: { Accept: 'application/json' },
  })

  instance.interceptors.request.use((config) => {
    config.headers.set('Lang', getLocale())
    if (!config.skipAuth) {
      const token = tokenStorage.getToken()
      if (token) config.headers.set('Authorization', `Bearer ${token}`)
    }
    return config
  })

  instance.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error)) throw error

      const config = error.config
      const canRefresh =
        error.response?.status === 401 &&
        config &&
        !config.skipAuth &&
        !config._retried &&
        hooks !== null &&
        tokenStorage.getToken() !== null

      if (canRefresh && hooks) {
        config._retried = true
        // Параллельные 401 делят один refresh
        refreshing ??= hooks.refreshSession().finally(() => {
          refreshing = null
        })
        const refreshed = await refreshing
        if (refreshed) return instance.request(config)
        hooks.onSessionExpired()
      }

      throw error
    },
  )

  return instance
}

export const http = createHttp()
