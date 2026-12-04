import { computed, ref, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { appConfig } from '@/config/app.config'
import { useAuthStore } from '@/stores/auth'
import { toApiError, type ApiError } from '@/utils/apiError'
import { formatPhoneInput, isValidPhone, toApiPhone } from '@/utils/phone'
import { safeRedirectPath } from '@/utils/redirect'
import { useApiErrorMessage } from './useApiErrorMessage'
import { useCountdown } from './useCountdown'

export type LoginStep = 'phone' | 'code'

/** Вход по номеру: запрос SMS-кода → ввод кода → вход. Вся логика здесь, страница только отображает. */
export function useLoginFlow() {
  const auth = useAuthStore()
  const route = useRoute()
  const router = useRouter()
  const { t } = useI18n()
  const { messageFor } = useApiErrorMessage()
  const countdown = useCountdown(appConfig.otp.resendSeconds)

  const step = ref<LoginStep>('phone')
  const phoneInput = ref('')
  const code = ref('')
  const loading = ref(false)
  const error = shallowRef<ApiError | null>(null)
  const manualDeliveryMessage = ref<string | null>(null)
  const phoneTouched = ref(false)

  const phoneValid = computed(() => isValidPhone(phoneInput.value))
  const phoneError = computed(() =>
    phoneTouched.value && !phoneValid.value ? t('auth.errors.phoneInvalid') : null,
  )
  const errorMessage = computed(() => (error.value ? messageFor(error.value) : null))
  /** Блокируем отправку, пока идёт запрос или действует лимит/таймер повтора */
  const canResend = computed(() => !loading.value && !countdown.isRunning.value)
  const apiPhone = computed(() => toApiPhone(phoneInput.value))

  function onPhoneInput(value: string) {
    phoneInput.value = formatPhoneInput(value)
    error.value = null
  }

  async function sendCode(): Promise<void> {
    phoneTouched.value = true
    if (!phoneValid.value || loading.value) return
    loading.value = true
    error.value = null
    manualDeliveryMessage.value = null
    try {
      const response = await auth.requestOtp(apiPhone.value)
      if (response.delivery === 'manual') {
        // SMS не ушла: не делаем вид, что всё хорошо
        manualDeliveryMessage.value = response.delivery_message?.trim() || t('auth.manualDelivery')
      }
      code.value = ''
      step.value = 'code'
      countdown.start()
    } catch (e) {
      const apiError = toApiError(e)
      error.value = apiError
      if (apiError.kind === 'rate_limited') {
        countdown.start(apiError.retryAfter ?? appConfig.otp.resendSeconds)
      }
    } finally {
      loading.value = false
    }
  }

  async function submitCode(): Promise<void> {
    if (loading.value || code.value.length !== appConfig.otp.length) return
    loading.value = true
    error.value = null
    try {
      await auth.verifyOtp(apiPhone.value, code.value)
      await router.replace(safeRedirectPath(route.query.redirect, '/plans'))
    } catch (e) {
      const apiError = toApiError(e)
      error.value = apiError
      // Неверный код: очищаем поле, чтобы можно было сразу ввести заново
      if (apiError.kind !== 'network' && apiError.kind !== 'timeout') code.value = ''
    } finally {
      loading.value = false
    }
  }

  async function resend(): Promise<void> {
    if (!canResend.value) return
    await sendCode()
  }

  function changeNumber() {
    step.value = 'phone'
    code.value = ''
    error.value = null
    manualDeliveryMessage.value = null
    countdown.reset()
  }

  function retry() {
    if (step.value === 'phone') void sendCode()
    else void submitCode()
  }

  return {
    step,
    phoneInput,
    code,
    loading,
    error,
    errorMessage,
    manualDeliveryMessage,
    phoneError,
    phoneValid,
    resendRemaining: countdown.remaining,
    resendBlocked: countdown.isRunning,
    canResend,
    onPhoneInput,
    sendCode,
    submitCode,
    resend,
    changeNumber,
    retry,
  }
}
