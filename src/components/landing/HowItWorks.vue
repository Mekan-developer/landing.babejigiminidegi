<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { appConfig } from '@/config/app.config'
import Card from '@/components/ui/Card.vue'
import Icon, { type IconName } from '@/components/ui/Icon.vue'

const { t } = useI18n()
const steps = appConfig.howItWorks
</script>

<template>
  <section class="container-page py-14 sm:py-20" aria-labelledby="how-title">
    <h2 id="how-title" class="mb-10 text-center text-3xl font-bold sm:text-4xl">
      {{ t('landing.stepsTitle') }}
    </h2>
    <ol class="grid gap-5 md:grid-cols-3">
      <li v-for="(step, index) in steps" :key="step.titleKey">
        <Card as="div" class="h-full">
          <div class="mb-5 flex items-center justify-between">
            <span
              class="grid size-12 place-items-center rounded-2xl bg-primary-soft text-2xl text-primary"
            >
              <Icon :name="step.icon as IconName" />
            </span>
            <span class="text-sm font-bold text-muted">
              {{ t('landing.stepLabel', { n: index + 1 }) }}
            </span>
          </div>
          <h3 class="text-xl font-bold">{{ t(step.titleKey) }}</h3>
          <p class="mt-2 text-muted">{{ t(step.textKey) }}</p>
        </Card>
      </li>
    </ol>
  </section>
</template>
