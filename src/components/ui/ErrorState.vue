<script setup lang="ts">
import Icon, { type IconName } from './Icon.vue'

withDefaults(
  defineProps<{
    title: string
    text?: string
    icon?: IconName
    tone?: 'neutral' | 'danger' | 'warning' | 'success'
  }>(),
  { icon: 'info', tone: 'neutral' },
)
</script>

<template>
  <div class="flex flex-col items-center text-center">
    <span
      class="mb-5 grid size-16 place-items-center rounded-full text-3xl"
      :class="{
        'bg-primary-soft text-primary': tone === 'neutral',
        'bg-danger-soft text-danger': tone === 'danger',
        'bg-warning-soft text-warning': tone === 'warning',
        'bg-success-soft text-success': tone === 'success',
      }"
    >
      <Icon :name="icon" />
    </span>
    <h1 class="text-3xl font-bold sm:text-4xl">{{ title }}</h1>
    <p v-if="text" class="mt-3 max-w-md text-base text-muted">{{ text }}</p>
    <div v-if="$slots.default" class="mt-6 flex w-full max-w-sm flex-col gap-3">
      <slot />
    </div>
  </div>
</template>
