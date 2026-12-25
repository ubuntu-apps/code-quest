import type { FriendlyCodeError } from '../LanguagePack'
import type { CompileError, RustError } from './rustHarness'

type Explained = [title: string, tip: string]
type Pattern = [RegExp, ...Explained]

function fitting(patterns: Pattern[], message: string): Explained | undefined {
  const found = patterns.find(([pattern]) => pattern.test(message))
  return found && [found[1], found[2]]
}

/** What stopped a running program: the first pattern that fits what the panic said. */
const PANICS: Pattern[] = [
  [/char boundary/, 'In the middle of a character', 'Some characters, such as `é`, take more than one byte, and a text can\'t be cut inside of one. Use `text.chars()` to go character by character.'],
  [/^index out of bounds/, 'Outside the list', 'Indexes start at 0, so a list of 3 has 0, 1 and 2. Go through a list with `for x in &list`, or ask with `list.get(i)`, which gives `None` when there is nothing.'],
  [/^(?:start|end|range) .*(?:out of (?:range|bounds)|index)|^slice index/, 'Outside the list', 'The range reaches past the end. `&list[0..3]` takes the places 0, 1 and 2, so the list needs at least 3.'],
  [/^attempt to (?:add|subtract|multiply|negate) with overflow/, 'Number doesn\'t fit', 'The result is too large or too small for its type. A `u32` can\'t go below 0, and an `i32` ends at 2147483647. Use a larger type such as `i64`, or `checked_sub` and the like.'],
  [/^attempt to (?:divide by zero|calculate the remainder with a divisor of zero)/, 'Division by zero', 'Check the number after `/` or `%` before dividing.'],
  [/^called `Option::unwrap\(\)` on a `None` value/, 'There was nothing', '`unwrap` takes the value out, but here it was `None`. Use `if let Some(x) = …`, `match`, or `unwrap_or(…)` with a value to fall back on.'],
  [/^called `Result::unwrap\(\)` on an `Err` value: Parse(?:Int|Float)Error/, 'Not a number', '`parse` couldn\'t make a number of this text. Is the line break taken away with `trim()`? Are there other signs in it, or decimals although the type is a whole number?'],
  [/^called `Result::unwrap\(\)` on an `Err` value/, 'It was an error', '`unwrap` takes the value out, but here it was an `Err`. Use `match`, or hand the error on with `?`.'],
  [/already (?:mutably )?borrowed/, 'Borrowed twice', 'A `RefCell` allows many readers or one writer at a time, and checks that while the program runs. End the first borrow before the second begins, for example with a block `{ }` around it.'],
  [/^assertion/, 'An assert isn\'t true', 'The program says that something must be true here, but it wasn\'t. Compare the values: which of them is wrong, and where does it come from?'],
  [/^not yet implemented|^not implemented/, 'Not written yet', 'Here stands a `todo!()`. Put your own code in its place.'],
]

const STOPS: Record<string, [...Explained, detail: string]> = {
  stack: ['Too many calls', 'Check the case that should end the recursion.', 'A function kept calling itself until the memory for calls ran out.'],
  output: ['Too much output', 'Look for a loop that prints and never ends.', 'The program printed so much that it was stopped.'],
  exit: ['The program ended with an error', 'Either `main` returned an `Err`, or the program called `std::process::exit`.', 'The program said that something went wrong.'],
  trap: ['The program crashed', 'Look at the last line that still printed something.', 'The program did something it isn\'t allowed to and was stopped.'],
}

