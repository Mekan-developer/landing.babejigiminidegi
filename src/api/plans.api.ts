import { http } from './http'
import type { PlansResponse, SubscriptionPlan } from './types'

export async function fetchPlans(): Promise<SubscriptionPlan[]> {
  const { data } = await http.get<PlansResponse>('/subscription-plans')
  return data.data ?? []
}
