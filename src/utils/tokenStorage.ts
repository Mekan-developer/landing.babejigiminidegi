import { appConfig } from '@/config/app.config'

export interface StoredUser {
  id: number
  phone: string
}

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* приватный режим или переполнение: работаем без сохранения */
  }
}

function safeRemove(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

export const tokenStorage = {
  getToken(): string | null {
    return safeGet(appConfig.storage.tokenKey)
  },
  setToken(token: string): void {
    safeSet(appConfig.storage.tokenKey, token)
  },
  getUser(): StoredUser | null {
    const raw = safeGet(appConfig.storage.userKey)
    if (!raw) return null
    try {
      const parsed = JSON.parse(raw) as Partial<StoredUser>
      if (typeof parsed.id === 'number' && typeof parsed.phone === 'string') {
        return { id: parsed.id, phone: parsed.phone }
      }
    } catch {
      /* битый JSON */
    }
    return null
  },
  setUser(user: StoredUser): void {
    safeSet(appConfig.storage.userKey, JSON.stringify({ id: user.id, phone: user.phone }))
  },
  clear(): void {
    safeRemove(appConfig.storage.tokenKey)
    safeRemove(appConfig.storage.userKey)
  },
}
