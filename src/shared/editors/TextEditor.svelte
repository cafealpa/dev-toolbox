<script lang="ts" module>
  import { historyField } from '@codemirror/commands'
  import type { EditorSelection } from '@codemirror/state'

  // Draft identities change on reset. A discarded draft cannot restore its undo history.
  const sessions = new WeakMap<object, { history: unknown; selection: EditorSelection; scrollTop: number }>()
</script>

<script lang="ts">
  import { onMount } from 'svelte'
  import { basicSetup } from 'codemirror'
  import { syntaxHighlighting } from '@codemirror/language'
  import { classHighlighter } from '@lezer/highlight'
  import { Compartment, EditorState, Transaction, type Extension } from '@codemirror/state'
  import { EditorView, placeholder } from '@codemirror/view'
  import { loadLanguage, type LanguageName } from './languages'

  let { value, onchange, dark, sessionKey, label = 'Source input', hint = 'Type or paste text here…', language = [], languageName, readOnly = false }:
    { value: string; onchange?: (value: string) => void; dark: boolean; sessionKey?: object; label?: string; hint?: string; language?: Extension; languageName?: LanguageName; readOnly?: boolean } = $props()

  let host: HTMLDivElement
  let view: EditorView | undefined
  let currentKey: object | undefined
  const appearance = new Compartment()
  const syntax = new Compartment()

  function theme(isDark: boolean) {
    return EditorView.theme({
      '&': { height: '100%', color: 'var(--text)', backgroundColor: 'var(--panel)' },
      '&.cm-focused': { outline: 'none' },
      '.cm-scroller': { overflow: 'auto', fontFamily: 'var(--mono)', fontSize: 'var(--editor-font-size, 14px)', lineHeight: 'var(--editor-line-height, 23px)' },
      '.cm-content': { padding: '10px 0', caretColor: 'var(--accent)' },
      '.cm-line': { padding: '0 12px' },
      '.cm-gutters': { color: 'var(--faint)', backgroundColor: 'var(--panel)', borderRight: '1px solid var(--border)' },
      '.cm-lineNumbers .cm-gutterElement': { minWidth: '36px', padding: '0 10px 0 6px', textAlign: 'right' },
      '.cm-foldGutter': { display: 'none' },
      // CodeMirror paints the selection behind the line, so this tint must stay translucent.
      '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--editor-current-line)' },
      '.cm-cursor': { borderLeftColor: 'var(--text)' },
      '.cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': { backgroundColor: 'var(--editor-selection)' },
      '.cm-placeholder': { color: 'var(--faint)' },
      '.cm-panels': { backgroundColor: 'var(--surface)', color: 'var(--text)', fontFamily: 'inherit' },
      '.cm-panel input, .cm-panel button': { background: 'var(--panel)', color: 'var(--text)', border: '1px solid var(--border)' },
      '.cm-searchMatch': { backgroundColor: 'color-mix(in srgb, var(--amber) 36%, transparent)' },
    }, { dark: isDark })
  }

  onMount(() => {
    currentKey = sessionKey
    const session = currentKey && sessions.get(currentKey)
    view = new EditorView({
      parent: host,
      state: EditorState.create({
        doc: value,
        selection: session?.selection,
        extensions: [
          basicSetup, syntaxHighlighting(classHighlighter), EditorView.lineWrapping, appearance.of(theme(dark)), syntax.of(language),
          session ? historyField.init(() => session.history) : [],
          EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly),
          placeholder(hint), EditorView.contentAttributes.of({
            'aria-label': label, 'aria-readonly': String(readOnly), role: 'textbox', 'aria-multiline': 'true', tabindex: '0', spellcheck: 'false',
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              const next = update.state.doc.toString()
              if (next !== value) onchange?.(next)
            }
          }),
        ],
      }),
    })
    if (session) view.scrollDOM.scrollTop = session.scrollTop
    return () => {
      if (view && currentKey) {
        sessions.set(currentKey, {
          history: view.state.field(historyField),
          selection: view.state.selection,
          scrollTop: view.scrollDOM.scrollTop,
        })
      }
      view?.destroy()
      view = undefined
    }
  })

  $effect(() => {
    currentKey = sessionKey
    const next = value
    if (view && view.state.doc.toString() !== next) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: next }, annotations: Transaction.addToHistory.of(!readOnly) })
    }
  })
  $effect(() => { const next = theme(dark); view?.dispatch({ effects: appearance.reconfigure(next) }) })
  $effect(() => {
    const name = languageName
    let active = true
    const apply = (extension: Extension) => { if (active) view?.dispatch({ effects: syntax.reconfigure(extension) }) }
    if (name && name !== 'text') void loadLanguage(name).then(apply, () => apply([]))
    else apply(language)
    return () => { active = false }
  })
</script>

<div class="editor" bind:this={host}></div>

<style>
  .editor { width: 100%; height: 100%; min-height: 0; overflow: hidden; }
</style>
