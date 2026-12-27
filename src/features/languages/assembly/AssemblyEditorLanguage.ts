import { completeFromList, type CompletionContext, type CompletionSource } from '@codemirror/autocomplete'
import { EditorLanguage, type SuggestionContext } from '../EditorLanguage'

export class AssemblyEditorLanguage extends EditorLanguage {
  /** The names of places in this code, then the instructions and directives. */
  completionSource({ extraNames }: SuggestionContext): CompletionSource {
    const known = completeFromList(this.words)
    return async (context: CompletionContext) => {
      const word = context.matchBefore(/[\w.]+/)
      if (!context.explicit && (!word || word.to - word.from < 2)) return null
      const typed = word?.text ?? ''
      const labels = [...context.state.doc.toString().matchAll(/^\s*([A-Za-z_.][\w.]*)\s*:/gm)].map((match) => match[1]!)
      const names = (list: string[]) => [...new Set(list)].filter((name) => name.startsWith(typed) && name !== typed).map((label) => ({ label, type: 'variable' }))
      return this.merge(
        [
          { options: names(labels), boost: 2 },
          { options: names(extraNames().filter((name) => /^[\w.]+$/.test(name))), boost: 1 },
          { options: (await known(context))?.options.filter((option) => option.label !== typed), boost: 0 },
        ],
        word?.from ?? context.pos,
        /^[\w.]{2,}$/,
      )
    }
  }
}
