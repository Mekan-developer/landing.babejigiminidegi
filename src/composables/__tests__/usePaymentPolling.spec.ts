import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PaymentStatus, PaymentStatusResponse } from '@/api/types'
import { usePaymentPolling } from '../usePaymentPolling'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

const reply = (
  status: PaymentStatus,
  extra: Partial<PaymentStatusResponse> = {},
): PaymentStatusResponse => ({
  success: true,
  status,
  ...extra,
})

function httpError(status: number | null) {
  const config = { headers: {} } as InternalAxiosRequestConfig
  const response =
    status === null
      ? undefined
      : { status, data: { success: false }, statusText: '', headers: {}, config }
  return new AxiosError('x', undefined, config, null, response)
}

const INTERVAL = 3000

function setup(fetchStatus: (id: number) => Promise<PaymentStatusResponse>, maxAttempts = 10) {
  return usePaymentPolling({ fetchStatus, intervalMs: INTERVAL, maxAttempts })
}

describe('usePaymentPolling', () => {
  it('сразу успех: один запрос, фаза success, message доступен', async () => {
    const fetchStatus = vi.fn().mockResolvedValue(reply('success', { message: 'Спасибо' }))
    const polling = setup(fetchStatus)
    await polling.start(5)

    expect(fetchStatus).toHaveBeenCalledTimes(1)
    expect(fetchStatus).toHaveBeenCalledWith(5)
    expect(polling.phase.value).toBe('success')
    expect(polling.response.value?.message).toBe('Спасибо')
  })

  it('pending → опрашивает с интервалом из настроек до успеха', async () => {
    const fetchStatus = vi
      .fn()
      .mockResolvedValueOnce(reply('pending'))
      .mockResolvedValueOnce(reply('pending'))
      .mockResolvedValueOnce(reply('success'))
    const polling = setup(fetchStatus)
    await polling.start(1)
    expect(polling.phase.value).toBe('checking')

    await vi.advanceTimersByTimeAsync(INTERVAL - 1)
    expect(fetchStatus).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(fetchStatus).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(INTERVAL)
    expect(fetchStatus).toHaveBeenCalledTimes(3)
    expect(polling.phase.value).toBe('success')
  })

  it('после maxAttempts pending → фаза timeout и больше запросов нет', async () => {
    const fetchStatus = vi.fn().mockResolvedValue(reply('pending'))
    const polling = setup(fetchStatus, 4)
    await polling.start(1)
    await vi.advanceTimersByTimeAsync(INTERVAL * 10)

    expect(fetchStatus).toHaveBeenCalledTimes(4)
    expect(polling.phase.value).toBe('timeout')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('«Проверить снова» (повторный start) запускает новую серию попыток', async () => {
    const fetchStatus = vi.fn().mockResolvedValue(reply('pending'))
    const polling = setup(fetchStatus, 2)
    await polling.start(1)
    await vi.advanceTimersByTimeAsync(INTERVAL)
    expect(polling.phase.value).toBe('timeout')

    fetchStatus.mockResolvedValue(reply('success'))
    await polling.start(1)
    expect(polling.phase.value).toBe('success')
    expect(polling.attempts.value).toBe(1)
  })

  it('failed и expired считаются неуспехом', async () => {
    for (const status of ['failed', 'expired'] as const) {
      const polling = setup(vi.fn().mockResolvedValue(reply(status)))
      await polling.start(1)
      expect(polling.phase.value).toBe('failed')
    }
  })

  it('success:false в теле — это отказ, даже если status выглядит нормально', async () => {
    const polling = setup(vi.fn().mockResolvedValue({ success: false, status: 'success' }))
    await polling.start(1)
    expect(polling.phase.value).toBe('failed')
  })

  it('сетевая ошибка → фаза error, затем повтор может завершиться успехом', async () => {
    const fetchStatus = vi
      .fn()
      .mockRejectedValueOnce(httpError(null))
      .mockResolvedValueOnce(reply('success'))
    const polling = setup(fetchStatus)
    await polling.start(1)
    expect(polling.phase.value).toBe('error')
    expect(polling.error.value?.kind).toBe('network')

    await polling.start(1)
    expect(polling.phase.value).toBe('success')
    expect(polling.error.value).toBeNull()
  })

  it('404 (чужой/несуществующий платёж) → failed, а не бесконечные повторы', async () => {
    const polling = setup(vi.fn().mockRejectedValue(httpError(404)))
    await polling.start(999)
    expect(polling.phase.value).toBe('failed')
  })

  it('stop() отменяет запланированный опрос', async () => {
    const fetchStatus = vi.fn().mockResolvedValue(reply('pending'))
    const polling = setup(fetchStatus)
    await polling.start(1)
    polling.stop()
    await vi.advanceTimersByTimeAsync(INTERVAL * 5)
    expect(fetchStatus).toHaveBeenCalledTimes(1)
  })

  it('ответ устаревшего запроса игнорируется после stop()', async () => {
    let resolveFirst!: (value: PaymentStatusResponse) => void
    const fetchStatus = vi
      .fn()
      .mockImplementationOnce(() => new Promise<PaymentStatusResponse>((r) => (resolveFirst = r)))
    const polling = setup(fetchStatus)
    const run = polling.start(1)
    polling.stop()
    resolveFirst(reply('success'))
    await run
    expect(polling.phase.value).toBe('checking')
  })
})
