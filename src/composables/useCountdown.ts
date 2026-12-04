import { computed, getCurrentScope, onScopeDispose, ref } from 'vue'

/**
 * Обратный отсчёт в секундах (таймер повторной отправки OTP).
 * Считает по реальному времени, поэтому не «уплывает» при троттлинге вкладки в фоне.
 */
export function useCountdown(defaultSeconds: number) {
  const remaining = ref(0)
  let endsAt = 0
  let timer: ReturnType<typeof setInterval> | null = null

  const isRunning = computed(() => remaining.value > 0)

  function clearTimer() {
    if (timer !== null) {
      clearInterval(timer)
      timer = null
    }
  }

  function tick() {
    const left = Math.ceil((endsAt - Date.now()) / 1000)
    remaining.value = Math.max(0, left)
    if (remaining.value === 0) clearTimer()
  }

  function start(seconds: number = defaultSeconds) {
    clearTimer()
    if (seconds <= 0) {
      remaining.value = 0
      return
    }
    endsAt = Date.now() + seconds * 1000
    remaining.value = seconds
    timer = setInterval(tick, 250)
  }

  function reset() {
    clearTimer()
    remaining.value = 0
  }

  if (getCurrentScope()) onScopeDispose(clearTimer)

  return { remaining, isRunning, start, reset }
}
