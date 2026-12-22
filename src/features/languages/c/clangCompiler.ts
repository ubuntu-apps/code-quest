/** Compiles C with the Clang toolchain: shared by the app's compiler worker and the content checker. */
import { CLANG_DRIVER_DEFAULT_ARGS, compilerDiagnostics, type ClangToolchain } from '@live-codes/clang-wasm/toolchain'
import type { Compiled, CompileOptions } from './cHarness.ts'

export function compileWith(toolchain: ClangToolchain, source: string, { args }: CompileOptions): Promise<Compiled> {
  return toolchain.lock(async () => {
    const { result, raw, error } = await toolchain.captureCompilerOutput(() =>
      toolchain.runtime.compileArtifact(source, { language: 'C', fileName: 'main.c', compileArgs: [...CLANG_DRIVER_DEFAULT_ARGS, ...args] }),
    )
    return { program: error || !result ? null : result.bytes, messages: compilerDiagnostics(raw) }
  })
}
