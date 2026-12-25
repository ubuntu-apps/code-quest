/** Compiles C and C++ with the Clang toolchain: shared by the app's compiler worker and the content checker. */
import { CLANG_DRIVER_DEFAULT_ARGS, compilerDiagnostics, type ClangToolchain } from '@live-codes/clang-wasm/toolchain'
import { isHeader, type SourceFile } from './cFiles.ts'
import type { Compiled, CompileOptions } from './cHarness.ts'
import { CPP_LIBRARY, CPP_LIBRARY_ARGS, CPP_SETTINGS } from '../cpp/cppRuntime.ts'
import { PreparedHeaders } from '../cpp/cppHeaders.ts'
import { MEMORY_LIBRARY, MEMORY_LIBRARY_ARGS } from './cMemory.ts'

/** What is linked into programs. */
const LIBRARIES = {
  memory: { language: 'C', name: 'codequest/memory', code: MEMORY_LIBRARY, args: MEMORY_LIBRARY_ARGS },
  exceptions: { language: 'CPP', name: 'codequest/exceptions', code: CPP_LIBRARY, args: CPP_LIBRARY_ARGS },
  settings: { language: 'CPP', name: 'codequest/settings', code: CPP_SETTINGS, args: [] },
} as const
type Library = keyof typeof LIBRARIES

/** The libraries that each compiler has ready: they are compiled once. */
const prepared = new WeakMap<ClangToolchain, Set<Library>>()
const preparedHeaders = new WeakMap<ClangToolchain, PreparedHeaders>()

export function compileWith(toolchain: ClangToolchain, files: SourceFile[], { args, language = 'C', checked = false }: CompileOptions): Promise<Compiled> {
  const { runtime } = toolchain
  const extension = { C: 'c', CPP: 'cpp' }
  // C++ always needs its exceptions, which need the library of memory checks.
  const libraries: Library[] = language === 'CPP' ? ['memory', 'exceptions', ...(checked ? [] : ['settings' as const])] : checked ? ['memory'] : []
  const compile = (name: string, code: string, language: 'C' | 'CPP', compileArgs: readonly string[]) =>
    runtime.compile({ input: `${name}.${extension[language]}`, code, obj: `${name}.o`, language, compileArgs: [...CLANG_DRIVER_DEFAULT_ARGS, ...compileArgs] })
  return toolchain.lock(async () => {
    const headers = preparedHeaders.get(toolchain) ?? new PreparedHeaders(toolchain)
    preparedHeaders.set(toolchain, headers)
    const sources = files.filter((file) => !isHeader(file)).map((file) => ({ ...file, name: file.name.replace(/\.\w+$/, ''), args: [...args] }))
    if (language === 'CPP') {
      for (const source of sources) source.args.push(...(await headers.argsFor(source.code, [...CLANG_DRIVER_DEFAULT_ARGS, ...args])))
    }
    const { result, raw, error } = await toolchain.captureCompilerOutput(async () => {
      const ready = prepared.get(toolchain) ?? new Set()
      prepared.set(toolchain, ready)
      for (const library of libraries.filter((library) => !ready.has(library))) {
        const { language, name, code, args } = LIBRARIES[library]
        toolchain.addFile(`${name}.${extension[language]}`, '')
        await compile(name, code, language, args)
        ready.add(library)
      }
      for (const { name, code } of files) toolchain.addFile(name, code)
      for (const { name, code, before, args } of sources) {
        if (before !== undefined) toolchain.addFile(`${name}.codequest.h`, before)
        await compile(name, code, language, [...args, ...(before === undefined ? [] : ['-include', `${name}.codequest.h`])])
      }
      await runtime.link([...sources.map(({ name }) => `${name}.o`), ...libraries.map((library) => `${LIBRARIES[library].name}.o`)], 'main.wasm', 'none', language)
      return Uint8Array.from(runtime.memfs.getFileContents('main.wasm'))
    })
    return { program: error || !result?.length ? null : result, messages: compilerDiagnostics(raw) }
  })
}