/** By the number of the error, or the name of the rule. */
const BY_CODE: Record<string, Explained> = {
  E0382: ['The value has moved', 'A value has one owner. After `let b = a;` or `f(a)`, `a` can\'t be used any more. Lend it with `&a` instead, or make a copy with `a.clone()`.'],
  E0384: ['This variable can\'t change', 'Variables stay as they are unless you allow it: write `let mut` where you make it.'],
  E0596: ['Not allowed to change this', 'To change a value, it needs `let mut`, and a function that should change it needs `&mut`, both in its parameter and at the call.'],
  E0594: ['Not allowed to change this', 'It is behind a `&`, which is only for looking, or it has no `mut`. To change it, use `let mut` and `&mut`.'],
  E0499: ['Two writers at once', 'Only one `&mut` may exist at a time. Finish using the first before you make the second.'],
  E0502: ['Reading and changing at once', 'While somebody looks at a value through a `&`, nobody may change it. Finish looking first, or copy out what you need.'],
  E0505: ['Still lent out', 'The value moves away here, but a reference to it is used later. Use the reference first, or move a copy.'],
  E0506: ['Still lent out', 'The value changes here, but a reference to it is used later. Finish using the reference first.'],
  E0507: ['Can\'t be taken out', 'The value belongs to something you only have a reference to. Look at it with `&`, or make a copy with `.clone()`.'],
  E0515: ['It ends with the function', 'A variable of the function is gone when it ends, so a reference to it can\'t be returned. Return the value itself, without `&`.'],
  E0597: ['It doesn\'t live long enough', 'The value ends at its `}`, but a reference to it is used after that. Make the value further out.'],
  E0716: ['It doesn\'t live long enough', 'The value is only made for this line. Give it a name with `let` first.'],
  E0106: ['How long is it valid?', 'Rust can\'t tell which parameter the returned reference comes from. Say so with a lifetime, such as `fn longer<\'a>(a: &\'a str, b: &\'a str) -> &\'a str`, or return a `String`.'],
  E0308: ['Types don\'t match', 'Compare what was expected with what was found. A `;` too many at the end of a function takes its result away. Text is `&str` or `String`: `"Ann".to_string()` turns one into the other.'],
  E0277: ['The type can\'t do this', 'A type can only do what it has a trait for. To calculate, both numbers need the same type: `x as f64`. To show a struct, use `{:?}` with `#[derive(Debug)]`.'],
  E0369: ['The types don\'t go together', 'This sign isn\'t made for these types. To compare your own type, write `#[derive(PartialEq)]` above it. To join texts, use `format!("{a}{b}")`.'],
  E0425: ['Name not found', 'Rust doesn\'t know this name here. Check the spelling, with small and capital letters, and whether it was made inside other `{ }`. If it should be a text, it needs double quotes.'],
  E0412: ['Type not known', 'Check the spelling. Types begin with a capital letter, except for the small ones such as `i32`. Some need a `use` line at the top.'],
  E0433: ['Name not found', 'Check the spelling of the path. Some things need a line at the top, such as `use std::collections::HashMap;`.'],
  E0432: ['Not found', 'Check the path in the `use` line. For a file of your own, `main.rs` needs a line such as `mod shapes;`.'],
  E0583: ['File not found', 'A line `mod shapes;` needs a file: it begins with the line `// ---- shapes.rs ----`.'],
  E0599: ['There is no such method', 'Check the spelling, and which type stands before the dot. An `Option` or a `Result` must be opened first, with `?`, `match` or `unwrap`.'],
  E0609: ['No such field', 'The struct has no field with this name. Compare it with the names in the struct.'],
  E0610: ['No such field', 'A simple value such as a number has no fields.'],
  E0560: ['No such field', 'The struct has no field with this name. Compare it with the names in the struct.'],
  E0063: ['A field is missing', 'When you make a struct, every field needs a value.'],
  E0061: ['Wrong number of values', 'Call the function with one value for each of its parameters, in the same order.'],
  E0004: ['A case is missing', 'A `match` must cover everything that is possible. Add the missing cases, or `_ => …` for all the others.'],
  E0023: ['Wrong number of parts', 'The pattern needs one name for each value inside.'],
  E0026: ['No such field', 'The pattern names a field that the struct doesn\'t have.'],
  E0027: ['A field is missing', 'Name all the fields in the pattern, or write `..` for the ones that don\'t matter.'],
  E0040: ['drop can\'t be called like this', 'Write `drop(x)`, with the value between the brackets.'],
  E0046: ['A function is missing', 'The trait asks for functions that this `impl` doesn\'t have yet.'],
  E0053: ['Doesn\'t fit the trait', 'The function must have the same parameters and the same result as in the trait.'],
  E0117: ['Neither is yours', 'You can only write an `impl` when the trait or the type is your own. Wrap the type in a struct of your own.'],
  E0133: ['Not in this course', 'This needs `unsafe`, which switches Rust\'s checks off. There is a safe way for everything here.'],
  E0204: ['Can\'t be Copy', 'Only types that are made of simple values can be `Copy`. With a `String` or a `Vec` inside, use `Clone`.'],
  E0282: ['Which type?', 'Rust can\'t tell the type by itself. Write it down: `let numbers: Vec<i32> = …`, or `.parse::<i32>()`.'],
  E0284: ['Which type?', 'Rust can\'t tell the type by itself. Write it down where you make the variable: `let n: i32 = line.trim().parse().unwrap();`.'],
  E0283: ['Which type?', 'Several types would fit. Write down which one you want, such as `let total: i32 = …`.'],
  E0317: ['An else is missing', 'An `if` that gives a value needs an `else` which gives one too.'],
  E0373: ['It may live longer', 'The closure may still run when the variable is gone. Write `move` before its `|…|`, so that it takes the value along.'],
  E0381: ['No value yet', 'Give the variable a value on every way that leads here, or right where you make it.'],
  E0423: ['Not a function', 'A struct is made with curly brackets and names: `Point { x: 1, y: 2 }`.'],
  E0428: ['Made twice', 'This name already exists. Each function and type needs a name of its own.'],
  E0435: ['The size must be fixed', 'The size of an array must be known when the program is compiled. For a size that is worked out, use a `Vec`: `vec![0; n]`.'],
  E0451: ['This field is private', 'Only the module itself can use it. Put `pub` before the field, or add a function that gives the value.'],
  E0603: ['This is private', 'Only the module itself can use it. Put `pub` before it.'],
  E0616: ['This field is private', 'Only the module itself can use it. Put `pub` before the field, or add a function that gives the value.'],
  E0624: ['This method is private', 'Only the module itself can use it. Put `pub` before `fn`.'],
  E0600: ['This sign doesn\'t fit', 'A `!` turns a `bool` around, and a `-` needs a number with a sign, such as `i32`.'],
  E0604: ['Can\'t be turned into this', 'Only a `u8` can become a `char` with `as`. For others, use `char::from_digit` or `char::from_u32`.'],
  E0605: ['Can\'t be turned into this', '`as` is for numbers. To make a number out of text, write `text.parse::<i32>()`, and the other way round `n.to_string()`.'],
  E0606: ['Can\'t be turned into this', '`as` is for the value itself, not for a reference: write `*x as f64`.'],
  E0607: ['Can\'t be turned into this', '`as` is for numbers.'],
  E0608: ['No index here', 'Only lists and maps have values at `[ ]`. For one character of a text, write `text.chars().nth(i)`.'],
  E0614: ['Not a reference', 'A `*` gets the value behind a reference. This is the value itself: leave the `*` out.'],
  E0618: ['Not a function', 'Round brackets call a function, but this is a value.'],
  E0601: ['No main function', 'Every Rust program starts in `main`. Put your code inside `fn main() { … }`.'],
  E0689: ['Which type?', 'Say which kind of number it is: `2.0_f64.sqrt()`, or give the variable a type.'],
  E0728: ['Not in this course', '`await` only works in functions made with `async`.'],
  E0765: ['Missing quote', 'Text needs a `"` at both ends.'],
  E0762: ['Missing quote', 'One character goes between single quotes: `\'a\'`. Text goes in double quotes.'],
  E0758: ['Comment without an end', 'A comment that begins with `/*` ends with `*/`.'],
  unsafe_code: ['Not in this course', '`unsafe` switches off the checks that keep Rust\'s memory safe. There is a safe way for everything here.'],
  unused_must_use: ['The result isn\'t looked at', 'This may have gone wrong, or it only works out a new value. Keep it with `let`, handle it with `match`, or hand the error on with `?`.'],
  unconditional_recursion: ['This never ends', 'The function calls itself in every case. It needs a case in which it returns without that.'],
  arithmetic_overflow: ['Number doesn\'t fit', 'The result is too large or too small for its type. Use a larger one, such as `i64`.'],
  unconditional_panic: ['This always goes wrong', 'Rust sees already now that this line would stop the program: an index that isn\'t there, or a division by zero.'],
  overflowing_literals: ['Number doesn\'t fit', 'The number is too large for its type. A `u8` ends at 255, and an `i32` at 2147483647. Use a larger type, such as `i64`.'],
}

