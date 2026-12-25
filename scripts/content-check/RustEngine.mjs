/**
 * Compiles and runs Rust for RustChecker in Node, with the same compiler and harness as the app.
 * The compiler comes with the npm package, so there is nothing else to install.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Worker } from 'node:worker_threads'
import { deserialize, serialize, setFlagsFromString } from 'node:v8'
import { runInNewContext } from 'node:vm'
import { checkRust, runRust } from '../../src/features/languages/rust/rustHarness.ts'
import { RustCompiler } from '../../src/features/languages/rust/RustCompiler.ts'
import { readCompiler, readLibrary, RUST_FILES } from '../rust-files.mjs'

/**
 * What the compiler made of each program, kept in .rust-files (not in git), so that checking a
 * section again compiles only what is new. The compiler gives the same result for the same program.
 */
const KEPT = join(RUST_FILES, 'checked')
const compilerCode = readFileSync(new URL('../../src/features/languages/rust/RustCompiler.ts', import.meta.url))

/**
 * Gives back the memory of compilers that have ended. Node doesn't notice how big it is and waits too
 * long, so that checking the whole course would fill the computer's memory.
 */
setFlagsFromString('--expose-gc')
const freeMemory = runInNewContext('gc')

const THREAD = new URL('./rust-thread.mjs', import.meta.url)

export class RustEngine {
  /** Each compiler has eight threads, but only one or two are busy at a time. */
  constructor({ size = 2, timeoutMs = 30_000 } = {}) {
    this.free = size
    this.timeoutMs = timeoutMs
    this.queue = []
  }

  async start() {
    const module = await WebAssembly.compile(readCompiler())
    const library = (await readLibrary()).map(([path, data]) => {
      const shared = new Uint8Array(new SharedArrayBuffer(data.length))
      shared.set(data)
      return [path, shared]
    })
    this.compiler = new RustCompiler({ module, library }, () => {
      const worker = new Worker(THREAD)
      return {
        start: (job, onMessage, onBroken) => {
          worker.on('message', onMessage).on('error', (error) => onBroken(error.message))
          worker.postMessage(job)
        },
        end: () => void worker.terminate(),
      }
    })
    this.host = {
      compile: (sources, more) => this.compile(sources, more),
      execute: (program, options) => this.execute(program, options),
    }
  }

  async stop() {}

  async compile(sources, more = []) {
    const name = createHash('sha256').update(compilerCode).update(JSON.stringify([sources, more])).digest('hex')
    const file = join(KEPT, name)
    if (existsSync(file)) return deserialize(readFileSync(file))
    const outcome = await this.compiler.compile(sources, more, AbortSignal.timeout(this.timeoutMs)).finally(freeMemory)
    mkdirSync(KEPT, { recursive: true })
    // Under another name first, so half a file is never taken for a whole one.
    writeFileSync(`${file}.${process.pid}`, serialize({ program: outcome.program && new Uint8Array(outcome.program), output: outcome.output }))
    renameSync(`${file}.${process.pid}`, file)
    return outcome
  }

  /** Runs a program in a worker of its own, which is ended when it takes too long. */
  execute(program, options) {
    const worker = new Worker(THREAD)
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => resolve({ output: '', failure: { kind: 'timeout' } }), this.timeoutMs)
      worker.once('message', (result) => {
        clearTimeout(timer)
        resolve(result)
      })
      worker.once('error', reject)
      worker.postMessage({ program, options })
    }).finally(() => worker.terminate())
  }

  /** Waits for a free place, so that only a few compilers work at the same time. */
  async inTurn(work) {
    if (this.free === 0) await new Promise((resolve) => this.queue.push(resolve))
    else this.free--
    try {
      return await work()
    } catch (error) {
      return { output: '', error: { stage: 'run', kind: `engine: ${error.message}` } }
    } finally {
      const next = this.queue.shift()
      if (next) next()
      else this.free++
    }
  }

  async run(code, input) {
    return this.result(await this.inTurn(() => runRust(this.host, code, input)))
  }

  async check(code, input, tests) {
    const result = this.result(await this.inTurn(() => checkRust(this.host, code, input ?? '', tests)))
    return { ...result, passed: !result.error && result.tests.length > 0 && result.tests.every((t) => t.passed) }
  }

  result({ output, error, tests = [] }) {
    const said = error && [error.code, error.message ?? error.kind].filter(Boolean).join(' ')
    return { output, tests, error: error ? { ...error, detail: `line ${error.line ?? '?'}: ${said}` } : null }
  }
}
