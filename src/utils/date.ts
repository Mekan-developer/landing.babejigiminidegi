/**
 * Разбирает дату от сервера. Поддерживает ISO («2026-07-15T10:00:00.000000Z»)
 * и формат без часового пояса «2026-07-15 10:00:00».
 */
export function parseServerDate(value: string | null | undefined): Date | null {
  if (!value) return null
  const normalized = /^\d{4}-\d{2}-\d{2} \d/.test(value) ? value.replace(' ', 'T') : value
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date
}

/**
 * «15 июля 2026». Названия месяцев берём из локали, чтобы не зависеть от Intl-данных
 * браузера (для туркменского они есть не везде).
 */
export function formatDate(
  value: string | Date | null | undefined,
  months: readonly string[],
): string {
  const date = value instanceof Date ? value : parseServerDate(value)
  if (!date) return ''
  const month = months[date.getMonth()] ?? ''
  return `${date.getDate()} ${month} ${date.getFullYear()}`
}
