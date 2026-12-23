/**
 * Runs one compiled C program (WASI) and collects what it prints. Used by the app's run worker
 * and by the content checker, so programs behave the same in both.
 */
import { executeBrowserClangArtifact } from '@wasm-idle/llvm-core/clang'
import type { CFailure, Executed } from './cHarness.ts'
import { lineFinder, placesInStack } from './cDebugLines.ts'

/** A loop that prints without end would otherwise fill the memory before the time limit. */
const MAX_OUTPUT_BYTES = 200_000

export async function executeProgram(
  bytes: Uint8Array,
  { input, test, onOutput }: { input: string; test?: number; onOutput?: (output: string) => void },
): Promise<Executed> {
  let output = ''
  let reported: CFailure | null = null
  let testPassed: boolean | undefined
  let sent = false
  const find = lineFinder(bytes)
  // The innermost call that is in the learner's own code.
  const learnerLine = (): number => {
    // Chrome shows only 10 calls otherwise, and tools may put their own version of the trace there.
    const errors = Error as unknown as { stackTraceLimit?: number; prepareStackTrace?: unknown }
    const { stackTraceLimit, prepareStackTrace } = errors
    errors.stackTraceLimit = 40
    errors.prepareStackTrace = undefined
    const stack = new Error().stack ?? ''
    errors.stackTraceLimit = stackTraceLimit
    errors.prepareStackTrace = prepareStackTrace
    for (const place of placesInStack(stack)) {
      const at = find(place)
      if (at && at.file !== 'codequest.c') return at.line
    }
    return 0
  }
  const write = (chunk: string) => {
    output += chunk
    onOutput?.(output)
  }
  try {
    await executeBrowserClangArtifact(
      { bytes, target: 'wasm32-wasi', format: 'wasi-core-wasm', fileName: 'main.wasm' } as Parameters<typeof executeBrowserClangArtifact>[0],
      {
        captureOutput: false,
        maxOutputBytes: MAX_OUTPUT_BYTES,
        env: test === undefined ? {} : { CQ_TEST: String(test) },
        stdin: () => {
          if (sent || !input) return null
          sent = true
          return input
        },
        stdout: write,
        stderr: write,
        extraImports: ({ instance }) => ({
          codequest: {
            line: learnerLine,
            fail: (at: number, known: number, other: number) => {
              const memory = new Uint8Array((instance.current!.exports.memory as WebAssembly.Memory).buffer)
              let end = at
              while (memory[end]) end++
              const [kind = '', ...rest] = new TextDecoder().decode(memory.slice(at, end)).split(':')
              const message = rest.join(':')
              const line = known || (kind === 'leak' ? 0 : learnerLine())
              reported = { kind, ...(line ? { line } : {}), ...(other ? { other } : {}), ...(message ? { message } : {}) }
            },
            result: (passed: number) => {
              testPassed = passed !== 0
            },
          },
        }),
      },
    )
    return { output, failure: null, ...(testPassed === undefined ? {} : { testPassed }) }
  } catch (error) {
    return { output, failure: reported ?? failureOf(error) }
  }
}

function failureOf(error: unknown): CFailure {
  const message = error instanceof Error ? error.message : String(error)
  if (error instanceof Error && error.name === 'OutputLimitError') return { kind: 'output', message }
  // Chrome and Firefox and Safari word it differently, but all throw a RangeError or say "recursion"/"stack".
  if (error instanceof RangeError || /call stack|recursion/i.test(message)) return { kind: 'stack', message }
  if (/divide by zero|division by zero/i.test(message)) return { kind: 'divide', message }
  // Bad pointers are reported by the checks, so this is the memory for calls running out.
  if (/out of bounds/i.test(message)) return { kind: 'stack', message }
  return { kind: 'trap', message }
}
