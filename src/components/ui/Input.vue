<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    label: string
    type?: string
    inputmode?: 'text' | 'numeric' | 'tel' | 'decimal' | 'email'
    autocomplete?: string
    placeholder?: string
    hint?: string
    error?: string | null
    disabled?: boolean
    maxlength?: number
    /** Текст слева внутри поля (например, +993) */
    prefix?: string
    autocapitalize?: string
    autofocus?: boolean
    uppercase?: boolean
  }>(),
  { type: 'text' },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  enter: []
  blur: []
}>()

const id = useId()
const hintId = `${id}-hint`
const errorId = `${id}-error`

const describedBy = computed(() => {
  const ids: string[] = []
  if (props.error) ids.push(errorId)
  if (props.hint) ids.push(hintId)
  return ids.join(' ') || undefined
})

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}
</script>

<template>
  <div class="w-full">
    <label :for="id" class="mb-2 block text-sm font-semibold text-ink">{{ label }}</label>
    <div
      class="flex items-center rounded-control bg-surface ring-1 transition focus-within:ring-2 focus-within:ring-primary"
      :class="error ? 'ring-danger' : 'ring-line'"
    >
      <span v-if="prefix" class="select-none pl-4 text-base font-semibold text-muted">
        {{ prefix }}
      </span>
      <input
        :id="id"
        :value="modelValue"
        :type="type"
        :inputmode="inputmode"
        :autocomplete="autocomplete"
        :placeholder="placeholder"
        :disabled="disabled"
        :maxlength="maxlength"
        :autocapitalize="autocapitalize"
        :autofocus="autofocus"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        class="min-h-13 w-full min-w-0 rounded-control bg-transparent px-4 py-3 text-base text-ink outline-none placeholder:text-muted/70 disabled:opacity-60"
        :class="[prefix ? 'pl-2' : '', uppercase ? 'uppercase tracking-widest' : '']"
        @input="onInput"
        @keydown.enter="emit('enter')"
        @blur="emit('blur')"
      />
    </div>
    <p v-if="hint && !error" :id="hintId" class="mt-2 text-sm text-muted">{{ hint }}</p>
    <p v-if="error" :id="errorId" class="mt-2 text-sm font-medium text-danger" aria-live="polite">
      {{ error }}
    </p>
  </div>
</template>
