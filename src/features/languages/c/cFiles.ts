/**
 * Programs with more than one file, in one editor. A line such as `// ---- shapes.h ----` begins
 * a new file, up to the next such line. Each `.c` or `.cpp` file is compiled by itself and then linked, as
 * with a real compiler, so a missing `#include` or a function that is written twice is noticed.
 *
 * In each file the lines of the others are left empty, so every line keeps the number it has in
 * the editor.
 */
export interface SourceFile {
  name: string
  code: string
  /** Lines that the compiler reads first, as if from a header. They don't count as lines of the file. */
  before?: string
}

const FILE_LINE = /^\/\/ ?-{2,} ?([A-Za-z_][\w-]*\.(?:c|h|cpp|hpp|rs)) ?-{2,}\s*$/

/** The files of a program. Code without such lines is one file, main.c (or main.cpp). */
export function filesOf(code: string, only = 'main.c'): SourceFile[] {
  const lines = code.split('\n')
  const starts = lines.flatMap((line, at) => {
    const name = FILE_LINE.exec(line)?.[1]
    return name ? [{ name, at }] : []
  })
  if (starts.length === 0) return [{ name: only, code }]
  starts[0]!.at = 0 // What stands above the first file belongs to it.
  return starts.map(({ name, at }, i) => {
    const end = starts[i + 1]?.at ?? lines.length
    return { name, code: '\n'.repeat(at) + lines.slice(at, end).join('\n') }
  })
}

export const isHeader = ({ name }: SourceFile) => /\.h(?:pp)?$/.test(name)

/** The file with `main`: tests of functions go there. */
export function mainFile(files: SourceFile[]): SourceFile | undefined {
  const sources = files.filter((file) => !isHeader(file))
  return sources.find(({ code }) => /\bmain\s*\(/.test(code)) ?? sources[0]
}

const STANDARD = /^(?:assert|ctype|errno|float|limits|math|stdarg|stdbool|stddef|stdint|stdio|stdlib|string|time)\.h$/

export interface FileProblem {
  message: string
  line?: number
}

/** What the compiler would say in a confusing way or not at all. */
export function fileProblem(files: SourceFile[]): FileProblem | null {
  const names = files.map(({ name }) => name)
  const twice = files.find(({ name }, i) => names.indexOf(name) < i)
  if (twice) return { message: `two files are called ${twice.name}`, line: twice.code.length - twice.code.trimStart().length + 1 }
  if (!mainFile(files)) return { message: 'no .c file' }
  for (const { code } of files) {
    for (const [at, text] of code.split('\n').entries()) {
      const wanted = /^\s*#\s*include\s*"([^"]+)"/.exec(text)?.[1]
      if (wanted && !names.includes(wanted) && !STANDARD.test(wanted)) return { message: `'${wanted}' file not found`, line: at + 1 }
    }
  }
  return null
}

/** A file's code together with the program's own headers it includes, also by way of other headers. */
export function withItsHeaders(file: SourceFile, files: SourceFile[]): string {
  const found = new Set([file])
  for (const { code } of found) {
    for (const [, name] of code.matchAll(/^\s*#\s*include\s*"([^"]+)"/gm)) {
      const header = files.find((other) => other.name === name)
      if (header) found.add(header)
    }
  }
  return [...found].map(({ code }) => code).join('\n')
}
