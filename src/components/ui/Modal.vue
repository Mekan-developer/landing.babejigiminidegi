<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Icon from './Icon.vue'

const props = defineProps<{
  open: boolean
  title: string
  /** Запретить закрытие (идёт запрос) */
  persistent?: boolean
}>()

const emit = defineEmits<{ close: [] }>()

const { t } = useI18n()
const titleId = useId()
const panelRef = ref<HTMLElement | null>(null)
let previouslyFocused: HTMLElement | null = null

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

function requestClose() {
  if (!props.persistent) emit('close')
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.stopPropagation()
    requestClose()
    return
  }
  if (event.key !== 'Tab' || !panelRef.value) return
  const items = Array.from(panelRef.value.querySelectorAll<HTMLElement>(FOCUSABLE))
  const first = items[0]
  const last = items[items.length - 1]
  if (!first || !last) return
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

function lockScroll(lock: boolean) {
  document.documentElement.style.overflow = lock ? 'hidden' : ''
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      previouslyFocused = document.activeElement as HTMLElement | null
      lockScroll(true)
      await nextTick()
      panelRef.value?.focus()
    } else {
      lockScroll(false)
      previouslyFocused?.focus?.()
    }
  },
)

onBeforeUnmount(() => lockScroll(false))
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
        @click.self="requestClose"
        @keydown="onKeydown"
      >
        <div
          ref="panelRef"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
          class="pb-safe max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-surface p-6 shadow-lift outline-none sm:rounded-card sm:p-8"
        >
          <div class="mb-4 flex items-start justify-between gap-4">
            <h2 :id="titleId" class="text-2xl font-bold">{{ title }}</h2>
            <button
              type="button"
              class="-mr-2 -mt-1 grid size-10 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-2 disabled:opacity-40"
              :disabled="persistent"
              :aria-label="t('common.close')"
              @click="requestClose"
            >
              <Icon name="x" />
            </button>
          </div>
          <slot />
          <div v-if="$slots.footer" class="mt-6 flex flex-col gap-3">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
