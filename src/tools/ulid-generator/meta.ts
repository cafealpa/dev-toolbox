import { Fingerprint } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: Fingerprint,
  id: "ulid-generator",
  name: "ULID Generator",
  category: "Generator",
  description: "Generate 26-character identifiers with a timestamp and 80 random bits.",
  order: 401,
  keywords: ["sortable","식별자"],
  fields: [
    {"key":"count","label":"Count","type":"number","value":"1"}
  ],
  action: "Generate ULIDs",
  run: () => import('./logic').then(module => module.run)
})
