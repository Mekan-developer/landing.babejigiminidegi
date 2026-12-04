import { describe, expect, it } from 'vitest'
import {
  applyPhoneMask,
  extractNationalDigits,
  formatPhoneDisplay,
  formatPhoneInput,
  isValidPhone,
  toApiPhone,
} from '../phone'

describe('phone utils', () => {
  it('extractNationalDigits: убирает всё лишнее и префикс 993', () => {
    expect(extractNationalDigits('62724494')).toBe('62724494')
    expect(extractNationalDigits('+993 62724494')).toBe('62724494')
    expect(extractNationalDigits('99362724494')).toBe('62724494')
    expect(extractNationalDigits('(62) 72-44-94')).toBe('62724494')
  })

  it('extractNationalDigits: не длиннее 8 цифр', () => {
    expect(extractNationalDigits('627244947890')).toBe('62724494')
  })

  it('applyPhoneMask: маска «########» (номер слитно), в том числе частично', () => {
    expect(applyPhoneMask('62724494')).toBe('62724494')
    expect(applyPhoneMask('627')).toBe('627')
    expect(applyPhoneMask('6')).toBe('6')
    expect(applyPhoneMask('')).toBe('')
  })

  it('formatPhoneInput: форматирует при вводе и вставке', () => {
    expect(formatPhoneInput('62724494')).toBe('62724494')
    expect(formatPhoneInput('+99362724494')).toBe('62724494')
    expect(formatPhoneInput('abc')).toBe('')
  })

  it('isValidPhone: 8 цифр и мобильный префикс 6 или 7', () => {
    expect(isValidPhone('62724494')).toBe(true)
    expect(isValidPhone('71 123456')).toBe(true)
    expect(isValidPhone('+993 65 000000')).toBe(true)
    expect(isValidPhone('61 12345')).toBe(false)
    expect(isValidPhone('12 123456')).toBe(false)
    expect(isValidPhone('')).toBe(false)
  })

  it('toApiPhone: формат +993XXXXXXXX', () => {
    expect(toApiPhone('62724494')).toBe('+99362724494')
    expect(toApiPhone('+993 62724494')).toBe('+99362724494')
  })

  it('formatPhoneDisplay: красивый вывод, неизвестный формат не ломается', () => {
    expect(formatPhoneDisplay('+99362724494')).toBe('+993 62724494')
    expect(formatPhoneDisplay(null)).toBe('')
    expect(formatPhoneDisplay('12345')).toBe('12345')
  })
})
