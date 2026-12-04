import { createI18n } from 'vue-i18n'
import { appConfig, type Locale } from '@/config/app.config'
import tk from '@/locales/tk.json'
import ru from '@/locales/ru.json'

const supported = appConfig.i18n.locales.map((l) => l.code) as Locale[]

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (supported as string[]).includes(value)
}

function readStoredLocale(): Locale {
  try {
    const stored = localStorage.getItem(appConfig.i18n.storageKey)
    if (isLocale(stored)) return stored
  } catch {
    /* localStorage недоступен */
  }
  return appConfig.i18n.defaultLocale
}

export const i18n = createI18n({
  legacy: false,
  locale: readStoredLocale(),
  fallbackLocale: appConfig.i18n.defaultLocale,
  messages: { tk, ru },
})

export function getLocale(): Locale {
  return i18n.global.locale.value as Locale
}

export function setLocale(locale: Locale): void {
  i18n.global.locale.value = locale
  try {
    localStorage.setItem(appConfig.i18n.storageKey, locale)
  } catch {
    /* ignore */
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale
  }
}
