/**
 * Turns RISC-V assembly (RV32IM) into a program for machine.ts. Every line the learner writes stays
 * one step, also the short forms that a real assembler turns into two instructions (`li`, `la`), so
 * that what they step through is what they wrote.
 *
 * No imports apart from types, so Node (the content checker) can load this file directly.
 */
import type { FriendlyCodeError } from '../LanguagePack.ts'

export type Operation = { name: string; line: number; rd: number; rs1: number; rs2: number; imm: number }

export interface Program {
  operations: Operation[]
  /** Where execution starts: at `main`, if there is one. */
  start: number
  /** Labels in the code (the number of an operation) and in `.data` (an address). */
  code: Map<string, number>
  data: Map<string, { address: number; size: number; kind: DataKind; line: number }>
  /** What `.data` holds at the start. */
  bytes: Uint8Array
}

export type DataKind = 'word' | 'half' | 'byte' | 'text' | 'space'

/** Where things are, as in the RARS and Venus simulators. */
export const DATA_START = 0x10010000
export const CODE_START = 0x00400000
const MOST_DATA = 1 << 16

/** The names of x0 to x31, as programs use them. */
export const REGISTERS = ['zero', 'ra', 'sp', 'gp', 'tp', 't0', 't1', 't2', 's0', 's1', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 't3', 't4', 't5', 't6'] as const

const REGISTER_NUMBERS = new Map<string, number>([...REGISTERS.map((name, i) => [name, i] as const), ...REGISTERS.map((_, i) => [`x${i}`, i] as const), ['fp', 8]])

export const registerNumber = (name: string): number | undefined => REGISTER_NUMBERS.get(name)

export class AssemblyMistake extends Error {
  readonly error: FriendlyCodeError
  constructor(error: FriendlyCodeError) {
    super(error.detail)
    this.error = error
  }
}

/** What an operation is written with: d, s and t are registers; i a small number, n any, h a shift, u 20 bits; l a place in the code, a a label in `.data`; m is `4(sp)`. */
const SHAPES: Record<string, string> = {}
const shape = (form: string, names: string) => names.split(' ').forEach((name) => (SHAPES[name] = form))
shape('dst', 'add sub mul mulh div divu rem remu and or xor sll srl sra slt sltu')
shape('dsi', 'addi andi ori xori slti sltiu')
shape('dsh', 'slli srli srai')
shape('dm', 'lw lh lb lhu lbu')
shape('tm', 'sw sh sb')
shape('stl', 'beq bne blt bge bltu bgeu bgt ble bgtu bleu')
shape('sl', 'beqz bnez bltz bgez bgtz blez')
shape('ds', 'mv not neg seqz snez sltz sgtz')
shape('dn', 'li')
shape('du', 'lui')
shape('da', 'la')
shape('l', 'j call')
shape('dl', 'jal')
shape('dsi', 'jalr')
shape('s', 'jr')
shape('', 'ret nop ecall')

/** How each part is shown in "Write it like this". */
const EXAMPLES: Record<string, string> = { dst: 't0, t1, t2', dsi: 't0, t1, 5', dsh: 't0, t1, 2', dm: 't0, 0(a0)', tm: 't0, 0(a0)', stl: 't0, t1, place', sl: 't0, place', ds: 't0, t1', dn: 't0, 5', du: 't0, 5', da: 'a0, numbers', l: 'place', dl: 'ra, place', s: 'ra', '': '' }

export const OPERATIONS = Object.keys(SHAPES)

const mistake = (line: number, title: string, detail: string, tip?: string): never => {
  throw new AssemblyMistake({ title, detail, ...(tip ? { tip } : {}), line, errorType: 'Assembly' })
}

