/** Checks C++ stages like C's (CChecker.mjs), with C++'s compiler settings. */
import { CChecker } from './CChecker.mjs'

export class CppChecker extends CChecker {
  /** The answer typed in: the starter's `main` (if it has one) showing the solution's output as fixed text. */
  typedInCode(starter, output) {
    const show = `    std::cout << ${JSON.stringify(output)};\n`
    const end = starter.lastIndexOf('}')
    if (end < 0) return `#include <iostream>\n\nint main() {\n${show}}`
    return starter.slice(0, end) + show + starter.slice(end)
  }
}
