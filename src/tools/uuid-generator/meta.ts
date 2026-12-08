import { Fingerprint } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: Fingerprint,
  id: "uuid-generator",
  name: "UUID Generator",
  category: "Generator",
  description: "Generate random version 4 UUIDs.",
  order: 400,
  keywords: ["guid","랜덤 식별자"],
  fields: [
    {"key":"count","label":"Count","type":"number","value":"1"}
  ],
  action: "Generate UUIDs",
  run: () => import('./logic').then(module => module.run)
})
