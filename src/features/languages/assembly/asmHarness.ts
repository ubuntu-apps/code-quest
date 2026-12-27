/**
 * Runs learners' assembly and checks it. The app and the content checker (scripts/content-check/
 * AssemblyEngine.mjs) both use this file, so a check runs the same way everywhere.
 *
 * A challenge's setup is assembly too: it puts the numbers into the registers that the challenge
 * starts with. Each test runs the program anew, some with other numbers, so an answer that only
 * works for one of them fails.
 */
import type { RuntimeAssertionTest } from '../../curriculum/content/types.ts'
import type { ChallengeCheckResult, ChallengeTestResult, CodeRunResult, FriendlyCodeError } from '../LanguagePack.ts'
import { assemble, AssemblyMistake, DATA_START, registerNumber, REGISTERS, withoutComment, type Program } from './assembler.ts'
import { Machine, MOST_STEPS, STACK_TOP, showValue, usedRegisters } from './machine.ts'

/** What a test starts with instead of the challenge's own numbers. */
interface Start {
  /** Registers, such as `{ "a0": 7 }`. */
  registers?: Record<string, number>
  /** What is in `.data`, such as `{ "numbers": [4, 5, 6], "name": "Ada" }`: as much as there is room for. */
  data?: Record<string, number[] | string>
  /** Calls one function instead of running the program: `["add", 2, 3]`. A text is the address of a label. */
  call?: [name: string, ...values: (number | string)[]]
}

/** One test, as JSON in the lesson file. */
export type AsmTest = { with?: Start } & (
  | { register: [name: string, value: number] }
  | { words: [label: string, values: number[]] }
  | { bytes: [label: string, values: number[]] }
  /** The text there, up to its 0. */
  | { text: [label: string, text: string] }
  | { prints: string }
  | { matches: string }
  | { avoids: string }
)

export { inBase } from './machine.ts'

export const TOO_LONG: FriendlyCodeError = {
  title: 'The program never ends',
  detail: `It was stopped after ${MOST_STEPS.toLocaleString('en')} instructions.`,
  tip: 'Look at the jumps backwards. Something has to change each time, so that the condition for the jump becomes false. And a program with functions needs an end: otherwise it runs on into the next function.',
  errorType: 'Timeout',
}

/** A computer that is ready to run the code, after the setup. Throws an AssemblyMistake. */
export function prepare(code: string, setup = '', start: Start = {}): { program: Program; machine: Machine } {
  const program = assemble(code)
  const machine = new Machine(program)
  if (setup) {
    const before = assemble(setup)
    const { registers } = new Machine(before).run()
    for (const register of usedRegisters(before)) machine.registers[register] = registers[register]!
  }
  for (const [name, value] of Object.entries(start.registers ?? {})) machine.registers[registerNumber(name)!] = value
  for (const [label, values] of Object.entries(start.data ?? {})) {
    const place = program.data.get(label)
    if (!place) continue
    const bytes = machine.dataAt(place.address, place.size)
    const isSmall = place.kind === 'byte' || place.kind === 'text'
    const content = typeof values === 'string' ? new TextEncoder().encode(`${values}\0`) : isSmall ? Uint8Array.from(values) : new Uint8Array(Int32Array.from(values).buffer)
    bytes.set(content.slice(0, place.size))
  }
  if (start.call) enter(program, machine, start.call)
  return { program, machine }
}

/** What a function has to give back as it was: `s0` to `s11` hold these numbers when a test calls it. */
const KEPT = [8, 9, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27].map((register, i) => [register, 1000 + i] as const)

function enter(program: Program, machine: Machine, [name, ...values]: NonNullable<Start['call']>) {
  const place = program.code.get(name)
  if (place === undefined) throw new AssemblyMistake({ title: 'The function is missing', detail: `There is no place with the name \`${name}\`.`, errorType: 'Assembly' })
  if (place >= program.operations.length) throw new AssemblyMistake({ title: 'The function is empty', detail: `Behind \`${name}:\`, there is no instruction yet.`, errorType: 'Assembly' })
  machine.next = place
  for (const [i, value] of values.entries()) machine.registers[10 + i] = typeof value === 'number' ? value : (program.data.get(value)?.address ?? 0)
  for (const [register, value] of KEPT) machine.registers[register] = value
}

