import { forgetOpaqueRuntimeFiles } from '../../../lib/runtimeCache'
import { CLANG_CACHE } from '../../../runtimeVersions'
import type { RuntimeAssertionTest } from '../../curriculum/content/types'
import type { ChallengeCheckResult, CodeRunResult, FriendlyCodeError } from '../LanguagePack'
import { CodeRuntime, type RuntimeRunOptions, type RunWording } from '../runtime/CodeRuntime'
import type { CompilerReply, CompilerRequest } from './cCompilerWorker'
import { explainCError } from './cErrors'
import type { SourceFile } from './cFiles'
import { C, checkC, runC, type CError, type CHost, type Compiled, type CompileOptions, type CResult, type Dialect, type Executed } from './cHarness'
import type { ProgramJob, ProgramMessage } from './cProgramWorker'

type Status = 'loading' | 'running'
export type CRunOptions = RuntimeRunOptions<Status>

/** A run that ended before it had a result. */
class Interrupted extends Error {
  readonly why: 'stopped' | 'tooLong' | 'died' | 'cannotStart'
  readonly output: string
  constructor(why: Interrupted['why'], output = '') {
    super(why)
    this.why = why
    this.output = output
  }
}

type Waiting = { resolve: (reply: CompilerReply) => void; reject: (error: Interrupted) => void }

/**
 * C (or C++), compiled in the browser by Clang (cCompilerWorker.ts, about 29 MB to download the first
 * time) and run in a worker of its own (cProgramWorker.ts). The time limit covers the
 * program's run only, not the download or the compiling.
 */
export class CRuntime extends CodeRuntime {
  private compiler: Worker | null = null
  private readonly waiting = new Map<number, Waiting>()
  private lastId = 0
  private loaded = false
  private readonly dialect: Dialect
  private readonly explainError: (error: CError) => FriendlyCodeError

  constructor(dialect = C, explainError = explainCError) {
    super()
    this.dialect = dialect
    this.explainError = explainError
  }

  async run(code: string, input: string, options: CRunOptions): Promise<CodeRunResult> {
    const outcome = await this.attempt(options, (host) => runC(host, code, input, this.dialect))
    if ('interrupted' in outcome) return this.ran(outcome.output, outcome.interrupted)
    return this.ran(outcome.output, outcome.error ? this.explainError(outcome.error) : null)
  }

  async check(code: string, input: string, tests: RuntimeAssertionTest[], options: CRunOptions): Promise<ChallengeCheckResult> {
    const outcome = await this.attempt(options, (host) => checkC(host, code, input, tests, this.dialect))
    if ('interrupted' in outcome) return this.failed(outcome.interrupted, outcome.output)
    if (outcome.error) return this.failed(this.explainError(outcome.error), outcome.output)
    return this.checked(outcome.tests ?? [], outcome.output)
  }

  /** Downloads and starts the compiler. Rejects when it can't. */
  async load(signal?: AbortSignal): Promise<void> {
    await this.ask({}, signal)
    this.loaded = true
  }

  private async attempt(options: CRunOptions, work: (host: CHost) => Promise<CResult>): Promise<CResult | { interrupted: FriendlyCodeError; output: string }> {
    const { signal, onStatus, onOutput, wording } = options
    try {
      if (!this.loaded) onStatus?.('loading')
      await this.load(signal)
      onStatus?.('running')
      return await work({
        compile: (files, options) => this.compile(files, options, signal),
        // Only the program's own run shows its output as it goes, not the tests' reruns.
        execute: (() => {
          let first = true
          return (program, job) => {
            const show = first
            first = false
            return this.execute({ program, ...job }, wording, signal, show ? onOutput : undefined)
          }
        })(),
      })
    } catch (error) {
      if (!(error instanceof Interrupted)) throw error
      return { interrupted: this.explain(error, wording), output: error.output }
    }
  }

  private explain({ why }: Interrupted, wording: RunWording): FriendlyCodeError {
    if (why === 'stopped') return this.stopped(wording)
    if (why === 'tooLong') return this.tooLong(wording)
    return why === 'died' ? this.died(wording) : this.cannotStart(wording)
  }

  // ---- The compiler ----

  private async compile(files: SourceFile[], options: CompileOptions, signal?: AbortSignal): Promise<Compiled> {
    const reply = await this.ask({ program: { files, options } }, signal)
    if (reply.type !== 'compiled') throw new Interrupted('died')
    return reply.compiled
  }

  /** Sends the compiler a request. A Stop gives up waiting; the compiler finishes on its own. */
  private ask(request: Omit<CompilerRequest, 'id'>, signal?: AbortSignal): Promise<CompilerReply> {
    if (signal?.aborted) return Promise.reject(new Interrupted('stopped'))
    const worker = (this.compiler ??= this.startCompiler())
    const id = ++this.lastId
    return new Promise<CompilerReply>((resolve, reject) => {
      this.waiting.set(id, { resolve, reject })
      signal?.addEventListener('abort', () => reject(new Interrupted('stopped')), { once: true })
      worker.postMessage({ id, ...request } satisfies CompilerRequest)
    }).finally(() => this.waiting.delete(id))
  }

  private startCompiler(): Worker {
    const worker = new Worker(new URL('./cCompilerWorker.ts', import.meta.url), { type: 'module', name: 'codequest-c-compiler' })
    worker.onmessage = ({ data }: MessageEvent<CompilerReply>) => {
      if (data.type !== 'failed') return this.waiting.get(data.id)?.resolve(data)
      if (!this.loaded) void forgetOpaqueRuntimeFiles(CLANG_CACHE)
      this.waiting.get(data.id)?.reject(new Interrupted(this.loaded ? 'died' : 'cannotStart'))
    }
    worker.onerror = (event) => {
      event.preventDefault()
      const why = this.loaded ? 'died' : 'cannotStart'
      worker.terminate()
      this.compiler = null
      this.loaded = false
      for (const { reject } of this.waiting.values()) reject(new Interrupted(why))
    }
    return worker
  }

  // ---- The program ----

  private execute(job: ProgramJob, wording: RunWording, signal?: AbortSignal, onOutput?: (output: string) => void): Promise<Executed> {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(new Interrupted('stopped'))
      let output = ''
      let timer: ReturnType<typeof setTimeout> | undefined
      const worker = new Worker(new URL('./cProgramWorker.ts', import.meta.url), { type: 'module', name: 'codequest-c-program' })
      const end = () => {
        clearTimeout(timer)
        signal?.removeEventListener('abort', onAbort)
        worker.terminate()
      }
      const interrupt = (why: Interrupted['why']) => {
        end()
        reject(new Interrupted(why, output))
      }
      const onAbort = () => interrupt('stopped')
      signal?.addEventListener('abort', onAbort, { once: true })
      worker.onerror = (event) => {
        event.preventDefault()
        interrupt('died')
      }
      worker.onmessage = ({ data }: MessageEvent<ProgramMessage>) => {
        if (data.type === 'started') timer = setTimeout(() => interrupt('tooLong'), wording.runSeconds * 1000)
        else if (data.type === 'output') {
          output = data.output
          onOutput?.(output)
        } else {
          end()
          onOutput?.(data.result.output)
          resolve(data.result)
        }
      }
      worker.postMessage(job)
    })
  }
}
