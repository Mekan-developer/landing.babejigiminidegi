import { beforeEach, describe, expect, it, vi } from 'vitest'

const get = vi.fn()
const post = vi.fn()

// Мокаем axios-инстанс: проверяем пути, тела запросов и опции каждого эндпоинта
vi.mock('../http', () => ({
  http: { get: (...a: unknown[]) => get(...a), post: (...a: unknown[]) => post(...a) },
}))

import { refresh, requestOtp, verifyOtp } from '../auth.api'
import { fetchPaymentStatus, initiatePayment } from '../payment.api'
import { fetchPlans } from '../plans.api'
import { redeemPromo, validatePromo } from '../promo.api'
import { fetchProfile } from '../profile.api'

beforeEach(() => {
  get.mockReset()
  post.mockReset()
})

describe('auth.api', () => {
  it('requestOtp: POST /v2/auth/request-otp без токена', async () => {
    post.mockResolvedValue({ data: { success: true, delivery: 'sms', delivery_message: null } })
    const result = await requestOtp({ phone: '+99362724494' })
    expect(post).toHaveBeenCalledWith(
      '/v2/auth/request-otp',
      { phone: '+99362724494' },
      { skipAuth: true },
    )
    expect(result.delivery).toBe('sms')
  })

  it('verifyOtp: POST /v2/auth/verify-otp с withCredentials (чтобы принять cookie refresh_token)', async () => {
    post.mockResolvedValue({ data: { success: true, data: { token: 't' } } })
    await verifyOtp({ phone: '+99362724494', code: '123456' })
    expect(post).toHaveBeenCalledWith(
      '/v2/auth/verify-otp',
      { phone: '+99362724494', code: '123456' },
      { skipAuth: true, withCredentials: true },
    )
  })

  it('refresh: POST /refresh без тела, withCredentials, без токена', async () => {
    post.mockResolvedValue({ data: { success: true, data: { token: 'new' } } })
    const result = await refresh()
    expect(post).toHaveBeenCalledWith('/refresh', undefined, {
      skipAuth: true,
      withCredentials: true,
    })
    expect(result.data.token).toBe('new')
  })
})

describe('plans.api', () => {
  it('fetchPlans возвращает data.data', async () => {
    const plans = [{ id: 1, name_tm: 'a', name_ru: 'б', days: 30, price: '49.00', currency: 'TMT' }]
    get.mockResolvedValue({ data: { success: true, data: plans } })
    expect(await fetchPlans()).toEqual(plans)
    expect(get).toHaveBeenCalledWith('/subscription-plans')
  })

  it('fetchPlans: пустой ответ даёт []', async () => {
    get.mockResolvedValue({ data: { success: true } })
    expect(await fetchPlans()).toEqual([])
  })
})

describe('payment.api', () => {
  it('initiatePayment передаёт gateway, только если он задан', async () => {
    post.mockResolvedValue({ data: { success: true, payment_url: 'https://bank', payment_id: 5 } })
    await initiatePayment(3, 'mpi')
    expect(post).toHaveBeenLastCalledWith('/payment/initiate', { plan_id: 3, gateway: 'mpi' })
    await initiatePayment(3)
    expect(post).toHaveBeenLastCalledWith('/payment/initiate', { plan_id: 3 })
  })

  it('fetchPaymentStatus: GET /payment/{id}/status', async () => {
    get.mockResolvedValue({ data: { success: true, status: 'pending' } })
    const result = await fetchPaymentStatus(42)
    expect(get).toHaveBeenCalledWith('/payment/42/status')
    expect(result.status).toBe('pending')
  })
})

describe('promo.api', () => {
  it('validatePromo: plan_id добавляется только если передан', async () => {
    post.mockResolvedValue({ data: { success: true, data: { valid: true } } })
    await validatePromo('ABCD')
    expect(post).toHaveBeenLastCalledWith('/promo-codes/validate', { code: 'ABCD' })
    await validatePromo('ABCD', 7)
    expect(post).toHaveBeenLastCalledWith('/promo-codes/validate', { code: 'ABCD', plan_id: 7 })
  })

  it('redeemPromo: POST /promo-codes/redeem', async () => {
    post.mockResolvedValue({ data: { success: true, message: 'ok' } })
    const result = await redeemPromo('ABCD')
    expect(post).toHaveBeenCalledWith('/promo-codes/redeem', { code: 'ABCD' })
    expect(result.message).toBe('ok')
  })
})

describe('profile.api', () => {
  it('fetchProfile возвращает плоского пользователя из data', async () => {
    const user = { id: 1, phone: '+99362724494', subscription_status: 'active' }
    get.mockResolvedValue({ data: { success: true, data: user } })
    expect(await fetchProfile()).toEqual(user)
    expect(get).toHaveBeenCalledWith('/profile')
  })
})
