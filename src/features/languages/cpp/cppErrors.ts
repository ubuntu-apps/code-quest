import type { FriendlyCodeError } from '../LanguagePack'
import { explain, RUN_ERRORS as C_RUN_ERRORS, type CompileTip, type RunError } from '../c/cErrors'
import type { CError } from '../c/cHarness'

const deletedOn = (n: number) => ` It was given back on line ${n}.`

/** What stopped a running program, where C++ needs other words than C. */
const RUN_ERRORS: Record<string, RunError> = {
  ...C_RUN_ERRORS,
  pointer: {
    title: 'Bad pointer',
    detail: 'The program used a pointer that doesn\'t point at a usable value.',
    tip: 'It may be `nullptr`, or a smart pointer that is empty, for example after `std::move`. Check it first: `if (p) { … }`.',
  },
  heap: {
    title: 'Outside your memory',
    detail: 'The program used a place before or after the memory it got from `new`.',
    tip: 'Memory from `new int[5]` has the indexes 0 to 4. A `std::vector` is the safer choice.',
  },
  freed: {
    title: 'This value is gone',
    detail: 'The program used memory that was already given back.',
    tip: 'It happens after `delete`, and with a reference, pointer or iterator into a vector that has grown or changed since. Get a new one after each change, or use an index.',
    other: deletedOn,
  },
  'double-free': {
    title: 'Deleted twice',
    detail: 'The program gave back memory that was already given back.',
    tip: 'Only one pointer may own the memory. Two raw pointers to the same value must not both `delete` it. A `std::unique_ptr` takes care of this.',
    other: deletedOn,
  },
  'bad-free': {
    title: 'This can\'t be deleted',
    detail: 'The program used `delete` on an address that didn\'t come from `new`.',
    tip: 'Only delete what `new` gave you, with exactly the address it gave you. Normal variables go away by themselves.',
  },
  mismatch: {
    title: 'The wrong kind of delete',
    detail: 'This memory was made in one way and given back in another.',
    tip: 'What `new` made needs `delete`, what `new[]` made needs `delete[]`, and `malloc` needs `free`.',
    other: (n) => ` It was made on line ${n}.`,
  },
  leak: {
    title: 'Memory never deleted',
    detail: 'The program ended, but the memory from this line was never given back.',
    tip: 'Every `new` needs a `delete`. Better, let `std::make_unique` or a `std::vector` own the memory: they give it back by themselves. Two `std::shared_ptr` that point at each other never do.',
    other: (n) => (n > 1 ? ` ${n} pieces of memory were left over.` : ''),
  },
  empty: {
    title: 'Nothing stored there yet',
    detail: 'The program read memory from `new` before anything was put into it.',
    tip: 'Give it a value right away: `new int(0)`, or `new int[5]{}` for zeros.',
  },
  gone: {
    title: 'The variable is gone',
    detail: 'The program used a variable that no longer exists, through a reference or a pointer.',
    tip: 'A variable disappears at the end of its function or its `{ }`. Return the value itself instead of a reference to it. A lambda that runs later should copy what it needs: `[=]`.',
  },
  literal: {
    title: 'This text can\'t change',
    detail: 'The program tried to write into a fixed text in double quotes.',
    tip: 'Use a `std::string`: it holds a copy of its own, which you can change.',
  },
  trap: { title: 'The program crashed', detail: 'The program did something it isn\'t allowed to and was stopped.', tip: 'Check pointers, indexes and references to things that may be gone.' },
}

/** The library's own checks: what its message contains, explained. */
const LIBRARY_ERRORS: CompileTip[] = [
  [/index out of bounds|out of range|out-of-bounds/, 'Outside the list or text', 'Indexes start at 0, so three values have 0, 1 and 2. In a loop, use `i < v.size()`, not `i <= v.size()`. An empty vector has no index at all: add values with `push_back`.'],
  [/called on (?:an )?empty|empty (?:vector|string|container|deque|list)/, 'Nothing in there', 'Check first that there is something: `if (!v.empty()) { … }`.'],
  [/disengaged|optional/, 'The optional is empty', 'Check it before using its value: `if (found) { … *found … }`, or use `value_or`.'],
  [/iterator|end\(\)|past-the-end/, 'The iterator points at nothing', 'After `find`, compare with `end()` before using the iterator: `if (it != m.end())`. After `erase`, go on with the iterator it gives back.'],
  [/comparator|strict-weak/, 'The comparison doesn\'t work', 'The function given to `sort` must return true only when the first value goes before the second: use `<`, not `<=`.'],
]

