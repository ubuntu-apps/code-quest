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
import { Machine, MOST_STEPS, showValue, usedRegisters } from './machine.ts'

/** What a test starts with instead of the challenge's own numbers. */
interface Start {
  /** Registers, such as `{ "a0": 7 }`. */
  registers?: Record<string, number>
  /** Words in `.data`, such as `{ "numbers": [4, 5, 6] }`: as many as there are, or fewer. */
  data?: Record<string, number[]>
}

/** One test, as JSON in the lesson file. */
export type AsmTest = { with?: Start } & (
  | { register: [name: string, value: number] }
  | { words: [label: string, values: number[]] }
  | { prints: string }
  | { matches: string }
  | { avoids: string }
)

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
    bytes.set(new Uint8Array(Int32Array.from(values).buffer).slice(0, place.size))
  }
  return { program, machine }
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

/** What the program prints, or its registers at the end if it prints nothing. */
export function runAssembly(code: string, setup?: string): CodeRunResult {
  const result = guarded(() => {
    const { program, machine } = prepare(code, setup)
    machine.run()
    return { output: machine.output || listRegisters(program, machine), error: problemOf(machine) }
  })
  return 'mistake' in result ? { output: '', error: result.mistake } : result
}

/** The code without comments, for tests that look at how it is written. */
const codeOnly = (code: string) => code.split('\n').map(withoutComment).filter(Boolean).join('\n')

const startsWith = ({ registers = {}, data = {} }: Start) =>
  [...Object.entries(registers).map(([name, value]) => `${name} = ${value}`), ...Object.entries(data).map(([label, values]) => `${label} = ${values.join(', ')}`)].join(' and ')

function lookAt(test: AsmTest, code: string, setup?: string): string | null {
  if ('matches' in test) return new RegExp(test.matches, 'mi').test(codeOnly(code)) ? null : 'It isn\'t in your code yet.'
  if ('avoids' in test) return new RegExp(test.avoids, 'mi').test(codeOnly(code)) ? 'It is still in your code.' : null
  const { program, machine } = prepare(code, setup, test.with)
  const problem = problemOf(machine.run())
  const when = test.with ? `With ${startsWith(test.with)}: ` : ''
  if (problem) return `${when}${problem.title}. ${problem.detail}`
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
  return machine.output.trimEnd() === test.prints ? null : `${when}it prints ${machine.output ? `“${machine.output.trimEnd()}”` : 'nothing'}.`
}

export function checkAssembly(code: string, setup: string | undefined, tests: RuntimeAssertionTest[]): ChallengeCheckResult {
  const run = runAssembly(code, setup)
  if (run.error) return { ...run, passed: false, tests: [] }
  const results = tests.map(({ id, label, assertion }): ChallengeTestResult => {
    const problem = lookAt(JSON.parse(assertion) as AsmTest, code, setup)
    return { id, label, passed: problem === null, ...(problem ? { detail: problem } : {}) }
  })
  return { ...run, tests: results, passed: results.length > 0 && results.every((result) => result.passed) }
}

/** What the step-by-step view shows after this many steps. */
export interface Moment {
  steps: number
  /** The line that comes next. `null`: the program is over. */
  line: number | null
  /** The line that was just done. */
  done: number | null
  registers: { name: string; value: string; isNew: boolean }[]
  memory: { name: string; cells: { value: string; isNew: boolean }[] }[]
  output: string
  error: FriendlyCodeError | null
  ended: boolean
}

const MOST_CELLS = 24

/** The computer after a number of steps (`Infinity`: at the end). Throws nothing: a mistake in the code is the `error`. */
export function momentAfter(code: string, setup: string | undefined, steps: number): Moment {
  const result = guarded((): Moment => {
    const { program, machine } = prepare(code, setup)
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
      steps: machine.steps,
      line: machine.line,
      done: machine.done,
      registers: shown.map((i) => ({ name: REGISTERS[i]!, value: showValue(i, machine.registers[i]!), isNew: steps > 0 && register === i })),
      memory: [...data, ...(stack.length > 0 ? [{ name: 'stack', cells: stack }] : [])],
      output: machine.output,
      error: problemOf(machine),
      ended: machine.ended || machine.isEndless,
    }
  })
  return 'mistake' in result ? { steps: 0, line: null, done: null, registers: [], memory: [], output: '', error: result.mistake, ended: true } : result
}
