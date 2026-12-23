import { describe, expect, it } from 'vitest'
import { explainCError } from './cErrors'
import { checkC, firstError, withoutComments, type CHost } from './cHarness'

/** A host whose compiler always works and whose program prints `output`. */
const host = (output: string): CHost => ({
  compile: () => Promise.resolve({ program: new Uint8Array(), messages: [] }),
  execute: () => Promise.resolve({ output, failure: null }),
})
const test = (assertion: object) => [{ id: 't1', label: 'Test', assertion: JSON.stringify(assertion) }]

describe('C checks', () => {
  it('compares the printed lines without spaces at their ends', async () => {
    const good = await checkC(host('a \nb\n'), 'main()', '', test({ prints: ['a', 'b'] }))
    expect(good.tests![0]!.passed).toBe(true)
    const bad = await checkC(host('a\n'), 'main()', '', test({ prints: ['a', 'b'] }))
    expect(bad.tests![0]).toMatchObject({ passed: false, diff: { expected: 'a\nb', actual: 'a' } })
  })

  it('asks for the starter value when there is nothing to swap', async () => {
    const result = await checkC(host('5\n'), 'main() { puts("5"); }', '', test({ again: { swap: [['x = 1', 'x = 2']], prints: ['5'] } }))
    expect(result.tests![0]!.passed).toBe(false)
    expect(result.tests![0]!.detail).toContain('x = 1')
  })

  it('does not count words in comments as used', () => {
    expect(withoutComments('a // scanf\n/* scanf */ "// kept"')).toBe('a  \n  "// kept"')
  })

  it('says when code has no main', async () => {
    const trapping: CHost = { ...host(''), execute: () => Promise.resolve({ output: '', failure: { kind: 'trap' } }) }
    const result = await checkC(trapping, 'int x;', '', test({ prints: [] }))
    expect(explainCError(result.error!).title).toBe('No main function')
  })
})

describe('C errors', () => {
  it('finds the first error in the learner’s code', () => {
    const messages = ["main.c:2:1: warning: something [-Wx]", "main.c:3:12: error: expected ';' after expression"]
    expect(firstError(messages)).toEqual({ line: 3, column: 12, message: "expected ';' after expression" })
    expect(firstError(['main.c:4:9: error: format specifies type \'int\' [-Werror,-Wformat]'])!.message).toBe("format specifies type 'int'")
  })

  it('explains = in a condition', () => {
    expect(explainCError({ stage: 'compile', message: 'using the result of an assignment as a condition without parentheses' }).title).toBe('= instead of ==')
  })

  it('explains a call with the wrong number of values', () => {
    expect(explainCError({ stage: 'compile', message: 'too few arguments to function call, expected 2, have 1' }).title).toBe('Wrong number of values')
  })

  it('explains pointers and addresses that are mixed up', () => {
    const title = (message: string) => explainCError({ stage: 'compile', message }).title
    expect(title("incompatible integer to pointer conversion passing 'int' to parameter of type 'int *'; take the address with &")).toBe('An address is needed')
    expect(title("incompatible pointer to integer conversion assigning to 'int' from 'int *'; remove &")).toBe('A value is needed, not an address')
    expect(title("incompatible pointer to integer conversion initializing 'char' with an expression of type 'char[2]'")).toBe('Text or array where one value should go')
    expect(title("format specifies type 'int' but the argument has type 'int *'")).toBe('That is an address')
  })

  it('explains mistakes with structs', () => {
    const title = (message: string) => explainCError({ stage: 'compile', message }).title
    expect(title("no member named 'aeg' in 'Person'")).toBe('No such member')
    expect(title("member reference type 'Person' is not a pointer; did you mean to use '.'?")).toBe('Use a dot here')
    expect(title("member reference type 'Person *' is a pointer; did you mean to use '->'?")).toBe('Use an arrow here')
    expect(title("invalid operands to binary expression ('Person' and 'Person')")).toBe("Structs can't be compared as a whole")
    expect(title("invalid operands to binary expression ('double' and 'double')")).not.toBe("Structs can't be compared as a whole")
    expect(title("member reference base type 'Town[2]' is not a structure or union")).toBe('This has no members')
    expect(title("passing 'Person' to parameter of incompatible type 'Person *'; take the address with &")).toBe('An address is needed')
    expect(title("format specifies type 'int' but the argument has type 'Person'")).toBe("A struct can't be shown as a whole")
  })

  it('explains text that is used like a single value or has no room', () => {
    const title = (message: string) => explainCError({ stage: 'compile', message }).title
    expect(title("array type 'char[10]' is not assignable")).toBe("Text can't be copied with =")
    expect(title('result of comparison against a string literal is unspecified (use an explicit string comparison function instead)')).toBe("Text can't be compared with ==")
    expect(title('initializer-string for character array is too long, array size is 3 but initializer has size 4 (including the null terminating character)')).toBe('No room for the end')
    expect(explainCError({ stage: 'run', kind: 'room', line: 7 })).toMatchObject({ title: "The text doesn't fit", line: 7 })
  })

  it('explains arrays used as if they were single values', () => {
    const title = (message: string) => explainCError({ stage: 'compile', message }).title
    expect(title("array type 'int[3]' is not assignable")).toBe("Arrays can't be copied with =")
    expect(title("array index 3 is past the end of the array (that has type 'int[3]')")).toBe('Outside the array')
  })

  it('explains an index outside an array, with its line', () => {
    expect(explainCError({ stage: 'run', kind: 'index', line: 5 })).toMatchObject({ title: 'Outside the array', line: 5 })
  })
})
