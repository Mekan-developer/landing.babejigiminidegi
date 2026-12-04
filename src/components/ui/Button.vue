<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import Spinner from './Spinner.vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
    size?: 'md' | 'lg'
    loading?: boolean
    disabled?: boolean
    block?: boolean
    type?: 'button' | 'submit' | 'reset'
    /** Если передан, кнопка рендерится как ссылка роутера */
    to?: RouteLocationRaw
  }>(),
  { variant: 'primary', size: 'md', type: 'button' },
)

const isLink = computed(() => props.to !== undefined && !props.disabled && !props.loading)
const inactive = computed(() => props.disabled || props.loading)

const classes = computed(() => [
  'inline-flex select-none items-center justify-center gap-2 rounded-control font-semibold',
  'transition duration-200 ease-out active:scale-[0.98]',
  'disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60',
  props.size === 'lg' ? 'min-h-14 px-7 text-lg' : 'min-h-12 px-5 text-base',
  props.block ? 'w-full' : '',
  {
    primary:
      'bg-primary text-on-primary shadow-soft hover:bg-primary-hover hover:shadow-lift disabled:hover:bg-primary',
    secondary: 'bg-surface text-ink ring-1 ring-line hover:bg-surface-2',
    ghost: 'bg-transparent text-primary hover:bg-primary-soft',
    danger: 'bg-danger text-on-primary hover:opacity-90',
  }[props.variant],
])
</script>

<template>
  <RouterLink v-if="isLink" :to="to!" :class="classes">
    <slot />
  </RouterLink>
  <button
    v-else
    :type="type"
    :class="classes"
    :disabled="inactive"
    :aria-busy="loading || undefined"
  >
    <Spinner v-if="loading" size="sm" />
    <slot />
  </button>
</template>
