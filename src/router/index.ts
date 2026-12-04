import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { resolveGuard } from './guard'

declare module 'vue-router' {
  interface RouteMeta {
    /** Страница доступна только после входа */
    requiresAuth?: boolean
    /** Страница только для гостей (вход) */
    guestOnly?: boolean
    /** Не индексировать поисковиками */
    noindex?: boolean
    /** Ключ i18n заголовка вкладки */
    titleKey?: string
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (to, _from, saved) => {
    if (saved) return saved
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/pages/HomePage.vue'),
      meta: { titleKey: 'meta.home.title' },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/pages/LoginPage.vue'),
      meta: { guestOnly: true, noindex: true, titleKey: 'meta.login.title' },
    },
    {
      path: '/plans',
      name: 'plans',
      component: () => import('@/pages/PlansPage.vue'),
      meta: { requiresAuth: true, noindex: true, titleKey: 'meta.plans.title' },
    },
    {
      path: '/promo',
      name: 'promo',
      component: () => import('@/pages/PromoPage.vue'),
      meta: { requiresAuth: true, noindex: true, titleKey: 'meta.promo.title' },
    },
    {
      // Сюда банк возвращает пользователя через бэкенд. Для запроса статуса нужен токен,
      // поэтому при потере сессии просим войти и возвращаем сюда же с тем же query.
      path: '/payment/result',
      name: 'payment-result',
      component: () => import('@/pages/PaymentResultPage.vue'),
      meta: { requiresAuth: true, noindex: true, titleKey: 'meta.result.title' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/NotFoundPage.vue'),
      meta: { noindex: true, titleKey: 'meta.notFound.title' },
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  return resolveGuard(to, auth.isAuthenticated)
})

export default router
