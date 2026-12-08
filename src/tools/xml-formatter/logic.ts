import formatXml from 'xml-formatter'
import { indentUnit } from '../../shared/structured/json'

/** Preserve the declaration and DTD (including its internal subset) in their original form. */
function prolog(xml: string): string {
  let i = 0
  while (i < xml.length) {
    if (/\s/u.test(xml[i])) { i++; continue }
    if (xml.startsWith('<?', i)) { i = xml.indexOf('?>', i + 2) + 2; continue }
    if (xml.startsWith('<!--', i)) { i = xml.indexOf('-->', i + 4) + 3; continue }
    if (!xml.startsWith('<!DOCTYPE', i)) break
    let inSubset = false
    i += 9
    while (i < xml.length) {
      if (xml.startsWith('<!--', i)) { i = xml.indexOf('-->', i + 4) + 3; continue }
      if (xml.startsWith('<?', i)) { i = xml.indexOf('?>', i + 2) + 2; continue }
      const char = xml[i++]
      if (char === '"' || char === "'") i = xml.indexOf(char, i) + 1
      else if (char === '[') inSubset = true
      else if (char === ']') inSubset = false
      else if (char === '>' && !inSubset) break
    }
  }
  return xml.slice(0, i).trim()
}

function indentChildren(element: Element, unit: string, level: number) {
  if (element.getAttributeNS('http://www.w3.org/XML/1998/namespace', 'space') === 'preserve') return
  const children = Array.from(element.childNodes)
  if (children.some(node => node.nodeType === Node.CDATA_SECTION_NODE ||
      (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()))) return

  const markup = children.filter(node => node.nodeType !== Node.TEXT_NODE)
  if (!markup.length) return
  const doc = element.ownerDocument
  for (const node of children) if (node.nodeType === Node.TEXT_NODE) element.removeChild(node)
  for (const node of markup) {
    element.insertBefore(doc.createTextNode('\n' + unit.repeat(level + 1)), node)
    if (node.nodeType === Node.ELEMENT_NODE) indentChildren(node as Element, unit, level + 1)
  }
  element.appendChild(doc.createTextNode('\n' + unit.repeat(level)))
}

export function run(input: string, options: Record<string, string> = {}) {
  const indentation = indentUnit(options.indent)
  if (typeof DOMParser === 'undefined') {
    return formatXml(input, { indentation, lineSeparator: '\n', collapseContent: true, strictMode: true })
  }
  // Malformed XML can yield a partial document with an engine-specific error element.
  let endMarker = 'dev-toolbox-end'
  while (input.includes('<?' + endMarker)) endMarker += '-'
  const doc = new DOMParser().parseFromString(input + '<?' + endMarker + '?>', 'application/xml')
  if (doc.lastChild?.nodeName !== endMarker || doc.lastChild.nodeType !== Node.PROCESSING_INSTRUCTION_NODE) {
    throw new Error('Invalid XML. Check element names, closing tags and attribute quotes.')
  }
  doc.removeChild(doc.lastChild)
  const root = doc.documentElement
  indentChildren(root, indentation, 0)
  const serializer = new XMLSerializer()
  const parts = [prolog(input), serializer.serializeToString(root)]
  for (let node = root.nextSibling; node; node = node.nextSibling) parts.push(serializer.serializeToString(node))
  return parts.filter(Boolean).join('\n')
}
