const el = id => document.getElementById(id)
const sample = ['getUserProfileData', 'HTTPResponseCode', 'createdAt', '', 'isAccountActive'].join('\n')
const source = CaseEditors.create(el('source'), sample, 'Source input', () => { el('message').textContent = ''; render() })
const output = CaseEditors.create(el('result'), '', 'Converted result')
let selected = 1
let inspecting = location.hash !== '#quick'
let values
const copyIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>'

async function copyResult(index) {
  const format = formats[index]
  const value = values[format.id]
  if (!value) return
  try {
    await navigator.clipboard.writeText(value)
  } catch {
    const previous = document.activeElement
    const helper = document.createElement('textarea')
    helper.value = value
    helper.style.position = 'fixed'
    helper.style.opacity = '0'
    document.body.append(helper)
    helper.select()
    const copied = document.execCommand('copy')
    helper.remove()
    previous?.focus()
    if (!copied) { el('message').textContent = 'Clipboard unavailable'; return }
  }
  el('message').textContent = 'Copied ' + format.name
}
const rows = formats.map((format,index) => {
  const row = document.createElement('div')
  row.className = 'row'
  const pick = document.createElement('button')
  pick.className = 'pick'
  const name = document.createElement('strong'), value = document.createElement('code')
  name.textContent = format.name
  pick.append(name,value)
  const copy = document.createElement('button')
  copy.className = 'copy'
  copy.innerHTML = copyIcon
  copy.setAttribute('aria-label','Copy '+format.name)
  copy.title = 'Copy '+format.name
  copy.onclick = () => { selected=index; render(); copyResult(index) }
  pick.onclick = () => { selected = index; render(); if (!inspecting) copyResult(index) }
  pick.onkeydown = event => {
    const next = event.key === 'ArrowDown' ? (index+1)%formats.length :
      event.key === 'ArrowUp' ? (index+formats.length-1)%formats.length : null
    if (next !== null) { event.preventDefault(); selected = next; render(); rows[next].pick.focus() }
  }
  row.append(pick,copy)
  el('rows').append(row)
  return { row,pick,value,copy }
})
function render() {
  const doc = source.state.doc
  const lines = doc.toString().split('\n')
  const converted = lines.map(convertCase)
  values = Object.fromEntries(formats.map(({ id }) => [id, converted.map(row => row[id]).join('\n')]))
  el('source-lines').textContent = doc.lines + (doc.lines === 1 ? ' line' : ' lines')
  document.body.classList.toggle('inspect',inspecting)
  el('quick').setAttribute('aria-pressed',String(!inspecting))
  el('inspect').setAttribute('aria-pressed',String(inspecting))
  el('preview-panel').hidden = !inspecting
  el('list-title').textContent = inspecting ? 'Formats' : 'Conversions'
  el('count').textContent = Array.from(doc.toString()).length + ' characters'
  formats.forEach((format,i) => {
    const {row,pick,value,copy} = rows[i]
    row.classList.toggle('selected',selected === i)
    if (inspecting) pick.setAttribute('aria-pressed', String(selected === i))
    else pick.removeAttribute('aria-pressed')
    pick.tabIndex = selected === i ? 0 : -1
    pick.setAttribute('aria-label',(inspecting ? 'Preview ' : 'Copy result as ')+format.name)
    value.textContent = converted[0][format.id] || '—'
    copy.disabled = !values[format.id]
  })
  if (inspecting) {
    const format = formats[selected]
    el('format').textContent = format.name
    el('copy').disabled = !values[format.id]
    const result = values[format.id]
    if (output.state.doc.toString() !== result) {
      output.dispatch({ changes: { from: 0, to: output.state.doc.length, insert: result } })
    }
    el('result-count').textContent = doc.lines + (doc.lines === 1 ? ' line' : ' lines') + ' · Read only'
  }
}
el('copy').onclick = () => copyResult(selected)
el('quick').onclick = () => { location.hash = 'quick' }
el('inspect').onclick = () => { location.hash = 'preview' }
window.onhashchange = () => { inspecting = location.hash !== '#quick'; el('message').textContent=''; render() }
render()
