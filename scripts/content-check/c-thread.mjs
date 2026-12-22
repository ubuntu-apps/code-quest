/** One compiled C program for ClangEngine, run as the app runs it (src/features/languages/c/cProgram.ts). */
import { parentPort, workerData } from 'node:worker_threads'
import { executeProgram } from '../../src/features/languages/c/cProgram.ts'

parentPort.postMessage(await executeProgram(workerData.program, workerData.job))
