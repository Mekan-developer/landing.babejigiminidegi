<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { appConfig } from '@/config/app.config'
import { useLoginFlow } from '@/composables/useLoginFlow'
import { formatPhoneDisplay, toApiPhone } from '@/utils/phone'
import { isRetryable } from '@/utils/apiError'
import Alert from '@/components/ui/Alert.vue'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import Input from '@/components/ui/Input.vue'
import OtpInput from '@/components/ui/OtpInput.vue'
import Spinner from '@/components/ui/Spinner.vue'

const { t } = useI18n()
const flow = useLoginFlow()

const displayPhone = computed(() => formatPhoneDisplay(toApiPhone(flow.phoneInput.value)))
const showRetry = computed(() => (flow.error.value ? isRetryable(flow.error.value) : false))
</script>

<template>
  <div class="container-page flex flex-1 items-start justify-center py-10 sm:items-center sm:py-16">
    <Card class="animate-rise w-full max-w-md">
      <h1 class="text-3xl font-bold">{{ t('auth.title') }}</h1>

      <!-- Шаг 1: номер телефона -->
      <form
        v-if="flow.step.value === 'phone'"
        class="mt-3 space-y-5"
        novalidate
        @submit.prevent="flow.sendCode"
      >
        <p class="text-muted">{{ t('auth.subtitlePhone') }}</p>

        <Input
          :model-value="flow.phoneInput.value"
          :label="t('auth.phoneLabel')"
          :prefix="appConfig.phone.prefix"
          :placeholder="appConfig.phone.placeholder"
          :hint="t('auth.phoneHint')"
          :error="flow.phoneError.value"
          :disabled="flow.loading.value"
          type="tel"
          inputmode="tel"
          autocomplete="tel-national"
          @update:model-value="flow.onPhoneInput"
        />

        <Alert
          v-if="flow.errorMessage.value"
          variant="error"
          :retry-label="showRetry ? t('common.retry') : undefined"
          :retry-loading="flow.loading.value"
          @retry="flow.retry"
        >
          {{ flow.errorMessage.value }}
        </Alert>

        <Button
          type="submit"
          size="lg"
          block
          :loading="flow.loading.value"
          :disabled="flow.resendBlocked.value"
        >
          {{
            flow.resendBlocked.value
              ? t('auth.resendIn', { n: flow.resendRemaining.value })
              : t('auth.sendCode')
          }}
        </Button>
      </form>

      <!-- Шаг 2: код из SMS -->
      <form v-else class="mt-3 space-y-5" novalidate @submit.prevent="flow.submitCode">
        <p class="text-muted">
          {{ t('auth.subtitleCode', { phone: displayPhone }) }}
        </p>

        <Alert
          v-if="flow.manualDeliveryMessage.value"
          variant="warning"
          :title="t('auth.manualTitle')"
        >
          {{ flow.manualDeliveryMessage.value }}
        </Alert>

        <OtpInput
          v-model="flow.code.value"
          :length="appConfig.otp.length"
          :label="t('auth.codeLabel')"
          :disabled="flow.loading.value"
          :error="Boolean(flow.errorMessage.value)"
          @complete="flow.submitCode"
        />

        <div
          v-if="flow.loading.value"
          class="flex items-center gap-2 text-sm text-muted"
          role="status"
        >
          <Spinner size="sm" />
          {{ t('auth.verifying') }}
        </div>

        <Alert
          v-if="flow.errorMessage.value"
          variant="error"
          :retry-label="showRetry ? t('common.retry') : undefined"
          :retry-loading="flow.loading.value"
          @retry="flow.retry"
        >
          {{ flow.errorMessage.value }}
        </Alert>

        <Button
          type="submit"
          size="lg"
          block
          :loading="flow.loading.value"
          :disabled="flow.code.value.length !== appConfig.otp.length"
        >
          {{ t('header.login') }}
        </Button>

        <div class="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <Button variant="ghost" :disabled="!flow.canResend.value" @click="flow.resend">
            {{
              flow.resendBlocked.value
                ? t('auth.resendIn', { n: flow.resendRemaining.value })
                : t('auth.resend')
            }}
          </Button>
          <Button variant="ghost" :disabled="flow.loading.value" @click="flow.changeNumber">
            {{ t('auth.changeNumber') }}
          </Button>
        </div>
      </form>
    </Card>
  </div>
</template>
