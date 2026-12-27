import type { EditorLanguage } from '../EditorLanguage'
import { LanguagePack, type ChallengeCheckResult, type ChallengeRunOptions, type CodeRunResult, type RunOptions } from '../LanguagePack'
import language from './language.json'

/**
 * RISC-V assembly, on a small simulated computer (machine.ts) that comes with the app: there is
 * nothing to download, and a run is over in a moment. Lessons and challenges also show it step by
 * step (`features.stepper`, see StepPanel.tsx).
 */
export class AssemblyPack extends LanguagePack {
  constructor() {
    super(language)
  }

  errorSummaryLine(detail: string): string | null {
    return detail
  }

  async loadEditor(): Promise<EditorLanguage> {
    const { AssemblyEditorLanguage } = await import('./AssemblyEditorLanguage')
    return new AssemblyEditorLanguage(this.spec)
  }

  async run(code: string, options: RunOptions): Promise<CodeRunResult> {
    void options
    const { runAssembly } = await import('./asmHarness')
    return runAssembly(code)
  }

  async checkChallenge(answer: string, { challenge }: ChallengeRunOptions): Promise<ChallengeCheckResult> {
    const { checkAssembly } = await import('./asmHarness')
    return checkAssembly(answer, challenge.validation.setupCode, challenge.validation.tests ?? [])
  }

  async runChallenge(answer: string, { challenge }: ChallengeRunOptions): Promise<CodeRunResult> {
    const { runAssembly } = await import('./asmHarness')
    return runAssembly(answer, challenge.validation.setupCode, challenge.validation.tests)
  }

  /** The simulated computer is a part of the app. */
  async prepareOffline(): Promise<void> {
    await import('./asmHarness')
  }
}
