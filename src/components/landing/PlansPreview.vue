<script setup lang="ts">
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { usePlansStore } from '@/stores/plans'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import Icon from '@/components/ui/Icon.vue'
import PlansGrid from './PlansGrid.vue'

const { t } = useI18n()
const auth = useAuthStore()
const plans = usePlansStore()

// GET /subscription-plans на сервере требует вход, поэтому гостю цены не запрашиваем
onMounted(() => {
  if (auth.isAuthenticated) void plans.load()
})
</script>

<template>
  <section class="bg-surface-2/60 py-14 sm:py-20" aria-labelledby="plans-preview-title">
    <div class="container-page">
      <div class="mb-10 text-center">
        <h2 id="plans-preview-title" class="text-3xl font-bold sm:text-4xl">
          {{ t('landing.plansPreview.title') }}
        </h2>
        <p class="mt-3 text-muted">{{ t('landing.plansPreview.subtitle') }}</p>
      </div>

      <template v-if="auth.isAuthenticated">
        <PlansGrid
          :status="plans.status"
          :plans="plans.items"
          :error="plans.error"
          :error-title="t('landing.plansPreview.error')"
          :empty-text="t('landing.plansPreview.empty')"
          @retry="plans.load(true)"
        />
        <div class="mt-8 text-center">
          <Button to="/plans" size="lg">
            {{ t('landing.plansPreview.cta') }}
            <Icon name="arrow" />
          </Button>
        </div>
      </template>

      <Card v-else class="mx-auto max-w-xl text-center">
        <span
          class="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-primary-soft text-2xl text-primary"
        >
          <Icon name="card" />
        </span>
        <h3 class="text-2xl font-bold">{{ t('landing.plansPreview.guestTitle') }}</h3>
        <p class="mt-2 text-muted">{{ t('landing.plansPreview.guestText') }}</p>
        <Button to="/plans" size="lg" class="mt-6">
          {{ t('landing.plansPreview.guestCta') }}
        </Button>
      </Card>
    </div>
  </section>
</template>
