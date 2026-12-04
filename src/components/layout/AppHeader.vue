<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useSubscriptionStore } from '@/stores/subscription'
import { usePlansStore } from '@/stores/plans'
import { formatPhoneDisplay } from '@/utils/phone'
import Button from '@/components/ui/Button.vue'
import Icon from '@/components/ui/Icon.vue'
import LangSwitcher from './LangSwitcher.vue'
import BrandLogo from './BrandLogo.vue'

const { t } = useI18n()
const router = useRouter()
const auth = useAuthStore()
const subscription = useSubscriptionStore()
const plans = usePlansStore()

const statusKey = computed(() => subscription.status ?? 'unknown')
const statusTone = computed(() => {
  if (subscription.status === 'active') return 'bg-success-soft text-success'
  if (subscription.status === null) return 'bg-surface-2 text-muted'
  return 'bg-warning-soft text-warning'
})

// Статус подписки подтягиваем сразу после появления токена (в т.ч. после перезагрузки страницы)
watch(
  () => auth.isAuthenticated,
  (authed) => {
    if (authed && !subscription.isKnown && !subscription.loading) void subscription.load()
  },
  { immediate: true },
)

async function logout() {
  auth.logout()
  plans.reset()
  await router.push({ name: 'home' })
}
</script>

<template>
  <header class="pt-safe sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
    <div
      class="container-page flex flex-wrap items-center justify-between gap-x-2 gap-y-2 py-3 sm:gap-x-4"
    >
      <RouterLink to="/" class="flex min-h-11 items-center rounded-xl">
        <BrandLogo />
      </RouterLink>

      <div class="flex items-center gap-2 sm:gap-3">
        <LangSwitcher />
        <Button v-if="!auth.isAuthenticated" to="/login" size="md" class="!min-h-10 !px-3 sm:!px-4">
          {{ t('header.login') }}
        </Button>
      </div>

      <div
        v-if="auth.isAuthenticated"
        class="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line pt-2 sm:border-0 sm:pt-0 sm:w-auto sm:order-last"
        :aria-label="t('header.menuLabel')"
      >
        <div class="flex min-w-0 flex-wrap items-center gap-2">
          <span class="text-sm font-semibold tabular-nums">{{
            formatPhoneDisplay(auth.phone)
          }}</span>
          <span
            class="rounded-full px-2.5 py-1 text-xs font-bold"
            :class="statusTone"
            aria-live="polite"
          >
            {{ t(`header.subscription.${statusKey}`) }}
          </span>
        </div>
        <button
          type="button"
          class="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-muted transition hover:bg-surface-2 hover:text-ink"
          @click="logout"
        >
          <Icon name="logout" class="size-4" />
          {{ t('header.logout') }}
        </button>
      </div>
    </div>
  </header>
</template>
