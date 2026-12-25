/** Checks Rust stages like C's (CChecker.mjs), with Rust's compiler (RustEngine.mjs). */
import { CChecker } from './CChecker.mjs'

export class RustChecker extends CChecker {
  /** The answer typed in: the starter's `main` (if it has one) showing the solution's output as fixed text. */
  typedInCode(starter, output) {
    const show = `    print!("{}", ${JSON.stringify(output)});\n`
    const end = starter.lastIndexOf('}')
    if (end < 0) return `fn main() {\n${show}}`
    return starter.slice(0, end) + show + starter.slice(end)
  }
}
