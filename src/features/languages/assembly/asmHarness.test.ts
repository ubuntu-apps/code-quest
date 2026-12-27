import { describe, expect, it } from 'vitest'
import { checkAssembly, momentAfter, runAssembly } from './asmHarness'
import { assemble } from './assembler'
import { Machine } from './machine'

/** The registers after a program, by name. */
function after(code: string): Record<string, string> {
  const { registers, error } = momentAfter(code, undefined, Infinity)
  expect(error).toBeNull()
  return Object.fromEntries(registers.map(({ name, value }) => [name, value]))
}
const errorOf = (code: string) => runAssembly(code).error

describe('calculating', () => {
  it('works with 32 bits, as the processor does', () => {
    expect(after('li t0, 2147483647\naddi t0, t0, 1').t0).toBe('-2147483648')
    expect(after('li t0, 100000\nmul t1, t0, t0').t1).toBe('1410065408')
    expect(after('li t0, 100000\nmulh t1, t0, t0').t1).toBe('2')
  })

  it('divides towards zero, and has fixed answers for the odd cases', () => {
    const divide = (a: number, b: number) => after(`li t0, ${a}\nli t1, ${b}\ndiv t2, t0, t1\nrem t3, t0, t1`)
    expect(divide(-7, 2)).toMatchObject({ t2: '-3', t3: '-1' })
    expect(divide(7, 0)).toMatchObject({ t2: '-1', t3: '7' })
    expect(divide(-2147483648, -1)).toMatchObject({ t2: '-2147483648', t3: '0' })
  })

  it('knows signed and unsigned', () => {
    expect(after('li t0, -1\nli t1, 1\nslt t2, t0, t1\nsltu t3, t0, t1\nsrai t4, t0, 4\nsrli t5, t0, 28\ndivu t6, t0, t1')).toMatchObject({ t2: '1', t3: '0', t4: '-1', t5: '15', t6: '-1' })
  })

  it('keeps zero at 0', () => {
    expect(after('addi zero, zero, 5\nmv t0, zero').t0).toBe('0')
  })
})

describe('memory', () => {
  const list = '.data\nn: .word 5, -8, 13\nt: .asciz "Hi"\nb: .byte 200\nw: .word 1\n.text\n'

  it('loads and stores words and bytes', () => {
    expect(after(`${list}la a0, n\nlw t0, 4(a0)\nla a1, b\nlb t1, 0(a1)\nlbu t2, 0(a1)\nla a2, w\nsw t0, 0(a2)\nlw t3, 0(a2)`)).toMatchObject({ t0: '-8', t1: '-56', t2: '200', t3: '-8' })
  })

  it('stops a program that leaves its data', () => {
    expect(errorOf('.data\nn: .word 5\n.text\nla a0, n\nlw t0, 4(a0)')).toMatchObject({ title: 'Outside your memory', line: 5 })
    expect(errorOf('.data\nn: .word 5\n.text\nla a0, n\nsw t0, -4(a0)')).toMatchObject({ title: 'Outside your memory', line: 5 })
    expect(errorOf('sw t0, 0(zero)')?.detail).toContain('The address is 0')
    expect(errorOf('.data\nn: .word 5, 6\n.text\nla a0, n\nlw t0, 2(a0)')?.title).toBe('Not at the start of a word')
  })

  it('has a stack, and nothing below or above it', () => {
    expect(after('li t0, 7\naddi sp, sp, -16\nsw t0, 12(sp)\nlw t1, 12(sp)\naddi sp, sp, 16').t1).toBe('7')
    expect(errorOf('sw t0, -4(sp)')?.title).toBe('Below the stack')
    expect(errorOf('sw t0, 0(sp)')?.detail).toContain('above the stack')
  })
})

describe('jumping', () => {
  it('starts at main, and goes in and out of functions', () => {
    const code = 'double:\nadd a0, a0, a0\nret\n\nmain:\nli a0, 4\naddi sp, sp, -16\nsw ra, 12(sp)\ncall double\ncall double\nlw ra, 12(sp)\naddi sp, sp, 16\nret'
    expect(after(code).a0).toBe('16')
  })

  it('stops an endless loop, and a jump to nowhere', () => {
    expect(errorOf('loop: j loop')?.title).toBe('The program never ends')
    expect(errorOf('li t0, 12\njr t0')).toMatchObject({ title: 'Jumped to nowhere', line: 2 })
  })

  it('stops output without an end', () => {
    expect(errorOf('li a7, 1\nloop: ecall\nj loop')?.title).toBe('Too much output')
  })
})

describe('mistakes in the code', () => {
  it.each([
    ['ad t0, t1, t2', 'Unknown instruction', 'Did you mean `add`?'],
    ['add t0, t1, 5', 'A number instead of a register', 'For a number, there is `addi`.'],
    ['addi t0, t1, t2', 'A register instead of a number', 'For a register, there is `add`.'],
    ['add t0, t1', 'Something is missing', 'Write it like this: `add t0, t1, t2`.'],
    ['li t0 5', 'Something is missing', 'Write it like this: `li t0, 5`.'],
    ['li t7, 5', 'Unknown register', '`t0` to `t6`'],
    ['addi t0, t0, 5000', 'The number is too large', '`li`'],
    ['li t0, 1\nlop: bnez t0, loop', 'There is no such place', 'Did you mean `lop`?'],
    ['lw t0, a0', 'This isn\'t a place in memory', '`lw t0, 0(a0)`'],
    ['a: li t0, 1\na: li t0, 2', 'The same name twice', 'another name'],
    ['.word 5', 'Data in the code', '`.data`'],
    ['.data\nli t0, 5', 'Code in the data', '`.text`'],
  ])('explains %s', (code, title, tip) => {
    const error = errorOf(code)
    expect(error?.title).toBe(title)
    expect(error?.tip).toContain(tip)
    expect(error?.line).toBe(code.split('\n').length)
  })

  it('has no trouble with odd code', () => {
    for (const code of ['', '#', '"', '(', ',,,', 'li', 'constructor t0', '__proto__', 'li t0, \'', '.data\n.word', '.asciz "', 'x:', ':', '.data\nx:', 'lw t0, ()', 'toString: j toString2']) expect(() => runAssembly(code)).not.toThrow()
  })

  it('leaves a # in quotes alone', () => {
    expect(runAssembly('.data\nt: .asciz "a # b, c"\n.text\nla a0, t # the text\nli a7, 4\necall').output).toBe('a # b, c')
  })
})

