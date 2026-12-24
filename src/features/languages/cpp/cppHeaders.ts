/**
 * Prepares the library headers of a C++ program once. Reading `<iostream>` takes the compiler
 * several seconds, and it would do so for every run. So the `#include <...>` lines at the top of a
 * file are compiled on their own first ("precompiled header"), and programs that begin with the same
 * lines start from there. The lines stay in the program, so nothing changes for the learner: a
 * header they forgot is still missing, and line numbers stay the same.
 */
import type { ClangToolchain } from '@live-codes/clang-wasm/toolchain'

/** Each prepared set of headers is about 9 MB, so only the last few are kept. */
const KEPT = 6
/** Comments, empty lines and `#include <...>`, up to the first line that is something else. */
const TOP = /^(?:\s+|\/\/[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/|#[ \t]*include[ \t]*<[^>\n]+>[ \t]*(?=\n|\r|\/|$))*/
const INCLUDE = /^[ \t]*#[ \t]*include[ \t]*<([^>\n]+)>/gm

/** The library headers that a file includes before anything else. */
export function headersAtTop(code: string): string[] {
  const top = TOP.exec(code)?.[0] ?? ''
  const withoutBlocks = top.replace(/\/\*[\s\S]*?\*\//g, '')
  return [...withoutBlocks.matchAll(INCLUDE)].map(([, name]) => name.trim())
}

/**
 * Two of the library's own headers, changed so that the memory checks (../c/cMemory.ts) see what they need to:
 * `std::vector<bool>` changes single bits of memory that it never cleared, which isn't the learner's mistake.
 * And the ready-made part that shows text isn't checked, so the text is checked before it goes there.
 */
const CHANGES: { header: string; from: string; to: string }[] = [
  {
    header: '__vector/vector_bool.h',
    from: '__begin_          = __allocation.ptr;',
    to: '__begin_ = __allocation.ptr; for (size_type __i = 0; __i < __allocation.count; ++__i) std::__construct_at(__begin_ + __i, 0);',
  },
  {
    header: '__ostream/put_character_sequence.h',
    from: '__len) {',
    to: '__len) { __asan_loadN(reinterpret_cast<unsigned long>(__str), __len * sizeof(_CharT));',
  },
  {
    header: '__ostream/put_character_sequence.h',
    from: '_LIBCPP_BEGIN_NAMESPACE_STD',
    to: 'extern "C" void __asan_loadN(unsigned long, unsigned long);\n\n_LIBCPP_BEGIN_NAMESPACE_STD',
  },
]

function changeLibrary({ runtime, addFile }: ClangToolchain): void {
  for (const { header, from, to } of CHANGES) {
    const path = `include/c++/v1/${header}`
    const text = new TextDecoder().decode(runtime.memfs.getFileContents(path))
    if (!text.includes(from)) throw new Error(`The library's ${header} has changed: look at CHANGES in cppHeaders.ts`)
    addFile(path, text.replace(from, () => to))
  }
}

export class PreparedHeaders {
  /** What is in each file, the one used longest ago first. */
  private slots = new Map<string, string>()
  private toolchain: ClangToolchain

  constructor(toolchain: ClangToolchain) {
    this.toolchain = toolchain
    changeLibrary(toolchain)
  }

  /** The compiler arguments that let this file start from its prepared headers. `args` must be those the file is compiled with. */
  async argsFor(code: string, args: readonly string[]): Promise<string[]> {
    const headers = headersAtTop(code)
    if (headers.length === 0) return []
    const key = JSON.stringify([headers, args])
    let name = this.slots.get(key)
    if (!name) {
      name = this.freeSlot()
      if (!(await this.prepare(name, headers, args))) return []
    }
    this.slots.delete(key)
    this.slots.set(key, name)
    return ['-include-pch', `${name}.pch`]
  }

  private freeSlot(): string {
    if (this.slots.size < KEPT) return `codequest/headers${this.slots.size}`
    const [key, name] = this.slots.entries().next().value!
    this.slots.delete(key)
    return name
  }

  /** False if the headers can't be compiled, for example because one doesn't exist: compiling the file itself then shows the error. */
  private async prepare(name: string, headers: string[], args: readonly string[]): Promise<boolean> {
    const { runtime } = this.toolchain
    // The package only makes object files, so its command is changed on the way.
    const preparing = Object.create(runtime, {
      run: { value: (module: unknown, log: unknown, ...command: string[]) => runtime.run(module, log, ...command.map((arg) => (arg === '-emit-obj' ? '-emit-pch' : arg))) },
    }) as typeof runtime
    const code = headers.map((header) => `#include <${header}>\n`).join('')
    this.toolchain.addFile(`${name}.h`, '')
    const { error } = await this.toolchain.captureCompilerOutput(() =>
      preparing.compile({ input: `${name}.h`, code, obj: `${name}.pch`, language: 'CPP', compileArgs: [...args, '-x', 'c++-header'] }),
    )
    return !error
  }
}
