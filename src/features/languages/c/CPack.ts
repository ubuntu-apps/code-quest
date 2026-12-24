import type { EditorLanguage } from '../EditorLanguage'
import { LanguagePack, type ChallengeCheckResult, type ChallengeRunOptions, type CodeRunResult, type RunHandlers, type RunOptions } from '../LanguagePack'
import { cErrorSummaryLine } from './cErrors'
import type { CRunOptions, CRuntime } from './CRuntime'
import language from './language.json'

/**
 * C, compiled in the browser by Clang (CRuntime.ts). A challenge's `setupCode` is what its
 * program reads as input (C has no setup code of its own).
 */
export class CPack extends LanguagePack {
  private loaded: Promise<CRuntime> | null = null

  constructor(spec: unknown = language) {
    super(spec)
  }

  /** Loads the code that runs programs. */
  protected async start(): Promise<CRuntime> {
    const { CRuntime } = await import('./CRuntime')
    return new CRuntime()
  }

  /** The runtime, loaded on first use. A failed load is forgotten, so the next run tries again. */
  runtime(): Promise<CRuntime> {
    this.loaded ??= this.start().catch((error: unknown) => {
      this.loaded = null
      throw error
    })
    return this.loaded
  }

  errorSummaryLine(detail: string): string | null {
    return cErrorSummaryLine(detail)
  }

  async loadEditor(): Promise<EditorLanguage> {
    const { CEditorLanguage } = await import('./CEditorLanguage')
    return new CEditorLanguage(this.spec)
  }

  private options({ signal, onStatus, onOutput }: RunHandlers, checking = false): CRunOptions {
    return {
      wording: this.runWording,
      ...(signal ? { signal } : {}),
      ...(onStatus ? { onStatus: (status) => onStatus(checking && status === 'running' ? 'Checking…' : this.statusMessage(status)) } : {}),
      ...(onOutput ? { onOutput } : {}),
    }
  }

  async run(code: string, options: RunOptions): Promise<CodeRunResult> {
    return (await this.runtime()).run(code, options.stdin ?? '', this.options(options))
  }

  async checkChallenge(answer: string, options: ChallengeRunOptions): Promise<ChallengeCheckResult> {
    const { setupCode = '', tests = [] } = options.challenge.validation
    return (await this.runtime()).check(answer, setupCode, tests, this.options(options, true))
  }

  async runChallenge(answer: string, options: ChallengeRunOptions): Promise<CodeRunResult> {
    return (await this.runtime()).run(answer, options.challenge.validation.setupCode ?? '', this.options(options))
  }

  /** Starts downloading the compiler as soon as a lesson opens: it is big. */
  warmUp(): void {
    this.runtime()
      .then((runtime) => runtime.load())
      .catch(() => undefined) // The first run shows the error.
  }

  async prepareOffline({ signal }: { signal?: AbortSignal }): Promise<void> {
    try {
      await (await this.runtime()).load(signal)
    } catch (error: unknown) {
      if (signal?.aborted) throw new Error('The download was stopped.', { cause: error })
      throw new Error(this.spec.messages.runtimeLoadFailed ?? `Could not download ${this.label}.`, { cause: error })
    }
  }
}
