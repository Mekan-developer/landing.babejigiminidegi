<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { appConfig } from '@/config/app.config'
import Icon from '@/components/ui/Icon.vue'

const { t } = useI18n()
const items = appConfig.faq
</script>

<template>
  <section class="container-page py-14 sm:py-20" aria-labelledby="faq-title">
    <h2 id="faq-title" class="mb-10 text-center text-3xl font-bold sm:text-4xl">
      {{ t('landing.faq.title') }}
    </h2>
    <div class="mx-auto max-w-3xl space-y-3">
      <!-- Нативные details/summary: доступны с клавиатуры и скринридерами без JS -->
      <details
        v-for="item in items"
        :key="item.questionKey"
        class="group rounded-card bg-surface shadow-soft ring-1 ring-line"
      >
        <summary
          class="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-card px-5 py-4 text-left text-base font-semibold sm:px-6 [&::-webkit-details-marker]:hidden"
        >
          {{ t(item.questionKey) }}
          <Icon
            name="chevron"
            class="size-5 text-muted transition-transform duration-200 group-open:rotate-180"
          />
        </summary>
        <p class="px-5 pb-5 text-muted sm:px-6">{{ t(item.answerKey) }}</p>
      </details>
    </div>
  </section>
</template>
