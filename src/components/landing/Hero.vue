<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import Button from '@/components/ui/Button.vue'
import Icon from '@/components/ui/Icon.vue'

const { t } = useI18n()
const auth = useAuthStore()
</script>

<template>
  <section class="relative isolate overflow-hidden">
    <!-- Мягкие декоративные пятна -->
    <div
      class="pointer-events-none absolute -right-24 -top-24 -z-10 size-96 rounded-full bg-primary-soft blur-3xl"
      aria-hidden="true"
    />
    <div
      class="pointer-events-none absolute -bottom-32 -left-24 -z-10 size-80 rounded-full bg-info-soft blur-3xl"
      aria-hidden="true"
    />

    <div class="container-page animate-rise py-14 sm:py-20 lg:py-28">
      <div class="mx-auto max-w-2xl text-center">
        <p
          class="mx-auto mb-5 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-bold text-primary"
        >
          <Icon name="heart" class="size-4" />
          {{ t('landing.hero.badge') }}
        </p>
        <h1 class="text-balance text-4xl font-bold sm:text-5xl lg:text-6xl">
          {{ t('landing.hero.title') }}
        </h1>
        <p class="mx-auto mt-5 max-w-xl text-pretty text-lg text-muted">
          {{ t('landing.hero.subtitle') }}
        </p>

        <div
          class="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
        >
          <Button to="/plans" size="lg">
            {{ auth.isAuthenticated ? t('landing.hero.ctaAuthed') : t('landing.hero.ctaGuest') }}
            <Icon name="arrow" />
          </Button>
          <Button to="/promo" size="lg" variant="secondary">
            <Icon name="gift" />
            {{ t('landing.hero.ctaPromo') }}
          </Button>
        </div>

        <p class="mt-6 inline-flex items-center gap-2 text-sm text-muted">
          <Icon name="shield" class="size-4 text-success" />
          {{ t('landing.hero.note') }}
        </p>
      </div>
    </div>
  </section>
</template>
