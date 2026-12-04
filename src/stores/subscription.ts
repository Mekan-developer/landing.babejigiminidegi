import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchProfile } from '@/api/profile.api'
import type { AppUser, SubscriptionStatus } from '@/api/types'
import { toApiError, type ApiError } from '@/utils/apiError'

export const useSubscriptionStore = defineStore('subscription', () => {
  const status = ref<SubscriptionStatus | null>(null)
  const endsAt = ref<string | null>(null)
  const loading = ref(false)
  const error = ref<ApiError | null>(null)

  const isActive = computed(() => status.value === 'active')
  const isKnown = computed(() => status.value !== null)

  function setFromUser(user: Pick<AppUser, 'subscription_status' | 'subscription_ends_at'>) {
    status.value = user.subscription_status
    endsAt.value = user.subscription_ends_at
  }

  /** Подтягивает актуальный статус из GET /profile. Возвращает пользователя или null при ошибке. */
  async function load(): Promise<AppUser | null> {
    loading.value = true
    error.value = null
    try {
      const user = await fetchProfile()
      setFromUser(user)
      return user
    } catch (e) {
      error.value = toApiError(e)
      return null
    } finally {
      loading.value = false
    }
  }

  function reset() {
    status.value = null
    endsAt.value = null
    loading.value = false
    error.value = null
  }

  return { status, endsAt, loading, error, isActive, isKnown, setFromUser, load, reset }
})