/** For errors without a number, most of them about signs and brackets. */
const BY_MESSAGE: Pattern[] = [
  [/^expected `;`|expected one of .*`;`/, 'Missing semicolon', 'Most lines in Rust end with `;`. Add one at the end of the line before the place that the message points at.'],
  [/unclosed delimiter|mismatched closing|unexpected closing/, 'Brackets don\'t match', 'Check that every `(`, `[` and `{` has its partner.'],
  [/requires at least a format string|format argument must be a string literal/, 'Format missing', 'The first thing in `println!` is always a text in double quotes: `println!("{}", x);`.'],
  [/positional argument.* in format string|argument never used|arguments? never used/, 'The values don\'t fit the text', 'There must be exactly one value for each `{}`.'],
  [/invalid format string/, 'Something is wrong in the text', 'Between `{` and `}` there may only be a name. A calculation goes after the comma: `println!("{}", age + 1);`. To show a bracket itself, write it twice: `{{`.'],
  [/missing type for `const`/, 'The type is missing', 'A constant always needs its type: `const MINUTES: i32 = 60;`.'],
  [/cannot find macro/, 'Name not found', 'Check the spelling: `println!` has only small letters, with an `l` and an `n` before the `!`.'],
  [/comparison operators cannot be chained/, 'One comparison at a time', 'Write `a < b && b < c`. For a type after a function\'s name, write `::<…>`.'],
  [/character literal may only contain one/, 'Single quotes are for one character', 'Text goes in double quotes: `"abc"`.'],
  [/unknown start of token|unknown character/, 'A strange character', 'Type the line again. Quotes that were copied from a document often look right, but aren\'t.'],
  [/^expected expression/, 'Something is missing', 'Here Rust expects a value. Look for a sign or a bracket too many just before.'],
  [/two files are called/, 'Two files with one name', 'Each line such as `// ---- shapes.rs ----` begins a new file, and every file needs a name of its own.'],
  [/there is no main\.rs/, 'main.rs is missing', 'One of the files must be `// ---- main.rs ----`, with the `main` function.'],
]

