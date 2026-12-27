/**
 * A small RISC-V computer: 32 registers, some memory, and one instruction after the other. It checks
 * every access to memory, so a program that goes past its data stops with a message instead of
 * reading or changing something else, as a real processor would let it.
 *
 * Runs are always the same, so "one step back" is simply a run with one step less.
 */
import type { FriendlyCodeError } from '../LanguagePack.ts'
import { CODE_START, DATA_START, REGISTERS, type Operation, type Program } from './assembler.ts'

export const STACK_TOP = 0x7ffffff0
const STACK_SIZE = 1 << 16
/** `ra` at the start: a `ret` from there ends the program. */
const END = CODE_START - 4
const LONGEST_OUTPUT = 20_000

/** More steps than any lesson needs. A run of this many takes a fraction of a second. */
export const MOST_STEPS = 1_000_000

const SP = 2
const A0 = 10
const A7 = 17

export const hex = (value: number) => `0x${(value >>> 0).toString(16).padStart(8, '0')}`

/** What the last step did, to show it. */
export interface Change {
  register?: number
  /** The first address that was written, and how many bytes. */
  written?: [address: number, size: number]
}

export class Machine {
  readonly registers = new Int32Array(32)
  output = ''
  /** The operation that comes next. */
  next: number
  steps = 0
  /** The line that was done last. */
  done: number | null = null
  ended = false
  /** It ended with a `ret` to whoever started it, and not by running out of lines or with `ecall`. */
  returned = false
  error: FriendlyCodeError | null = null
  change: Change = {}
  private readonly program: Program
  private readonly data: DataView
  private readonly stack = new DataView(new ArrayBuffer(STACK_SIZE))

  constructor(program: Program) {
    this.program = program
    this.next = program.start
    this.data = new DataView(program.bytes.slice().buffer)
    this.registers[SP] = STACK_TOP
    this.registers[1] = END
    this.ended = program.operations.length === 0
  }

  /** The line of the instruction that comes next. */
  get line(): number | null {
    return this.ended ? null : (this.program.operations[this.next]?.line ?? null)
  }

  /** Runs until the program ends, something goes wrong, or this many steps are done. */
  run(steps = MOST_STEPS): this {
    while (!this.ended && steps > 0) {
      this.step()
      steps -= 1
    }
    return this
  }

  /** The program took too long: it hasn't ended after a whole run. */
  get isEndless(): boolean {
    return !this.ended && this.steps >= MOST_STEPS
  }

  /** The words between the stack pointer and the top of the stack, with their addresses. */
  stackWords(most = 16): [address: number, value: number][] {
    const from = this.registers[SP]! >>> 0
    if (from % 4 !== 0 || from < STACK_TOP - STACK_SIZE) return []
    const words: [number, number][] = []
    for (let at = from; at < STACK_TOP && words.length < most; at += 4) words.push([at, this.stack.getInt32(at - (STACK_TOP - STACK_SIZE), true)])
    return words
  }

  /** Bytes from `.data`. */
  dataAt(address: number, size: number): Uint8Array {
    return new Uint8Array(this.data.buffer, address - DATA_START, size)
  }

  private fail(title: string, detail: string, tip?: string): never {
    throw { title, detail, ...(tip ? { tip } : {}), errorType: 'Machine' } satisfies FriendlyCodeError
  }

  private memory(address: number, size: number, does: 'read' | 'write'): [DataView, number] {
    const at = address >>> 0
    if (at % size !== 0) this.fail('Not at the start of a word', `This would ${does} ${size} bytes at ${hex(at)}, but that address can't be divided by ${size}.`, size === 4 ? 'Words are 4 bytes apart: 0, 4, 8, 12 …' : 'Two bytes have to begin at an even address.')
    const inData = at - DATA_START
    if (inData >= 0 && inData + size <= this.data.byteLength) return [this.data, inData]
    const bottom = STACK_TOP - STACK_SIZE
    if (at >= bottom && at + size <= STACK_TOP) {
      if (at < this.registers[SP]! >>> 0) this.fail('Below the stack', `This would ${does} memory at ${hex(at)}, which is below the stack pointer.`, 'Make room first: `addi sp, sp, -16`.')
      return [this.stack, at - bottom]
    }
    if (at < bottom && at >= bottom - STACK_SIZE) this.fail('Stack overflow', `The stack is full: all of its ${STACK_SIZE} bytes are in use.`, 'Does a function call itself without an end? Or is room taken in a loop, and never given back?')
    const where = at === 0 ? 'The address is 0, so the register probably never got one.' : inData >= 0 && inData < this.data.byteLength + 4096 ? 'That is just behind your data.' : at >= STACK_TOP && at < STACK_TOP + 4096 ? 'That is above the stack.' : 'Nothing of yours is there.'
    return this.fail('Outside your memory', `This would ${does} memory at ${hex(at)}. ${where}`, at === 0 || inData < 0 ? 'Put the address of your data into the register with `la` first.' : 'Your data ends before that. In a loop, count how often it runs, and how far the address moves each time.')
  }

