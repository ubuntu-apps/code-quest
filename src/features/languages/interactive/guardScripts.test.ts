import { describe, expect, it } from 'vitest'
import { findScriptMistake, guardPage } from './guardScripts'
import { inScript } from './InteractiveEditorLanguage'

const page = (js: string) => `<p>Hi</p>\n<script>\n${js}\n</script>`
const guarded = (js: string) => /<script[^>]*>([\s\S]*)<\/script>/.exec(guardPage(page(js), 'n'))![1]!

/** Runs guarded code, where the guard gives up after 1000 calls. */
function run(js: string): unknown {
  let calls = 0
  const go = () => {
    calls += 1
    if (calls > 1000) throw new Error('stopped')
  }
  const out: unknown[] = []
  new Function('_cqGo', 'out', guarded(js))(go, out)
  return out
}

describe('guardPage', () => {
  it.each([
    'while (true) {}',
    'while (true);',
    'for (;;) out.length',
    'do out.length; while (true)',
    'const f = (n) => (n < 2 ? n : f(n - 1) + f(n - 2))\nf(40)',
    'const f = (n) => f(n)\nf(1)',
    'function f() { "use strict"; f(); }\nf()',
    'const o = { get a() { return this.a } }\no.a',
    'class A { b() { this.b() } }\nnew A().b()',
  ])('stops %s', (js) => {
    expect(() => run(js)).toThrow('stopped')
  })

  it('changes nothing else', () => {
    expect(
      run(`
        a: for (const x of [1, 2]) { for (const y of [1, 2]) if (y === 2) continue a; else out.push(x + y) }
        const object = (a) => ({ a }), add = a => b => a + b
        out.push(object(1).a, add(1)(2))
        let i = 0
        while (i < 2) i++
        out.push(i)
        function strict() { 'use strict'; return this === undefined }
        out.push(strict())
        for (const n of [5]) for (const f of [() => n]) out.push(f())
      `),
    ).toEqual([2, 3, 1, 3, 2, true, 5])
  })

  it('keeps every line where it is, and lets only scripts with the nonce run', () => {
    const code = page('for (;;) {\n  const f = () => 1\n}')
    expect(guardPage(code, 'abc').split('\n').length).toBe(code.split('\n').length)
    expect(guardPage(code, 'abc')).toContain('<script nonce="abc">')
    expect(guardPage('<!-- <script>for(;;);</script> --><script type="text/plain">x</script>', 'abc')).not.toContain('nonce')
  })
})

describe('findScriptMistake', () => {
  it('finds nothing in a page that works', () => {
    expect(findScriptMistake(page('document.querySelector("p").addEventListener("click", () => {})'))).toBeNull()
    expect(findScriptMistake('<p title="on and on = fine">on this = that</p>')).toBeNull()
  })

  it('says on which line of the page the script is wrong', () => {
    expect(findScriptMistake(page('const a = 1\nconst b = = 2'))).toMatchObject({ title: 'Syntax error', line: 4, column: 11 })
    expect(findScriptMistake(page('p.addEventListener("click", () => {\n  a()'))).toMatchObject({ title: 'The script ends too soon' })
  })

  it('explains what a page here can\'t have', () => {
    expect(findScriptMistake('<p>Hi</p>\n<button id="a" onclick="go()">Go</button>')).toMatchObject({ title: 'onclick in a tag', line: 2, column: 16 })
    expect(findScriptMistake('<script src="https://example.com/a.js"></script>')).toMatchObject({ title: 'This script can\'t load' })
  })
})

describe('inScript', () => {
  it('knows when the cursor is inside a script', () => {
    expect(inScript('<p>Hi</p>\n<script>\n  const a')).toBe(true)
    expect(inScript('<script>let a</script>\n<p')).toBe(false)
    expect(inScript('<script>let a</script>\n<script>b')).toBe(true)
    expect(inScript('<p>Hi')).toBe(false)
  })
})
