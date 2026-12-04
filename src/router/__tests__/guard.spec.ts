import { describe, expect, it } from 'vitest'
import { resolveGuard } from '../guard'

const route = (
  meta: Record<string, unknown>,
  fullPath = '/plans',
  query: Record<string, string> = {},
) => ({ meta, fullPath, query }) as never

describe('router guard', () => {
  it('закрытая страница без входа → /login с возвратом на исходный адрес', () => {
    expect(resolveGuard(route({ requiresAuth: true }, '/plans'), false)).toEqual({
      name: 'login',
      query: { redirect: '/plans' },
    })
  })

  it('возврат сохраняет query (например, результат оплаты)', () => {
    const fullPath = '/payment/result?status=success&payment_id=5'
    expect(resolveGuard(route({ requiresAuth: true }, fullPath), false)).toEqual({
      name: 'login',
      query: { redirect: fullPath },
    })
  })

  it('закрытая страница после входа открывается', () => {
    expect(resolveGuard(route({ requiresAuth: true }), true)).toBe(true)
  })

  it('открытая страница доступна всем', () => {
    expect(resolveGuard(route({}), false)).toBe(true)
    expect(resolveGuard(route({}), true)).toBe(true)
  })

  it('/login для вошедшего → на redirect или /plans', () => {
    expect(resolveGuard(route({ guestOnly: true }, '/login', { redirect: '/promo' }), true)).toBe(
      '/promo',
    )
    expect(resolveGuard(route({ guestOnly: true }, '/login'), true)).toBe('/plans')
  })

  it('/login не даёт увести пользователя на внешний адрес', () => {
    expect(
      resolveGuard(
        route({ guestOnly: true }, '/login', { redirect: 'https://evil.example' }),
        true,
      ),
    ).toBe('/plans')
  })
})
