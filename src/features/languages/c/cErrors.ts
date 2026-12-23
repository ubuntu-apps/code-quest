import type { FriendlyCodeError } from '../LanguagePack'
import type { CError } from './cHarness'

/** What stopped a running program (cHarness.ts), explained. */
const RUN_ERRORS: Record<string, { title: string; detail: string; tip: string }> = {
  pointer: {
    title: 'Bad pointer',
    detail: 'The program used a pointer that doesn\'t point at a usable value.',
    tip: 'Check that the pointer was given an address (with `&` or `malloc`), isn\'t `NULL`, and stays inside its array or memory.',
  },
  index: {
    title: 'Outside the array',
    detail: 'The program used an index the array doesn\'t have.',
    tip: 'Indexes start at 0, so an array of 3 has 0, 1 and 2. In a loop, use `i < size`, not `i <= size`.',
  },
  size: { title: 'Bad array size', detail: 'An array was made with a size of zero or less.', tip: 'Check the value used as the size.' },
  overflow: {
    title: 'Number too big',
    detail: 'A calculation gave a result that doesn\'t fit in its type.',
    tip: 'An `int` holds values up to 2147483647. Use `long long` for bigger ones.',
  },
  divide: { title: 'Division by zero', detail: 'The program divided a whole number by zero.', tip: 'Check the number after `/` or `%` before dividing.' },
  shift: { title: 'Bad shift', detail: 'A value was shifted by a negative number or by too many bits.', tip: 'Shift an `int` by 0 to 31.' },
  stack: {
    title: 'Too many calls',
    detail: 'A function kept calling itself until the memory for calls ran out.',
    tip: 'Check the case that should end the recursion.',
  },
  output: { title: 'Too much output', detail: 'The program printed so much that it was stopped.', tip: 'Look for a loop that prints and never ends.' },
  trap: { title: 'The program crashed', detail: 'The program did something it isn\'t allowed to and was stopped.', tip: 'Check pointers, array indexes and anything passed to `scanf` (it needs `&` before a number\'s name).' },
}

