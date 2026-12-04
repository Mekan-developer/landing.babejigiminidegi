<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { fetchPaymentStatus } from '@/api/payment.api'
import { appConfig } from '@/config/app.config'
import { usePaymentPolling } from '@/composables/usePaymentPolling'
import { useApiErrorMessage } from '@/composables/useApiErrorMessage'
import { useSubscriptionStore } from '@/stores/subscription'
import { parseReturnQuery } from '@/utils/paymentResult'
import Alert from '@/components/ui/Alert.vue'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import Spinner from '@/components/ui/Spinner.vue'
import SubscriptionActive from '@/components/landing/SubscriptionActive.vue'

const { t, te } = useI18n()
const route = useRoute()
const subscription = useSubscriptionStore()
const { messageFor } = useApiErrorMessage()

// ?status= из адреса используем только для причины отказа; итог берётся из ответа сервера
const returnQuery = computed(() => parseReturnQuery(route.query))

const polling = usePaymentPolling({
  fetchStatus: fetchPaymentStatus,
  intervalMs: appConfig.paymentPolling.intervalMs,
  maxAttempts: appConfig.paymentPolling.maxAttempts,
})

const phase = polling.phase

const failureReason = computed(() => {
  const reason = returnQuery.value.reason
  return reason && te(`result.reasons.${reason}`) ? t(`result.reasons.${reason}`) : null
})

const errorText = computed(() => (polling.error.value ? messageFor(polling.error.value) : ''))

function check() {
  const id = returnQuery.value.paymentId
  if (id !== null) void polling.start(id)
}

onMounted(check)

// После успеха подтягиваем дату окончания подписки из /profile
watch(phase, (value) => {
  if (value === 'success') void subscription.load()
})
</script>

<template>
  <div class="container-page flex flex-1 items-start justify-center py-10 sm:items-center sm:py-16">
    <!-- Нет payment_id: проверять нечего -->
    <ErrorState
      v-if="returnQuery.paymentId === null"
      class="animate-rise"
      icon="info"
      tone="warning"
      :title="t('result.noPaymentTitle')"
      :text="t('result.noPaymentText')"
    >
      <Button to="/" size="lg" block>{{ t('result.toHome') }}</Button>
    </ErrorState>

    <!-- Успех -->
    <SubscriptionActive
      v-else-if="phase === 'success'"
      class="animate-rise"
      :title="t('result.successTitle')"
      :fallback-title="t('result.successTitle')"
      :message="polling.response.value?.message"
    />

    <!-- Отказ -->
    <ErrorState
      v-else-if="phase === 'failed'"
      class="animate-rise"
      icon="alert"
      tone="danger"
      :title="t('result.failedTitle')"
      :text="t('result.failedText')"
    >
      <Alert v-if="failureReason" variant="warning">{{ failureReason }}</Alert>
      <Button to="/plans" size="lg" block>{{ t('result.tryAgain') }}</Button>
      <Button to="/" variant="secondary" block>{{ t('result.toHome') }}</Button>
    </ErrorState>

    <!-- Банк ещё обрабатывает платёж, лимит опросов исчерпан -->
    <ErrorState
      v-else-if="phase === 'timeout'"
      class="animate-rise"
      icon="clock"
      tone="warning"
      :title="t('result.pendingTitle')"
      :text="t('result.pendingText')"
    >
      <Button size="lg" block @click="check">{{ t('result.checkAgain') }}</Button>
      <Button to="/" variant="secondary" block>{{ t('result.toHome') }}</Button>
    </ErrorState>

    <!-- Сеть/сервер -->
    <Card v-else-if="phase === 'error'" class="animate-rise w-full max-w-md">
      <Alert
        variant="error"
        :title="t('result.errorTitle')"
        :retry-label="t('result.checkAgain')"
        @retry="check"
      >
        {{ errorText }}
      </Alert>
    </Card>

    <!-- Проверяем -->
    <Card v-else class="animate-rise w-full max-w-md text-center" aria-live="polite">
      <Spinner size="lg" class="text-primary" :label="t('common.loading')" />
      <h1 class="mt-5 text-2xl font-bold">{{ t('result.checkingTitle') }}</h1>
      <p class="mt-2 text-muted">{{ t('result.checkingText') }}</p>
    </Card>
  </div>
</template>