const BUILT_IN: Record<string, string> = { i: 'int', d: 'double', c: 'char', b: 'bool', f: 'float', l: 'long', j: 'unsigned', x: 'long long', PKc: 'text' }

/** A type as the compiler writes it (`St13runtime_error`) in the way people do (`std::runtime_error`). */
export function typeName(mangled: string): string {
  if (BUILT_IN[mangled]) return BUILT_IN[mangled]
  if (mangled.includes('basic_string')) return 'std::string'
  const parts: string[] = []
  let rest = mangled.replace(/^N/, '')
  if (rest.startsWith('St')) {
    parts.push('std')
    rest = rest.slice(2)
  }
  for (let size = /^\d+/.exec(rest)?.[0]; size; size = /^\d+/.exec(rest)?.[0]) {
    const end = size.length + Number(size)
    const name = rest.slice(size.length, end)
    if (!/^(?:__\w*|_GLOBAL__N_1)$/.test(name)) parts.push(name)
    rest = rest.slice(end)
  }
  return parts.join('::') || 'a value'
}

function uncaught(line: string, message = ''): Pick<FriendlyCodeError, 'title' | 'detail' | 'tip'> {
  const split = message.indexOf('|')
  const type = message.slice(0, split)
  const text = message.slice(split + 1)
  const tips: [RegExp, string][] = [
    [/^sto\w+: no conversion/, 'The text doesn\'t begin with a number. Check it first, or catch `std::invalid_argument`.'],
    [/^sto\w+: out of range/, 'The number in the text is too big for its type.'],
    [/bad_alloc/, 'The program asked for far too much memory. Check the size it uses.'],
    [/bad_optional_access/, 'The optional is empty. Check it first: `if (found) { … }`, or use `value_or`.'],
  ]
  const tip = tips.find(([pattern]) => pattern.test(text))?.[1] ?? 'Put the call in `try { … }` and add a `catch` for this type, such as `catch (const std::exception& e)`. If it shouldn\'t happen at all, look at why it is thrown.'
  if (!type) return { title: 'Nothing caught the exception', detail: `${line}The program threw an exception, and no \`catch\` was there for it.`, tip }
  return { title: 'Nothing caught the exception', detail: `${line}The program threw ${type === 'PKc' ? 'a text' : `\`${typeName(type)}\``}, and no \`catch\` was there for it.${text ? ` It says: ${text}` : ''}`, tip }
}

