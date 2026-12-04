<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { PlansStatus } from '@/stores/plans'
import type { SubscriptionPlan } from '@/api/types'
import type { ApiError } from '@/utils/apiError'
import { useApiErrorMessage } from '@/composables/useApiErrorMessage'
import Alert from '@/components/ui/Alert.vue'
import Skeleton from '@/components/ui/Skeleton.vue'
import Spinner from '@/components/ui/Spinner.vue'
import PlanCard from './PlanCard.vue'

/**
 * Сетка тарифов с отдельными состояниями: загрузка (skeleton), ошибка, пусто, список.
 * Используется на главной (превью) и на странице тарифов.
 */
defineProps<{
  status: PlansStatus
  plans: SubscriptionPlan[]
  error: ApiError | null
  errorTitle: string
  emptyText: string
}>()

const emit = defineEmits<{ retry: [] }>()

const { t } = useI18n()
const { messageFor } = useApiErrorMessage()
</script>

<template>
  <div>
    <div
      v-if="status === 'idle' || status === 'loading'"
      class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
    >
      <Spinner class="sr-only" :label="t('common.loading')" />
      <Skeleton v-for="n in 3" :key="n" class="h-48 !rounded-card" />
    </div>

    <Alert
      v-else-if="status === 'error'"
      variant="error"
      :title="errorTitle"
      :retry-label="t('common.retry')"
      @retry="emit('retry')"
    >
      {{ error ? messageFor(error) : t('errors.generic') }}
    </Alert>

    <div
      v-else-if="plans.length === 0"
      class="rounded-card bg-surface-2 p-8 text-center text-muted"
    >
      {{ emptyText }}
    </div>

    <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <template v-for="(plan, index) in plans" :key="plan.id">
        <slot :plan="plan" :index="index">
          <PlanCard :plan="plan" />
        </slot>
      </template>
    </div>
  </div>
</template>
