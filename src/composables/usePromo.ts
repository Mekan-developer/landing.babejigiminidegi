import { computed, ref, shallowRef } from 'vue'
import { redeemPromo, validatePromo } from '@/api/promo.api'
import type { PromoValidateData } from '@/api/types'
import { appConfig } from '@/config/app.config'
import { useSubscriptionStore } from '@/stores/subscription'
import { toApiError, type ApiError } from '@/utils/apiError'
import { useApiErrorMessage } from './useApiErrorMessage'

export type PromoPhase = 'idle' | 'validating' | 'valid' | 'invalid' | 'redeeming' | 'redeemed'

/** Приводит ввод к виду кода: без пробелов, верхний регистр, не длиннее лимита. */
export function normalizePromoCode(raw: string): string {
  return raw.replace(/\s+/g, '').toUpperCase().slice(0, appConfig.promo.maxLength)
}

/** Промокод: сначала validate (без списания), затем redeem. */
export function usePromo() {
  const subscription = useSubscriptionStore()
  const { messageFor } = useApiErrorMessage()

  const code = ref('')
  const phase = ref<PromoPhase>('idle')
  const validation = shallowRef<PromoValidateData | null>(null)
  const serverMessage = ref<string | null>(null)
  const error = shallowRef<ApiError | null>(null)

  const busy = computed(() => phase.value === 'validating' || phase.value === 'redeeming')
  const canValidate = computed(
    () => code.value.length > 0 && !busy.value && phase.value !== 'redeemed',
  )
  const grantDays = computed(() => validation.value?.grant_calendar_days ?? null)
  const errorMessage = computed(() => (error.value ? messageFor(error.value) : null))

  function setCode(raw: string) {
    code.value = normalizePromoCode(raw)
    // Любое изменение кода сбрасывает результат предыдущей проверки
    if (phase.value === 'valid' || phase.value === 'invalid' || phase.value === 'validating') {
      phase.value = 'idle'
    }
    validation.value = null
    serverMessage.value = null
    error.value = null
  }

  async function validate(): Promise<void> {
    if (!canValidate.value) return
    phase.value = 'validating'
    error.value = null
    serverMessage.value = null
    try {
      const submitted = code.value
      const response = await validatePromo(submitted)
      // Пока шёл запрос, код изменили: ответ устарел
      if (code.value !== submitted) return
      validation.value = response.data
      serverMessage.value = response.data?.message ?? response.message ?? null
      phase.value = response.success && response.data?.valid ? 'valid' : 'invalid'
    } catch (e) {
      error.value = toApiError(e)
      phase.value = 'idle'
    }
  }

  async function redeem(): Promise<void> {
    if (phase.value !== 'valid') return
    phase.value = 'redeeming'
    error.value = null
    try {
      const response = await redeemPromo(code.value)
      serverMessage.value = response.message
      subscription.setFromUser(response.data.user)
      phase.value = 'redeemed'
    } catch (e) {
      const apiError = toApiError(e)
      error.value = apiError
      // 422: код нельзя применить (показываем message с сервера).
      // Сеть и прочее: остаёмся в «valid», чтобы можно было повторить.
      phase.value = apiError.kind === 'validation' ? 'invalid' : 'valid'
    }
  }

  function reset() {
    code.value = ''
    phase.value = 'idle'
    validation.value = null
    serverMessage.value = null
    error.value = null
  }

  return {
    code,
    phase,
    busy,
    canValidate,
    grantDays,
    serverMessage,
    error,
    errorMessage,
    setCode,
    validate,
    redeem,
    reset,
  }
}