/** The compiler's usual messages, with what to look for. The first that fits is used. */
const COMPILE_TIPS: CompileTip[] = [
  // ---- Names and headers ----
  [/no main function/, 'No main function', 'Every C++ program starts in `main`. Put your code inside `int main() { … }`.'],
  [/did you mean 'std::/, 'std:: is missing', 'Names from the standard library begin with `std::`, such as `std::cout`, `std::string` and `std::endl`.'],
  [/no (?:member|template|type) named '\w+' in namespace 'std'/, 'Not found in std', 'Check the spelling. If it is right, a header is missing: `std::vector` needs `#include <vector>`, `std::string` `<string>`, `std::map` `<map>`, `std::sort` `<algorithm>`, `std::unique_ptr` `<memory>`, `std::runtime_error` `<stdexcept>` and `std::format` `<format>`.'],
  [/incomplete type 'std::|undefined template 'std::/, 'A header is missing', 'The compiler has only heard of this type. Add its header, such as `#include <string>` or `#include <vector>`.'],
  [/'[^']+\.h(?:pp)?' file not found/, 'Header not found', 'A header of your own needs its file: a line such as `// ---- shapes.h ----` begins it, and `#include "shapes.h"` must spell the name the same way.'],
  [/file not found/, 'Header not found', 'Check the spelling between `<` and `>`, such as `#include <iostream>`. C++ headers have no `.h`.'],
  [/two files are called/, 'Two files with one name', 'Each line such as `// ---- shapes.h ----` begins a new file, and every file needs a name of its own.'],
  [/no \.c file/, 'Only headers', 'A header is never compiled by itself. The program needs a file such as `// ---- main.cpp ----`.'],
  [/duplicate symbol/, 'Written twice', 'Two files hold the same function or variable. Write it in one `.cpp` file only, and put just its first line in the header. A function that must stand in a header needs `inline`.'],
  [/undefined symbol/, 'Function has no code', 'The function is declared but never written. Check that its name and its parameters are the same in both places. A function of a class needs the class\'s name: `int Box::area() const { … }`.'],

  // ---- Strings, output and input ----
  [/(?:multi-character|too long) character constant|character constant too long/, 'Single quotes are for one character', 'Text goes in double quotes: `"abc"`. One character goes in single quotes: `\'a\'`.'],
  [/missing terminating/, 'Missing quote', 'Text needs a `"` at both ends, on the same line.'],
  [/adding '[^']+' to a string does not append/, 'This doesn\'t join texts', 'A text in quotes plus a number doesn\'t give a text. Use `std::to_string(n)`, and make one side a `std::string`: `std::string("a") + "b"`.'],
  [/invalid operands to binary expression \('(?:const )?char ?[[*].*' and '(?:const )?char/, 'Two texts in quotes can\'t be added', 'At least one side must be a `std::string`: `std::string("a") + "b"`. Two texts in quotes next to each other also join, without the `+`.'],
  [/invalid operands to binary expression \('(?:std::)?(?:string|basic_string<char>)'.* and '(?:int|double|long|unsigned|size_type|float)/, 'Text and number can\'t be added', 'Turn the number into text first: `"Total: " + std::to_string(5)`. To show both, chain them: `std::cout << text << n`.'],
  [/invalid operands to binary expression \('(?:std::)?istream/, 'std::cin needs >> and a variable', 'Write `std::cin >> age;`, with the arrows pointing at a variable that can take the value.'],
  [/invalid operands to binary expression \('(?:std::)?ostream.* and '(?:int|double|char|bool|const char)/, 'std::cout needs <<', 'Write `std::cout << age;`: the arrows point towards `cout`.'],
  [/invalid operands to binary expression \('(?:std::)?ostream/, 'cout can\'t show this type', 'Show its parts one by one, such as `p.x`, or in a loop for a vector. For a type of your own you can also write `operator<<`.'],
  [/overloaded operator (?:<<|>>) has/, 'Brackets are missing', '`<<` comes before comparisons and `? :`. Put the calculation in brackets: `std::cout << (a < b);`.'],
  [/invalid operands to binary expression \('std::__list_iterator/, 'std::sort doesn\'t work here', 'A `std::list` has a sort of its own: `numbers.sort();`.'],
  [/invalid operands to binary expression|no matching function for call to object of type 'const std::(?:less|equal_to|greater)/, 'These values don\'t go together', 'The two sides have types that this operator doesn\'t know. For a type of your own, write the operator yourself, such as `bool operator<(const Point& other) const`. A `std::map` or `std::sort` needs `<`.'],

  // ---- Variables and types ----
  [/result of an assignment as a condition/, '= instead of ==', '`=` stores a value. To compare two values, write `==`.'],
  [/cannot be narrowed/, 'The value would be cut', 'Curly brackets don\'t let a value lose a part, such as `2.5` in an `int`. Use a type that holds it, or say it clearly: `static_cast<int>(2.5)`.'],
  [/declaration of reference variable .* requires an initializer/, 'A reference needs a variable', 'A reference is a second name for something that exists: `int& r = a;`.'],
  [/requires an initializer/, 'auto needs a value', 'With `auto`, the compiler takes the type from the value: `auto x = 5;`.'],
  [/cannot bind to a (?:temporary|value)|cannot bind to (?:an )?(?:rvalue|temporary)/, 'A variable is needed here', 'A `&` parameter can change its variable, so it can\'t take a plain value such as `5`. Pass a variable, or make the parameter `const int&` or `int`.'],
  [/drops 'const' qualifier|binding reference of type .* to value of type 'const/, 'This could change a const', 'The value is `const`, but this reference would be allowed to change it. Make the reference `const` as well.'],
  [/not marked const/, 'The function isn\'t const', 'A `const` object only allows functions that promise not to change it. Write `const` after the brackets: `int get() const { … }`.'],
  [/within const member function|const-qualified|read-only|because it is a const/, 'A const can\'t change', 'This was made with `const`, or stands in a function marked `const`. Take `const` away if the value needs to change.'],
  [/cannot initialize .*'[^']+ \*' with an (?:rvalue|lvalue) of type/, 'An address is needed', 'A pointer takes the address of a variable: `int* p = &a;`. To change the value it points at, write `*p = 5;`.'],
  [/no viable conversion from '[^']+ \*' to 'std::(?:unique|shared)_ptr/, 'A smart pointer isn\'t made like this', 'Use `auto p = std::make_unique<int>(3);`, which needs no `new` at all.'],
  [/rvalue of type 'int'$|enum/, 'An enum class isn\'t a number', 'Use one of its names: `Color::red`. To get the number, write `static_cast<int>(color)`.'],
  [/no viable conversion|cannot initialize|incompatible type|no viable overloaded '='|cannot convert/, 'Types don\'t match', 'The value is a different kind from what is expected here, such as text where a number should go. `std::to_string(5)` turns a number into text, and `std::stoi("5")` text into a number.'],
  [/reference to stack memory|address of stack memory/, 'The variable is gone afterwards', 'A variable made inside a function disappears when the function ends. Return the value itself: take the `&` or `*` from the return type.'],
  [/uninitialized/, 'No value yet', 'Give the variable a value before using it, such as `int total = 0;`.'],
  [/redefinition of/, 'Made twice', 'This name already exists here. Give it a type only the first time. If it stands in a header, begin the header with `#pragma once`.'],
  [/interpreted as a function declaration/, 'This makes no variable', 'With empty round brackets, C++ sees a function here. Leave them out, or use curly ones: `Point p{};`.'],
  [/unknown type name/, 'Type not known', 'Check the spelling. A type of your own must come above the place where you use it, and types from the library begin with `std::`.'],
  [/undeclared identifier/, 'Name not found', 'C++ doesn\'t know this name here. Check the spelling, that it was created with a type first, such as `int age = 12;`, and that it wasn\'t made inside another `{ }`. A function of your own must stand above the line that calls it. Text needs double quotes.'],

  // ---- Functions, lambdas and templates ----
  [/no matching (?:constructor|function for call to '~?[A-Z])|no matching conversion for functional-style cast/, 'No such constructor', 'The values don\'t fit any constructor of this class. A class with a constructor of its own must be given what that one asks for.'],
  [/no matching (?:member )?function/, 'The values don\'t fit this function', 'Check how many values the function takes, in which order, and of which type. A template such as `std::max(1, 2.5)` needs both values to have the same type.'],
  [/too (?:few|many) arguments/, 'Wrong number of values', 'Call the function with one value for each of its parameters, in the same order.'],
  [/ambiguous/, 'More than one fits', 'Several functions fit this call equally well. Give a value of exactly the type you mean, such as `static_cast<int>(x)`.'],
  [/cannot be implicitly captured/, 'The lambda doesn\'t know this name', 'Put the names it uses between the square brackets: `[k]` copies `k`, and `[&k]` uses the variable itself.'],
  [/function definition is not allowed here/, 'Function inside a function', 'Write each function on its own, above `main`. If it already is, a `}` is missing before it.'],
  [/should not return a value/, 'Nothing to return', 'A `void` function gives nothing back. To return a value, change `void` to its type, such as `int`.'],
  [/does not return a value/, 'Missing return', 'A function with a type such as `int` must `return` a value on every path.'],
  [/ignoring return value/, 'The answer isn\'t used', 'This function gives an answer back and changes nothing itself. Use the answer. To empty a vector or a string, call `clear()`, not `empty()`.'],
  [/deduction of template arguments/, 'The type is missing', 'Say what it holds: `std::vector<int> v;`. Without `<int>`, it needs values to see it from.'],
  [/use of deleted|implicitly-deleted|deleted (?:function|constructor|member)|implicitly deleted/, 'This can\'t be copied', 'A `std::unique_ptr` has only one owner. Hand it over with `std::move(p)`, or pass a reference: `const std::unique_ptr<int>& p`.'],
  [/invalid range expression/, 'Nothing to go through', 'This loop needs a list of values, such as a vector or a string. To count, write `for (int i = 0; i < n; i++)`.'],

  // ---- Classes ----
  [/is a private member/, 'This is private', 'Only the class\'s own functions can use its private members. Call one of its public functions instead.'],
  [/is a protected member/, 'This is protected', 'Only the class and the classes made from it can use this member.'],
  [/abstract class/, 'The class is abstract', 'It has a function marked `= 0` that nobody has written yet. Make an object of a class that overrides it, with exactly the same first line.'],
  [/marked 'override'/, 'Nothing to override', 'The function in the base class must be `virtual`, with the same name, the same parameters and the same `const`.'],
  [/non-virtual destructor/, 'The destructor must be virtual', 'Deleting through a pointer to the base class needs `virtual ~Shape() = default;` in the base class.'],
  [/will be caught by earlier handler/, 'This catch is never reached', 'The first `catch` that fits is used. Put the special types first and `std::exception` last.'],
  [/reference to non-static member function must be called/, 'Round brackets are missing', 'It is a function, so call it: `text.size()`.'],
  [/did you mean to use '\.'/, 'Use a dot here', 'This is the object itself, not a pointer to it: write `ann.age`. The arrow `->` is for pointers.'],
  [/did you mean to use '->'/, 'Use an arrow here', 'This is a pointer to an object. Write `p->age`.'],
  [/no member named/, 'No such member', 'This type has no member with this name. Check the spelling. A vector has `push_back`, `size`, `front`, `back` and `empty`, for example.'],
  [/is not a structure or union/, 'This has no members', 'Only an object of a class or struct has members. A plain `int` or an array has none.'],
  [/excess elements in struct/, 'Too many values', 'There are more values between the curly brackets than the struct has members.'],
  [/field '.*' (?:will|cannot)|reorder/, 'The order is different', 'Write the members in the order in which the class lists them.'],

  // ---- Memory ----
  [/allocated with 'new(?:\[\])?'|'delete(?:\[\])?' applied/, 'The wrong kind of delete', 'What `new` made needs `delete`, and what `new[]` made needs `delete[]`.'],
  [/indirection requires pointer operand/, 'Not a pointer', 'A `*` before a name only works for pointers. This is a normal variable: use its name alone, or `&` for its address.'],
  [/will be destroyed at the end/, 'It refers to something that is gone', 'The value on the right disappears at the end of this line. Store the value itself instead of a reference or view of it.'],

  // ---- Writing ----
  [/array index .* (?:past the end|before the beginning)/, 'Outside the array', 'Indexes start at 0, so an array of 3 has 0, 1 and 2. In a loop, use `i < size`, not `i <= size`.'],
  [/static assertion failed/, 'A static_assert isn\'t true', 'The compiler checked this condition, and it is false. The text after it says what should be true.'],
  [/(?:result|comparison) unused/, 'This line does nothing', 'The result is worked out and thrown away. Store it with `=`, or give it back with `return`.'],
  [/statement requires expression of integer type/, 'switch needs a whole number or a character', 'For text, use `if` with `==`.'],
  [/duplicate case value/, 'Same case twice', 'Each `case` in a `switch` needs a different value.'],
  [/division by zero|remainder by zero/, 'Division by zero', 'A whole number can\'t be divided by zero.'],
  [/has empty body/, 'Semicolon too early', 'There is a `;` right after the round brackets, so nothing belongs to this line. Take that `;` away.'],
  [/expected ';' after (?:struct|class|enum)/, 'Missing semicolon', 'A class or struct ends with `};`, with a semicolon after the last bracket.'],
  [/expected ';'/, 'Missing semicolon', 'Most lines in C++ end with `;`. Add one where the message points: often at the end of the line.'],
  [/without a previous 'if'|expected expression/, 'Something is missing', 'Look for a missing value or a bracket too many. If the message points at an `else`, put `{ }` around the lines of the `if` before it.'],
  [/expected '[)}\]>]'|expected (?:unqualified-id|member name)|extraneous closing brace/, 'Brackets don\'t match', 'Check that every `(`, `[` and `{` has its partner, and that no `;` stands between a function\'s first line and its `{`.'],
  [/type specifier/, 'Type missing', 'Write a type before every variable, every parameter and every function name, such as `int add(int a, int b)`.'],
]

/** Without the long names behind short ones, and other words that only help people who know the library's inside. */
function shorter(message: string): string {
  return message
    .replace(/ \(aka '[^']*'\)/g, '')
    .replace(/ due to requirement '[^']*'/, '')
    .replace(/; did you mean '(?!std::)[^']*'\?$/, (part) => (/in namespace 'std'/.test(message) ? '' : part))
}

export function explainCppError(error: CError): FriendlyCodeError {
  if (error.stage === 'compile') return explain({ ...error, message: shorter(error.message) }, RUN_ERRORS, COMPILE_TIPS)
  if (error.kind !== 'uncaught' && error.kind !== 'library') return explain(error, RUN_ERRORS, COMPILE_TIPS)
  const line = error.line ? `Line ${error.line}: ` : ''
  const at = { ...(error.line ? { line: error.line } : {}), errorType: 'RuntimeError' }
  if (error.kind === 'uncaught') return { ...uncaught(line, error.message), ...at }
  const said = /failed: ([\s\S]*)$/.exec(error.message ?? '')?.[1]?.trim() ?? error.message?.trim() ?? ''
  const [, title, tip] = LIBRARY_ERRORS.find(([pattern]) => pattern.test(said)) ?? [null, 'The library found a mistake', 'Look at the values this line uses. Is a list empty, or an iterator too far?']
  return { title, detail: `${line}The library stopped the program: ${said}.`, tip, ...at }
}
