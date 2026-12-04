import { useI18n } from 'vue-i18n'
import type { ApiError } from '@/utils/apiError'

/** Превращает ApiError в понятный пользователю текст на текущем языке. */
export function useApiErrorMessage() {
  const { t } = useI18n()

  function messageFor(error: ApiError): string {
    switch (error.kind) {
      case 'network':
        return t('errors.network')
      case 'timeout':
        return t('errors.timeout')
      case 'rate_limited':
        return t('errors.rateLimited')
      case 'not_found':
        return error.message ?? t('errors.notFound')
      case 'server':
        return error.message ?? t('errors.server')
      default:
        // 422 и прочее: показываем текст сервера (он приходит на языке из заголовка Lang)
        return error.message ?? t('errors.generic')
    }
  }

  return { messageFor }
}
