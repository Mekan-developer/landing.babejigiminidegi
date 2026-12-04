import { ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchPlans } from '@/api/plans.api'
import type { SubscriptionPlan } from '@/api/types'
import { toApiError, type ApiError } from '@/utils/apiError'

export type PlansStatus = 'idle' | 'loading' | 'ready' | 'error'

export const usePlansStore = defineStore('plans', () => {
  const items = ref<SubscriptionPlan[]>([])
  const status = ref<PlansStatus>('idle')
  const error = ref<ApiError | null>(null)

  async function load(force = false) {
    if (status.value === 'loading') return
    if (status.value === 'ready' && !force) return
    status.value = 'loading'
    error.value = null
    try {
      items.value = await fetchPlans()
      status.value = 'ready'
    } catch (e) {
      error.value = toApiError(e)
      status.value = 'error'
    }
  }

  function reset() {
    items.value = []
    status.value = 'idle'
    error.value = null
  }

  return { items, status, error, load, reset }
})