/** What a function has left behind in a register that belongs to its caller. */
function findDamage(machine: Machine, start: Start | undefined): string | null {
  if (!start?.call) return null
  if (!machine.returned) return 'the function doesn\'t come back. It has to end with `ret`.'
  if (machine.registers[2] !== STACK_TOP) return '`sp` isn\'t where it was before. Give back exactly as much of the stack as you took.'
  const changed = KEPT.find(([register, value]) => machine.registers[register] !== value)
  return changed ? `\`${REGISTERS[changed[0]]}\` has another number than before. A function has to save the \`s\` registers it uses, and bring them back.` : null
}

const problemOf = (machine: Machine) => machine.error ?? (machine.isEndless ? TOO_LONG : null)

function guarded<T>(work: () => T): T | { mistake: FriendlyCodeError } {
  try {
    return work()
  } catch (thrown) {
    if (thrown instanceof AssemblyMistake) return { mistake: thrown.error }
    throw thrown
  }
}

/** The registers the program used, one in each line: the result of a program that prints nothing. */
function listRegisters(program: Program, machine: Machine): string {
  return usedRegisters(program)
    .map((register) => `${REGISTERS[register]} = ${showValue(register, machine.registers[register]!)}`)
    .join('\n')
}

/**
 * How a challenge starts when the learner tries it: usually with the setup alone, so nothing. If
 * all it wants is a function, there may be no main part, so then as the first test calls it.
 */
function exampleOf(tests: RuntimeAssertionTest[]): Start | undefined {
  const starts = tests.map(({ assertion }) => JSON.parse(assertion) as AsmTest).flatMap((test) => ('matches' in test || 'avoids' in test ? [] : [test.with]))
  return starts.every((start) => start?.call) ? starts[0] : undefined
}

/** What the program prints, or its registers at the end if it prints nothing. */
export function runAssembly(code: string, setup?: string, tests: RuntimeAssertionTest[] = []): CodeRunResult {
  const result = guarded(() => {
    const { program, machine } = prepare(code, setup, exampleOf(tests))
    machine.run()
    return { output: machine.output || listRegisters(program, machine), error: problemOf(machine) }
  })
  return 'mistake' in result ? { output: '', error: result.mistake } : result
}

/** The code without comments, for tests that look at how it is written. */
const codeOnly = (code: string) => code.split('\n').map(withoutComment).filter(Boolean).join('\n')

const startsWith = ({ registers = {}, data = {}, call }: Start) => {
  const values = [
    ...Object.entries(registers).map(([name, value]) => `${name} = ${value}`),
    ...Object.entries(data).map(([label, values]) => `${label} = ${typeof values === 'string' ? `“${values}”` : values.join(', ')}`),
  ].join(' and ')
  return [...(call ? [`Calling ${call[0]}(${call.slice(1).join(', ')})`] : []), ...(values ? [`${call ? 'with' : 'With'} ${values}`] : [])].join(' ')
}

function lookAt(test: AsmTest, code: string, setup?: string): string | null {
  if ('matches' in test) return new RegExp(test.matches, 'mi').test(codeOnly(code)) ? null : 'It isn\'t in your code yet.'
  if ('avoids' in test) return new RegExp(test.avoids, 'mi').test(codeOnly(code)) ? 'It is still in your code.' : null
  const { program, machine } = prepare(code, setup, test.with)
  const problem = problemOf(machine.run())
  const when = test.with ? `${startsWith(test.with)}: ` : ''
  if (problem) return `${when}${problem.title}. ${problem.detail}`
  const damage = findDamage(machine, test.with)
  if (damage) return `${when}${damage}`
  if ('register' in test) {
    const [name, value] = test.register
    const actual = machine.registers[registerNumber(name)!]!
    return actual === value ? null : `${when}${name} is ${actual} at the end, and not ${value}.`
  }
  if ('words' in test) {
    const [label, values] = test.words
    const place = program.data.get(label)
    if (!place || place.size < values.length * 4) return `There is no \`${label}\` with ${values.length} words in the data.`
    const bytes = machine.dataAt(place.address, values.length * 4)
    const actual = [...new Int32Array(bytes.slice().buffer)]
    return actual.every((word, i) => word === values[i]) ? null : `${when}${label} is ${actual.join(', ')} at the end.`
  }
  if ('bytes' in test || 'text' in test) {
    const [label, wanted] = 'bytes' in test ? test.bytes : test.text
    const place = program.data.get(label)
    if (!place) return `There is no \`${label}\` in the data.`
    const bytes = [...machine.dataAt(place.address, place.size)]
    if (typeof wanted === 'string') {
      const end = bytes.indexOf(0)
      const text = new TextDecoder().decode(Uint8Array.from(end < 0 ? bytes : bytes.slice(0, end)))
      return text === wanted ? null : `${when}${label} is “${text}” at the end.`
    }
    const actual = bytes.slice(0, wanted.length)
    return actual.length === wanted.length && actual.every((byte, i) => byte === (wanted[i]! & 255)) ? null : `${when}${label} is ${actual.join(', ')} at the end.`
  }
  return machine.output.trimEnd() === test.prints ? null : `${when}it prints ${machine.output ? `“${machine.output.trimEnd()}”` : 'nothing'}.`
}