  private load(address: number, size: 1 | 2 | 4, signed: boolean): number {
    const [view, at] = this.memory(address, size, 'read')
    if (size === 4) return view.getInt32(at, true)
    if (size === 2) return signed ? view.getInt16(at, true) : view.getUint16(at, true)
    return signed ? view.getInt8(at) : view.getUint8(at)
  }

  private store(address: number, size: 1 | 2 | 4, value: number) {
    const [view, at] = this.memory(address, size, 'write')
    if (size === 4) view.setInt32(at, value, true)
    else if (size === 2) view.setInt16(at, value, true)
    else view.setInt8(at, value)
    this.change = { written: [address >>> 0, size] }
  }

  private print(text: string) {
    this.output += text
    if (this.output.length > LONGEST_OUTPUT) this.fail('Too much output', 'The program printed more than fits here, so it was stopped.', 'Look for a loop that never ends.')
  }

  /** `ecall` asks for something, and `a7` says what: the numbers are those of the RARS simulator. */
  private callSystem() {
    const value = this.registers[A0]!
    switch (this.registers[A7]) {
      case 1:
        return this.print(String(value))
      case 4: {
        const bytes: number[] = []
        for (let at = value; ; at += 1) {
          const byte = this.load(at, 1, false)
          if (byte === 0) break
          bytes.push(byte)
        }
        return this.print(new TextDecoder().decode(Uint8Array.from(bytes)))
      }
      case 11:
        return this.print(String.fromCodePoint(value & 0xff))
      case 34:
        return this.print(hex(value))
      case 35:
        return this.print(`0b${(value >>> 0).toString(2).padStart(32, '0')}`)
      case 36:
        return this.print(String(value >>> 0))
      case 10:
      case 93:
        this.ended = true
        return
      default:
        this.fail('Unknown request', `\`ecall\` looks at \`a7\` to see what you want, and it is ${this.registers[A7]}.`, '1 prints the number in `a0`, 4 the text it points to, 11 a character, and 10 ends the program.')
    }
  }

  private jumpTo(address: number) {
    if (address === END) {
      this.ended = true
      this.returned = true
      return
    }
    const index = (address - CODE_START) / 4
    if (!Number.isInteger(index) || index < 0 || index >= this.program.operations.length) {
      this.fail('Jumped to nowhere', `There is no instruction at ${hex(address)}.`, 'Has `ra` been changed? A function that calls another one has to save it on the stack first.')
    }
    this.next = index
  }

  step(): void {
    if (this.ended) return
    const operation = this.program.operations[this.next]!
    this.change = {}
    this.done = operation.line
    const here = this.next
    this.next = here + 1
    this.steps += 1
    try {
      this.perform(operation, here)
    } catch (thrown) {
      if (!thrown || typeof thrown !== 'object' || !('title' in thrown)) throw thrown
      this.error = { ...(thrown as FriendlyCodeError), line: operation.line }
      this.next = here
      this.ended = true
      return
    }
    if (this.next >= this.program.operations.length) this.ended = true
  }

  private set(register: number, value: number) {
    if (register === 0) return
    this.registers[register] = value
    this.change = { register }
  }

