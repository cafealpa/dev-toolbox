import { mount } from 'svelte'
import './themes/workbench.css'
import App from './app/App.svelte'

mount(App, { target: document.getElementById('app')! })
