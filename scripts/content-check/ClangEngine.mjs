/**
 * Compiles and runs C for CChecker in Node, with the same compiler and harness as the app. The
 * compiler comes with the npm package, so there is nothing else to install.
 *
 * Several compilers work at the same time, each in a thread (clang-thread.mjs, about 600 MB of
 * memory each). A program that never ends is stopped by replacing its thread.
 */
import { cpus } from 'node:os'
import { Worker } from 'node:worker_threads'

const THREAD = new URL('./clang-thread.mjs', import.meta.url)

export class ClangEngine {
  constructor({ size = Math.min(3, Math.max(1, cpus().length - 1)), timeoutMs = 20_000 } = {}) {
    this.size = size
    this.timeoutMs = timeoutMs
    this.idle = []
    this.queue = []
  }

  async start() {
    this.idle = Array.from({ length: this.size }, () => new Worker(THREAD))
  }

  async stop() {
    await Promise.all(this.idle.map((worker) => worker.terminate()))
  }

  run(code, input) {
    return this.execute({ code, input }).then((result) => this.result(result))
  }

  async check(code, input, tests) {
    const result = this.result(await this.execute({ code, input: input ?? '', tests }))
    return { ...result, passed: !result.error && result.tests.length > 0 && result.tests.every((t) => t.passed) }
  }

  execute(job) {
    return new Promise((resolve) => {
      this.queue.push({ job, resolve })
      this.next()
    })
  }

  next() {
    if (this.idle.length === 0 || this.queue.length === 0) return
    const worker = this.idle.pop()
    const { job, resolve } = this.queue.shift()
    const end = (result, reuse) => {
      clearTimeout(timer)
      worker.off('message', done).off('error', broke)
      if (!reuse) void worker.terminate()
      this.idle.push(reuse ? worker : new Worker(THREAD))
      resolve(result)
      this.next()
    }
    const failed = (kind) => end({ output: '', error: { stage: 'run', kind } }, false)
    const timer = setTimeout(() => failed('timeout'), this.timeoutMs)
    const done = (result) => end(result, true)
    const broke = (error) => failed(`engine: ${error.message}`)
    worker.once('message', done).once('error', broke)
    worker.postMessage(job)
  }

  result({ output, error, tests = [] }) {
    return { output, tests, error: error ? { detail: error.stage === 'run' ? `${error.kind} (line ${error.line ?? '?'})` : `line ${error.line ?? '?'}: ${error.message}` } : null }
  }
}
