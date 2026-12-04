<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Button from '@/components/ui/Button.vue'
import ErrorState from '@/components/ui/ErrorState.vue'

const { t } = useI18n()
</script>

<template>
  <div class="container-page flex flex-1 items-center justify-center py-16">
    <ErrorState
      class="animate-rise"
      icon="info"
      :title="t('notFound.title')"
      :text="t('notFound.text')"
    >
      <p class="font-display text-7xl font-bold text-primary" aria-hidden="true">404</p>
      <Button to="/" size="lg" block>{{ t('notFound.home') }}</Button>
    </ErrorState>
  </div>
</template>
