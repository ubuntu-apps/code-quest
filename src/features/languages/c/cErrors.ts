import type { FriendlyCodeError } from '../LanguagePack'
import type { CError } from './cHarness'

export interface RunError {
  title: string
  detail: string
  tip: string
  /** What the failure's `other` number says, such as the line of the `free`. */
  other?: (n: number) => string
}
/** A compiler message's pattern, with the title and tip for it. The first that fits is used. */
export type CompileTip = [RegExp, string, string]

const freedOn = (n: number) => ` It was freed on line ${n}.`

/** What stopped a running program (cHarness.ts), explained. */
export const RUN_ERRORS: Record<string, RunError> = {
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
  heap: {
    title: 'Outside your memory',
    detail: 'The program used a place before or after the memory it got from `malloc`.',
    tip: 'Count the bytes: 5 numbers need `5 * sizeof(int)`, and they have the indexes 0 to 4. A text needs `strlen(text) + 1`, for the `\'\\0\'` at the end.',
  },
  freed: {
    title: 'Used after free',
    detail: 'The program used memory that it had already given back with `free`.',
    tip: 'Do everything you need with the memory first, and call `free` last. After `realloc`, only the new address is good.',
    other: freedOn,
  },
  'double-free': {
    title: 'Freed twice',
    detail: 'The program called `free` for memory that it had already given back.',
    tip: 'Every `malloc` needs exactly one `free`. Setting the pointer to `NULL` after `free` helps: `free(NULL)` does nothing.',
    other: freedOn,
  },
  'bad-free': {
    title: 'This can\'t be freed',
    detail: 'The program called `free` with an address that didn\'t come from `malloc`.',
    tip: 'Only free what `malloc`, `calloc`, `realloc` or `strdup` gave you, with exactly the address they gave you. Normal variables and arrays go away by themselves.',
  },
  leak: {
    title: 'Memory never freed',
    detail: 'The program ended, but the memory from this line was never given back.',
    tip: 'Call `free` when you no longer need it. For a list, free every part, and check the ways out of a function too, such as an early `return`.',
    other: (n) => (n > 1 ? ` ${n} pieces of memory were left over.` : ''),
  },
  empty: {
    title: 'Nothing stored there yet',
    detail: 'The program read memory from `malloc` before anything was put into it.',
    tip: '`malloc` gives you memory with leftovers in it. Store a value first, or use `calloc`, which fills it with zeros.',
  },
  gone: {
    title: 'The variable is gone',
    detail: 'The program used the address of a variable that no longer exists.',
    tip: 'A variable disappears at the end of its function or its `{ }`. For something that should stay, use memory from `malloc`, or let the caller pass in a place for it.',
  },
  literal: {
    title: 'This text can\'t change',
    detail: 'The program tried to write into a fixed text in double quotes.',
    tip: 'Make an array instead of a pointer: `char word[] = "hello";`. It holds a copy of its own, which you can change.',
  },
  overlap: {
    title: 'Copying onto itself',
    detail: 'The two places overlap, so the copy would overwrite what it still has to read.',
    tip: 'Copy into another array first, or use `memmove`, which can deal with this.',
  },
  room: {
    title: 'The text doesn\'t fit',
    detail: 'The text is longer than the array it should go into.',
    tip: 'Make the array larger. A text needs one place more than it has characters, for the `\'\\0\'` at the end.',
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
  assert: { title: 'An assert isn\'t true', detail: 'The program says that something must be true here, but it wasn\'t.', tip: 'Look at the values in the condition: where do they come from, and which of them is wrong?' },
  output: { title: 'Too much output', detail: 'The program printed so much that it was stopped.', tip: 'Look for a loop that prints and never ends.' },
  trap: { title: 'The program crashed', detail: 'The program did something it isn\'t allowed to and was stopped.', tip: 'Check pointers, array indexes and anything passed to `scanf` (it needs `&` before a number\'s name).' },
}

/** The compiler's usual messages, with what to look for. */
const COMPILE_TIPS: CompileTip[] = [
  [/ignoring return value of function declared with 'warn_unused_result'/, 'The address is lost', 'Store what the function gives you in a pointer: `int *p = malloc(4);`. Otherwise you can never use or free that memory.'],
  [/no main function/, 'No main function', 'Every C program starts in `main`. Put your code inside `int main(void) { … }`.'],
  [/array index .* (?:past the end|before the beginning)/, 'Outside the array', 'Indexes start at 0, so an array of 3 has 0, 1 and 2. In a loop, use `i < size`, not `i <= size`.'],
  [/array type 'char\[\d+\]' is not assignable/, 'Text can\'t be copied with =', 'Use `strcpy(copy, text);` from `<string.h>`. For a single character, name its place: `text[0] = \'A\';`.'],
  [/array type .* is not assignable/, 'Arrays can\'t be copied with =', 'Copy the values one by one in a loop: `b[i] = a[i];`.'],
  [/array comparison/, 'Arrays can\'t be compared with ==', 'Compare the values one by one in a loop: `a[i] == b[i]`. For text, use `strcmp(a, b) == 0`.'],
  [/sizeof on array function parameter|pointer size, not the size of/, 'sizeof doesn\'t work here', 'Inside a function, C doesn\'t know how long an array is. Pass the size as a parameter too.'],
  [/no member named|field designator .* does not refer/, 'No such member', 'The struct has no member with this name. Check the spelling, and look at the names between the `{ }` of the struct.'],
  [/did you mean to use '\.'/, 'Use a dot here', 'This is a struct itself, not a pointer to one: write `ann.age`. The arrow `->` is for pointers.'],
  [/did you mean to use '->'/, 'Use an arrow here', 'This is a pointer to a struct. Write `p->age`, or `(*p).age` with brackets.'],
  [/is not a structure or union/, 'This has no members', 'Only a struct has members. In a list of structs, the index comes first: `towns[1].people`.'],
  [/static assertion failed/, 'A static_assert isn\'t true', 'The compiler checked this condition, and it is false. The text after it says what should be true.'],
  [/incomplete (?:definition of )?type|tentative definition has type/, 'The inside isn\'t known here', 'This file knows that the type exists, but not what is in it. Use the functions from its header. If the members should be known here, the struct itself must stand above this line.'],
  [/must use '(?:struct|enum)' tag/, 'The type\'s name isn\'t complete', 'Write `struct` before the name each time, or make the type with `typedef struct { … } Person;`, and then `Person` is enough.'],
  [/unknown type name/, 'Type not known', 'Check the spelling. A type of your own must come above the place where you use it, and `bool` needs `#include <stdbool.h>`.'],
  [/excess elements in struct/, 'Too many values', 'There are more values between the curly brackets than the struct has members.'],
  [/invalid operands to binary expression \('(?!double|float|void)([\w ]+)'(?: \([^)]*\))? and '\1'/, 'Structs can\'t be compared as a whole', 'Compare the members one by one: `a.x == b.x && a.y == b.y`. The same goes for `+` and `<`.'],
  [/format specifies type '[^']+' but the argument has type '(?:[A-Z]\w*|struct \w+)'/, 'A struct can\'t be shown as a whole', 'Show its members one by one, such as `printf("%s %d\\n", ann.name, ann.age);`.'],
  [/format specifies type 'char \*' but the argument has underlying type/, 'An enum is a number', 'C keeps only the number. To show a word, use a list of texts with the number as its index: `NAMES[day]`.'],
  [/incompatible type .*; take the address with &/, 'An address is needed', 'The function wants a pointer, so write `&` before the name: `birthday(&ann);`.'],
  [/incompatible type .*; remove &/, 'A value is needed, not an address', 'The function wants the struct itself. Take the `&` away.'],
  [/excess elements/, 'Too many values', 'There are more values between the curly brackets than the array has room for. Make it larger, or leave out the size: `int a[] = {1, 2, 3};`.'],
  [/needs an explicit size/, 'No size', 'Write how many values the array holds, such as `int a[5];`, or give it values right away.'],
  [/subscript is not an integer/, 'The index must be a whole number', 'Use an `int` between the square brackets.'],
  [/format specifies type '(?:int|double|char)' but the argument has type '(?:const )?(?:int|double) \*'/, 'That is an address', 'To show the value a pointer points at, write `*` before its name: `*p`. To show the address itself, use `%p`.'],
  [/format specifies type 'int' but the argument has type '(?:__)?ptrdiff_t'/, 'A distance isn\'t an int', 'The difference of two pointers has its own type. Keep it in an `int` first: `int index = p - numbers;`.'],
  [/incompatible function pointer types/, 'The function doesn\'t fit', 'The function needs the same parameters and the same return type as the pointer that should point at it.'],
  [/passing 'int' to parameter of type '[^']*\(\*\)/, 'A function is needed', 'Pass the function by its name alone, without round brackets: `apply(twice, 5)`.'],
  [/incompatible integer to pointer/, 'An address is needed', 'Here C expects a pointer or an array. For one variable, write `&` before its name: `&a`. An array goes by its name alone, without square brackets: `total(points, 5)`. To change the value a pointer points at, write `*p = 7;`.'],
  [/incompatible pointer to integer .*; remove &/, 'A value is needed, not an address', 'Take the `&` away. If this is meant to be a pointer, it needs a `*` where you make it: `int *p = &a;`.'],
  [/incompatible pointer to integer .*; dereference with \*/, 'A value is needed, not an address', 'Write `*` before the pointer\'s name to get the value it points at: `*p`.'],
  [/indirection requires pointer operand/, 'Not a pointer', 'A `*` before a name only works for pointers. This is a normal variable: use its name alone, or `&` for its address.'],
  [/discards qualifiers/, 'This could change a const', 'The value is `const`, but this pointer or function would be allowed to change it. Put `const` there too: `const char *text`.'],
  [/incompatible pointer types/, 'Different kinds of pointers', 'An `int *` can only point at an `int`, and a `double *` only at a `double`.'],
  [/address of stack memory/, 'The variable is gone afterwards', 'A variable made inside a function disappears when the function ends, so its address is worth nothing. Return the value itself, or let the caller pass in a place for it.'],
  [/ignoring return value/, 'The answer isn\'t used', 'This function gives an answer back and changes nothing itself. Store the answer: `text[0] = toupper(text[0]);`.'],
  [/expression result unused|comparison result unused/, 'This line does nothing', 'The result is worked out and thrown away. Store it with `=`, or give it back with `return`. To add 1 to the value a pointer points at, write `(*p)++;` with brackets.'],
  [/comparison between pointer and integer/, 'An address compared with a number', 'Compare the value the pointer points at: `*p == 5`. For one character of a text, write `text[0] == \'a\'`.'],
  [/comparison against a string literal/, 'Text can\'t be compared with ==', 'Use `strcmp(a, b) == 0` from `<string.h>`. A single character goes in single quotes: `text[0] == \'a\'`.'],
  [/initializer-string for char array is too long|will always overflow|size argument is too large/, 'The text doesn\'t fit', 'Make the array larger, or leave out the size: `char word[] = "hello";`.'],
  [/including the null terminating character/, 'No room for the end', 'A text needs one place more than it has characters, for the `\'\\0\'` at the end. Make the array larger, or leave out the size.'],
  [/may overflow; destination buffer/, 'The text may not fit', 'The number in `%19s` must be one less than the size of the array: `%19s` goes with `char word[20]`.'],
  [/multi-character character constant/, 'Single quotes are for one character', 'Text goes in double quotes: `"abc"`. One character goes in single quotes: `\'a\'`.'],
  [/array initializer must be an initializer list or string literal/, 'Can\'t start an array like this', 'Give text in double quotes, or values in curly brackets. To copy another array, make this one first and then copy: for text with `strcpy`.'],
  [/incompatible pointer to integer/, 'Text or array where one value should go', '`"a"` is a text and `\'a\'` is a character. For one character of a text, write `text[i]`.'],
  [/invalid operands to binary expression \('(?:const )?char ?[[*]/, 'Texts can\'t be added with +', 'Use `strcat(text, more);` from `<string.h>`, or `snprintf`.'],
  [/statement requires expression of integer type/, 'switch needs a whole number or a character', 'For text, use `if` with `strcmp(a, b) == 0`.'],
  [/format string is not a string literal/, 'Format missing', 'Write `printf("%s", text);`. The first thing in `printf` is always a format in double quotes.'],
  [/format specifies type 'int' but the argument has type '(?:__size_t|size_t|unsigned long)'/, 'A size isn\'t an int', '`strlen` and `sizeof` give a size. Keep it in an `int` first, `int length = strlen(text);`, or show it with `%zu`.'],
  [/result of an assignment as a condition/, '= instead of ==', '`=` stores a value. To compare two values, write `==`.'],
  [/has empty body/, 'Semicolon too early', 'There is a `;` right after the round brackets, so nothing belongs to this line. Take that `;` away.'],
  [/without a previous 'if'|expected expression/, 'Something is missing', 'Look for a missing value or a bracket too many. If the message points at an `else`, put `{ }` around the lines of the `if` before it. To give a struct new values, write its type first: `p = (Point){3, 4};`.'],
  [/duplicate case value/, 'Same case twice', 'Each `case` in a `switch` needs a different value.'],
  [/too (?:few|many) arguments to function call/, 'Wrong number of values', 'Call the function with one value for each of its parameters, in the same order.'],
  [/conflicting types for/, 'Doesn\'t match its prototype', 'The prototype and the function must start with the same line: the same types in the same order.'],
  [/function definition is not allowed here/, 'Function inside a function', 'Write each function on its own, above `main`. If it already is, a `}` is missing before it.'],
  [/should not return a value/, 'Nothing to return', 'A `void` function gives nothing back. To return a value, change `void` to its type, such as `int`.'],
  [/defaults to 'int'|type specifier missing/, 'Type missing', 'Write a type before every parameter and every function name, such as `int add(int a, int b)`.'],
  [/expected ';'/, 'Missing semicolon', 'Most lines in C end with `;`. Add one where the message points: often at the end of the line.'],
  [/expected '[)}\]]'|expected identifier or '\('|extraneous closing brace/, 'Brackets don\'t match', 'Check that every `(`, `[` and `{` has its partner, and that no `;` stands between a function\'s first line and its `{`.'],
  [/missing terminating/, 'Missing quote', 'Text needs a `"` at both ends, on the same line.'],
  [/'[^']+\.h' file not found/, 'Header not found', 'A header of your own needs its file: a line such as `// ---- shapes.h ----` begins it, and `#include "shapes.h"` must spell the name the same way. For a ready-made one, write `#include <stdio.h>`.'],
  [/two files are called/, 'Two files with one name', 'Each line such as `// ---- shapes.h ----` begins a new file, and every file needs a name of its own.'],
  [/no \.c file/, 'Only headers', 'A header is never compiled by itself. The program needs a file such as `// ---- main.c ----`.'],
  [/duplicate symbol/, 'Written twice', 'Two files hold the same function or variable. Write it in one `.c` file only, and put just its prototype (or `extern` line) in the header. If each file should have its own, make it `static`.'],
  [/file not found/, 'Header not found', 'Check the spelling between `<` and `>`, such as `#include <stdio.h>`.'],
  [/call to undeclared (?:library )?function/, 'Function not found', 'Check the spelling. Your own function must come above the line that calls it, or its prototype must be in a header that this file includes. A ready-made one needs its header: `printf` and `scanf` need `#include <stdio.h>`, `strlen` and other text functions `#include <string.h>`.'],
  [/undeclared identifier/, 'Name not found', 'C doesn\'t know this name. Check the spelling, and that the variable was created with a type first, such as `int age = 12;`. Text needs double quotes.'],
  [/typedef redefinition|redefinition of enumerator|redefinition of '[A-Z]/, 'Type made twice', 'This type or name already exists. If it stands in a header, two files bring it in: a header needs its guard, `#ifndef SHAPES_H`, `#define SHAPES_H` and `#endif`.'],
  [/redefinition of/, 'Made twice', 'This name already exists here. Give it a type only the first time. In a `for`, put `;` between the three parts, not `,`.'],
  [/format specifies type|more '%' conversions|data argument not used|invalid conversion specifier/, 'printf or scanf doesn\'t match', 'Use `%d` for an `int`, `%f` for a `double`, `%c` for a `char` and `%s` for text, with one value for each. In `scanf`, a `double` is `%lf`, and numbers need `&` before the name.'],
  [/uninitialized/, 'No value yet', 'Give the variable a value before using it, such as `int total = 0;`.'],
  [/does not return a value/, 'Missing return', 'A function with a type such as `int` must `return` a value on every path.'],
  [/const-qualified|read-only/, 'A const can\'t change', 'This variable was made with `const`. Take `const` away if its value needs to change.'],
  [/incompatible/, 'Types don\'t match', 'The value is a different kind from what is expected here, such as text where a number should go.'],
  [/undefined symbol/, 'Function has no code', 'The function is declared but never written. Check that its name is spelled the same in both places, and that it isn\'t `static` in another file.'],
]

export function explainCError(error: CError): FriendlyCodeError {
  return explain(error, RUN_ERRORS, COMPILE_TIPS)
}

/** Explains an error in a language's own words. */
export function explain(error: CError, runErrors: Record<string, RunError>, compileTips: CompileTip[]): FriendlyCodeError {
  const at = { ...(error.line ? { line: error.line } : {}) }
  if (error.stage === 'run') {
    const { title, detail, tip, other } = runErrors[error.kind] ?? runErrors.trap!
    let more = ''
    if (error.kind === 'assert') more = error.message ? ` The condition is \`${error.message}\`.` : ''
    else if (error.other) more = other?.(error.other) ?? ''
    return { title, detail: `${error.line ? `Line ${error.line}: ` : ''}${detail}${more}`, tip, ...at, errorType: 'RuntimeError' }
  }
  const [, title, tip] = compileTips.find(([pattern]) => pattern.test(error.message)) ?? [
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
