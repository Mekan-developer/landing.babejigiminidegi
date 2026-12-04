import type { RouteLocationNormalized, RouteLocationRaw } from 'vue-router'
import { safeRedirectPath } from '@/utils/redirect'

/**
 * Логика guard: чистая функция, её легко тестировать без создания router.
 * Возвращает true (пропустить) или маршрут для редиректа.
 */
export function resolveGuard(
  to: Pick<RouteLocationNormalized, 'meta' | 'fullPath' | 'query'>,
  isAuthenticated: boolean,
): true | RouteLocationRaw {
  if (to.meta.requiresAuth && !isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guestOnly && isAuthenticated) {
    return safeRedirectPath(to.query.redirect, '/plans')
  }
  return true
}
