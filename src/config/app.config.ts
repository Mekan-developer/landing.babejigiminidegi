/**
 * Единственное место для всех изменяемых данных сайта.
 * Тексты интерфейса лежат в src/locales, здесь — только значения и ключи i18n.
 */

export type Locale = 'tk' | 'ru'
export type PaymentGateway = 'mpi' | 'rysgal' | 'senagat'

export const appConfig = {
  brand: {
    name: 'Balam Care',
    /** Значок и надпись с названием (файлы лежат в public/assets/icon). */
    logo: '/assets/icon/logo-mark.png',
    wordmark: '/assets/icon/wordmark.png',
    /** Слоган по языкам (показывается в hero и в meta description). */
    tagline: {
      tk: 'Eneler üçin ynamdar maglumat we goldaw',
      ru: 'Надёжные знания и поддержка для мам',
    } satisfies Record<Locale, string>,
  },

  /** ЗАМЕНИТЬ на реальные контакты. Пустое значение скрывает пункт в футере. */
  support: {
    phone: '+993 71 190774',
    telegram: '',
    email: 'mekan.developer@gmail.com',
  },

  /** Ссылки на соцсети. Пустое значение скрывает пункт. */
  social: {
    instagram: '',
  },

  /** ЗАМЕНИТЬ на реальные ссылки (абсолютные или пути сайта). Пустое значение скрывает пункт. */
  legal: {
    offerUrl: '',
    privacyUrl: '',
  },

  otp: {
    /** Должно совпадать с OTP_LENGTH на сервере, иначе код не пройдёт проверку. */
    length: 4,
    /** Через сколько секунд можно запросить код повторно. */
    resendSeconds: 60,
  },

  paymentPolling: {
    intervalMs: 3000,
    maxAttempts: 10,
  },

  /**
   * Банки, которые можно выбрать при оплате (по порядку). Названия — в src/locales (plans.bank.*).
   * Чтобы скрыть банк, уберите его из списка.
   */
  paymentGateways: ['mpi', 'rysgal', 'senagat'] as PaymentGateway[],

  /** Банк, выбранный по умолчанию. */
  defaultGateway: 'mpi' as PaymentGateway,

  i18n: {
    defaultLocale: 'tk' as Locale,
    locales: [
      { code: 'tk', label: 'TM' },
      { code: 'ru', label: 'RU' },
    ],
    storageKey: 'em_locale',
  },

  phone: {
    prefix: '+993',
    /** Количество цифр национальной части номера. */
    digits: 8,
    /** Маска ввода: «#» — цифра. */
    mask: '########',
    placeholder: '62724494',
  },

  promo: {
    maxLength: 8,
  },

  /** Ключи i18n для блока «Как это работает» (по порядку). */
  howItWorks: [
    { icon: 'phone', titleKey: 'landing.steps.login.title', textKey: 'landing.steps.login.text' },
    { icon: 'card', titleKey: 'landing.steps.pay.title', textKey: 'landing.steps.pay.text' },
    { icon: 'open', titleKey: 'landing.steps.open.title', textKey: 'landing.steps.open.text' },
  ],

  /** Ключи i18n для FAQ (по порядку). */
  faq: [
    { questionKey: 'landing.faq.q1.q', answerKey: 'landing.faq.q1.a' },
    { questionKey: 'landing.faq.q2.q', answerKey: 'landing.faq.q2.a' },
    { questionKey: 'landing.faq.q3.q', answerKey: 'landing.faq.q3.a' },
    { questionKey: 'landing.faq.q4.q', answerKey: 'landing.faq.q4.a' },
  ],

  storage: {
    tokenKey: 'em_token',
    userKey: 'em_user',
  },

  http: {
    timeoutMs: 20000,
  },
} as const

export type AppConfig = typeof appConfig
