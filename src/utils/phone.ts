import { appConfig } from '@/config/app.config'

const { prefix, digits: NATIONAL_LENGTH, mask } = appConfig.phone
const COUNTRY_CODE = prefix.replace(/\D/g, '')

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

/**
 * Достаёт национальную часть номера (до 8 цифр) из любого ввода:
 * «62724494», «+993 62724494», «99362724494», «062724494» и т. д.
 */
export function extractNationalDigits(raw: string): string {
  let digits = onlyDigits(raw)
  if (digits.startsWith(COUNTRY_CODE) && digits.length > NATIONAL_LENGTH) {
    digits = digits.slice(COUNTRY_CODE.length)
  }
  return digits.slice(0, NATIONAL_LENGTH)
}

/** Применяет маску из конфига («########») к цифрам. Недозаполненный номер форматируется частично. */
export function applyPhoneMask(nationalDigits: string): string {
  let result = ''
  let index = 0
  for (const char of mask) {
    if (index >= nationalDigits.length) break
    if (char === '#') {
      result += nationalDigits[index]
      index += 1
    } else {
      result += char
    }
  }
  return result.trimEnd()
}

/** Значение поля ввода → отформатированная строка. */
export function formatPhoneInput(raw: string): string {
  return applyPhoneMask(extractNationalDigits(raw))
}

/**
 * Валидный мобильный номер Туркменистана: 8 цифр, начинается с 6 или 7.
 * Сервер дополнительно нормализует номер, но SMS на городской номер не уйдёт.
 */
export function isValidPhone(raw: string): boolean {
  const national = extractNationalDigits(raw)
  return national.length === NATIONAL_LENGTH && /^[67]/.test(national)
}

/** «62724494» → «+99362724494» (формат для API). */
export function toApiPhone(raw: string): string {
  return `${prefix}${extractNationalDigits(raw)}`
}

/** «+99362724494» → «+993 62724494» (для отображения). Неизвестный формат возвращается как есть. */
export function formatPhoneDisplay(phone: string | null | undefined): string {
  if (!phone) return ''
  const national = extractNationalDigits(phone)
  if (national.length !== NATIONAL_LENGTH) return phone
  return `${prefix} ${applyPhoneMask(national)}`
}
