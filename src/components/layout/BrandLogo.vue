<script setup lang="ts">
import { appConfig } from '@/config/app.config'

const { name, logo, wordmark } = appConfig.brand

withDefaults(defineProps<{ size?: 'md' | 'lg' }>(), { size: 'md' })
</script>

<template>
  <span class="inline-flex items-center gap-1 sm:gap-2">
    <!-- Белая подложка: сам логотип нарисован на белом фоне -->
    <img
      :src="logo"
      alt=""
      width="192"
      height="192"
      class="shrink-0 rounded-xl bg-white"
      :class="size === 'lg' ? 'size-16' : 'size-9 sm:size-12'"
    />
    <img
      :src="wordmark"
      :alt="name"
      width="627"
      height="241"
      class="w-auto"
      :class="size === 'lg' ? 'h-14' : 'h-8 sm:h-10'"
    />
  </span>
</template>
