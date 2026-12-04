<script setup lang="ts">
withDefaults(defineProps<{ label?: string; size?: 'sm' | 'md' | 'lg' }>(), { size: 'md' })
</script>

<template>
  <span role="status" class="inline-flex items-center justify-center">
    <svg
      class="animate-spin"
      :class="{ 'size-4': size === 'sm', 'size-6': size === 'md', 'size-10': size === 'lg' }"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
      />
    </svg>
    <span v-if="label" class="sr-only">{{ label }}</span>
  </span>
</template>
