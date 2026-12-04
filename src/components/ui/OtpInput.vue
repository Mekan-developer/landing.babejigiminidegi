<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    length?: number
    label: string
    disabled?: boolean
    error?: boolean
    autofocus?: boolean
  }>(),
  { length: 6, autofocus: true },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  /** Код введён полностью (вручную, вставкой или автозаполнением из SMS) */
  complete: [value: string]
}>()

const id = useId()
const inputRef = ref<HTMLInputElement | null>(null)
const focused = ref(false)

const cells = computed(() =>
  Array.from({ length: props.length }, (_, i) => props.modelValue[i] ?? ''),
)
const activeIndex = computed(() => Math.min(props.modelValue.length, props.length - 1))

function sanitize(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, props.length)
}

function onInput(event: Event) {
  const el = event.target as HTMLInputElement
  const value = sanitize(el.value)
  // Принудительно синхронизируем DOM: иначе нецифровые символы остались бы в поле
  el.value = value
  emit('update:modelValue', value)
  if (value.length === props.length) emit('complete', value)
}

function onPaste(event: ClipboardEvent) {
  const text = event.clipboardData?.getData('text') ?? ''
  const value = sanitize(text)
  if (!value) return
  event.preventDefault()
  emit('update:modelValue', value)
  if (value.length === props.length) emit('complete', value)
}

function focus() {
  inputRef.value?.focus()
}

onMounted(() => {
  if (props.autofocus && !props.disabled) focus()
})

// После ошибки (код очищен) возвращаем фокус в поле
watch(
  () => props.modelValue,
  async (value, old) => {
    if (value === '' && old !== '') {
      await nextTick()
      // disabled снимается в том же тике, поэтому проверяем уже после ожидания
      if (!props.disabled) focus()
    }
  },
)

defineExpose({ focus })
</script>

<template>
  <div class="w-full">
    <label :for="id" class="mb-3 block text-sm font-semibold text-ink">{{ label }}</label>
    <div class="relative" @click="focus">
      <!-- Визуальные ячейки: скрыты от скринридеров, настоящий ввод идёт в одно поле поверх -->
      <div class="flex justify-between gap-2 sm:gap-3" aria-hidden="true">
        <div
          v-for="(char, index) in cells"
          :key="index"
          class="flex h-14 min-w-0 flex-1 items-center justify-center rounded-control bg-surface text-2xl font-bold tabular-nums text-ink ring-1 transition sm:h-16"
          :class="[
            error ? 'ring-danger' : 'ring-line',
            focused && index === activeIndex && !disabled ? '!ring-2 !ring-primary' : '',
            disabled ? 'opacity-60' : '',
          ]"
        >
          <span v-if="char">{{ char }}</span>
          <span
            v-else-if="focused && index === activeIndex"
            class="h-6 w-0.5 animate-pulse bg-primary"
          />
        </div>
      </div>
      <input
        :id="id"
        ref="inputRef"
        :value="modelValue"
        :disabled="disabled"
        :maxlength="length"
        :aria-invalid="error ? 'true' : undefined"
        type="text"
        inputmode="numeric"
        pattern="[0-9]*"
        autocomplete="one-time-code"
        class="absolute inset-0 size-full cursor-text opacity-0"
        @input="onInput"
        @paste="onPaste"
        @focus="focused = true"
        @blur="focused = false"
      />
    </div>
  </div>
</template>
