import { EditorState } from '@codemirror/state'
import { EditorView, highlightActiveLine, keymap, lineNumbers } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'

export function create(parent, doc, label, onChange) {
  const editable = Boolean(onChange)
  const extensions = [
    lineNumbers(),
    EditorView.lineWrapping,
    EditorView.contentAttributes.of({
      'aria-label': label,
      'aria-readonly': String(!editable),
      'tabindex': '0',
    }),
    EditorState.readOnly.of(!editable),
    EditorView.editable.of(editable),
  ]
  if (editable) {
    extensions.push(
      history(),
      keymap.of([...defaultKeymap, ...historyKeymap]),
      highlightActiveLine(),
      EditorView.updateListener.of(update => {
        if (update.docChanged) onChange()
      }),
    )
  }
  return new EditorView({ parent, doc, extensions })
}
