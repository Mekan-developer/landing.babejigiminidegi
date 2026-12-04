import { getCurrentScope, onScopeDispose, ref, shallowRef } from 'vue'
import type { PaymentStatusResponse } from '@/api/types'
import { toApiError, type ApiError } from '@/utils/apiError'
import { resolvePaymentOutcome } from '@/utils/paymentResult'

export type PollingPhase =
  | 'idle'
  /** идёт проверка (в т.ч. ожидание следующей попытки) */
  | 'checking'
  | 'success'
  | 'failed'
  /** лимит попыток исчерпан, платёж всё ещё pending */
  | 'timeout'
  /** запрос не удался (сеть, 5xx) */
  | 'error'

export interface PaymentPollingOptions {
  fetchStatus: (paymentId: number) => Promise<PaymentStatusResponse>
  intervalMs: number
  maxAttempts: number
}

/**
 * Опрашивает статус платежа: первая проверка сразу, затем каждые intervalMs,
 * но не более maxAttempts запросов. Итог берётся только из ответа сервера.
 */
export function usePaymentPolling(options: PaymentPollingOptions) {
  const phase = ref<PollingPhase>('idle')
  const attempts = ref(0)
  const response = shallowRef<PaymentStatusResponse | null>(null)
  const error = shallowRef<ApiError | null>(null)

  let timer: ReturnType<typeof setTimeout> | null = null
  /** Увеличивается при каждом start/stop: ответы устаревших запросов игнорируются */
  let runId = 0

  function clearTimer() {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  function stop() {
    runId += 1
    clearTimer()
  }

  async function check(paymentId: number, id: number) {
    attempts.value += 1
    try {
      const result = await options.fetchStatus(paymentId)
      if (id !== runId) return
      response.value = result
      error.value = null

      const outcome = resolvePaymentOutcome(result)
      if (outcome === 'success') {
        phase.value = 'success'
      } else if (outcome === 'failed') {
        phase.value = 'failed'
      } else if (attempts.value >= options.maxAttempts) {
        phase.value = 'timeout'
      } else {
        timer = setTimeout(() => void check(paymentId, id), options.intervalMs)
      }
    } catch (e) {
      if (id !== runId) return
      const apiError = toApiError(e)
      error.value = apiError
      // 404: платёж не найден (чужой или неверный id): это окончательный отказ
      phase.value = apiError.kind === 'not_found' ? 'failed' : 'error'
    }
  }

  /** Запускает новую серию проверок (также используется для «Проверить снова»). */
  function start(paymentId: number) {
    stop()
    const id = runId
    attempts.value = 0
    error.value = null
    phase.value = 'checking'
    return check(paymentId, id)
  }

  if (getCurrentScope()) onScopeDispose(stop)

  return { phase, attempts, response, error, start, stop }
}
