import { describe, expect, it } from 'vitest'
import { formatAmount, formatPrice } from '../price'

const NBSP = ' '

describe('price utils', () => {
  it('целые суммы без копеек (цена приходит строкой «49.00»)', () => {
    expect(formatAmount('49.00')).toBe('49')
    expect(formatAmount(120)).toBe('120')
  })

  it('дробные суммы с двумя знаками и запятой', () => {
    expect(formatAmount('49.50')).toBe('49,50')
    expect(formatAmount(9.9)).toBe('9,90')
  })

  it('разделитель разрядов: неразрывный пробел', () => {
    expect(formatAmount('1234.00')).toBe(`1${NBSP}234`)
    expect(formatAmount('1234567.5')).toBe(`1${NBSP}234${NBSP}567,50`)
  })

  it('formatPrice добавляет валюту', () => {
    expect(formatPrice('49.00', 'TMT')).toBe(`49${NBSP}TMT`)
  })

  it('мусор не превращается в NaN', () => {
    expect(formatAmount('abc')).toBe('abc')
  })
})
