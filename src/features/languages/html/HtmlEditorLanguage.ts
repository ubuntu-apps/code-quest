import { completeFromList, type CompletionContext, type CompletionSource } from '@codemirror/autocomplete'
import { EditorLanguage, type SuggestionContext } from '../EditorLanguage'

/** The element that is open just before this place, so `</` can offer to close it. */
export function openElement(before: string): string | null {
  const open: string[] = []
  const alone = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i
  for (const [, slash, name] of before.replace(/<!--[\s\S]*?(-->|$)/g, '').matchAll(/<(\/?)([a-zA-Z][\w-]*)[^<>]*>/g)) {
    if (slash) {
      const at = open.lastIndexOf(name!)
      if (at >= 0) open.length = at
    } else if (!alone.test(name!)) open.push(name!)
  }
  return open[open.length - 1] ?? null
}

export class HtmlEditorLanguage extends EditorLanguage {
  /** After `</` the element to close, after `<` elements, and inside `<style>` properties and values. */
  completionSource(context: SuggestionContext): CompletionSource {
    void context
    const elements = completeFromList((this.spec?.words.elements ?? []).map((label) => ({ label, type: 'keyword' })))
    const css = completeFromList(this.words)
    return (context: CompletionContext) => {
      const before = context.state.sliceDoc(0, context.pos)
      const closing = context.matchBefore(/<\/[\w-]*/)
      if (closing) {
        const name = openElement(before.slice(0, closing.from))
        const typed = closing.text.slice(2)
        return name?.startsWith(typed) ? { from: closing.from + 2, options: [{ label: `${name}>`, type: 'keyword' }] } : null
      }
      if (context.matchBefore(/<[a-zA-Z][\w-]*/)) return elements(context)
      if (openElement(before) !== 'style') return null
      const word = context.matchBefore(/[\w-]+/)
      return context.explicit || (word && word.text.length >= 2) ? css(context) : null
    }
  }
}
