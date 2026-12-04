import type { PaymentStatus, PaymentStatusResponse } from '@/api/types'

export type ReturnQueryStatus = 'success' | 'failed' | 'pending'

export interface ReturnQuery {
  /** Подсказка от банка. Нельзя доверять: только для показа до ответа сервера. */
  hintedStatus: ReturnQueryStatus | null
  paymentId: number | null
  reason: string | null
}

type RawQuery = Record<string, unknown>

function first(value: unknown): string | null {
  const v = Array.isArray(value) ? value[0] : value
  return typeof v === 'string' && v.length > 0 ? v : null
}

/** Разбирает ?status=...&payment_id=...&reason=... из адреса возврата. */
export function parseReturnQuery(query: RawQuery): ReturnQuery {
  const status = first(query.status)
  const rawId = first(query.payment_id)
  const id = rawId && /^\d+$/.test(rawId) ? Number(rawId) : null
  const reason = first(query.reason)

  return {
    hintedStatus:
      status === 'success' || status === 'failed' || status === 'pending' ? status : null,
    paymentId: id !== null && id > 0 ? id : null,
    // reason показываем только как короткий технический код, без произвольного текста
    reason: reason && /^[a-z0-9_.-]{1,40}$/i.test(reason) ? reason : null,
  }
}

export type PaymentOutcome = 'success' | 'failed' | 'pending'

/**
 * Итог платежа определяется ТОЛЬКО ответом сервера (поле status),
 * а не параметром ?status= из адреса.
 * expired и любые неизвестные значения считаем неуспехом.
 */
export function resolvePaymentOutcome(
  response: Pick<PaymentStatusResponse, 'success' | 'status'>,
): PaymentOutcome {
  if (!response.success) return 'failed'
  const status: PaymentStatus | string = response.status
  if (status === 'success') return 'success'
  if (status === 'pending') return 'pending'
  return 'failed'
}