/** The line without its comment. A `#` in quotes is no comment. */
export function withoutComment(line: string): string {
  const found = /^(?:[^#"']|"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?)*/.exec(line)
  return (found?.[0] ?? line).trim()
}

const ESCAPES: Record<string, string> = { n: '\n', t: '\t', '0': '\0', '\\': '\\', '"': '"', "'": "'" }
const unescape = (text: string) => text.replace(/\\(.)/g, (_, c: string) => ESCAPES[c] ?? c)

/** A number as it can be written: `12`, `-3`, `0xff`, `0b101`, `'A'`. */
function readNumber(text: string): number | null {
  const letter = /^'(\\.|[^'\\])'$/.exec(text)
  if (letter) return unescape(letter[1]!).charCodeAt(0)
  if (!/^[+-]?(?:0x[\da-f]+|0b[01]+|\d+)$/i.test(text)) return null
  const minus = text.startsWith('-')
  const value = Number(text.replace(/^[+-]/, ''))
  return minus ? -value : value
}

/** The words that look most like this one, for "Did you mean …?". */
function closest(word: string, words: readonly string[]): string | null {
  const distance = (a: string, b: string) => {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i)
    for (let i = 1; i <= a.length; i++) {
      const next = [i]
      for (let j = 1; j <= b.length; j++) next.push(Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)))
      row = next
    }
    return row[b.length]!
  }
  const best = words.map((w) => [distance(word, w), w] as const).sort((a, b) => a[0] - b[0])[0]
  return best && best[0] <= (word.length > 4 ? 2 : 1) ? best[1] : null
}

/** Splits `t0, "a, b", 5` at its commas. */
function splitParts(text: string): string[] {
  if (!text) return []
  const parts: string[] = []
  let part = ''
  for (const [piece] of text.matchAll(/"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?|[^"',]+|,|["']/g)) {
    if (piece === ',') {
      parts.push(part.trim())
      part = ''
    } else part += piece
  }
  return [...parts, part.trim()]
}

const LABEL = /^([A-Za-z_.$][\w.$]*)\s*:\s*/

