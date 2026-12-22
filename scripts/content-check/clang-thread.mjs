/** One compiler for ClangEngine, in its own thread: runs and checks C as the app does (src/features/languages/c). */
import { parentPort } from 'node:worker_threads'
import { createToolchain } from '@live-codes/clang-wasm/toolchain'
import { compileWith } from '../../src/features/languages/c/clangCompiler.ts'
import { executeProgram } from '../../src/features/languages/c/cProgram.ts'
import { checkC, runC } from '../../src/features/languages/c/cHarness.ts'

const toolchain = createToolchain()
const host = { compile: async (source, options) => compileWith(await toolchain, source, options), execute: executeProgram }

parentPort.on('message', async ({ code, input, tests }) => {
  try {
    parentPort.postMessage(tests ? await checkC(host, code, input, tests) : await runC(host, code, input))
  } catch (error) {
    parentPort.postMessage({ output: '', error: { stage: 'run', kind: `engine: ${error.message}` } })
  }
})
