/**
 * Compiles and runs C for CChecker in Node, with the same compiler and harness as the app. The
 * compiler comes with the npm package, so there is nothing else to install. Each program runs in
 * a worker thread (c-thread.mjs), so one that never ends can be stopped.
 */
import { Worker } from 'node:worker_threads'
import { createToolchain } from '@live-codes/clang-wasm/toolchain'
import { compileWith } from '../../src/features/languages/c/clangCompiler.ts'
import { checkC, runC } from '../../src/features/languages/c/cHarness.ts'

const THREAD = new URL('./c-thread.mjs', import.meta.url)

export class ClangEngine {
  constructor(timeoutMs = 10_000) {
    this.host = {
      compile: (source, options) => compileWith(this.toolchain, source, options),
      execute: (program, job) =>
        new Promise((resolve) => {
          const worker = new Worker(THREAD, { workerData: { program, job } })
          const end = (result) => {
            clearTimeout(timer)
            void worker.terminate()
            resolve(result)
          }
          const timer = setTimeout(() => end({ output: '', failure: { kind: 'timeout' } }), timeoutMs)
          worker.once('message', end)
          worker.once('error', (error) => end({ output: '', failure: { kind: 'engine', message: error.message } }))
        }),
    }
  }

  async start() {
    this.toolchain = await createToolchain()
  }

  async run(code, input) {
    return this.result(await runC(this.host, code, input))
  }

  async check(code, input, tests) {
    const result = this.result(await checkC(this.host, code, input ?? '', tests))
    return { ...result, passed: !result.error && result.tests.length > 0 && result.tests.every((t) => t.passed) }
  }

  result({ output, error, tests = [] }) {
    return { output, tests, error: error ? { detail: error.stage === 'run' ? `${error.kind} (line ${error.line ?? '?'})` : `line ${error.line ?? '?'}: ${error.message}` } : null }
  }
}
