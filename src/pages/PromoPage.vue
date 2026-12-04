<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { appConfig } from '@/config/app.config'
import { usePromo } from '@/composables/usePromo'
import { useFormatters } from '@/composables/useFormatters'
import { isRetryable } from '@/utils/apiError'
import Alert from '@/components/ui/Alert.vue'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import Input from '@/components/ui/Input.vue'
import SubscriptionActive from '@/components/landing/SubscriptionActive.vue'

const { t } = useI18n()
const promo = usePromo()
const { formatDays } = useFormatters()

const phase = computed(() => promo.phase.value)
const showRetry = computed(() => (promo.error.value ? isRetryable(promo.error.value) : false))

const invalidText = computed(
  () => promo.errorMessage.value ?? promo.serverMessage.value ?? t('promo.invalidFallback'),
)

function retry() {
  if (phase.value === 'valid') void promo.redeem()
  else void promo.validate()
}

function onSubmit() {
  if (phase.value === 'valid') void promo.redeem()
  else void promo.validate()
}
</script>

<template>
  <div class="container-page flex flex-1 items-start justify-center py-10 sm:items-center sm:py-16">
    <SubscriptionActive
      v-if="phase === 'redeemed'"
      :title="t('promo.successTitle')"
      :message="promo.serverMessage.value"
      :fallback-title="t('promo.successTitle')"
      class="animate-rise"
    />

    <Card v-else class="animate-rise w-full max-w-md">
      <h1 class="text-3xl font-bold">{{ t('promo.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('promo.subtitle') }}</p>

      <form class="mt-6 space-y-5" novalidate @submit.prevent="onSubmit">
        <Input
          :model-value="promo.code.value"
          :label="t('promo.label')"
          :hint="t('promo.hint', { max: appConfig.promo.maxLength })"
          :maxlength="appConfig.promo.maxLength"
          autocomplete="off"
          autocapitalize="characters"
          uppercase
          @update:model-value="promo.setCode"
        />

        <!-- Результат проверки -->
        <Alert
          v-if="phase === 'valid' && !promo.errorMessage.value"
          variant="success"
          :title="t('promo.validTitle')"
        >
          <p v-if="promo.grantDays.value">
            {{ t('promo.validDays', { days: formatDays(promo.grantDays.value) }) }}
          </p>
          <p v-else>{{ t('promo.validNoDays') }}</p>
          <p v-if="promo.serverMessage.value" class="mt-1">{{ promo.serverMessage.value }}</p>
        </Alert>

        <Alert v-else-if="phase === 'invalid'" variant="error" :title="t('promo.invalidTitle')">
          {{ invalidText }}
        </Alert>

        <Alert
          v-if="promo.errorMessage.value && phase !== 'invalid'"
          variant="error"
          :retry-label="showRetry ? t('common.retry') : undefined"
          :retry-loading="promo.busy.value"
          @retry="retry"
        >
          {{ promo.errorMessage.value }}
        </Alert>

        <Button
          v-if="phase === 'valid' || phase === 'redeeming'"
          type="submit"
          size="lg"
          block
          :loading="phase === 'redeeming'"
          :disabled="promo.busy.value"
        >
          {{ t('promo.apply') }}
        </Button>
        <Button
          v-else
          type="submit"
          size="lg"
          block
          :loading="phase === 'validating'"
          :disabled="!promo.canValidate.value"
        >
          {{ t('promo.check') }}
        </Button>
      </form>

      <div class="mt-4 text-center">
        <Button to="/plans" variant="ghost">{{ t('promo.buyInstead') }}</Button>
      </div>
    </Card>
  </div>
</template>
