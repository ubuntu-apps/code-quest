import type { EditorLanguage } from '../EditorLanguage'
import { LanguagePack, type ChallengeCheckResult, type ChallengeRunOptions, type CodeRunResult, type RunHandlers, type RunOptions } from '../LanguagePack'
import language from './language.json'
import type { RustRunSettings, RustRuntime } from './RustRuntime'

/** Rust, compiled in the browser (RustRuntime.ts). A challenge's `setupCode` is what its program reads as input. */
export class RustPack extends LanguagePack {
  private loaded: Promise<RustRuntime> | null = null

  constructor() {
    super(language)
  }

  /** The runtime, loaded on first use. A failed load is forgotten, so the next run tries again. */
  private runtime(): Promise<RustRuntime> {
    this.loaded ??= import('./RustRuntime')
      .then(({ RustRuntime }) => new RustRuntime())
      .catch((error: unknown) => {
        this.loaded = null
        throw error
      })
    return this.loaded
  }

  errorSummaryLine(detail: string): string | null {
    return detail.split('\n').find((line) => line.trim())?.trim() ?? null
  }

  /** The same suggestions as in C: names from the code, and the language's words. */
  async loadEditor(): Promise<EditorLanguage> {
    const { CEditorLanguage } = await import('../c/CEditorLanguage')
    return new CEditorLanguage(this.spec)
  }

  private options({ signal, onStatus, onOutput }: RunHandlers, checking = false): RustRunSettings {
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
      const { downloadRustFiles } = await import('./rustFiles')
      await downloadRustFiles(signal)
    } catch (error: unknown) {
      if (signal?.aborted) throw new Error('The download was stopped.', { cause: error })
      throw new Error(this.spec.messages.runtimeLoadFailed ?? `Could not download ${this.label}.`, { cause: error })
    }
  }
}