describe('step by step', () => {
  const code = '# a comment\nli t0, 5\n\naddi t0, t0, 1'

  it('shows the next line and what has changed', () => {
    expect(momentAfter(code, undefined, 0)).toMatchObject({ steps: 0, line: 2, done: null, ended: false })
    expect(momentAfter(code, undefined, 1)).toMatchObject({ steps: 1, line: 4, done: 2, registers: [{ name: 't0', value: '5', isNew: true }] })
    expect(momentAfter(code, undefined, Infinity)).toMatchObject({ steps: 2, line: null, done: 4, registers: [{ value: '6' }], ended: true })
  })

  it('shows what was written to memory', () => {
    const { memory } = momentAfter('.data\nn: .word 1, 2\n.text\nla a0, n\nli t0, 9\nsw t0, 4(a0)', undefined, 3)
    expect(memory).toEqual([{ name: 'n', cells: [{ value: '1', isNew: false }, { value: '9', isNew: true }] }])
  })

  it('starts with the numbers of the challenge', () => {
    expect(momentAfter('add t1, t0, t0', 'li t0, 4', 1).registers).toMatchObject([{ value: '4' }, { value: '8' }])
    expect(momentAfter('', 'li t0, 4', 0).registers).toEqual([{ name: 't0', value: '4', number: 4, isNew: false }])
  })
})

describe('checking', () => {
  const test = (assertion: object) => [{ id: 't1', label: 'Test', assertion: JSON.stringify(assertion) }]

  it('tries other numbers', () => {
    const tests = test({ with: { registers: { t0: 5 } }, register: ['t1', 10] })
    expect(checkAssembly('add t1, t0, t0', 'li t0, 4', tests).passed).toBe(true)
    expect(checkAssembly('li t1, 8', 'li t0, 4', tests).tests[0]?.detail).toBe('With t0 = 5: t1 is 8 at the end, and not 10.')
  })

  it('tries other data', () => {
    const code = '.data\nn: .word 1, 2\n.text\nla a0, n\nlw t0, 0(a0)\nlw t1, 4(a0)\nadd t2, t0, t1'
    expect(checkAssembly(code, '', test({ with: { data: { n: [30, 12] } }, register: ['t2', 42] })).passed).toBe(true)
  })

  it('calls a function, and sees what it leaves behind', () => {
    const calls = (code: string, assertion: object) => {
      const { error, tests } = checkAssembly(code, '', test(assertion))
      return error ? `${error.title}. ${error.detail}` : (tests[0]?.detail ?? 'passed')
    }
    const four = { with: { call: ['double', 4] }, register: ['a0', 8] }
    expect(calls('li a0, 0\nj end\ndouble: add a0, a0, a0\nret\nend:', four)).toBe('passed')
    expect(calls('j end\ndouble: mv s1, a0\nadd a0, s1, s1\nret\nend:', four)).toContain('`s1` has another number')
    expect(calls('j end\ndouble: addi sp, sp, -16\nadd a0, a0, a0\nret\nend:', four)).toContain('`sp`')
    expect(calls('li a0, 8', four)).toContain('no place with the name `double`')
    expect(calls('double:', four)).toContain('no instruction yet')
    expect(calls('double: add a0, a0, a0', four)).toContain('has to end with `ret`')
    expect(calls('double: addi sp, sp, -2000\nsw ra, 0(sp)\ncall double', four)).toContain('Stack overflow')
  })

  it('shows the first call if there is only a function', () => {
    const tests = test({ with: { call: ['double', 4] }, register: ['a0', 8] })
    const start = momentAfter('double: add a0, a0, a0\nret', '', 0, tests)
    expect(start.start).toBe('Calling double(4)')
    expect(start.registers).toContainEqual({ name: 'a0', value: '4', number: 4, isNew: false })
    expect(momentAfter('double: add a0, a0, a0\nret', '', Infinity, tests)).toMatchObject({ steps: 2, ended: true, error: null })
    expect(momentAfter('li a0, 1', '', 0, test({ register: ['a0', 1] })).start).toBe('')
  })

  it('reads and writes texts', () => {
    const code = '.data\nname: .asciz "Ada"\n.text\nj end\nfirst: li t0, 90\nsb t0, 0(a0)\nret\nend:'
    expect(checkAssembly(code, '', test({ with: { data: { name: 'Bob' }, call: ['first', 'name'] }, text: ['name', 'Zob'] })).passed).toBe(true)
    expect(checkAssembly(code, '', test({ with: { call: ['first', 'name'] }, bytes: ['name', [90, 100, 97, 0]] })).passed).toBe(true)
  })

  it('gives every run a fresh memory', () => {
    const program = assemble('.data\nn: .word 1\n.text\nla a0, n\nlw t0, 0(a0)\naddi t0, t0, 1\nsw t0, 0(a0)')
    for (let i = 0; i < 2; i++) expect(new Machine(program).run().registers[5]).toBe(2)
  })

  it('never passes without tests', () => {
    expect(checkAssembly('li t0, 1', '', []).passed).toBe(false)
  })
})
