import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCountdown } from '../useCountdown'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('useCountdown', () => {
  it('до старта не запущен', () => {
    const { remaining, isRunning } = useCountdown(60)
    expect(remaining.value).toBe(0)
    expect(isRunning.value).toBe(false)
  })

  it('start() запускает отсчёт с секунд по умолчанию', () => {
    const { remaining, isRunning, start } = useCountdown(60)
    start()
    expect(remaining.value).toBe(60)
    expect(isRunning.value).toBe(true)
  })

  it('уменьшается со временем и останавливается на нуле', () => {
    const { remaining, isRunning, start } = useCountdown(3)
    start()
    vi.advanceTimersByTime(1000)
    expect(remaining.value).toBe(2)
    vi.advanceTimersByTime(2000)
    expect(remaining.value).toBe(0)
    expect(isRunning.value).toBe(false)
    // таймер остановлен: дальше ничего не происходит
    expect(vi.getTimerCount()).toBe(0)
  })

  it('start(n) принимает своё значение (например, Retry-After при 429)', () => {
    const { remaining, start } = useCountdown(60)
    start(15)
    expect(remaining.value).toBe(15)
  })

  it('повторный start() перезапускает отсчёт без дублирования таймеров', () => {
    const { remaining, start } = useCountdown(10)
    start()
    vi.advanceTimersByTime(4000)
    start()
    expect(remaining.value).toBe(10)
    expect(vi.getTimerCount()).toBe(1)
  })

  it('reset() останавливает и обнуляет', () => {
    const { remaining, isRunning, start, reset } = useCountdown(10)
    start()
    reset()
    expect(remaining.value).toBe(0)
    expect(isRunning.value).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('start(0) не запускает таймер', () => {
    const { isRunning, start } = useCountdown(10)
    start(0)
    expect(isRunning.value).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })
})