  private perform({ name, rd, rs1, rs2, imm }: Operation, here: number) {
    const a = this.registers[rs1]!
    const b = this.registers[rs2]!
    const branch = (isTrue: boolean) => {
      if (isTrue) this.next = imm
    }
    switch (name) {
      case 'add': return this.set(rd, a + b)
      case 'sub': return this.set(rd, a - b)
      case 'mul': return this.set(rd, Math.imul(a, b))
      case 'mulh': return this.set(rd, Number((BigInt(a) * BigInt(b)) >> 32n))
      // Dividing by 0 is no error on this processor: it gives -1, and the rest is the whole number.
      case 'div': return this.set(rd, b === 0 ? -1 : a / b)
      case 'divu': return this.set(rd, b === 0 ? -1 : (a >>> 0) / (b >>> 0))
      case 'rem': return this.set(rd, b === 0 ? a : a % b)
      case 'remu': return this.set(rd, b === 0 ? a : (a >>> 0) % (b >>> 0))
      case 'and': return this.set(rd, a & b)
      case 'or': return this.set(rd, a | b)
      case 'xor': return this.set(rd, a ^ b)
      case 'sll': return this.set(rd, a << (b & 31))
      case 'srl': return this.set(rd, a >>> (b & 31))
      case 'sra': return this.set(rd, a >> (b & 31))
      case 'slt': return this.set(rd, a < b ? 1 : 0)
      case 'sltu': return this.set(rd, a >>> 0 < b >>> 0 ? 1 : 0)
      case 'addi': return this.set(rd, a + imm)
      case 'andi': return this.set(rd, a & imm)
      case 'ori': return this.set(rd, a | imm)
      case 'xori': return this.set(rd, a ^ imm)
      case 'slti': return this.set(rd, a < imm ? 1 : 0)
      case 'sltiu': return this.set(rd, a >>> 0 < imm >>> 0 ? 1 : 0)
      case 'slli': return this.set(rd, a << imm)
      case 'srli': return this.set(rd, a >>> imm)
      case 'srai': return this.set(rd, a >> imm)
      case 'lw': return this.set(rd, this.load(a + imm, 4, true))
      case 'lh': return this.set(rd, this.load(a + imm, 2, true))
      case 'lhu': return this.set(rd, this.load(a + imm, 2, false))
      case 'lb': return this.set(rd, this.load(a + imm, 1, true))
      case 'lbu': return this.set(rd, this.load(a + imm, 1, false))
      case 'sw': return this.store(a + imm, 4, b)
      case 'sh': return this.store(a + imm, 2, b)
      case 'sb': return this.store(a + imm, 1, b)
      case 'beq': return branch(a === b)
      case 'bne': return branch(a !== b)
      case 'blt': return branch(a < b)
      case 'bge': return branch(a >= b)
      case 'bltu': return branch(a >>> 0 < b >>> 0)
      case 'bgeu': return branch(a >>> 0 >= b >>> 0)
      case 'bgt': return branch(a > b)
      case 'ble': return branch(a <= b)
      case 'bgtu': return branch(a >>> 0 > b >>> 0)
      case 'bleu': return branch(a >>> 0 <= b >>> 0)
      case 'beqz': return branch(a === 0)
      case 'bnez': return branch(a !== 0)
      case 'bltz': return branch(a < 0)
      case 'bgez': return branch(a >= 0)
      case 'bgtz': return branch(a > 0)
      case 'blez': return branch(a <= 0)
      case 'mv': return this.set(rd, a)
      case 'not': return this.set(rd, ~a)
      case 'neg': return this.set(rd, -a)
      case 'seqz': return this.set(rd, a === 0 ? 1 : 0)
      case 'snez': return this.set(rd, a !== 0 ? 1 : 0)
      case 'sltz': return this.set(rd, a < 0 ? 1 : 0)
      case 'sgtz': return this.set(rd, a > 0 ? 1 : 0)
      case 'li':
      case 'la': return this.set(rd, imm)
      case 'lui': return this.set(rd, imm << 12)
      case 'nop': return
      case 'ecall': return this.callSystem()
      case 'j':
        this.next = imm
        return
      case 'call':
        this.set(1, CODE_START + 4 * (here + 1))
        this.next = imm
        return
      case 'jal':
        this.set(rd, CODE_START + 4 * (here + 1))
        this.next = imm
        return
      case 'jalr':
        this.set(rd, CODE_START + 4 * (here + 1))
        return this.jumpTo((a + imm) & ~1)
      case 'jr': return this.jumpTo(a)
      case 'ret': return this.jumpTo(this.registers[1]!)
      default: throw new Error(`No such operation: ${name}`)
    }
  }
}

/** A register's value to show: addresses as they are usually written, everything else as a number. */
export function showValue(register: number, value: number): string {
  const isAddress = register === SP || register === 1 || (value >= DATA_START && value < DATA_START + STACK_SIZE)
  return isAddress ? hex(value) : String(value)
}

/** The same 32 bits, written in another way. */
export function inBase(value: number, base: 2 | 16): string {
  return `${base === 2 ? '0b' : '0x'}${(value >>> 0).toString(base)}`
}

/** The registers a program uses, in the order of their numbers. */
export function usedRegisters({ operations }: Program): number[] {
  const used = new Set(operations.flatMap(({ name, rd, rs1, rs2 }) => [rd, rs1, rs2, ...(name === 'ecall' ? [A0, A7] : []), ...(name === 'call' || name === 'ret' ? [1] : [])]))
  used.delete(0)
  return REGISTERS.map((_, i) => i).filter((i) => used.has(i))
}
