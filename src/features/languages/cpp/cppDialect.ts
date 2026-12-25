/** C++ for the harness it shares with C (../c/cHarness.ts): C++20, with exceptions and the library's own checks. */
import { isHeader, mainFile, type SourceFile } from '../c/cFiles.ts'
import { asErrors, BUG_WARNINGS, CHECK_ARGS, withoutComments, type Dialect } from '../c/cHarness.ts'
import { EXCEPTION_ARGS } from './cppRuntime.ts'

const CPP_WARNINGS = ['mismatched-new-delete', 'delete-non-virtual-dtor', 'delete-incomplete', 'dangling', 'unused-result', 'vexing-parse', 'string-plus-int', 'exceptions', 'self-assign', 'reorder-init-list', 'invalid-pp-token']
/** Warnings that only C has. */
const C_ONLY = new Set(['incompatible-pointer-types', 'int-conversion', 'implicit-function-declaration'])

// The library's own checks ("hardening"; the debug mode calls __libcpp_verbose_abort): an index outside a vector, front() of an empty one.
const LIBRARY_CHECKS = ['-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_DEBUG']
const LANGUAGE_ARGS = ['-std=gnu++20', ...asErrors([...BUG_WARNINGS.filter((w) => !C_ONLY.has(w)), ...CPP_WARNINGS]), '-Wno-logical-op-parentheses', ...EXCEPTION_ARGS]

/** The tests go after the file with `main`. Unlike in C, nothing has to stand before the code. */
function withChecks(files: SourceFile[], _macros: boolean, tests: string): SourceFile[] {
  // Setting a bit field reads its neighbours, which may have no value yet.
  const hasBitFields = /\w\s*:\s*\d+\s*[;,]/.test(withoutComments(files.map(({ code }) => code).join('\n')))
  const settings = `extern "C" { extern const unsigned __cq_noted, __cq_check_empties; const unsigned __cq_noted = 0, __cq_check_empties = ${hasBitFields ? 0 : 1}; }`
  const main = mainFile(files)
  return files.map((file) => (file === main && !isHeader(file) ? { ...file, code: [file.code, '#line 1 "codequest.c"', settings, tests].join('\n') } : file))
}

/** Like C's, but it runs after the learner's global variables have been made. */
function testCode(expressions: string[]): string {
  if (expressions.length === 0) return ''
  return `
#include <cstdlib>
extern "C" {
void __cq_from_here();
[[noreturn]] void __cq_end_test();
__attribute__((import_module("codequest"), import_name("result"))) void __cq_result(int);
}
static int __cq_tests() {
  const char *test = getenv("CQ_TEST");
  __cq_from_here();
  if (!test) return 0;
  bool passed = false;
  switch (*test - '0') {
${expressions.map((e, i) => `    case ${i}: passed = static_cast<bool>(${e}); break;`).join('\n')}
  }
  __cq_result(passed);
  __cq_end_test();
}
static int __cq_tested = __cq_tests();
`
}

export const CPP: Dialect = {
  language: 'CPP',
  file: 'main.cpp',
  languageArgs: LANGUAGE_ARGS,
  programArgs: [...LANGUAGE_ARGS, ...LIBRARY_CHECKS, ...CHECK_ARGS],
  withChecks,
  testCode,
}
