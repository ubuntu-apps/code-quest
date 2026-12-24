import { isolatePage } from '../../../lib/isolation'
import type { RuntimeAssertionTest } from '../../curriculum/content/types'
import type { ChallengeCheckResult, CodeRunResult } from '../LanguagePack'
import { CodeRuntime, type RuntimeRunOptions } from '../runtime/CodeRuntime'
import { Interrupted, runInWorker } from '../runtime/programRun'
import { RustCompiler, type ThreadWorker } from './RustCompiler'
import { explainRustError } from './rustErrors'
import { loadRustFiles } from './rustFiles'
import { checkRust, runRust, type RustHost, type RustResult } from './rustHarness'
import type { RustRun } from './rustProgram'
import type { RustProgramJob } from './rustProgramWorker'
import type { ThreadMessage } from './rustThread'

export type RustRunSettings = RuntimeRunOptions<'loading' | 'running'>

function threadWorker(): ThreadWorker {
  const worker = new Worker(new URL('./rustThreadWorker.ts', import.meta.url), { type: 'module', name: 'codequest-rust-compiler' })
  return {
    start(job, onMessage, onBroken) {
      worker.onmessage = ({ data }: MessageEvent<ThreadMessage>) => onMessage(data)
      worker.onerror = (event) => {
        event.preventDefault()
        onBroken(event.message)
      }
      worker.postMessage(job)
    },
    end: () => worker.terminate(),
  }
}

/**
 * Rust, compiled in the browser by its own compiler (RustCompiler.ts, about 58 MB to download the
 * first time) and run in a worker of its own. The time limit covers the program's run only.
 */
export class RustRuntime extends CodeRuntime {
  private compiler: Promise<RustCompiler> | null = null
  private loaded = false

  async run(code: string, input: string, options: RustRunSettings): Promise<CodeRunResult> {
    const outcome = await this.attempt(options, (host) => runRust(host, code, input))
    if (outcome instanceof Interrupted) return this.ran(outcome.output, this.explain(outcome, options))
    return this.ran(outcome.output, outcome.error ? explainRustError(outcome.error) : null)
  }

  async check(code: string, input: string, tests: RuntimeAssertionTest[], options: RustRunSettings): Promise<ChallengeCheckResult> {
    const outcome = await this.attempt(options, (host) => checkRust(host, code, input, tests))
    if (outcome instanceof Interrupted) return this.failed(this.explain(outcome, options), outcome.output)
    if (outcome.error) return this.failed(explainRustError(outcome.error), outcome.output)
    return this.checked(outcome.tests ?? [], outcome.output)
  }

  /** Downloads the compiler. A failed try is forgotten, so the next run tries again. */
  load(): Promise<RustCompiler> {
    this.compiler ??= isolatePage()
      .then(() => loadRustFiles())
      .then((files) => {
        this.loaded = true
        return new RustCompiler(files, threadWorker)
      })
      .catch((error: unknown) => {
        this.compiler = null
        throw error
      })
    return this.compiler
  }

  private async attempt({ signal, onStatus, onOutput, wording }: RustRunSettings, work: (host: RustHost) => Promise<RustResult>): Promise<RustResult | Interrupted> {
    try {
      if (!this.loaded) onStatus?.('loading')
      const compiler = await stoppable(this.load(), signal, 'cannotStart')
      onStatus?.('running')
      // Only the program's own run shows its output as it goes, not the tests' reruns.
      let show = onOutput
      return await work({
        compile: (sources, more) => stoppable(compiler.compile(sources, more, signal), signal, 'died'),
        execute: (program, options) => {
          const shown = show
          show = undefined
          const worker = () => new Worker(new URL('./rustProgramWorker.ts', import.meta.url), { type: 'module', name: 'codequest-rust-program' })
          return runInWorker<RustRun>({ worker, job: { program, ...options } satisfies RustProgramJob, seconds: wording.runSeconds, signal, onOutput: shown })
        },
      })
    } catch (error) {
      if (error instanceof Interrupted) return error
      throw error
    }
  }

  private explain({ why }: Interrupted, { wording }: RustRunSettings) {
    if (why === 'stopped') return this.stopped(wording)
    if (why === 'tooLong') return this.tooLong(wording)
    if (why === 'died') return this.died(wording)
    const error = this.cannotStart(wording)
    if (window.crossOriginIsolated) return error
    return { ...error, detail: 'Rust\'s compiler needs a browser feature that isn\'t available here. A private window or an old browser may be the reason.', tip: 'Try a normal window of a recent Chrome, Edge, Firefox or Safari, and reload the page.' }
  }
}

/** Gives up waiting when the learner presses Stop. What fails otherwise counts as `why`. */
function stoppable<T>(work: Promise<T>, signal: AbortSignal | undefined, why: Interrupted['why']): Promise<T> {
  return new Promise((resolve, reject) => {
    const stop = () => reject(new Interrupted('stopped'))
    if (signal?.aborted) stop()
    signal?.addEventListener('abort', stop, { once: true })
    void work
      .then(resolve, (error: unknown) => {
        if (!signal?.aborted) console.warn('Rust:', error)
        reject(new Interrupted(why))
      })
      .finally(() => signal?.removeEventListener('abort', stop))
  })
}
