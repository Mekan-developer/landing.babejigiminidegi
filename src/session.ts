import type { Router } from 'vue-router'
import { configureAuthHooks } from '@/api/http'
import { useAuthStore } from '@/stores/auth'
import { usePlansStore } from '@/stores/plans'

/**
 * Связывает HTTP-слой со stores и router:
 * 401 → один refresh → при неудаче очистка токена и редирект на /login с возвратом.
 * Вызывается один раз после создания Pinia и router.
 */
export function bindSession(router: Router): void {
  configureAuthHooks({
    refreshSession: () => useAuthStore().refreshSession(),
    onSessionExpired: async () => {
      useAuthStore().logout()
      usePlansStore().reset()
      // 401 мог прийти во время первой загрузки страницы: ждём, пока роут определится
      await router.isReady()
      const current = router.currentRoute.value
      if (current.meta.requiresAuth) {
        await router.replace({ name: 'login', query: { redirect: current.fullPath } })
      }
    },
  })
}
