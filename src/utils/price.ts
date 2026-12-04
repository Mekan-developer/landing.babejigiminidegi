/**
 * Цена приходит строкой с двумя знаками («49.00»). Целые суммы показываем без копеек,
 * дробные с двумя знаками. Разделитель разрядов: неразрывный пробел.
 */
export function formatAmount(price: string | number): string {
  const value = typeof price === 'number' ? price : Number.parseFloat(price)
  if (!Number.isFinite(value)) return String(price)

  const isWhole = Math.abs(value - Math.round(value)) < 0.005
  const fixed = isWhole ? String(Math.round(value)) : value.toFixed(2)
  const [integer = '', fraction] = fixed.split('.')
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return fraction ? `${grouped},${fraction}` : grouped
}

/** «49.00», «TMT» → «49 TMT» */
export function formatPrice(price: string | number, currency: string): string {
  return `${formatAmount(price)} ${currency}`
}
