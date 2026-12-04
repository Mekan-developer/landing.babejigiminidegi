<script setup lang="ts">
import { computed } from 'vue'
import Icon, { type IconName } from './Icon.vue'
import Button from './Button.vue'

const props = withDefaults(
  defineProps<{
    variant?: 'error' | 'warning' | 'success' | 'info'
    title?: string
    /** Если задан, показывается кнопка «Повторить» и срабатывает событие retry */
    retryLabel?: string
    retryLoading?: boolean
  }>(),
  { variant: 'info' },
)

const emit = defineEmits<{ retry: [] }>()

const styles = computed(
  () =>
    ({
      error: { box: 'bg-danger-soft text-danger', icon: 'alert' as IconName },
      warning: { box: 'bg-warning-soft text-warning', icon: 'alert' as IconName },
      success: { box: 'bg-success-soft text-success', icon: 'check' as IconName },
      info: { box: 'bg-info-soft text-info', icon: 'info' as IconName },
    })[props.variant],
)

// Ошибки и предупреждения озвучиваются сразу, остальное: вежливо
const role = computed(() =>
  props.variant === 'error' || props.variant === 'warning' ? 'alert' : 'status',
)
</script>

<template>
  <div
    :role="role"
    :aria-live="role === 'alert' ? 'assertive' : 'polite'"
    class="flex gap-3 rounded-control p-4 text-left"
    :class="styles.box"
  >
    <Icon :name="styles.icon" class="mt-0.5 size-5" />
    <div class="min-w-0 flex-1 text-sm leading-relaxed">
      <p v-if="title" class="font-bold">{{ title }}</p>
      <div :class="title ? 'mt-1 text-ink' : 'font-medium'">
        <slot />
      </div>
      <Button
        v-if="retryLabel"
        class="mt-3"
        variant="secondary"
        :loading="retryLoading"
        @click="emit('retry')"
      >
        {{ retryLabel }}
      </Button>
    </div>
  </div>
</template>