const FALLBACK: Explained = ['The code didn\'t compile', 'Read the message, then look at the line it points to and the one above it.']

/** Errors whose number stands for several mistakes, by what the message says. */
const FIRST_BY_MESSAGE: Pattern[] = [
  [/^expected function, found macro/, 'The ! is missing', '`println`, `print` and `format` are macros: write a `!` after the name, as in `println!("Hi");`.'],
]

function explainCompile({ message, code, line, column, labels, help }: CompileError): FriendlyCodeError {
  const [title, tip] = fitting(FIRST_BY_MESSAGE, message) ?? (code ? BY_CODE[code] : undefined) ?? fitting(BY_MESSAGE, message) ?? FALLBACK
  const marks = [...labels].sort((a, b) => a.line - b.line).map(({ line, text }) => `Line ${line}: ${text}`)
  return {
    title,
    detail: [`error${code?.startsWith('E') ? `[${code}]` : ''}: ${message}`, ...marks, ...help.slice(0, 2).map((text) => `Rust suggests: ${text}`)].join('\n'),
    tip,
    ...(line ? { line } : {}),
    ...(column ? { column } : {}),
    errorType: 'CompileError',
  }
}

export function explainRustError(error: RustError): FriendlyCodeError {
  if (error.stage === 'compile') return explainCompile(error)
  const { kind, message = '', line, column } = error
  const where = line ? `Line ${line}: ` : ''
  const at = { ...(line ? { line } : {}), ...(column ? { column } : {}), errorType: kind === 'panic' ? 'Panic' : 'RuntimeError' }
  if (kind !== 'panic') {
    const [title, tip, detail] = STOPS[kind] ?? STOPS.trap!
    return { title, detail: `${where}${detail}`, tip, ...at }
  }
  const [title, tip] = fitting(PANICS, message) ?? ['The program panicked', 'A panic stops the program at once. The message says why: look at the values in this line.']
  return { title, detail: `${where}${message}`, tip, ...at }
}
