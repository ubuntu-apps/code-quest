import type { EditorLanguage } from '../EditorLanguage'
import { LanguagePack, type ChallengeCheckResult, type ChallengeRunOptions, type CodeRunResult, type RunOptions } from '../LanguagePack'
import language from './language.json'

/**
 * Web pages with JavaScript in them. The page runs next to the code (`features.pageScripts`, see
 * ScriptPreview.tsx) in a sealed frame (livePage.ts), and challenges are checked by clicking and
 * typing on it (liveHarness.ts).
 */
export class InteractivePack extends LanguagePack {
  constructor() {
    super(language)
  }

  errorSummaryLine(detail: string): string | null {
    return detail
  }

  async loadEditor(): Promise<EditorLanguage> {
    const { InteractiveEditorLanguage } = await import('./InteractiveEditorLanguage')
    return new InteractiveEditorLanguage(this.spec)
  }

  async run(code: string, options: RunOptions): Promise<CodeRunResult> {
    void options
    const { runPage } = await import('./liveHarness')
    return runPage(code)
  }

  async checkChallenge(answer: string, { challenge, signal }: ChallengeRunOptions): Promise<ChallengeCheckResult> {
    const { checkPage } = await import('./liveHarness')
    try {
      return await checkPage(answer, challenge.validation.tests ?? [], signal)
    } catch (error) {
      if (!signal?.aborted) throw error
      return { output: '', passed: false, tests: [], error: { title: 'Stopped', detail: 'You stopped the check before it finished.', errorType: 'Stopped' } }
    }
  }

  async prepareOffline(): Promise<void> {
    await import('./liveHarness')
  }
}
