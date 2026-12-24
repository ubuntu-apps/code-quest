/** One compiler for ClangEngine, in its own thread: runs and checks C or C++ as the app does (src/features/languages/c). */
import { parentPort, workerData } from 'node:worker_threads'
import { createToolchain } from '@live-codes/clang-wasm/toolchain'
import { compileWith } from '../../src/features/languages/c/clangCompiler.ts'
import { executeProgram } from '../../src/features/languages/c/cProgram.ts'
import { C, checkC, runC } from '../../src/features/languages/c/cHarness.ts'
import { CPP } from '../../src/features/languages/cpp/cppDialect.ts'

const dialect = workerData.language === 'cpp' ? CPP : C
const toolchain = createToolchain()
const host = { compile: async (files, options) => compileWith(await toolchain, files, options), execute: executeProgram }

parentPort.on('message', async ({ code, input, tests }) => {
  try {
    parentPort.postMessage(tests ? await checkC(host, code, input, tests, dialect) : await runC(host, code, input, dialect))
  } catch (error) {
    parentPort.postMessage({ output: '', error: { stage: 'run', kind: `engine: ${error.message}` } })
  }
})
