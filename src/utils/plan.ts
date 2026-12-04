import type { Locale } from '@/config/app.config'
import type { SubscriptionPlan } from '@/api/types'

/** Название тарифа по языку; если для языка пусто, берём другое. */
export function planName(
  plan: Pick<SubscriptionPlan, 'name_tm' | 'name_ru'>,
  locale: Locale,
): string {
  const primary = locale === 'ru' ? plan.name_ru : plan.name_tm
  const secondary = locale === 'ru' ? plan.name_tm : plan.name_ru
  return primary?.trim() || secondary?.trim() || ''
}