export function checkAssembly(code: string, setup: string | undefined, tests: RuntimeAssertionTest[]): ChallengeCheckResult {
  const run = runAssembly(code, setup, tests)
  if (run.error) return { ...run, passed: false, tests: [] }
  const results = tests.map(({ id, label, assertion }): ChallengeTestResult => {
    const looked = guarded(() => ({ problem: lookAt(JSON.parse(assertion) as AsmTest, code, setup) }))
    const problem = 'mistake' in looked ? `${looked.mistake.title}. ${looked.mistake.detail}` : looked.problem
    return { id, label, passed: problem === null, ...(problem ? { detail: problem } : {}) }
  })
  return { ...run, tests: results, passed: results.length > 0 && results.every((result) => result.passed) }
}

/** What the step-by-step view shows after this many steps. */
export interface Moment {
  steps: number
  /** The line that comes next. `null`: the program is over. */
  line: number | null
  /** What was called to start it, such as `Calling add(2, 3)`, if there is no main part. */
  start: string
  /** The line that was just done. */
  done: number | null
  registers: { name: string; value: string; number: number; isNew: boolean }[]
  memory: { name: string; cells: { value: string; isNew: boolean }[] }[]
  output: string
  error: FriendlyCodeError | null
  ended: boolean
}

const MOST_CELLS = 24

/** The computer after a number of steps (`Infinity`: at the end). Throws nothing: a mistake in the code is the `error`. */
export function momentAfter(code: string, setup: string | undefined, steps: number, tests: RuntimeAssertionTest[] = []): Moment {
  const example = exampleOf(tests)
  const start = example ? startsWith(example) : ''
  const result = guarded((): Moment => {
    const { program, machine } = prepare(code, setup, example)
    const last = Math.min(steps, MOST_STEPS)
    machine.run(last - 1)
    if (steps > 0) machine.run(1)
    const { register, written } = machine.change
    // Also the ones that the challenge starts with, so that they are there to see before anything is written.
    const shown = [...new Set([...usedRegisters(program), ...(setup ? usedRegisters(assemble(setup)) : [])])].sort((a, b) => a - b)
    const isWritten = (address: number, size: number) => written !== undefined && steps > 0 && written[0] < address + size && address < written[0] + written[1]
    const data = [...program.data].map(([name, { address, size, kind }]) => {
      const bytes = machine.dataAt(address, size)
      if (kind === 'text') {
        const text = new TextDecoder().decode(bytes).replace(/\0$/, '')
        return { name, cells: [{ value: JSON.stringify(text), isNew: isWritten(address, size) }] }
      }
      const step = kind === 'byte' ? 1 : kind === 'half' ? 2 : 4
      const view = new DataView(bytes.buffer, bytes.byteOffset, size)
      const cells = Array.from({ length: Math.min(MOST_CELLS, Math.floor(size / step)) }, (_, i) => ({
        value: String(step === 1 ? view.getInt8(i) : step === 2 ? view.getInt16(i * 2, true) : view.getInt32(i * 4, true)),
        isNew: isWritten(address + i * step, step),
      }))
      return { name, cells }
    })
    const stack = machine.stackWords().map(([address, value]) => ({ value: value >= DATA_START || (value >= 0x3ffffc && value < 0x500000) ? showValue(1, value) : String(value), isNew: isWritten(address, 4) }))
    return {
      start,
      steps: machine.steps,
      line: machine.line,
      done: machine.done,
      registers: shown.map((i) => ({ name: REGISTERS[i]!, value: showValue(i, machine.registers[i]!), number: machine.registers[i]!, isNew: steps > 0 && register === i })),
      memory: [...data, ...(stack.length > 0 ? [{ name: 'stack', cells: stack }] : [])],
      output: machine.output,
      error: problemOf(machine),
      ended: machine.ended || machine.isEndless,
    }
  })
  return 'mistake' in result ? { start, steps: 0, line: null, done: null, registers: [], memory: [], output: '', error: result.mistake, ended: true } : result
}
