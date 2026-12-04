import { useI18n } from 'vue-i18n'
import type { SubscriptionPlan } from '@/api/types'
import type { Locale } from '@/config/app.config'
import { formatDate as formatDateUtil } from '@/utils/date'
import { planName as planNameUtil } from '@/utils/plan'
import { formatPrice as formatPriceUtil } from '@/utils/price'

/** Форматирование дат, цен и названий тарифов с учётом текущего языка. */
export function useFormatters() {
  const { t, locale } = useI18n()

  function months(): string[] {
    return Array.from({ length: 12 }, (_, i) => t(`dates.months[${i}]`))
  }

  function formatDate(value: string | Date | null | undefined): string {
    return formatDateUtil(value, months())
  }

  function formatPrice(price: string | number, currency: string): string {
    return formatPriceUtil(price, currency)
  }

  function formatDays(days: number): string {
    return t('common.days', { n: days })
  }

  function planName(plan: Pick<SubscriptionPlan, 'name_tm' | 'name_ru'>): string {
    return planNameUtil(plan, locale.value as Locale)
  }

  return { formatDate, formatPrice, formatDays, planName }
}
