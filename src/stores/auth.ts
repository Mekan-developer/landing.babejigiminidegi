import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  refresh as refreshApi,
  requestOtp as requestOtpApi,
  verifyOtp as verifyOtpApi,
} from '@/api/auth.api'
import type { AuthData, RequestOtpResponse } from '@/api/types'
import { tokenStorage, type StoredUser } from '@/utils/tokenStorage'
import { useSubscriptionStore } from './subscription'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(tokenStorage.getToken())
  const user = ref<StoredUser | null>(tokenStorage.getUser())
  const isNew = ref(false)

  const isAuthenticated = computed(() => token.value !== null)
  const phone = computed(() => user.value?.phone ?? null)

  function applySession(data: AuthData) {
    token.value = data.token
    user.value = { id: data.user.id, phone: data.user.phone }
    tokenStorage.setToken(data.token)
    tokenStorage.setUser(user.value)
    useSubscriptionStore().setFromUser(data.user)
  }

  /** Шаг 1: запросить SMS-код. Ошибки (429, 422, сеть) пробрасываются вызывающему. */
  async function requestOtp(apiPhone: string): Promise<RequestOtpResponse> {
    return requestOtpApi({ phone: apiPhone })
  }

  /** Шаг 2: проверить код и войти. Новый номер регистрируется автоматически (is_new). */
  async function verifyOtp(apiPhone: string, code: string): Promise<AuthData> {
    const response = await verifyOtpApi({ phone: apiPhone, code })
    applySession(response.data)
    isNew.value = response.data.is_new === true
    return response.data
  }

  /** Один раз пробует обновить токен по cookie refresh_token. true, если получилось. */
  async function refreshSession(): Promise<boolean> {
    try {
      const response = await refreshApi()
      if (!response.data?.token) return false
      applySession(response.data)
      return true
    } catch {
      return false
    }
  }

  /** Только локальный выход: POST /logout требует активной подписки, поэтому не вызывается. */
  function logout() {
    token.value = null
    user.value = null
    isNew.value = false
    tokenStorage.clear()
    useSubscriptionStore().reset()
  }

  return {
    token,
    user,
    isNew,
    isAuthenticated,
    phone,
    requestOtp,
    verifyOtp,
    refreshSession,
    logout,
  }
})