export function assemble(code: string): Program {
  const program: Program = { operations: [], start: 0, code: new Map(), data: new Map(), bytes: new Uint8Array() }
  const bytes: number[] = []
  const lines = new Map<string, number>()
  const later: { operation: Operation; part: string; kind: 'l' | 'a' }[] = []
  let inData = false
  // Labels in `.data` get their address with the next value, when it is known how it has to be aligned.
  let waiting: string[] = []

  const align = (size: number) => {
    while (bytes.length % size !== 0) bytes.push(0)
  }
  const place = (kind: DataKind, line: number, values: number[]) => {
    for (const label of waiting) program.data.set(label, { address: DATA_START + bytes.length, size: values.length, kind, line })
    // `numbers: .word 1, 2` and more `.word` lines below it belong together.
    if (waiting.length === 0) {
      const last = [...program.data.values()].at(-1)
      if (last && last.kind === kind) last.size = DATA_START + bytes.length + values.length - last.address
    }
    waiting = []
    bytes.push(...values)
    if (bytes.length > MOST_DATA) mistake(line, 'Too much data', `All data together can have ${MOST_DATA} bytes here.`)
  }

  const directive = (name: string, rest: string, line: number) => {
    const parts = splitParts(rest)
    const sizes: Record<string, [number, DataKind]> = { '.word': [4, 'word'], '.half': [2, 'half'], '.byte': [1, 'byte'] }
    if (name === '.data' || name === '.text') {
      inData = name === '.data'
      return
    }
    if (name === '.globl' || name === '.global' || name === '.section' || name === '.align') return
    if (!inData) mistake(line, 'Data in the code', `\`${name}\` makes data, but this part is for code.`, 'Write `.data` on a line above it, and `.text` before the code.')
    if (sizes[name]) {
      const [size, kind] = sizes[name]
      if (parts.length === 0) mistake(line, 'Nothing to store', `After \`${name}\`, there has to be at least one number.`)
      align(size)
      const values = parts.flatMap((part) => {
        const value = readNumber(part)
        if (value === null) return mistake(line, 'Not a number', `\`${part}\` isn't a number.`, `Separate the numbers with commas: \`${name} 1, 2, 3\`.`)
        const most = 2 ** (8 * size)
        if (value >= most || value < -most / 2) return mistake(line, 'The number is too large', `${value} doesn't fit into ${size === 1 ? 'one byte' : `${size} bytes`}.`)
        return Array.from({ length: size }, (_, i) => (value >> (8 * i)) & 255)
      })
      return place(kind, line, values)
    }
    if (name === '.asciz' || name === '.string' || name === '.ascii') {
      const text = /^"((?:\\.|[^"\\])*)"$/.exec(rest)
      if (!text) return mistake(line, 'The text needs quotes', `After \`${name}\`, there has to be a text in double quotes.`, `Write it like this: \`${name} "Hello"\`.`)
      return place('text', line, [...new TextEncoder().encode(unescape(text[1]!)), ...(name === '.ascii' ? [] : [0])])
    }
    if (name === '.space' || name === '.zero') {
      const size = readNumber(rest)
      if (size === null || size < 0 || size > MOST_DATA) return mistake(line, 'Not a number', `\`${name}\` needs the number of bytes, such as \`${name} 16\`.`)
      align(4)
      return place('space', line, new Array<number>(size).fill(0))
    }
    const meant = closest(name, ['.data', '.text', '.word', '.byte', '.asciz', '.space'])
    mistake(line, 'Unknown directive', `\`${name}\` isn't known here.`, meant ? `Did you mean \`${meant}\`?` : undefined)
  }

  const readOperation = (text: string, line: number) => {
    const [, word = '', rest = ''] = /^(\S+)\s*(.*)$/.exec(text)!
    const name = word.toLowerCase()
    const shape = Object.hasOwn(SHAPES, name) ? SHAPES[name]! : null
    if (shape === null) {
      const meant = closest(name, OPERATIONS)
      return mistake(line, 'Unknown instruction', `\`${word}\` isn't an instruction.`, meant ? `Did you mean \`${meant}\`?` : name.endsWith(',') ? 'There is no comma after the name of the instruction.' : 'Look for a typing mistake. A name of a place needs a colon after it: `loop:`.')
    }
    const example = `Write it like this: \`${`${name} ${EXAMPLES[shape]}`.trim()}\`.`
    const operation: Operation = { name, line, rd: 0, rs1: 0, rs2: 0, imm: 0 }
    const parts = splitParts(rest)
    let form = shape
    if (name === 'jal' && parts.length === 1) {
      operation.rd = 1
      form = 'l'
    }
    if (parts.length !== form.length || parts.includes('')) {
      const count = form.length === 0 ? 'nothing' : form.length === 1 ? 'one thing' : `${form.length} things, with commas between them`
      return mistake(line, parts.length < form.length ? 'Something is missing' : 'The instruction doesn\'t fit', `After \`${name}\`, there has to be ${count}.`, example)
    }
    const register = (part: string) => {
      const number = registerNumber(part.toLowerCase())
      if (number !== undefined) return number
      if (readNumber(part) !== null) {
        const withNumber: Record<string, string> = { add: 'addi', and: 'andi', or: 'ori', xor: 'xori', sll: 'slli', srl: 'srli', sra: 'srai', slt: 'slti', mv: 'li' }
        const other = withNumber[name]
        return mistake(line, 'A number instead of a register', `\`${name}\` needs a register here, and \`${part}\` is a number.`, other ? `For a number, there is \`${other}\`.` : name === 'sub' ? 'To take away a number, add a negative one with `addi`.' : 'Put the number into a register with `li` first.')
      }
      return mistake(line, 'Unknown register', `\`${part}\` isn't a register.`, 'There are `t0` to `t6`, `s0` to `s11`, `a0` to `a7`, `ra`, `sp` and `zero`.')
    }
    const number = (part: string, least: number, most: number, tip: string) => {
      const value = readNumber(part)
      if (value === null) {
        const isRegister = registerNumber(part.toLowerCase()) !== undefined
        return mistake(line, isRegister ? 'A register instead of a number' : 'Not a number', `\`${name}\` needs a number here, and \`${part}\` ${isRegister ? 'is a register' : 'isn\'t one'}.`, isRegister && name.endsWith('i') && name !== 'li' ? `For a register, there is \`${name.slice(0, -1)}\`.` : example)
      }
      if (value < least || value > most) return mistake(line, 'The number is too large', `\`${name}\` can only take numbers from ${least} to ${most}.`, tip)
      return value
    }
    for (const [i, part] of parts.entries()) {
      const kind = form[i]!
      if (kind === 'd') operation.rd = register(part)
      else if (kind === 's') operation.rs1 = register(part)
      else if (kind === 't') operation.rs2 = register(part)
      else if (kind === 'i') operation.imm = number(part, -2048, 2047, 'Put a larger number into a register with `li`, and use the instruction without the `i`.')
      else if (kind === 'h') operation.imm = number(part, 0, 31, 'A register has 32 bits.')
      else if (kind === 'n') operation.imm = number(part, -(2 ** 31), 2 ** 32 - 1, 'A register has 32 bits. More doesn\'t fit.') | 0
      else if (kind === 'u') operation.imm = number(part, 0, 2 ** 20 - 1, 'It has 20 bits.')
      else if (kind === 'm') {
        const memory = /^([^()]*)\(\s*([^()\s]+)\s*\)$/.exec(part)
        if (!memory) return mistake(line, 'This isn\'t a place in memory', `\`${part}\` has to be a number and a register in brackets.`, example)
        operation.rs1 = register(memory[2]!)
        operation.imm = memory[1]!.trim() ? number(memory[1]!.trim(), -2048, 2047, 'Add the rest to the register first.') : 0
      } else later.push({ operation, part, kind: kind as 'l' | 'a' })
    }
    program.operations.push(operation)
  }

  for (const [i, whole] of code.split('\n').entries()) {
    const line = i + 1
    let text = withoutComment(whole)
    for (let label = LABEL.exec(text); label; label = LABEL.exec(text)) {
      const name = label[1]!
      if (lines.has(name)) mistake(line, 'The same name twice', `\`${name}\` is already the name of line ${lines.get(name)}.`, 'Give one of them another name.')
      lines.set(name, line)
      if (inData) waiting.push(name)
      else program.code.set(name, program.operations.length)
      text = text.slice(label[0].length)
    }
    if (!text) continue
    if (text.startsWith('.')) {
      const [, name = '', rest = ''] = /^(\S+)\s*(.*)$/.exec(text)!
      directive(name.toLowerCase(), rest, line)
    } else if (inData) mistake(line, 'Code in the data', `\`${text}\` is in the part for data.`, 'Write `.text` on a line above the code.')
    else readOperation(text, line)
  }
  if (waiting.length > 0) place('space', lines.get(waiting[0]!)!, [])

  for (const { operation, part, kind } of later) {
    const { line } = operation
    const inCode = program.code.get(part)
    const inMemory = program.data.get(part)
    if (kind === 'l') {
      if (inCode !== undefined) operation.imm = inCode
      else if (inMemory) mistake(line, 'You can\'t jump there', `\`${part}\` is data, and not code.`)
      else mistake(line, 'There is no such place', `No line has the name \`${part}\`.`, closestName(part, [...program.code.keys()]) ?? `Write \`${/^[A-Za-z_]\w*$/.test(part) ? part : 'name'}:\` in front of the line to jump to.`)
    } else if (inMemory) operation.imm = inMemory.address
    else if (inCode !== undefined) operation.imm = CODE_START + 4 * inCode
    else mistake(line, 'There is no such data', `Nothing in \`.data\` has the name \`${part}\`.`, closestName(part, [...program.data.keys()]) ?? undefined)
  }
  program.bytes = Uint8Array.from(bytes)
  program.start = program.code.get('main') ?? 0
  return program
}

function closestName(name: string, names: string[]): string | null {
  const meant = closest(name, names)
  return meant ? `Did you mean \`${meant}\`?` : null
}
