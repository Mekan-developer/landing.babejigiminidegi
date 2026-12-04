import { describe, expect, it } from 'vitest'
import { parseReturnQuery, resolvePaymentOutcome } from '../paymentResult'

describe('parseReturnQuery', () => {
  it('разбирает status, payment_id и reason', () => {
    expect(
      parseReturnQuery({ status: 'failed', payment_id: '123', reason: 'server_error' }),
    ).toEqual({
      hintedStatus: 'failed',
      paymentId: 123,
      reason: 'server_error',
    })
  })

  it('неизвестный status → null, отсутствующий payment_id → null', () => {
    expect(parseReturnQuery({ status: 'hacked' })).toEqual({
      hintedStatus: null,
      paymentId: null,
      reason: null,
    })
  })

  it('невалидный payment_id отбрасывается', () => {
    expect(parseReturnQuery({ payment_id: 'abc' }).paymentId).toBeNull()
    expect(parseReturnQuery({ payment_id: '0' }).paymentId).toBeNull()
    expect(parseReturnQuery({ payment_id: '12; DROP' }).paymentId).toBeNull()
    expect(parseReturnQuery({ payment_id: '-5' }).paymentId).toBeNull()
  })

  it('массив значений: берётся первое', () => {
    expect(parseReturnQuery({ status: ['success', 'failed'], payment_id: ['9'] })).toMatchObject({
      hintedStatus: 'success',
      paymentId: 9,
    })
  })

  it('reason: только короткий технический код (защита от подмены текста)', () => {
    expect(parseReturnQuery({ reason: 'no_order_id' }).reason).toBe('no_order_id')
    expect(parseReturnQuery({ reason: '<script>alert(1)</script>' }).reason).toBeNull()
    expect(parseReturnQuery({ reason: 'Вам нужно позвонить на номер ...' }).reason).toBeNull()
  })
})

describe('resolvePaymentOutcome: итог только по ответу сервера', () => {
  it('success / pending / failed', () => {
    expect(resolvePaymentOutcome({ success: true, status: 'success' })).toBe('success')
    expect(resolvePaymentOutcome({ success: true, status: 'pending' })).toBe('pending')
    expect(resolvePaymentOutcome({ success: true, status: 'failed' })).toBe('failed')
  })

  it('expired и неизвестные значения → failed', () => {
    expect(resolvePaymentOutcome({ success: true, status: 'expired' })).toBe('failed')
    expect(resolvePaymentOutcome({ success: true, status: 'weird' as never })).toBe('failed')
  })

  it('success:false → failed', () => {
    expect(resolvePaymentOutcome({ success: false, status: 'success' })).toBe('failed')
  })

  it('?status=success в адресе ничего не решает: решает ответ сервера', () => {
    const query = parseReturnQuery({ status: 'success', payment_id: '1' })
    expect(query.hintedStatus).toBe('success')
    // сервер говорит «failed» → итог failed
    expect(resolvePaymentOutcome({ success: true, status: 'failed' })).toBe('failed')
    // сервер говорит «pending» → ждём, а не радуемся
    expect(resolvePaymentOutcome({ success: true, status: 'pending' })).toBe('pending')
  })
})
