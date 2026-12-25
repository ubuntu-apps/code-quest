// @vitest-environment node
import { beforeAll, describe, expect, it } from 'vitest'
// The compiler itself, as the content checker uses it.
import { RustEngine } from '../../../../scripts/content-check/RustEngine.mjs'
import { explainRustError } from './rustErrors'
import type { RustResult, RustTest } from './rustHarness'
import { withoutComments } from './rustHarness'

const engine = new RustEngine({ size: 1 })
const main = (body: string, above = '') => `${above}\nfn main() {\n${body}\n}`
const run = (code: string, input = '') => engine.run(code, input) as Promise<RustResult>
const check = async (code: string, ...tests: RustTest[]) => {
  const result = (await engine.check(code, '', tests.map((test, i) => ({ id: `t${i}`, label: '', assertion: JSON.stringify(test) })))) as RustResult
  return result.tests?.map(({ passed }) => passed)
}

describe('Rust, with its real compiler', { timeout: 30_000 }, () => {
  beforeAll(async () => {
    await engine.start()
    await run(main(''))
  }, 60_000)

  it('runs a program that reads what is typed in', async () => {
    const code = main('let mut line = String::new();\nstd::io::stdin().read_line(&mut line).unwrap();\nprint!("<{}> é", line.trim());')
    expect(await run(code, 'hi\nmore\n')).toMatchObject({ output: '<hi> é', error: null })
  })

  it('compiles several files', async () => {
    const code = '// ---- main.rs ----\nmod shapes;\nfn main() {\n    println!("{}", shapes::area(2, 3));\n}\n// ---- shapes.rs ----\npub fn area(w: u32, h: u32) -> u32 {\n    w * h\n}'
    expect(await run(code)).toMatchObject({ output: '6\n', error: null })
  })

  it.each([
    ['let a = String::new(); let b = a; println!("{a}{b}");', 'The value has moved'],
    ['let x = 1; x = 2; println!("{x}");', 'This variable can\'t change'],
    ['let mut v = vec![1]; let f = &v[0]; v.push(2); println!("{f}");', 'Reading and changing at once'],
    ['let mut v = vec![1]; let a = &mut v; let b = &mut v; a.push(1); b.push(1);', 'Two writers at once'],
    ['let r; { let x = 1; r = &x; } println!("{r}");', 'It doesn\'t live long enough'],
    ['let x: i32 = "a"; println!("{x}");', 'Types don\'t match'],
    ['println!("a") println!("b");', 'Missing semicolon'],
    ['println!("{} {}", 1);', 'The values don\'t fit the text'],
    ['printn!("a");', 'Name not found'],
    ['println("a");', 'The ! is missing'],
    ['let a = 1; println!("{a + 1}");', 'Something is wrong in the text'],
    ['const A = 1; println!("{A}");', 'The type is missing'],
    ['let n = "5".parse().unwrap(); println!("{n}");', 'Which type?'],
    ['let x = 9.0; println!("{}", x.sqrt());', 'Which type?'],
    ['let x: u8 = 300; println!("{x}");', 'Number doesn\'t fit'],
    ['"5".parse::<i32>();', 'The result isn\'t looked at'],
    ['let p = &1 as *const i32; unsafe { println!("{}", *p); }', 'Not in this course'],
    ['match Some(1) { None => {} }', 'A case is missing'],
    ['let v = [1, 2]; println!("{}", v[2]);', 'This always goes wrong'],
    ['{', 'Brackets don\'t match'],
  ])('explains why this isn\'t compiled: %s', async (body, title) => {
    const { error } = await run(main(body))
    expect(error?.stage).toBe('compile')
    expect(explainRustError(error!).title).toBe(title)
  })

  it.each([
    ['let v = vec![1]; let i = v.len(); println!("{}", v[i]);', 'Outside the list'],
    ['let v: Vec<i32> = vec![]; println!("{}", v.iter().max().unwrap());', 'There was nothing'],
    ['println!("{}", "x".parse::<i32>().unwrap());', 'Not a number'],
    ['println!("{}", "x".parse::<f64>().unwrap());', 'Not a number'],
    ['let r: Result<i32, String> = Err("no tea".into()); println!("{}", r.unwrap());', 'It was an error'],
    ['let v: Vec<u32> = vec![]; println!("{}", v.len() - 1);', 'Number doesn\'t fit'],
    ['let v: Vec<u32> = vec![]; println!("{}", 5 / v.len());', 'Division by zero'],
    ['let c = std::cell::RefCell::new(1); let _a = c.borrow_mut(); let _b = c.borrow();', 'Borrowed twice'],
    ['assert_eq!(1 + 1, 3);', 'An assert isn\'t true'],
    ['todo!()', 'Not written yet'],
    ['println!("{}", &"é"[0..1]);', 'In the middle of a character'],
    ['loop { println!("again and again"); }', 'Too much output'],
    ['std::process::exit(2);', 'The program ended with an error'],
  ])('stops safely and explains why: %s', async (body, title) => {
    const { error } = await run(main(`println!("before");\n${body}`))
    expect(error?.stage).toBe('run')
    expect(explainRustError(error!).title).toBe(title)
  })

  it('stops a recursion without an end', async () => {
    const { error } = await run(main('println!("{}", deep(1));', 'fn deep(n: u64) -> u64 { if n == 0 { 0 } else { deep(n + 1) + 1 } }'))
    expect(explainRustError(error!).title).toBe('Too many calls')
  })

  it('gives the learner\'s line of a panic, and what was printed before', async () => {
    const result = await run('fn main() {\n    println!("before");\n    panic!("no more tea");\n}')
    expect(result.output).toBe('before\n')
    expect(explainRustError(result.error!)).toMatchObject({ detail: 'Line 3: no more tea', line: 3, errorType: 'Panic' })
  })

  const add = main('println!("{}", add(2, 3));', 'fn add(a: i32, b: i32) -> i32 { a + b }')

  it('checks results, reruns and panics', async () => {
    expect(await check(add, { prints: ['5'] }, { again: { swap: [['add(2, 3)', 'add(5, 5)']], prints: ['10'] } }, { expr: 'add(1, 1) == 2' }, { panics: 'add(i32::MAX, 1)' })).toEqual([true, true, true, true])
    expect(await check(add, { prints: ['6'] }, { again: { swap: [['add(2, 3)', 'add(5, 5)']], prints: ['5'] } }, { expr: 'add(1, 1) == 3' }, { panics: 'add(1, 1)' })).toEqual([false, false, false, false])
  })

  it('doesn\'t blame the learner\'s code when what a test needs is missing', async () => {
    expect(await check(main('println!("hi");'), { prints: ['hi'] }, { expr: 'add(1, 1) == 2' })).toEqual([true, false])
  })
})

describe('Rust code without its comments', () => {
  it.each([
    ['let a = 1; // clone', 'let a = 1;  '],
    ['a /* clone\n clone */ b', 'a   b'],
    ['"// not one"; x', '"// not one"; x'],
    ["fn f<'a>(x: &'a str) {} // y", "fn f<'a>(x: &'a str) {}  "],
    ['r#"a "// b" c"# // d', 'r#"a "// b" c"#  '],
    ["'\"' // e", "'\"'  "],
  ])('%s', (code, expected) => expect(withoutComments(code)).toBe(expected))
})
