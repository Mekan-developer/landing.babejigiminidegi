<script setup lang="ts">
import { useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { appConfig, type PaymentGateway } from '@/config/app.config'
import Icon from '@/components/ui/Icon.vue'

defineProps<{ disabled?: boolean }>()

const model = defineModel<PaymentGateway>({ required: true })

const { t } = useI18n()
const name = useId()
</script>

<template>
  <fieldset :disabled="disabled">
    <legend class="mb-3 text-sm font-semibold">{{ t('plans.bank.label') }}</legend>

    <div class="flex flex-col gap-2">
      <label
        v-for="code in appConfig.paymentGateways"
        :key="code"
        class="flex min-h-14 cursor-pointer items-center gap-3 rounded-control px-4 py-3 ring-1 transition has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
        :class="[
          model === code ? 'bg-primary-soft ring-2 ring-primary' : 'bg-surface ring-line',
          disabled ? 'cursor-default opacity-60' : '',
        ]"
      >
        <input v-model="model" type="radio" :name="name" :value="code" class="sr-only" />
        <Icon name="card" class="size-5 shrink-0 text-primary" />
        <span class="min-w-0 flex-1">
          <span class="block font-semibold">{{ t(`plans.bank.${code}.name`) }}</span>
          <span class="block text-sm text-muted">{{ t(`plans.bank.${code}.hint`) }}</span>
        </span>
        <span
          class="size-5 shrink-0 rounded-full bg-surface"
          :class="model === code ? 'border-6 border-primary' : 'border-2 border-line'"
          aria-hidden="true"
        />
      </label>
    </div>
  </fieldset>
</template>
