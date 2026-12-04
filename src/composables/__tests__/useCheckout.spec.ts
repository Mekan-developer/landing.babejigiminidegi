import { createPinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SubscriptionPlan } from '@/api/types'
import { i18n } from '@/i18n'
import { withSetup } from '@/test/helpers'

const initiatePayment = vi.hoisted(() => vi.fn())
vi.mock('@/api/payment.api', () => ({ initiatePayment, fetchPaymentStatus: vi.fn() }))

import { isSafePaymentUrl, useCheckout } from '../useCheckout'
import { normalizePromoCode } from '../usePromo'

const plan: SubscriptionPlan = {
  id: 3,
  name_tm: 'Aý',
  name_ru: 'Месяц',
  days: 30,
  price: '49.00',
  currency: 'TMT',
}

const setup = (navigate: (url: string) => void) =>
  withSetup(() => useCheckout(navigate), [createPinia(), i18n])

beforeEach(() => {
  initiatePayment.mockReset()
})

describe('useCheckout', () => {
  it('выбор тарифа открывает подтверждение, отмена закрывает', async () => {
    const checkout = await setup(vi.fn())
    expect(checkout.confirmOpen.value).toBe(false)
    checkout.select(plan)
    expect(checkout.confirmOpen.value).toBe(true)
    checkout.cancel()
    expect(checkout.confirmOpen.value).toBe(false)
  })

  it('confirm: инициирует платёж с банком по умолчанию и делает полный редирект', async () => {
    initiatePayment.mockResolvedValue({
      success: true,
      payment_url: 'https://bank.example/pay',
      payment_id: 9,
    })
    const navigate = vi.fn()
    const checkout = await setup(navigate)
    checkout.select(plan)
    await checkout.confirm()

    expect(initiatePayment).toHaveBeenCalledWith(3, 'mpi')
    expect(navigate).toHaveBeenCalledWith('https://bank.example/pay')
    // остаёмся в loading: страница уходит к банку, повторно нажать нельзя
    expect(checkout.loading.value).toBe(true)
    expect(checkout.redirecting.value).toBe(true)
  })

  it('confirm: передаёт на сервер выбранный банк', async () => {
    initiatePayment.mockResolvedValue({
      success: true,
      payment_url: 'https://bank.example',
      payment_id: 1,
    })
    const checkout = await setup(vi.fn())
    checkout.select(plan)
    checkout.selectGateway('rysgal')
    await checkout.confirm()

    expect(initiatePayment).toHaveBeenCalledWith(3, 'rysgal')
    // пока идёт переход в банк, сменить банк нельзя
    checkout.selectGateway('senagat')
    expect(checkout.gateway.value).toBe('rysgal')
  })

  it('защита от двойного нажатия: второй confirm не создаёт второй платёж', async () => {
    let resolve!: (v: unknown) => void
    initiatePayment.mockImplementation(() => new Promise((r) => (resolve = r)))
    const checkout = await setup(vi.fn())
    checkout.select(plan)

    const first = checkout.confirm()
    const second = checkout.confirm()
    resolve({ success: true, payment_url: 'https://bank.example', payment_id: 1 })
    await Promise.all([first, second])

    expect(initiatePayment).toHaveBeenCalledTimes(1)
  })

  it('ошибка 422: показывает message сервера, кнопка снова доступна, редиректа нет', async () => {
    const { AxiosError } = await import('axios')
    initiatePayment.mockRejectedValue(
      new AxiosError('x', '422', undefined, null, {
        status: 422,
        data: { success: false, message: 'Шлюз недоступен' },
        statusText: '',
        headers: {},
        config: { headers: {} } as never,
      }),
    )
    const navigate = vi.fn()
    const checkout = await setup(navigate)
    checkout.select(plan)
    await checkout.confirm()

    expect(checkout.errorMessage.value).toBe('Шлюз недоступен')
    expect(checkout.loading.value).toBe(false)
    expect(navigate).not.toHaveBeenCalled()
  })

  it('небезопасный payment_url отвергается', async () => {
    initiatePayment.mockResolvedValue({
      success: true,
      payment_url: 'javascript:alert(1)',
      payment_id: 1,
    })
    const navigate = vi.fn()
    const checkout = await setup(navigate)
    checkout.select(plan)
    await checkout.confirm()
    expect(navigate).not.toHaveBeenCalled()
    expect(checkout.error.value).not.toBeNull()
  })
})

describe('isSafePaymentUrl', () => {
  it('принимает только http(s)', () => {
    expect(isSafePaymentUrl('https://bank.example/pay?id=1')).toBe(true)
    expect(isSafePaymentUrl('javascript:alert(1)')).toBe(false)
    expect(isSafePaymentUrl('data:text/html,hi')).toBe(false)
    expect(isSafePaymentUrl('/relative')).toBe(false)
    expect(isSafePaymentUrl(undefined)).toBe(false)
  })
})

describe('normalizePromoCode', () => {
  it('trim, верхний регистр, не длиннее 8 символов', () => {
    expect(normalizePromoCode('  ab cd  ')).toBe('ABCD')
    expect(normalizePromoCode('abcdefghijk')).toBe('ABCDEFGH')
    expect(normalizePromoCode('')).toBe('')
  })
})
