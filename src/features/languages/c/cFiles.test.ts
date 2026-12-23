// @vitest-environment node
import { createToolchain } from '@live-codes/clang-wasm/toolchain'
import { beforeAll, describe, expect, it } from 'vitest'
import { explainCError } from './cErrors'
import { filesOf } from './cFiles'
import { checkC, runC, type CHost } from './cHarness'
import { executeProgram } from './cProgram'
import { compileWith } from './clangCompiler'

const HEADER = `// ---- shapes.h ----
#ifndef SHAPES_H
#define SHAPES_H
typedef struct { int w, h; } Box;
Box *make_box(int w, int h);
int area(const Box *b);
#endif
`
const SHAPES = `// ---- shapes.c ----
#include <stdlib.h>
#include <assert.h>
#include "shapes.h"
static int times(int a, int b) { return a * b; }
Box *make_box(int w, int h) {
    assert(w > 0);
    Box *b = malloc(sizeof(Box));
    if (b != NULL) *b = (Box){w, h};
    return b;
}
int area(const Box *b) { return times(b->w, b->h); }
`
const MAIN = `// ---- main.c ----
#include <stdio.h>
#include <stdlib.h>
#include "shapes.h"
int main(void) {
    Box *b = make_box(3, 4);
    printf("%d\\n", area(b));
    free(b);
    return 0;
}
`
const ALL = HEADER + SHAPES + MAIN
const lineOf = (code: string, text: string) => code.slice(0, code.indexOf(text)).split('\n').length

describe('files', () => {
  it('keeps the line numbers of the editor', () => {
    const files = filesOf(ALL)
    expect(files.map(({ name }) => name)).toEqual(['shapes.h', 'shapes.c', 'main.c'])
    for (const { code } of files) for (const [i, line] of code.split('\n').entries()) if (line) expect(line).toBe(ALL.split('\n')[i])
    expect(filesOf('int main(void) {}')).toEqual([{ name: 'main.c', code: 'int main(void) {}' }])
  })
})

describe('programs with several files', () => {
  let host: CHost
  beforeAll(async () => {
    const toolchain = await createToolchain()
    host = { compile: (files, options) => compileWith(toolchain, files, options), execute: executeProgram }
    await runC(host, 'int main(void) { return 0; }')
  }, 60_000)

  const run = async (code: string) => {
    const { output, error } = await runC(host, code)
    return { output, error: error && explainCError(error) }
  }

  it('compiles each file and links them, in any order', async () => {
    expect(await run(ALL)).toEqual({ output: '12\n', error: null })
    expect(await run(MAIN + SHAPES + HEADER)).toEqual({ output: '12\n', error: null })
  })

  it('checks functions from another file', async () => {
    const test = (expr: string) => ({ id: expr, label: '', assertion: JSON.stringify({ expr }) })
    const result = await checkC(host, ALL, '', [test('({ Box b = {2, 5}; area(&b) == 10; })'), test('({ Box b = {2, 5}; area(&b) == 11; })')])
    expect(result.tests?.map(({ passed }) => passed)).toEqual([true, false])
  })

  it.each<[string, string, string, string | null]>([
    ['a header that is not there', ALL.replace('#include "shapes.h"\nint main', '#include "shape.h"\nint main'), 'Header not found', '#include "shape.h"'],
    ['a header that was there before', SHAPES + MAIN, 'Header not found', '#include "shapes.h"'],
    ['a forgotten include', ALL.replace('#include "shapes.h"\nint main', 'int main'), 'Name not found', 'Box *b = make_box(3'],
    ['a function without code', HEADER + MAIN, 'Function has no code', null],
    ['a static function used elsewhere', ALL.replace('int area(const Box *b) { return times', 'static int area(const Box *b) { return times').replace('int area(const Box *b);\n', '\n').replace('int main', 'int area(const Box *b);\nint main'), 'Function has no code', null],
    ['a function in a header', ALL.replace('#endif', 'int one(void) { return 1; }\n#endif'), 'Written twice', null],
    ['a type without a guard', ALL.replace('#ifndef SHAPES_H\n#define SHAPES_H\n', '\n\n').replace('#endif', '').replace('#include "shapes.h"\nint main', '#include "shapes.h"\n#include "shapes.h"\nint main'), 'Type made twice', 'typedef struct'],
    ['a mistake in a header', ALL.replace('int area(const Box *b);', 'int area(const Bax *b);'), 'Type not known', 'int area(const Bax'],
    ['a mistake in the second file', ALL.replace('return a * b;', 'return a * b'), 'Missing semicolon', 'static int times'],
    ['a false static_assert', ALL.replace('int main', 'static_assert(1 == 2, "never");\nint main').replace('<stdlib.h>\n#include "shapes.h"\nstatic_assert', '<assert.h>\n#include "shapes.h"\nstatic_assert').replace('    free(b);\n    return 0', '    return 0'), 'A static_assert isn\'t true', 'static_assert(1'],
    ['a false assert', ALL.replace('make_box(3', 'make_box(-3'), 'An assert isn\'t true', 'assert(w > 0)'],
    ['a leak from another file', ALL.replace('    free(b);\n', ''), 'Memory never freed', 'malloc(sizeof'],
    ['use after free in another file', ALL.replace('    printf', '    free(b);\n    printf'), 'Used after free', 'return times(b->w'],
    ['a name used twice', ALL.replace('shapes.c ----', 'main.c ----'), 'Two files with one name', '// ---- main.c ----\n#include <stdio.h>'],
    ['only headers', HEADER, 'Only headers', null],
  ])('explains %s', async (_, code, title, place) => {
    const { error } = await run(code)
    expect([error?.title, error?.detail]).toEqual([title, error?.detail])
    expect(error?.line).toBe(place === null ? undefined : lineOf(code, place))
  })

  it('gives __LINE__ the line in the editor', async () => {
    const code = MAIN.replace('    free(b);', '    printf("%d\\n", __LINE__);\n    free(b);')
    expect((await run(HEADER + SHAPES + code)).output).toBe(`12\n${lineOf(HEADER + SHAPES + code, '__LINE__')}\n`)
  })

  it('checks that an assert stops the program', async () => {
    const stops = (code: string, to: string) => checkC(host, code, '', [{ id: 't', label: 't', assertion: JSON.stringify({ stops: { swap: [['make_box(3', to]] } }) }])
    expect((await stops(ALL, 'make_box(-3')).tests![0]!.passed).toBe(true)
    const went = await stops(ALL, 'make_box(5')
    expect([went.tests![0]!.passed, went.tests![0]!.detail]).toEqual([false, expect.stringContaining('it went on')])
    const other = await stops(ALL.replace('    assert(w > 0);\n', '').replace('    if (b != NULL) *b', '    if (w < 0) b = NULL;\n    *b'), 'make_box(-3')
    expect([other.tests![0]!.passed, other.tests![0]!.detail]).toEqual([false, expect.stringContaining('another error')])
  })

  it('names the condition of a false assert', async () => {
    const { error } = await run(ALL.replace('make_box(3', 'make_box(-3'))
    expect(error?.detail).toContain('`w > 0`')
  })
})
