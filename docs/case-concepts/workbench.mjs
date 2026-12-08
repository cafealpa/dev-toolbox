import { create } from './editors.mjs'
import { formats, convertCase } from '../../src/tools/case-converter/logic.ts'
import { transformUrl } from '../../src/tools/url-encoder/logic.ts'
import { transformBase64 } from '../../src/tools/base64/logic.ts'

const tools = {
  case: {
    title: 'Case Converter',
    hint: 'Convert one identifier per line. Blank lines are preserved.',
    sample: ['getUserProfileData', 'HTTPResponseCode', 'createdAt', '', 'isAccountActive'].join('\n'),
    initialMode: 'snake',
    modes: formats.map(({ id, name }) => ({ id, name })),
    convert: (text, mode) => text.split('\n').map(line => convertCase(line)[mode]).join('\n'),
  },
  url: {
    title: 'URL Encoder / Decoder',
    hint: 'Choose a component or a full URI to encode or decode.',
    sample: 'search=서울 카페',
    initialMode: 'encode-component',
    modes: [
      { id: 'encode-component', name: 'encodeURIComponent' },
      { id: 'decode-component', name: 'decodeURIComponent' },
      { id: 'encode-uri', name: 'encodeURI' },
      { id: 'decode-uri', name: 'decodeURI' },
    ],
    convert(text, mode) {
      const [direction, scope] = mode.split('-')
      return transformUrl(text, direction, scope)
    },
  },
  base64: {
    title: 'Base64 Encoder / Decoder',
    hint: 'Encode or decode UTF-8 text using the standard or URL-safe alphabet.',
    sample: 'Hello, 서울!',
    initialMode: 'encode-standard',
    modes: [
      { id: 'encode-standard', name: 'Encode' },
      { id: 'decode-standard', name: 'Decode' },
      { id: 'encode-url', name: 'Encode URL-safe' },
      { id: 'decode-url', name: 'Decode URL-safe' },
    ],
    convert(text, mode) {
      const [direction, alphabet] = mode.split('-')
      return transformBase64(text, direction, alphabet)
    },
  },
}

const el = id => document.getElementById(id)
const drafts = new Map()
let toolId
let mode
let input
const output = create(el('result'), '', 'Result output')

function metrics(doc) {
  const chars = Array.from(doc.toString()).length
  return doc.lines + (doc.lines === 1 ? ' line' : ' lines') + ' · ' + chars + ' chars'
}

function refresh() {
  let result = ''
  el('feedback').textContent = ''
  try {
    result = tools[toolId].convert(input.state.doc.toString(), mode)
  } catch {
    el('feedback').textContent = 'Invalid input for the selected conversion.'
  }
  if (output.state.doc.toString() !== result) {
    output.dispatch({ changes: { from: 0, to: output.state.doc.length, insert: result } })
  }
  el('copy').disabled = !result
  el('source-count').textContent = metrics(input.state.doc)
  el('result-count').textContent = metrics(output.state.doc)
}

function chooseMode(id) {
  mode = id
  el('compact-mode').value = id
  for (const button of el('modes').children) {
    button.setAttribute('aria-pressed', String(button.value === id))
  }
  refresh()
}

function openTool() {
  const hash = location.hash.slice(1)
  const next = Object.hasOwn(tools, hash) ? hash : 'case'
  if (next === toolId) return
  if (input) {
    drafts.set(toolId, { state: input.state, mode })
    input.destroy()
  }
  toolId = next
  const tool = tools[next]
  const saved = drafts.get(next)
  el('title').textContent = tool.title
  document.title = tool.title + ' · Dev Toolbox'
  el('hint').textContent = tool.hint
  el('mode-label').textContent = next === 'case' ? 'Output format' : 'Operation'
  for (const link of el('tools').children) {
    if (link.dataset.tool === next) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  el('modes').replaceChildren()
  el('compact-mode').replaceChildren()
  for (const { id, name } of tool.modes) {
    const button = document.createElement('button')
    button.textContent = name
    button.value = id
    button.onclick = () => chooseMode(id)
    el('modes').append(button)
    el('compact-mode').add(new Option(name, id))
  }
  input = create(el('source'), tool.sample, 'Source input', refresh)
  if (saved) input.setState(saved.state)
  chooseMode(saved?.mode ?? tool.initialMode)
}

el('compact-mode').onchange = event => chooseMode(event.target.value)
el('paste').onclick = async () => {
  const target = input
  try {
    const text = await navigator.clipboard.readText()
    if (target !== input) return
    target.dispatch(target.state.replaceSelection(text))
    target.focus()
  } catch {
    if (target !== input) return
    input.focus()
    el('feedback').textContent = 'Use your keyboard paste shortcut in the source editor.'
  }
}
el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(output.state.doc.toString())
    el('feedback').textContent = 'Copied result.'
  } catch {
    output.dispatch({ selection: { anchor: 0, head: output.state.doc.length } })
    output.focus()
    el('feedback').textContent = 'Result selected. Use your keyboard copy shortcut.'
  }
}
window.addEventListener('hashchange', openTool)
openTool()
