<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useSubscriptionStore } from '@/stores/subscription'
import { useFormatters } from '@/composables/useFormatters'
import { formatPhoneDisplay } from '@/utils/phone'
import Alert from '@/components/ui/Alert.vue'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import Icon from '@/components/ui/Icon.vue'
import Spinner from '@/components/ui/Spinner.vue'

/** Экран «Подписка активна до …» после успешной оплаты или применения промокода. */
defineProps<{
  /** Сообщение сервера (message из ответа) */
  message?: string | null
  title?: string
  /** Заголовок, если дату окончания узнать не удалось */
  fallbackTitle: string
}>()

const { t } = useI18n()
const auth = useAuthStore()
const subscription = useSubscriptionStore()
const { formatDate } = useFormatters()

const endDate = computed(() => formatDate(subscription.endsAt))
</script>

<template>
  <Card class="mx-auto max-w-xl text-center">
    <span
      class="mx-auto mb-5 grid size-16 place-items-center rounded-full bg-success-soft text-3xl text-success"
    >
      <Icon name="check" />
    </span>
    <p v-if="title" class="mb-2 text-sm font-bold uppercase tracking-wider text-success">
      {{ title }}
    </p>

    <h1 v-if="endDate" class="text-3xl font-bold sm:text-4xl">
      {{ t('subscription.activeTitle', { date: endDate }) }}
    </h1>
    <div v-else-if="subscription.loading" class="py-4 text-muted">
      <Spinner :label="t('common.loading')" />
    </div>
    <!-- Дату получить не удалось (профиль не загрузился): всё равно сообщаем об успехе -->
    <h1 v-else class="text-3xl font-bold sm:text-4xl">{{ fallbackTitle }}</h1>

    <p v-if="message" class="mt-4 text-base">{{ message }}</p>

    <Alert variant="info" class="mt-6">
      {{ t('subscription.returnHint') }}
      <span v-if="auth.phone" class="mt-1 block font-bold tabular-nums">
        {{ t('subscription.phoneLine', { phone: formatPhoneDisplay(auth.phone) }) }}
      </span>
    </Alert>

    <div v-if="$slots.default" class="mt-6 flex flex-col gap-3">
      <slot />
    </div>
    <div v-else class="mt-6">
      <Button to="/" variant="secondary" block>{{ t('result.toHome') }}</Button>
    </div>
  </Card>
</template>
