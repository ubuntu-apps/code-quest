/** The Node worker for one of the Rust compiler's threads, for its files, or for running a program (RustEngine.mjs). */
import { parentPort } from 'node:worker_threads'
import { runProgram } from '../../src/features/languages/rust/rustProgram.ts'
import { runThread } from '../../src/features/languages/rust/rustThread.ts'

parentPort.on('message', async (job) => {
  if (job.program) parentPort.postMessage(await runProgram(job.program, job.options))
  else await runThread(job, (message) => parentPort.postMessage(message))
})
