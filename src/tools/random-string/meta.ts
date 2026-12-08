import { Shuffle } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: Shuffle,
  id: "random-string",
  name: "Random String",
  category: "Generator",
  description: "Generate strings from a custom alphabet using browser randomness.",
  order: 403,
  keywords: ["랜덤 문자열","digits"],
  fields: [
    {"key":"length","label":"Length","type":"number","value":"20"},
    {"key":"alphabet","label":"Alphabet","type":"text","value":"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"},
    {"key":"count","label":"Count","type":"number","value":"1"}
  ],
  action: "Generate strings",
  run: () => import('./logic').then(module => module.run)
})
