import type { EditorLanguage } from '../EditorLanguage'
import { LanguagePack, type ChallengeCheckResult, type ChallengeRunOptions, type CodeRunResult, type RunOptions } from '../LanguagePack'
import language from './language.json'

/**
 * HTML and CSS, together in one page. The browser shows it itself, so there is nothing to
 * download. Lessons show the page while the learner types (`features.pagePreview`, see
 * PagePreview.tsx), and challenges are checked on the page itself (pageHarness.ts).
 */
export class HtmlPack extends LanguagePack {
  constructor() {
    super(language)
  }

  errorSummaryLine(detail: string): string | null {
    return detail
  }

  async loadEditor(): Promise<EditorLanguage> {
    const { HtmlEditorLanguage } = await import('./HtmlEditorLanguage')
    return new HtmlEditorLanguage(this.spec)
  }

  /** The sandbox's button: looks for mistakes. The page itself is always on show. */
  async run(code: string, options: RunOptions): Promise<CodeRunResult> {
    void options
    const { runPage } = await import('./pageHarness')
    return runPage(code)
  }

  async checkChallenge(answer: string, { challenge }: ChallengeRunOptions): Promise<ChallengeCheckResult> {
    const { checkPage } = await import('./pageHarness')
    return checkPage(answer, challenge.validation.tests ?? [])
  }

  async prepareOffline(): Promise<void> {
    await import('./pageHarness')
  }
}
