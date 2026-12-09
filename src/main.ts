import { mount } from 'svelte'
import './themes/workbench.css'
import App from './app/App.svelte'

mount(App, { target: document.getElementById('app')! })

if (import.meta.env.PROD && location.protocol !== 'file:' && window.isSecureContext && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {
    console.warn('Dev Toolbox could not enable offline access.')
  })
}
