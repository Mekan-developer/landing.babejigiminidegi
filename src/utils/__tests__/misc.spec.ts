import { describe, expect, it } from 'vitest'
import { formatDate, parseServerDate } from '../date'
import { planName } from '../plan'
import { safeRedirectPath } from '../redirect'

const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']

describe('date utils', () => {
  it('разбирает формат «Y-m-d H:i:s» и ISO', () => {
    expect(parseServerDate('2026-07-15 10:30:00')?.getFullYear()).toBe(2026)
    expect(parseServerDate('2026-07-15T10:30:00.000000Z')).toBeInstanceOf(Date)
  })

  it('пустое и битое значение → null', () => {
    expect(parseServerDate(null)).toBeNull()
    expect(parseServerDate('not a date')).toBeNull()
  })

  it('formatDate использует названия месяцев из локали', () => {
    expect(formatDate('2026-07-15 12:00:00', MONTHS)).toBe('15 июл 2026')
    expect(formatDate(null, MONTHS)).toBe('')
  })
})

describe('planName', () => {
  const plan = { name_tm: 'Aý', name_ru: 'Месяц' }
  it('по языку', () => {
    expect(planName(plan, 'tk')).toBe('Aý')
    expect(planName(plan, 'ru')).toBe('Месяц')
  })
  it('если для языка пусто: берёт другой', () => {
    expect(planName({ name_tm: '', name_ru: 'Месяц' }, 'tk')).toBe('Месяц')
  })
})

describe('safeRedirectPath', () => {
  it('пропускает внутренние пути с query', () => {
    expect(safeRedirectPath('/payment/result?status=success&payment_id=1')).toBe(
      '/payment/result?status=success&payment_id=1',
    )
  })

  it('блокирует внешние адреса и протокол-относительные ссылки', () => {
    expect(safeRedirectPath('https://evil.example')).toBe('/plans')
    expect(safeRedirectPath('//evil.example')).toBe('/plans')
    expect(safeRedirectPath('/\\evil.example')).toBe('/plans')
    expect(safeRedirectPath('javascript:alert(1)')).toBe('/plans')
  })

  it('не возвращает на /login и принимает fallback', () => {
    expect(safeRedirectPath('/login?redirect=/plans')).toBe('/plans')
    expect(safeRedirectPath(undefined, '/')).toBe('/')
  })
})
