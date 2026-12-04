/**
 * Защита от open redirect: после входа возвращаем только на внутренние пути сайта.
 */
export function safeRedirectPath(value: unknown, fallback = '/plans'): string {
  const raw = Array.isArray(value) ? value[0] : value
  if (typeof raw !== 'string') return fallback
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return fallback
  if (raw.startsWith('/login')) return fallback
  return raw
}
