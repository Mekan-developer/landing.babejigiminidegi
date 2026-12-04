<script setup lang="ts">
withDefaults(
  defineProps<{
    as?: string
    /** Подсветка выбранной/главной карточки */
    highlighted?: boolean
    padded?: boolean
  }>(),
  { as: 'div', padded: true },
)
</script>

<template>
  <component
    :is="as"
    class="rounded-card bg-surface shadow-soft ring-1 ring-line"
    :class="[padded ? 'p-6 sm:p-8' : '', highlighted ? '!ring-2 !ring-primary' : '']"
  >
    <slot />
  </component>
</template>
