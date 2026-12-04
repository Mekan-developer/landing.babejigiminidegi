import { http } from './http'
import type { PromoRedeemResponse, PromoValidatePayload, PromoValidateResponse } from './types'

/** Всегда HTTP 200: смотрите success и data.valid. */
export async function validatePromo(code: string, planId?: number): Promise<PromoValidateResponse> {
  const payload: PromoValidatePayload = { code }
  if (planId !== undefined) payload.plan_id = planId
  const { data } = await http.post<PromoValidateResponse>('/promo-codes/validate', payload)
  return data
}

/** При ошибке сервер отвечает 422 { success: false, message }. */
export async function redeemPromo(code: string): Promise<PromoRedeemResponse> {
  const { data } = await http.post<PromoRedeemResponse>('/promo-codes/redeem', { code })
  return data
}
