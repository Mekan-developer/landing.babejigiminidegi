<script setup lang="ts">
export type IconName =
  | 'phone'
  | 'card'
  | 'open'
  | 'check'
  | 'alert'
  | 'info'
  | 'x'
  | 'logout'
  | 'gift'
  | 'chevron'
  | 'clock'
  | 'shield'
  | 'heart'
  | 'send'
  | 'mail'
  | 'arrow'

defineProps<{ name: IconName }>()

const paths: Record<IconName, string> = {
  phone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm5 17.25h.01',
  card: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 3h18M7 15h3',
  open: 'M14 3h7v7m0-7L10 14M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  alert:
    'M12 8v5m0 3.5h.01M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z',
  info: 'M12 11v6m0-9.5h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  x: 'M6 6l12 12M18 6 6 18',
  logout: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3',
  gift: 'M20 12v9H4v-9m-1-4h18v4H3V8Zm9 0v13m0-13H8a2.500 2.500 0 1 1 0-5c2.500 0 4 5 4 5Zm0 0h4a2.500 2.500 0 1 0 0-5c-2.500 0-4 5-4 5Z',
  chevron: 'm6 9 6 6 6-6',
  clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  shield:
    'M12 3 4.500 6v5.500c0 4.500 3.200 8.200 7.500 9.500 4.300-1.300 7.500-5 7.500-9.500V6L12 3Zm-3 9 2.200 2.200L15 10.500',
  heart:
    'M12 20.500S4 15.800 4 9.800C4 7 6.100 5 8.500 5c1.500 0 2.800.8 3.500 2 .7-1.200 2-2 3.500-2C17.900 5 20 7 20 9.800c0 6-8 10.700-8 10.700Z',
  send: 'm21 3-9.500 18-2.500-7.500L1.500 11 21 3Zm-12 10.500L21 3',
  mail: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 .5 9 6.500 9-6.500',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
}
</script>

<template>
  <svg
    class="inline-block size-[1.25em] shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="paths[name]" />
  </svg>
</template>
