import { http } from './http'
import type {
  InitiatePaymentPayload,
  InitiatePaymentResponse,
  PaymentGateway,
  PaymentStatusResponse,
} from './types'

export async function initiatePayment(
  planId: number,
  gateway?: PaymentGateway,
): Promise<InitiatePaymentResponse> {
  const payload: InitiatePaymentPayload = { plan_id: planId }
  if (gateway) payload.gateway = gateway
  const { data } = await http.post<InitiatePaymentResponse>('/payment/initiate', payload)
  return data
}

export async function fetchPaymentStatus(paymentId: number): Promise<PaymentStatusResponse> {
  const { data } = await http.get<PaymentStatusResponse>(`/payment/${paymentId}/status`)
  return data
}
