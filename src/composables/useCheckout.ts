import { computed, ref, shallowRef } from 'vue'
import { initiatePayment } from '@/api/payment.api'
import type { SubscriptionPlan } from '@/api/types'
import { appConfig } from '@/config/app.config'
import { toApiError, type ApiError } from '@/utils/apiError'
import { useApiErrorMessage } from './useApiErrorMessage'

/** Принимаем только абсолютные http(s)-ссылки на платёжную страницу. */
export function isSafePaymentUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

/** Выбор тарифа → выбор банка и подтверждение → инициация платежа → полный редирект на страницу банка. */
export function useCheckout(
  navigate: (url: string) => void = (url) => {
    window.location.href = url
  },
) {
  const { messageFor } = useApiErrorMessage()

  const selected = shallowRef<SubscriptionPlan | null>(null)
  const loading = ref(false)
  const error = shallowRef<ApiError | null>(null)
  const redirecting = ref(false)
  const gateway = ref(appConfig.defaultGateway)

  const confirmOpen = computed(() => selected.value !== null)
  const errorMessage = computed(() => (error.value ? messageFor(error.value) : null))

  function select(plan: SubscriptionPlan) {
    if (loading.value || redirecting.value) return
    error.value = null
    selected.value = plan
  }

  /** Ошибка относится к прежнему банку, поэтому при смене убираем её */
  function selectGateway(next: typeof gateway.value) {
    if (loading.value || redirecting.value) return
    gateway.value = next
    error.value = null
  }

  function cancel() {
    if (loading.value || redirecting.value) return
    selected.value = null
    error.value = null
  }

  async function confirm(): Promise<void> {
    const plan = selected.value
    // Защита от двойного нажатия
    if (!plan || loading.value || redirecting.value) return
    loading.value = true
    error.value = null
    try {
      const response = await initiatePayment(plan.id, gateway.value)
      if (!response.success || !isSafePaymentUrl(response.payment_url)) {
        error.value = { kind: 'unknown' }
        return
      }
      // Остаёмся в состоянии loading: страница уходит на сайт банка
      redirecting.value = true
      navigate(response.payment_url)
    } catch (e) {
      error.value = toApiError(e)
    } finally {
      if (!redirecting.value) loading.value = false
    }
  }

  /** Вернулись со страницы банка кнопкой «Назад» (bfcache): снимаем блокировку */
  function reset() {
    selected.value = null
    loading.value = false
    redirecting.value = false
    error.value = null
  }

  return {
    selected,
    loading,
    error,
    errorMessage,
    redirecting,
    gateway,
    confirmOpen,
    select,
    selectGateway,
    cancel,
    confirm,
    reset,
  }
}
