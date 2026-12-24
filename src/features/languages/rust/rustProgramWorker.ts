/** The Web Worker that runs one compiled Rust program: a new one each time, so Stop can end it. */
import type { ProgramMessage } from '../runtime/programRun'
import { runProgram, type RustRun } from './rustProgram'

export interface RustProgramJob {
  program: Uint8Array
  input: string
  test?: number
}

const post = (message: ProgramMessage<RustRun>) => self.postMessage(message)

/** Output reaches the page at most every 100 ms, so a loop that prints a lot doesn't flood it. */
const THROTTLE_MS = 100

self.onmessage = async ({ data: { program, ...options } }: MessageEvent<RustProgramJob>) => {
  let last = 0
  post({ type: 'started' })
  const result = await runProgram(program, {
    ...options,
    onOutput: (output) => {
      if (Date.now() - last < THROTTLE_MS) return
      last = Date.now()
      post({ type: 'output', output })
    },
  })
  post({ type: 'done', result })
}
