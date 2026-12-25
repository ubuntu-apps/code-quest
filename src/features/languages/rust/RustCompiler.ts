/**
 * The Rust compiler (rustc, compiled to WebAssembly). Every program gets new workers and a new
 * memory: the compiler is made to run once and end. The two big things, its code and Rust's
 * library, are loaded once and shared.
 */
import { SOURCE_FOLDER, PROGRAM_FILE, type LibraryFile, type ThreadJob, type ThreadMessage } from './rustThread.ts'
import { sharedState, THREADS } from './rustWasi.ts'

export interface RustFiles {
  module: WebAssembly.Module
  library: LibraryFile[]
}

/** A worker, in the browser or in Node. */
export interface ThreadWorker {
  start(job: ThreadJob, onMessage: (message: ThreadMessage) => void, onBroken: (message: string) => void): void
  end(): void
}

export interface RustOutcome {
  program: Uint8Array | null
  /** What the compiler said: one JSON object per line (rustHarness.ts). */
  output: string
}

const ARGS = [
  'rustc', '--sysroot=/sys', '--target=wasm32-wasip1', '--edition=2024', '--crate-name=main', '--error-format=json',
  // One unit keeps the number of threads small, which matters more here than what they'd save.
  '-Ccodegen-units=1', '-Cdebuginfo=0', '-Cstrip=symbols',
  // The program stops at a panic; rustProgram.ts reads what it said.
  '-Cpanic=abort', '-Coverflow-checks=on',
  '-Clink-arg=--export-if-defined=codequest_test',
]
const ENV = { RUST_MIN_STACK: '16777216', RUSTC_SYSROOT: '/sys', TMPDIR: '/tmp', PWD: SOURCE_FOLDER }

export class RustCompiler {
  private readonly files: RustFiles
  private readonly makeWorker: () => ThreadWorker

  constructor(files: RustFiles, makeWorker: () => ThreadWorker) {
    this.files = files
    this.makeWorker = makeWorker
  }

  /** Compiles a program, whose first file is `main.rs`. Rejects when the compiler itself fails, or is stopped. */
  compile(sources: { name: string; code: string }[], more: string[] = [], signal?: AbortSignal): Promise<RustOutcome> {
    const shared = sharedState()
    const workers: ThreadWorker[] = []
    let stop = () => {}
    return new Promise<RustOutcome>((resolve, reject) => {
      if (signal?.aborted) return reject(new Error('stopped'))
      stop = () => reject(new Error('stopped'))
      signal?.addEventListener('abort', stop, { once: true })
      const start = (job: ThreadJob, onReady?: () => void) => {
        const worker = this.makeWorker()
        workers.push(worker)
        worker.start(
          job,
          (message) => {
            if (message.type === 'ready') onReady?.()
            else if (message.type === 'broken') reject(new Error(message.message))
            // 0: compiled, 1: the code has errors. Anything else is the compiler's own fault.
            else if (message.code > 1) reject(new Error(`the compiler ended with ${message.code}: ${message.output.slice(0, 500)}`))
            else resolve({ program: message.program, output: message.output })
          },
          (message) => reject(new Error(message)),
        )
      }
      const args = [...ARGS, ...more, `${SOURCE_FOLDER}/main.rs`, '-o', PROGRAM_FILE]
      const thread = (n: number): ThreadJob => ({ shared, role: 'thread', thread: n, module: this.files.module, args, env: ENV })
      start({ shared, role: 'files', library: this.files.library, sources })
      // The main thread starts last: it gives the others work at once.
      let waiting = THREADS - 1
      for (let n = 1; n < THREADS; n++) start(thread(n), () => --waiting === 0 && start(thread(0)))
    }).finally(() => {
      // The signal can live on after this; its listener would keep the compiler's memory (192 MB or more).
      signal?.removeEventListener('abort', stop)
      workers.forEach((worker) => worker.end())
    })
  }
}
