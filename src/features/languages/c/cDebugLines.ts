/**
 * Finds the line of C that a running program is at. The compiler adds a table of lines to the
 * program (DWARF 4, `.debug_line`), and the browser's stack trace says where in the program each
 * call is. Safari doesn't give those places: there, a message comes without a line.
 */
export interface SourceLine {
  file: string
  line: number
  /** False for the library's code in C++ headers, such as `vector`. */
  own: boolean
}

class Reader {
  at: number
  private readonly bytes: Uint8Array
  constructor(bytes: Uint8Array, at = 0) {
    this.bytes = bytes
    this.at = at
  }
  u8() {
    return this.bytes[this.at++] ?? 0
  }
  u16() {
    return this.u8() | (this.u8() << 8)
  }
  u32() {
    return (this.u16() | (this.u16() << 16)) >>> 0
  }
  leb(signed = false) {
    let value = 0
    let shift = 0
    let byte
    do {
      byte = this.u8()
      value += (byte & 0x7f) * 2 ** shift
      shift += 7
    } while (byte & 0x80)
    return signed && byte & 0x40 ? value - 2 ** shift : value
  }
  text() {
    let text = ''
    for (let c = this.u8(); c; c = this.u8()) text += String.fromCharCode(c)
    return text
  }
}

interface Row extends SourceLine {
  from: number
}

/** Rows sorted by the place in the program where they begin. `line` 0 marks a gap. */
function readRows(program: Uint8Array): Row[] {
  let code = 0
  let lines: Uint8Array | null = null
  const sections = new Reader(program, 8)
  while (sections.at < program.length) {
    const id = sections.u8()
    const size = sections.leb()
    const start = sections.at
    if (id === 10) code = start
    if (id === 0) {
      const length = sections.leb()
      const name = new TextDecoder().decode(program.subarray(sections.at, sections.at + length))
      if (name === '.debug_line') lines = program.subarray(sections.at + length, start + size)
    }
    sections.at = start + size
  }
  const rows: Row[] = []
  if (!lines || !code) return rows
  const r = new Reader(lines)
  while (r.at < lines.length) {
    const length = r.u32()
    const end = r.at + length
    const version = r.u16()
    if (version !== 4) {
      r.at = end
      continue
    }
    const headerLength = r.u32()
    const programStart = r.at + headerLength
    const minimum = r.u8()
    r.u8() // operations per instruction: 1
    r.u8() // default is_stmt
    const lineBase = (r.u8() << 24) >> 24
    const lineRange = r.u8()
    const opcodeBase = r.u8()
    const operands = Array.from({ length: opcodeBase - 1 }, () => r.u8())
    while (r.text());
    // The program's own files have no folder; the library's headers do.
    const files = [{ file: '', own: false }]
    for (let name = r.text(); name; name = r.text()) {
      files.push({ file: name.split('/').pop()!, own: r.leb() === 0 })
      r.leb()
      r.leb()
    }
    r.at = programStart
    let address = 0
    let file = 1
    let line = 1
    const row = (to = line) => rows.push({ from: code + address, ...(files[file] ?? files[0]!), line: to })
    while (r.at < end) {
      const op = r.u8()
      if (op >= opcodeBase) {
        const adjusted = op - opcodeBase
        address += Math.floor(adjusted / lineRange) * minimum
        line += lineBase + (adjusted % lineRange)
        row()
      } else if (op === 0) {
        const size = r.leb()
        const next = r.at + size
        const kind = r.u8()
        if (kind === 1) {
          row(0)
          address = 0
          file = 1
          line = 1
        } else if (kind === 2) address = r.u32()
        r.at = next
      } else if (op === 1) row()
      else if (op === 2) address += r.leb() * minimum
      else if (op === 3) line += r.leb(true)
      else if (op === 4) file = r.leb()
      else if (op === 8) address += Math.floor((255 - opcodeBase) / lineRange) * minimum
      else if (op === 9) address += r.u16()
      else for (let i = 0; i < operands[op - 1]!; i++) r.leb()
    }
  }
  return rows.sort((a, b) => a.from - b.from)
}

/** Reads the table when it is first needed: most programs never ask. */
export function lineFinder(program: Uint8Array): (place: number) => SourceLine | null {
  let rows: Row[] | null = null
  return (place) => {
    rows ??= readRows(program)
    let low = 0
    let high = rows.length
    while (low < high) {
      const middle = (low + high) >> 1
      if (rows[middle]!.from <= place) low = middle + 1
      else high = middle
    }
    const row = rows[low - 1]
    return row && row.line > 0 ? { file: row.file, line: row.line, own: row.own } : null
  }
}

/** The places in the program that a stack trace names, innermost first. */
export function placesInStack(stack: string): number[] {
  return [...stack.matchAll(/wasm-function\[\d+\]:0x([0-9a-f]+)/g)].map(([, hex]) => parseInt(hex!, 16))
}
