/** The Web Worker that runs one compiled C program: a new one each time, so Stop can end it. */
import { executeProgram } from './cProgram'
import type { Executed } from './cHarness'

export interface ProgramJob {
  program: Uint8Array
  input: string
  test?: number
}
export type ProgramMessage = { type: 'started' } | { type: 'output'; output: string } | { type: 'done'; result: Executed }

const post = (message: ProgramMessage) => self.postMessage(message)

/** Output reaches the page at most every 100 ms, so a loop that prints a lot doesn't flood it. */
const THROTTLE_MS = 100

self.onmessage = async ({ data: { program, input, test } }: MessageEvent<ProgramJob>) => {
  let last = 0
  post({ type: 'started' })
  const result = await executeProgram(program, {
    input,
    ...(test === undefined ? {} : { test }),
    onOutput: (output) => {
      // The program never pauses, so there is no timer to send the rest: `done` carries it.
      if (Date.now() - last < THROTTLE_MS) return
      last = Date.now()
      post({ type: 'output', output })
    },
  })
  post({ type: 'done', result })
}
