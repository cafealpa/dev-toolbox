import { Palette } from '@lucide/svelte'
import { defineUtility } from '../../shared/utility'

export default defineUtility({
  icon: Palette,
  id: "color-converter",
  name: "HEX / RGB / HSL Converter",
  category: "Color",
  description: "Convert CSS colors between hexadecimal, RGB, and HSL while preserving alpha.",
  order: 610,
  keywords: ["색상","컬러","rgba","hsla"],
  input: "#ffad70",
  singleLine: true,
  fields: [],
  action: "Convert",
  run: () => import('./logic').then(module => module.run)
})
