import './style.css';

import { createApp } from 'vue'

import App from './App.vue'
import router from './router'
import store from './stores/index.ts';

const app = createApp(App)

app.use(router)
app.use(store);

app.mount('#app')
