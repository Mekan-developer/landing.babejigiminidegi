import { watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { appConfig } from '@/config/app.config'

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

/**
 * Обновляет title, description, Open Graph, robots и lang при смене страницы или языка.
 * Служебные страницы (вход, тарифы, промокод, результат) получают noindex.
 */
export function useDocumentMeta() {
  const route = useRoute()
  const { t, locale } = useI18n()

  watchEffect(() => {
    const brand = appConfig.brand.name
    const pageTitle = route.meta.titleKey ? t(route.meta.titleKey) : ''
    const title = pageTitle ? `${pageTitle} | ${brand}` : brand
    const description = t('meta.description')

    document.title = title
    document.documentElement.lang = locale.value

    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', brand)
    setMeta(
      'meta[property="og:locale"]',
      'property',
      'og:locale',
      locale.value === 'ru' ? 'ru_RU' : 'tk_TM',
    )
    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      route.meta.noindex ? 'noindex, nofollow' : 'index, follow',
    )
  })
}
