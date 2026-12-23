/**
 * The Web Worker that holds the C compiler (CRuntime.ts). It stays alive between runs, because
 * starting Clang takes a second or more; the programs it makes run in a worker of their own
 * (cProgramWorker.ts), so an endless loop never costs a new compiler.
 */
import { createToolchain, type ClangToolchain } from '@live-codes/clang-wasm/toolchain'
import { CLANG_CDN_BASE } from '../../../runtimeVersions'
import { compileWith } from './clangCompiler'
import type { SourceFile } from './cFiles'
import type { Compiled, CompileOptions } from './cHarness'

/** A request without a program only gets the compiler ready. */
export type CompilerRequest = { id: number; program?: { files: SourceFile[]; options: CompileOptions } }
export type CompilerReply = { id: number } & ({ type: 'ready' } | { type: 'compiled'; compiled: Compiled } | { type: 'failed'; message: string })

let toolchain: Promise<ClangToolchain> | null = null

function clang(): Promise<ClangToolchain> {
  toolchain ??= createToolchain({ baseUrl: CLANG_CDN_BASE }).catch((error: unknown) => {
    toolchain = null // The next request tries again.
    throw error
  })
  return toolchain
}

const post = (reply: CompilerReply) => self.postMessage(reply)

self.onmessage = async ({ data: { id, program } }: MessageEvent<CompilerRequest>) => {
  try {
    const ready = await clang()
    if (!program) post({ id, type: 'ready' })
    else post({ id, type: 'compiled', compiled: await compileWith(ready, program.files, program.options) })
  } catch (error) {
    post({ id, type: 'failed', message: error instanceof Error ? error.message : String(error) })
  }
}