/** The compiler's usual messages, with what to look for. The first that fits is used. */
const COMPILE_TIPS: [RegExp, string, string][] = [
  [/no main function/, 'No main function', 'Every C program starts in `main`. Put your code inside `int main(void) { … }`.'],
  [/array index .* (?:past the end|before the beginning)/, 'Outside the array', 'Indexes start at 0, so an array of 3 has 0, 1 and 2. In a loop, use `i < size`, not `i <= size`.'],
  [/array type .* is not assignable/, 'Arrays can\'t be copied with =', 'Copy the values one by one in a loop: `b[i] = a[i];`.'],
  [/array comparison/, 'Arrays can\'t be compared with ==', 'Compare the values one by one in a loop: `a[i] == b[i]`.'],
  [/sizeof on array function parameter|pointer size, not the size of/, 'sizeof doesn\'t work here', 'Inside a function, C doesn\'t know how long an array is. Pass the size as a parameter too.'],
  [/excess elements/, 'Too many values', 'There are more values between the curly brackets than the array has room for. Make it larger, or leave out the size: `int a[] = {1, 2, 3};`.'],
  [/needs an explicit size/, 'No size', 'Write how many values the array holds, such as `int a[5];`, or give it values right away.'],
  [/subscript is not an integer/, 'The index must be a whole number', 'Use an `int` between the square brackets.'],
  [/incompatible integer to pointer/, 'A whole array is needed', 'Pass the array by its name alone, without square brackets: `total(points, 5)`.'],
  [/result of an assignment as a condition/, '= instead of ==', '`=` stores a value. To compare two values, write `==`.'],
  [/has empty body/, 'Semicolon too early', 'There is a `;` right after the round brackets, so nothing belongs to this line. Take that `;` away.'],
  [/without a previous 'if'|expected expression/, 'Something is missing', 'Look for a missing value or a bracket too many. If the message points at an `else`, put `{ }` around the lines of the `if` before it.'],
  [/duplicate case value/, 'Same case twice', 'Each `case` in a `switch` needs a different value.'],
  [/too (?:few|many) arguments to function call/, 'Wrong number of values', 'Call the function with one value for each of its parameters, in the same order.'],
  [/conflicting types for/, 'Doesn\'t match its prototype', 'The prototype and the function must start with the same line: the same types in the same order.'],
  [/function definition is not allowed here/, 'Function inside a function', 'Write each function on its own, above `main`. If it already is, a `}` is missing before it.'],
  [/should not return a value/, 'Nothing to return', 'A `void` function gives nothing back. To return a value, change `void` to its type, such as `int`.'],
  [/defaults to 'int'|type specifier missing/, 'Type missing', 'Write a type before every parameter and every function name, such as `int add(int a, int b)`.'],
  [/expected ';'/, 'Missing semicolon', 'Most lines in C end with `;`. Add one where the message points: often at the end of the line.'],
  [/expected '[)}\]]'|expected identifier or '\('|extraneous closing brace/, 'Brackets don\'t match', 'Check that every `(`, `[` and `{` has its partner, and that no `;` stands between a function\'s first line and its `{`.'],
  [/missing terminating/, 'Missing quote', 'Text needs a `"` at both ends, on the same line.'],
  [/file not found/, 'Header not found', 'Check the spelling between `<` and `>`, such as `#include <stdio.h>`.'],
  [/call to undeclared (?:library )?function/, 'Function not found', 'Check the spelling. Your own function must come above the line that calls it. A ready-made one needs its header: `printf` and `scanf` need `#include <stdio.h>`.'],
  [/undeclared identifier/, 'Name not found', 'C doesn\'t know this name. Check the spelling, and that the variable was created with a type first, such as `int age = 12;`. Text needs double quotes.'],
  [/redefinition of/, 'Made twice', 'This name already exists here. Give it a type only the first time. In a `for`, put `;` between the three parts, not `,`.'],
  [/format specifies type|more '%' conversions|data argument not used|invalid conversion specifier/, 'printf or scanf doesn\'t match', 'Use `%d` for an `int`, `%f` for a `double`, `%c` for a `char` and `%s` for text, with one value for each. In `scanf`, a `double` is `%lf`, and numbers need `&` before the name.'],
  [/uninitialized/, 'No value yet', 'Give the variable a value before using it, such as `int total = 0;`.'],
  [/does not return a value/, 'Missing return', 'A function with a type such as `int` must `return` a value on every path.'],
  [/const-qualified|read-only/, 'A const can\'t change', 'This variable was made with `const`. Take `const` away if its value needs to change.'],
  [/incompatible/, 'Types don\'t match', 'The value is a different kind from what is expected here, such as text where a number should go.'],
  [/undefined symbol/, 'Function has no code', 'The function is declared but never written. Check that its name is spelled the same in both places.'],
]

export function explainCError(error: CError): FriendlyCodeError {
  const at = { ...(error.line ? { line: error.line } : {}) }
  if (error.stage === 'run') {
    const { title, detail, tip } = RUN_ERRORS[error.kind] ?? RUN_ERRORS.trap!
    return { title, detail: error.line ? `Line ${error.line}: ${detail}` : detail, tip, ...at, errorType: 'RuntimeError' }
  }
  const [, title, tip] = COMPILE_TIPS.find(([pattern]) => pattern.test(error.message)) ?? [
    null,
    'The code didn\'t compile',
    'Read the message, then look at the line it points to and the one above it.',
  ]
  const detail = error.message === 'no main function' ? 'The program has no `main` function.' : `error: ${error.message}`
  return { title, detail, tip, ...at, ...(error.column ? { column: error.column } : {}), errorType: 'CompileError' }
}

/** The first line of an error's detail, for the message under the error line in the editor. */
export function cErrorSummaryLine(detail: string): string | null {
  return detail.split('\n').find((line) => line.trim())?.trim() ?? null
}
