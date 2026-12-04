<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { appConfig, type Locale } from '@/config/app.config'
import Icon from '@/components/ui/Icon.vue'
import BrandLogo from './BrandLogo.vue'

const { t, locale } = useI18n()
const { support, social, legal, brand } = appConfig

const year = new Date().getFullYear()
const phoneHref = computed(() => `tel:${support.phone.replace(/[^\d+]/g, '')}`)
const isExternal = (url: string) => /^https?:\/\//.test(url)
</script>

<template>
  <footer class="pb-safe mt-auto border-t border-line bg-surface-2">
    <div class="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
      <div class="lg:col-span-2">
        <BrandLogo size="lg" />
        <p class="mt-2 max-w-sm text-muted">{{ brand.tagline[locale as Locale] }}</p>
      </div>

      <div>
        <h2 class="mb-3 font-sans text-sm font-bold uppercase tracking-wider text-muted">
          {{ t('footer.contacts') }}
        </h2>
        <ul class="space-y-2">
          <li v-if="support.phone">
            <a
              :href="phoneHref"
              class="inline-flex min-h-9 items-center gap-2 font-medium hover:text-primary"
            >
              <Icon name="phone" class="size-4" />
              {{ support.phone }}
            </a>
          </li>
          <li v-if="support.telegram">
            <a
              :href="support.telegram"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-9 items-center gap-2 font-medium hover:text-primary"
            >
              <Icon name="send" class="size-4" />
              {{ t('footer.telegram') }}
            </a>
          </li>
          <li v-if="support.email">
            <a
              :href="`mailto:${support.email}`"
              class="inline-flex min-h-9 items-center gap-2 font-medium hover:text-primary"
            >
              <Icon name="mail" class="size-4" />
              {{ support.email }}
            </a>
          </li>
          <li v-if="social.instagram">
            <a
              :href="social.instagram"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-9 items-center gap-2 font-medium hover:text-primary"
            >
              <Icon name="heart" class="size-4" />
              Instagram
            </a>
          </li>
        </ul>
      </div>

      <div v-if="legal.offerUrl || legal.privacyUrl">
        <h2 class="mb-3 font-sans text-sm font-bold uppercase tracking-wider text-muted">
          {{ t('footer.legal') }}
        </h2>
        <ul class="space-y-2">
          <li
            v-for="item in [
              { url: legal.offerUrl, label: t('footer.offer') },
              { url: legal.privacyUrl, label: t('footer.privacy') },
            ]"
            :key="item.label"
          >
            <template v-if="item.url">
              <a
                v-if="isExternal(item.url)"
                :href="item.url"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-9 items-center font-medium hover:text-primary"
              >
                {{ item.label }}
              </a>
              <RouterLink
                v-else
                :to="item.url"
                class="inline-flex min-h-9 items-center font-medium hover:text-primary"
              >
                {{ item.label }}
              </RouterLink>
            </template>
          </li>
        </ul>
      </div>
    </div>
    <div class="border-t border-line">
      <p class="container-page py-5 text-sm text-muted">
        {{ t('footer.rights', { year, brand: brand.name }) }}
      </p>
    </div>
  </footer>
</template>
