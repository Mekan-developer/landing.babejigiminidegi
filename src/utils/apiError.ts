import axios from 'axios'
import type { ApiErrorBody } from '@/api/types'

export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'validation'
  | 'rate_limited'
  | 'server'
  | 'unknown'

export interface ApiError {
  kind: ApiErrorKind
  status?: number
  /** Текст от сервера (если есть). Для network/timeout его нет, используйте i18n. */
  message?: string
  /** Секунды до следующей попытки (из Retry-After) для 429 */
  retryAfter?: number
}

function firstValidationMessage(errors?: Record<string, string[]>): string | undefined {
  if (!errors) return undefined
  for (const list of Object.values(errors)) {
    const first = list?.[0]
    if (first) return first
  }
  return undefined
}

/** Приводит любую ошибку (axios или нет) к единому виду. */
export function toApiError(error: unknown): ApiError {
  if (!axios.isAxiosError(error)) {
    return { kind: 'unknown', message: error instanceof Error ? error.message : undefined }
  }

  if (!error.response) {
    const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
    return { kind: timedOut ? 'timeout' : 'network' }
  }

  const { status, data, headers } = error.response
  const body = (data && typeof data === 'object' ? data : {}) as ApiErrorBody
  const serverMessage = body.message?.trim() || undefined

  if (status === 401) return { kind: 'unauthorized', status, message: serverMessage }
  if (status === 403) return { kind: 'forbidden', status, message: serverMessage }
  if (status === 404) return { kind: 'not_found', status, message: serverMessage }
  if (status === 429) {
    const retry = Number(headers?.['retry-after'])
    return {
      kind: 'rate_limited',
      status,
      retryAfter: Number.isFinite(retry) && retry > 0 ? retry : undefined,
    }
  }
  if (status === 422) {
    const detail = firstValidationMessage(body.errors)
    // Общий «Validation failed» не информативен: предпочитаем текст конкретного поля
    const message =
      serverMessage && serverMessage !== 'Validation failed'
        ? serverMessage
        : (detail ?? serverMessage)
    return { kind: 'validation', status, message }
  }
  if (status >= 500) return { kind: 'server', status, message: serverMessage }
  return { kind: 'unknown', status, message: serverMessage }
}

/** Ошибки, при которых имеет смысл показывать кнопку «Повторить». */
export function isRetryable(error: ApiError): boolean {
  return error.kind === 'network' || error.kind === 'timeout' || error.kind === 'server'
}
