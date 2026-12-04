import { createSSRApp, type Plugin } from 'vue'
import { renderToString } from 'vue/server-renderer'

/** Простейший in-memory localStorage для тестов в node-окружении. */
export function createMemoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => Array.from(data.keys())[index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, String(value)),
  }
}

/**
 * Выполняет composable внутри настоящего компонента (нужно для useI18n и т.п.)
 * без DOM: используется SSR-рендер.
 */
export async function withSetup<T>(setup: () => T, plugins: Plugin[] = []): Promise<T> {
  let result!: T
  const app = createSSRApp({
    setup() {
      result = setup()
      return () => null
    },
  })
  plugins.forEach((plugin) => app.use(plugin))
  await renderToString(app)
  return result
}
