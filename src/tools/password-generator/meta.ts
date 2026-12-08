import { KeyRound } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: KeyRound,
  id: "password-generator",
  name: "Password Generator",
  category: "Generator",
  description: "Generate passwords with uppercase letters, lowercase letters, and digits.",
  order: 402,
  keywords: ["비밀번호","패스워드"],
  fields: [
    {"key":"length","label":"Length","type":"number","value":"20"},
    {"key":"symbols","label":"Symbols","type":"select","value":"Include","choices":["Include","Exclude"]},
    {"key":"count","label":"Count","type":"number","value":"1"}
  ],
  action: "Generate passwords",
  persistence: "memory",
  run: () => import('./logic').then(module => module.run)
})
