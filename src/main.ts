import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { i18n } from './i18n'
import { bindSession } from './session'
import './assets/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(i18n)
bindSession(router)
app.use(router)

app.mount('#app')
