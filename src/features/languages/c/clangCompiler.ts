/** Compiles C with the Clang toolchain: shared by the app's compiler worker and the content checker. */
import { CLANG_DRIVER_DEFAULT_ARGS, compilerDiagnostics, type ClangToolchain } from '@live-codes/clang-wasm/toolchain'
import { isHeader, type SourceFile } from './cFiles.ts'
import type { Compiled, CompileOptions } from './cHarness.ts'
import { MEMORY_LIBRARY, MEMORY_LIBRARY_ARGS } from './cMemory.ts'

const LIBRARY = 'codequest/memory'

/** The compilers that have the library of memory checks ready: it is compiled once for each. */
const prepared = new WeakSet<ClangToolchain>()

export function compileWith(toolchain: ClangToolchain, files: SourceFile[], { args, checked = false }: CompileOptions): Promise<Compiled> {
  const { runtime } = toolchain
  const compile = (name: string, code: string, compileArgs: string[]) =>
    runtime.compile({ input: `${name}.c`, code, obj: `${name}.o`, language: 'C', compileArgs: [...CLANG_DRIVER_DEFAULT_ARGS, ...compileArgs] })
  return toolchain.lock(async () => {
    const { result, raw, error } = await toolchain.captureCompilerOutput(async () => {
      if (checked && !prepared.has(toolchain)) {
        toolchain.addFile(`${LIBRARY}.c`, '')
        await compile(LIBRARY, MEMORY_LIBRARY, MEMORY_LIBRARY_ARGS)
        prepared.add(toolchain)
      }
      for (const { name, code } of files) toolchain.addFile(name, code)
      const sources = files.filter((file) => !isHeader(file)).map((file) => ({ ...file, name: file.name.replace(/\.c$/, '') }))
      for (const { name, code, before } of sources) {
        if (before !== undefined) toolchain.addFile(`${name}.codequest.h`, before)
        await compile(name, code, [...args, ...(before === undefined ? [] : ['-include', `${name}.codequest.h`])])
      }
      await runtime.link([...sources.map(({ name }) => `${name}.o`), ...(checked ? [`${LIBRARY}.o`] : [])], 'main.wasm', 'none', 'C')
      return Uint8Array.from(runtime.memfs.getFileContents('main.wasm'))
    })
    return { program: error || !result?.length ? null : result, messages: compilerDiagnostics(raw) }
  })
}
