/** What one of the compiler's workers does (rustWasi.ts). Used by the app's worker and by the content checker's. */
import { endProgram, Exit, FileServer, runJobs, threadImports, type SharedState } from './rustWasi.ts'

export type LibraryFile = [path: string, data: Uint8Array]

export type ThreadJob = { shared: SharedState } & (
  | { role: 'files'; library: LibraryFile[]; sources: { name: string; code: string }[] }
  | { role: 'thread'; thread: number; module: WebAssembly.Module; args: string[]; env: Record<string, string> }
)

export type ThreadMessage =
  /** A thread can take jobs now. */
  | { type: 'ready' }
  /** The compiler has ended. */
  | { type: 'ended'; code: number; output: string; program: Uint8Array | null }
  /** Something went wrong that isn't the learner's fault. */
  | { type: 'broken'; message: string }

export const SOURCE_FOLDER = '/w'
export const PROGRAM_FILE = `${SOURCE_FOLDER}/program.wasm`

export async function runThread(job: ThreadJob, post: (message: ThreadMessage) => void): Promise<void> {
  const { shared } = job
  try {
    if (job.role === 'files') {
      const server = new FileServer(shared)
      for (const [path, data] of job.library) server.add(path, data)
      for (const { name, code } of job.sources) server.add(`${SOURCE_FOLDER}/${name}`, new TextEncoder().encode(code))
      server.folderAt('/tmp')
      const code = server.serve()
      return post({ type: 'ended', code, output: server.output(), program: code === 0 ? server.read(PROGRAM_FILE) : null })
    }
    const { exports } = await WebAssembly.instantiate(job.module, threadImports(shared, job.thread, job.args, job.env))
    if (job.thread === 0) {
      ;(exports._start as () => void)()
      endProgram(shared, 0)
      return
    }
    post({ type: 'ready' })
    runJobs(shared, job.thread, exports.wasi_thread_start as (id: number, argument: number) => void)
  } catch (error) {
    if (!(error instanceof Exit)) post({ type: 'broken', message: error instanceof Error ? error.message : String(error) })
  }
}
