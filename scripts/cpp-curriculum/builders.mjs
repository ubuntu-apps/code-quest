/**
 * Builders for C++ stages: C's (../c-curriculum/builders.mjs), with C++ programs and tests. Stage
 * files import them from data/_builders.mjs.
 *
 * A program starts with `#include <iostream>` and `int main() {`, without `return 0;`, which C++
 * doesn't need. Names of the library are written with `std::`.
 */
import { CBuilders } from '../c-curriculum/builders.mjs'

/** C++ code exactly as typed: cpp`std::cout << "Hi\n";`. */
export const cpp = String.raw

export class CppBuilders extends CBuilders {
  static TEST_MODE = 'cpp_tests'

  /** A program with more headers than iostream: `programWith(['vector'], 'std::vector<int> v;')`. */
  programWith(headers, ...parts) {
    const lines = parts.flatMap((part) => part.split('\n')).map((line) => (line ? `    ${line}` : ''))
    return [...['iostream', ...headers].map(CBuilders._include), '', 'int main() {', ...lines, '}'].join('\n')
  }

  /** Like C's, with headers too: these lines of `main` fail with an error containing `error`. */
  fails(error, body, headers = []) {
    return { code: this.programWith(headers, body), error }
  }

  /** A header's text: `header('shapes.h', 'int area(int w, int h);', ['string'])`. */
  header(_name, body, includes = []) {
    const own = includes.length > 0 ? `${includes.map(CBuilders._include).join('\n')}\n\n` : ''
    return `#pragma once\n\n${own}${body}`
  }

  /** `[call, result]`: a number (within 0.0001), true, false, or C++ code as text, such as `'"abc"'`. */
  _callTest(call, result) {
    if (typeof result === 'boolean') return [`${call} is ${result}`, this.isTrue(result ? call : `!(${call})`)]
    if (typeof result === 'number') return [`${call} gives ${result}`, this.isTrue(`__builtin_fabs(static_cast<double>(${call}) - (${result})) < 0.0001`)]
    return [`${call} gives ${result}`, this.isTrue(`(${call}) == ${result}`)]
  }

  /**
   * A test that sets something up first, runs in a function of its own, and ends with a condition:
   * `after('int a = 1, b = 2', 'swap_them(a, b)', 'a == 2 && b == 1')`.
   */
  after(setUp, call, check) {
    return [`With ${setUp}: after ${call}, ${check.replaceAll(' && ', ' and ')}`, this.isTrue(this._block(`${setUp}; ${call}; return ${check};`))]
  }

  /** The call throws an exception of this type: `throws('half(3)', 'std::invalid_argument')`. */
  throws(call, type = 'std::exception') {
    return [`${call} throws ${type}`, this.isTrue(this._block(`try { (void)(${call}); return false; } catch (const ${type}&) { return true; }`))]
  }

  /** Several statements as one condition; the last one returns it. */
  block(statements) {
    return this.isTrue(this._block(statements))
  }

  _block(statements) {
    return `[&]() -> bool { ${statements} }()`
  }

  // C's arrays and texts, which C++ stages don't use.
  leaves() {
    throw new Error('leaves is for C: use after with a std::vector')
  }

  changes() {
    throw new Error('changes is for C: use after with a std::string')
  }
}
