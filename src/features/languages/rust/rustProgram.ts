/**
 * Runs one compiled Rust program and collects what it prints. Used by the app's run worker and by
 * the content checker, so programs behave the same in both.
 */

/** Why a program stopped early. */
export interface RustFailure {
  /** `panic`, or `stack`, `output`, `exit`, `trap`. */
  kind: string
  /** What the panic said, or the exit code. */
  message?: string
  line?: number
  column?: number
}

export interface RustRun {
  output: string
  failure: RustFailure | null
  /** What the test chosen with `test` gave. */
  testPassed?: boolean
}

export interface RustRunOptions {
  input: string
  /** Runs this test (its index) instead of `main`. */
  test?: number
  onOutput?: (output: string) => void
}

/** A loop that prints without end would otherwise fill the memory before the time limit. */
const MAX_OUTPUT = 200_000

class Ended extends Error {}
class TooMuchOutput extends Error {}

/** "thread 'main' (1) panicked at /w/main.rs:5:21:", then what it says, then a note about backtraces. */
const PANIC = /\n?thread '[^'\n]*'(?: \(\d+\))? panicked at (.+?):(\d+):(\d+):\n([\s\S]*?)(?:\nnote: [^\n]*)?\n?$/

export async function runProgram(bytes: Uint8Array, { input, test, onOutput }: RustRunOptions): Promise<RustRun> {
  let output = ''
  let exitCode = 0
  const typed = new TextEncoder().encode(input)
  let read = 0
  // One decoder per stream, as a character may be split between two writes.
  const decoders = [new TextDecoder(), new TextDecoder()]
  // Set as soon as the program is there; it can't call anything before.
  let memory!: WebAssembly.Memory
  const view = () => new DataView(memory.buffer)
  function* parts(list: number, count: number) {
    for (let i = 0; i < count; i++) yield new Uint8Array(memory.buffer, view().getUint32(list + i * 8, true), view().getUint32(list + i * 8 + 4, true))
  }
  const BAD = 8
  const known: Record<string, (...given: number[]) => number> = {
    fd_write: (n, list, count, result) => {
      if (n !== 1 && n !== 2) return BAD
      let written = 0
      for (const part of parts(list!, count!)) {
        output += decoders[n - 1]!.decode(part, { stream: true })
        written += part.length
      }
      view().setUint32(result!, written, true)
      onOutput?.(output)
      if (output.length > MAX_OUTPUT) throw new TooMuchOutput()
      return 0
    },
    fd_read: (n, list, count, result) => {
      if (n !== 0) return BAD
      const before = read
      for (const part of parts(list!, count!)) {
        const piece = typed.subarray(read, read + part.length)
        part.set(piece)
        read += piece.length
      }
      view().setUint32(result!, read - before, true)
      return 0
    },
    fd_fdstat_get: (n, result) => {
      if (n! > 2) return BAD
      new Uint8Array(memory.buffer, result, 24).fill(0)
      view().setUint8(result!, 2)
      return 0
    },
    args_sizes_get: (count, size) => {
      view().setUint32(count!, 0, true)
      view().setUint32(size!, 0, true)
      return 0
    },
    args_get: () => 0,
    environ_get: () => 0,
    random_get: (pointer, length) => {
      for (let done = 0; done < length!; done += 65536) crypto.getRandomValues(new Uint8Array(memory.buffer, pointer! + done, Math.min(65536, length! - done)))
      return 0
    },
    clock_time_get: (clock, _precision, result) => {
      const ms = clock === 0 ? Date.now() : performance.now()
      view().setBigUint64(result!, BigInt(Math.round(ms * 1e6)), true)
      return 0
    },
    // std::thread::sleep: the worker can wait.
    poll_oneoff: (wanted, events, _count, result) => {
      const v = view()
      const until = performance.now() + Number(v.getBigUint64(wanted! + 24, true)) / 1e6
      while (v.getUint8(wanted! + 8) === 0 && performance.now() < until);
      v.setBigUint64(events!, v.getBigUint64(wanted!, true), true)
      v.setBigUint64(events! + 8, BigInt(0), true)
      v.setUint32(result!, 1, true)
      return 0
    },
    sched_yield: () => 0,
    proc_exit: (code) => {
      exitCode = code!
      throw new Ended()
    },
  }
  known.environ_sizes_get = known.args_sizes_get!
  const result = (failure: RustFailure | null, testPassed?: boolean): RustRun => ({ output, failure, ...(testPassed === undefined ? {} : { testPassed }) })
  try {
    const module = await WebAssembly.compile(bytes as Uint8Array<ArrayBuffer>)
    // Files and the like aren't there: the program gets an error it can handle.
    const system = Object.fromEntries(WebAssembly.Module.imports(module).map(({ name }) => [name, known[name] ?? (() => BAD)]))
    const { exports } = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: system })
    memory = exports.memory as WebAssembly.Memory
    if (test !== undefined) return result(null, (exports.codequest_test as (test: number) => number)(test) === 1)
    ;(exports._start as () => void)()
    return result(null)
  } catch (error) {
    if (error instanceof Ended) return result(exitCode === 0 ? null : { kind: 'exit', message: String(exitCode) })
    if (error instanceof TooMuchOutput) return result({ kind: 'output' })
    const panic = PANIC.exec(output)
    if (panic) {
      output = output.slice(0, panic.index)
      const own = panic[1]!.startsWith('/w/')
      return result({ kind: 'panic', message: panic[4]!, ...(own ? { line: Number(panic[2]), column: Number(panic[3]) } : {}) })
    }
    const message = error instanceof Error ? error.message : String(error)
    // The calls' memory lies at the very start, so running out of it is "out of bounds".
    const deep = error instanceof RangeError || /call stack|recursion|out of bounds/i.test(message)
    return result({ kind: deep ? 'stack' : 'trap', message })
  }
}
