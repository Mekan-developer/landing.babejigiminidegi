<script setup lang="ts">
import type { SubscriptionPlan } from '@/api/types'
import { useFormatters } from '@/composables/useFormatters'
import Card from '@/components/ui/Card.vue'
import Icon from '@/components/ui/Icon.vue'

defineProps<{ plan: SubscriptionPlan; highlighted?: boolean }>()

const { formatPrice, formatDays, planName } = useFormatters()
</script>

<template>
  <Card class="flex h-full flex-col" :highlighted="highlighted">
    <h3 class="text-xl font-bold">{{ planName(plan) }}</h3>
    <p class="mt-4 font-display text-4xl font-bold tabular-nums">
      {{ formatPrice(plan.price, plan.currency) }}
    </p>
    <p class="mt-2 inline-flex items-center gap-2 text-muted">
      <Icon name="clock" class="size-4" />
      {{ formatDays(plan.days) }}
    </p>
    <div v-if="$slots.default" class="mt-6 pt-1">
      <slot />
    </div>
  </Card>
</template>
