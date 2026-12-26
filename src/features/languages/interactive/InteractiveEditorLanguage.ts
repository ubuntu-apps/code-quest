import { completeFromList, type CompletionContext, type CompletionSource } from '@codemirror/autocomplete'
import { EditorState, type Extension } from '@codemirror/state'
import { completionWords, type SuggestionContext } from '../EditorLanguage'
import { HtmlEditorLanguage } from '../html/HtmlEditorLanguage'

/** Whether this place in a page's code is inside a `<script>`. */
export function inScript(before: string): boolean {
  const open = before.search(/<script\b[^>]*>(?![\s\S]*<script\b)/i)
  return open >= 0 && !/<\/script/i.test(before.slice(open))
}

export class InteractiveEditorLanguage extends HtmlEditorLanguage {
  /** Ctrl+/ writes `//` inside a script, and an HTML comment elsewhere. */
  override syntax(): Extension {
    return [
      EditorState.languageData.of((state, pos) => (inScript(state.sliceDoc(0, pos)) ? [{ commentTokens: { line: '//', block: { open: '/*', close: '*/' } } }] : [])),
      super.syntax(),
    ]
  }

  /** Inside a script JavaScript's words and the names in the code, elsewhere HTML's. */
  override completionSource(context: SuggestionContext): CompletionSource {
    const html = super.completionSource(context)
    const { jsKeywords = [], jsConstants = [], jsFunctions = [] } = this.spec?.words ?? {}
    const words = completeFromList(completionWords([...jsKeywords, ...jsConstants], jsFunctions))
    return async (at: CompletionContext) => {
      if (!inScript(at.state.sliceDoc(0, at.pos)) || at.matchBefore(/<\/[\w-]*/)) return html(at)
      const word = at.matchBefore(/[\w$]+/)
      if (!at.explicit && (!word || word.to - word.from < 2)) return null
      const typed = word?.text ?? ''
      const names = (list: Iterable<string>) => [...list].filter((name) => name.startsWith(typed) && name !== typed).map((label) => ({ label, type: 'variable' }))
      return this.merge(
        [
          { options: names(new Set(at.state.doc.toString().match(/[A-Za-z_$][\w$]*/g) ?? [])), boost: 2 },
          { options: names(context.extraNames().filter((name) => /^[\w$]+$/.test(name))), boost: 1 },
          { options: (await words(at))?.options.filter((option) => option.label !== typed), boost: 0 },
        ],
        word?.from ?? at.pos,
        /^[\w$]{2,}$/,
      )
    }
  }
}
