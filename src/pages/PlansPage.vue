<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePlansStore } from '@/stores/plans'
import { useSubscriptionStore } from '@/stores/subscription'
import { useCheckout } from '@/composables/useCheckout'
import { useFormatters } from '@/composables/useFormatters'
import Alert from '@/components/ui/Alert.vue'
import Button from '@/components/ui/Button.vue'
import Icon from '@/components/ui/Icon.vue'
import Modal from '@/components/ui/Modal.vue'
import BankSelect from '@/components/landing/BankSelect.vue'
import PlanCard from '@/components/landing/PlanCard.vue'
import PlansGrid from '@/components/landing/PlansGrid.vue'

const { t } = useI18n()
const plans = usePlansStore()
const subscription = useSubscriptionStore()
const checkout = useCheckout()
const { formatDate, formatPrice, formatDays, planName } = useFormatters()

const statusLine = computed(() => {
  const date = formatDate(subscription.endsAt)
  if (subscription.status === 'active' && date) return t('subscription.currentActive', { date })
  if (subscription.status === 'expired' && date) return t('subscription.currentExpired', { date })
  if (subscription.isKnown) return t('subscription.currentNone')
  return null
})

const confirmText = computed(() => {
  const plan = checkout.selected.value
  if (!plan) return ''
  return t('plans.confirm.text', {
    name: planName(plan),
    price: formatPrice(plan.price, plan.currency),
    days: formatDays(plan.days),
  })
})

const payLabel = computed(() => {
  const plan = checkout.selected.value
  return plan ? t('plans.confirm.pay', { price: formatPrice(plan.price, plan.currency) }) : ''
})

// Возврат со страницы банка кнопкой «Назад»: страница восстанавливается из bfcache в «зависшем» состоянии
function onPageShow(event: PageTransitionEvent) {
  if (event.persisted) checkout.reset()
}

onMounted(() => {
  void plans.load()
  if (!subscription.isKnown) void subscription.load()
  window.addEventListener('pageshow', onPageShow)
})

onBeforeUnmount(() => window.removeEventListener('pageshow', onPageShow))
</script>

<template>
  <div class="container-page animate-rise py-10 sm:py-14">
    <div class="mx-auto mb-10 max-w-2xl text-center">
      <h1 class="text-3xl font-bold sm:text-5xl">{{ t('plans.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('plans.subtitle') }}</p>
      <p
        v-if="statusLine"
        class="mt-4 inline-block rounded-full bg-surface-2 px-4 py-2 text-sm font-semibold"
      >
        {{ statusLine }}
      </p>
    </div>

    <PlansGrid
      :status="plans.status"
      :plans="plans.items"
      :error="plans.error"
      :error-title="t('plans.loadFailed')"
      :empty-text="t('plans.emptyText')"
      @retry="plans.load(true)"
    >
      <template #default="{ plan, index }">
        <PlanCard :plan="plan" :highlighted="index === 0 && plans.items.length > 1">
          <Button block :disabled="checkout.loading.value" @click="checkout.select(plan)">
            {{ t('plans.choose') }}
          </Button>
        </PlanCard>
      </template>
    </PlansGrid>

    <div class="mt-10 text-center">
      <Button to="/promo" variant="ghost">
        <Icon name="gift" />
        {{ t('plans.havePromo') }}
      </Button>
    </div>

    <Modal
      :open="checkout.confirmOpen.value"
      :title="t('plans.confirm.title')"
      :persistent="checkout.loading.value"
      @close="checkout.cancel"
    >
      <p class="text-muted">{{ confirmText }}</p>

      <BankSelect
        class="mt-5"
        :model-value="checkout.gateway.value"
        :disabled="checkout.loading.value"
        @update:model-value="checkout.selectGateway"
      />

      <Alert
        v-if="checkout.errorMessage.value"
        class="mt-4"
        variant="error"
        :title="t('plans.confirm.failedTitle')"
      >
        {{ checkout.errorMessage.value }}
      </Alert>

      <template #footer>
        <Button
          size="lg"
          block
          :loading="checkout.loading.value"
          :disabled="checkout.loading.value"
          @click="checkout.confirm"
        >
          {{ checkout.redirecting.value ? t('plans.confirm.redirecting') : payLabel }}
        </Button>
        <Button
          variant="secondary"
          block
          :disabled="checkout.loading.value"
          @click="checkout.cancel"
        >
          {{ t('common.cancel') }}
        </Button>
      </template>
    </Modal>
  </div>
</template>
