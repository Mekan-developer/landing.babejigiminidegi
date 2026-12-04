<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { appConfig, type Locale } from '@/config/app.config'
import { setLocale } from '@/i18n'

const { t, locale } = useI18n()

function choose(code: Locale) {
  if (code !== locale.value) setLocale(code)
}
</script>

<template>
  <div
    role="group"
    :aria-label="t('common.language')"
    class="inline-flex rounded-full bg-surface-2 p-1 ring-1 ring-line"
  >
    <button
      v-for="item in appConfig.i18n.locales"
      :key="item.code"
      type="button"
      class="min-h-9 min-w-11 rounded-full px-3 text-sm font-bold transition"
      :class="
        locale === item.code
          ? 'bg-primary text-on-primary shadow-soft'
          : 'text-muted hover:text-ink'
      "
      :aria-pressed="locale === item.code"
      :lang="item.code"
      @click="choose(item.code)"
    >
      {{ item.label }}
    </button>
  </div>
</template>
