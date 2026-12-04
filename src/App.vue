<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useDocumentMeta } from '@/composables/useDocumentMeta'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import Button from '@/components/ui/Button.vue'
import ErrorState from '@/components/ui/ErrorState.vue'

const { t } = useI18n()
const router = useRouter()

useDocumentMeta()

// Страница ошибки: непойманная ошибка рендера или не загрузившийся чанк (например, после деплоя)
const fatalError = ref(false)

onErrorCaptured(() => {
  fatalError.value = true
  return false
})

router.onError(() => {
  fatalError.value = true
})

router.afterEach(() => {
  fatalError.value = false
})

function reload() {
  window.location.reload()
}
</script>

<template>
  <a
    href="#main"
    class="sr-only z-50 rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
  >
    {{ t('common.skipToContent') }}
  </a>
  <AppHeader />
  <main id="main" class="flex flex-1 flex-col" tabindex="-1">
    <div v-if="fatalError" class="container-page flex flex-1 items-center justify-center py-16">
      <ErrorState icon="alert" tone="danger" :title="t('fatal.title')" :text="t('fatal.text')">
        <Button size="lg" block @click="reload">{{ t('fatal.reload') }}</Button>
        <Button to="/" variant="secondary" block>{{ t('notFound.home') }}</Button>
      </ErrorState>
    </div>
    <RouterView v-else />
  </main>
  <AppFooter />
</template>
