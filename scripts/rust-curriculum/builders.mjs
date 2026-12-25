/**
 * Builders for Rust stages: C's (../c-curriculum/builders.mjs), with Rust programs and tests.
 * Stage files import them from data/_builders.mjs. A place for `headers` holds `use` paths here,
 * such as `std::collections::HashMap`.
 *
 * Each test is a JSON object that src/features/languages/rust/rustHarness.ts reads (`RustTest`).
 */
import { CBuilders } from '../c-curriculum/builders.mjs'

/** Rust code exactly as typed: rust`println!("Hi\n");`. */
export const rust = String.raw

export class RustBuilders extends CBuilders {
  static TEST_MODE = 'rust_tests'

  /** A program that uses these paths: `programWith(['std::io'], 'let line = …')`. */
  programWith(uses, ...parts) {
    const lines = parts.flatMap((part) => part.split('\n')).map((line) => (line ? `    ${line}` : ''))
    return [...this._uses(uses), 'fn main() {', ...lines, '}'].join('\n')
  }

  _uses(uses) {
    return uses.length > 0 ? [...uses.map((path) => `use ${path};`), ''] : []
  }

  /** A program with functions or types above `main`. */
  fnProgram(above, main, uses = []) {
    return [...this._uses(uses), above, '', this.programWith([], main)].join('\n')
  }

  fails(error, body, uses = []) {
    return { code: this.programWith(uses, body), error }
  }

  /** `[call, result]`: a decimal number (within 0.0001), or Rust code as text for everything else, such as `'"abc"'`. */
  _callTest(call, result) {
    if (typeof result === 'boolean') return [`${call} is ${result}`, this.isTrue(result ? call : `!(${call})`)]
    if (typeof result === 'number' && !Number.isInteger(result)) return [`${call} gives ${result}`, this.isTrue(`(${call} - ${result}).abs() < 0.0001`)]
    return [`${call} gives ${result}`, this.isTrue(`${call} == ${result}`)]
  }

  /** `after('let mut v = vec![1]', 'add_one(&mut v)', 'v == [2]')`. */
  after(setUp, call, check) {
    return [`With ${setUp}: after ${call}, ${check.replaceAll(' && ', ' and ')}`, this.isTrue(`${setUp}; ${call}; ${check}`)]
  }

  /** The call must panic. */
  panics(call) {
    return [`${call} panics`, JSON.stringify({ panics: call })]
  }

  // C's ways that Rust stages don't use.
  leaves() {
    throw new Error('leaves is for C: use after with a Vec')
  }

  changes() {
    throw new Error('changes is for C: use after with a String')
  }
}
