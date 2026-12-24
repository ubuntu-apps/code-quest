// Functions: Return values. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'return_values',
  title: 'Return values',
  paragraphs: [
    'A function can also **give something back**. After the brackets comes an arrow `->` with the type of the result, and the last line, **without a semicolon**, is the value:',
    fnExample(rust`fn add(a: i32, b: i32) -> i32 {
    a + b
}`, rust`let sum = add(2, 3);
println!("{sum}");
println!("{}", add(10, 20) * 2);`),
    'The call is then worth that value. You can keep it, show it or calculate with it.',
    'That is the great difference to a function that shows something. What is shown is gone. What is given back can still be used.',
    `One semicolon too many is a typical mistake. With it, the line gives nothing back, and Rust tells you which type is missing:\n\n${fnExample(rust`// Shows an error: the semicolon takes the result away.
fn double(n: i32) -> i32 {
    n * 2;
}`, rust`println!("{}", double(4));`)}`,
    `\`return\` leaves the function at once. That is handy when a case is settled early:\n\n${fnExample(rust`fn share(sweets: i32, children: i32) -> i32 {
    if children == 0 {
        return 0;
    }
    sweets / children
}`, rust`println!("{} {}", share(17, 5), share(3, 0));`)}`,
    'An `if` or a `match` can be the last line, too. Then each of its parts gives a value, again without a semicolon.',
  ],
  sandboxCode: fnProgram(rust`fn area(width: f64, height: f64) -> f64 {
    width * height
}`, rust`let floor = area(4.0, 5.5);
let wall = area(4.0, 2.5);
println!("{floor} and {wall}");`),
  sandboxSnippets: [
    snippet('An if as the result', fnProgram(rust`fn larger(a: i32, b: i32) -> i32 {
    if a > b { a } else { b }
}`, 'println!("{}", larger(3, 9));')),
    snippet('Calls in calls', fnProgram(rust`fn double(n: i32) -> i32 {
    n * 2
}`, 'println!("{}", double(double(double(1))));')),
    snippet('A text as the result', fnProgram(rust`fn stars(n: usize) -> String {
    "*".repeat(n)
}`, 'println!("{}", stars(5));')),
  ],
  readMore: BOOK('ch03-03-how-functions-work', 'The Rust Book: Functions'),
  challenges: [
    fnTask('easy', 'Add two numbers', {
      prompt: 'Write `add(a: i32, b: i32) -> i32`, which gives back the sum.',
      write: rust`fn add(a: i32, b: i32) -> i32 {
    a + b
}`,
      main: 'println!("{}", add(2, 3));',
      hint: 'The last line is `a + b`, without a semicolon.',
      shows: '5',
      calls: [['add(10, -4)', 6], ['add(0, 0)', 0]],
    }),
    fnTask('easy', 'One sign too many', {
      prompt: 'Rust says that the function gives nothing back. Take one sign away, so that it shows `42`.',
      starter: fnProgram(rust`fn double(n: i32) -> i32 {
    n * 2;
}`, 'println!("{}", double(21));'),
      answer: fnProgram(rust`fn double(n: i32) -> i32 {
    n * 2
}`, 'println!("{}", double(21));'),
      hint: 'The last line of the function must have no semicolon.',
      shows: '42',
      calls: [['double(-3)', -6], ['double(0)', 0]],
    }),
    fnTask('easy', 'Decimals', {
      prompt: 'Write `to_miles(km: f64) -> f64`. One mile is 1.609 km.',
      write: rust`fn to_miles(km: f64) -> f64 {
    km / 1.609
}`,
      main: 'println!("{:.1}", to_miles(42.195));',
      hint: 'Divide by 1.609.',
      shows: '26.2',
      calls: [['to_miles(4.0225)', 2.5], ['to_miles(1.0)', 0.6215]],
    }),
    fnTask('medium', 'Show or return?', {
      prompt: 'This function shows the price instead of giving it back, so `main` can\'t calculate with it. Repair it, so that the program shows `Together: 21`.',
      starter: fnProgram(rust`fn price(pieces: i32) {
    println!("{}", pieces * 3);
}`, 'println!("Together: {}", price(2) + price(5));'),
      answer: fnProgram(rust`fn price(pieces: i32) -> i32 {
    pieces * 3
}`, 'println!("Together: {}", price(2) + price(5));'),
      hint: 'Add `-> i32` to the first line, and make `pieces * 3` the last line.',
      shows: 'Together: 21',
      calls: [['price(4)', 12]],
    }),
    fnTask('medium', 'The largest of three', {
      prompt: 'Write `largest(a: i32, b: i32, c: i32) -> i32`.',
      write: rust`fn largest(a: i32, b: i32, c: i32) -> i32 {
    a.max(b).max(c)
}`,
      main: 'println!("{}", largest(4, 11, 7));',
      hint: 'With `if`s, or in one line with `max`.',
      shows: '11',
      calls: [['largest(9, 2, 3)', 9], ['largest(1, 2, 3)', 3], ['largest(-5, -2, -9)', -2], ['largest(6, 6, 6)', 6]],
    }),
    fnTask('medium', 'The grade as text', {
      prompt: 'Write `grade(points: i32) -> char`: `\'A\'` from 90 points, `\'B\'` from 75, `\'C\'` from 60, and `\'D\'` below that.',
      write: rust`fn grade(points: i32) -> char {
    if points >= 90 {
        'A'
    } else if points >= 75 {
        'B'
    } else if points >= 60 {
        'C'
    } else {
        'D'
    }
}`,
      main: 'println!("{}", grade(80));',
      hint: 'Make the whole `if` chain the last thing in the function. Each part is just a character.',
      shows: 'B',
      calls: [['grade(90)', "'A'"], ['grade(89)', "'B'"], ['grade(60)', "'C'"], ['grade(0)', "'D'"]],
    }),
    fnTask('hard', 'A power of your own', {
      prompt: 'Write `power(base: i64, times: u32) -> i64`, which multiplies `base` by itself that many times. `power(2, 10)` is 1024, and `power(5, 0)` is 1. Do it with a loop, without `pow`.',
      write: rust`fn power(base: i64, times: u32) -> i64 {
    let mut result = 1;
    for _ in 0..times {
        result *= base;
    }
    result
}`,
      main: 'println!("{}", power(2, 10));',
      hint: 'A product starts at 1. After the loop, `result` stands alone as the last line.',
      shows: '1024',
      calls: [['power(5, 0)', 1], ['power(-3, 3)', -27], ['power(10, 12)', '1_000_000_000_000']],
      tests: [['Works without pow', matches('^(?![\\s\\S]*\\.pow)')]],
    }),
    fnTask('hard', 'Count the vowels', {
      prompt: 'Write `vowels(text: &str) -> i32`, which counts a, e, i, o and u, small or capital.',
      write: rust`fn vowels(text: &str) -> i32 {
    let mut count = 0;
    for letter in text.to_lowercase().chars() {
        if "aeiou".contains(letter) {
            count += 1;
        }
    }
    count
}`,
      main: 'println!("{}", vowels("Elephant"));',
      hint: '`"aeiou".contains(letter)` asks whether it is one of them.',
      shows: '3',
      calls: [['vowels("rhythm")', 0], ['vowels("AEIOU aeiou")', 10], ['vowels("")', 0]],
    }),
    fnTask('expert', 'Day of the year', {
      prompt: 'Write `day_of_year(day: i32, month: i32) -> i32` for a year with 365 days. 1 January is 1, and 31 December is 365.',
      write: rust`fn day_of_year(day: i32, month: i32) -> i32 {
    let mut days = day;
    for m in 1..month {
        days += match m {
            2 => 28,
            4 | 6 | 9 | 11 => 30,
            _ => 31,
        };
    }
    days
}`,
      main: 'println!("{}", day_of_year(1, 3));',
      hint: 'Add the days of all months before this one.',
      shows: '60',
      calls: [['day_of_year(1, 1)', 1], ['day_of_year(31, 12)', 365], ['day_of_year(28, 2)', 59]],
    }),
    fnTask('expert', 'The secret message', {
      prompt: 'Write `shift(text: &str, by: u8) -> String`, which moves each small letter on by `by` places in the alphabet, and after `z` begins with `a` again. Everything else stays. `shift("xyz!", 3)` is `abc!`.',
      write: rust`fn shift(text: &str, by: u8) -> String {
    let mut result = String::new();
    for letter in text.chars() {
        if letter.is_ascii_lowercase() {
            let place = (letter as u8 - b'a' + by) % 26;
            result.push((b'a' + place) as char);
        } else {
            result.push(letter);
        }
    }
    result
}`,
      main: 'println!("{}", shift("xyz!", 3));',
      hint: 'Build a new `String`. `letter as u8 - b\'a\'` is the place in the alphabet, and `% 26` jumps back to the start.',
      shows: 'abc!',
      calls: [['shift("hello world", 1)', '"ifmmp xpsme"'], ['shift("ifmmp", 25)', '"hello"'], ['shift("Aé 7", 4)', '"Aé 7"']],
    }),
  ],
  questions: [
    mc('How do you say that a function gives back an `i32`?', ['fn f() -> i32', 'fn f(): i32', 'i32 fn f()', 'fn f() = i32'], 0, 'The arrow stands after the brackets.', fnGives('7', 'fn f() -> i32 {\n    7\n}', 'println!("{}", f());')),
    mc('What is the result of a function without `return`?', ['Its last line, if it has no semicolon', 'Its first line', 'Always 0', 'What it shows'], 0, 'That is the usual way in Rust.', fnGives('3', 'fn f() -> i32 {\n    let a = 1;\n    a + 2\n}', 'println!("{}", f());')),
    mc('What is wrong here?\n```\nfn half(n: i32) -> i32 {\n    n / 2;\n}\n```', ['The semicolon after n / 2', 'The arrow', 'The type of n', 'Nothing'], 0, 'With it, the line gives nothing back.', fnFails('E0308', 'fn half(n: i32) -> i32 {\n    n / 2;\n}', 'println!("{}", half(4));')),
    mc('What does `return` do?', ['It leaves the function at once, with a value', 'It shows the value', 'It starts the function again', 'It ends the program'], 0, 'The lines after it are not run.', fnGives('1', 'fn f() -> i32 {\n    if true {\n        return 1;\n    }\n    2\n}', 'println!("{}", f());')),
    mc('What does this show?\n```\nfn f(n: i32) -> i32 {\n    n + 1\n}\n\nfn main() {\n    println!("{}", f(f(5)));\n}\n```', ['7', '6', '5', '11'], 0, 'The inner call gives 6, and the outer one adds 1 again.', fnGives('7', 'fn f(n: i32) -> i32 {\n    n + 1\n}', 'println!("{}", f(f(5)));')),
    mc('Why is it often better to give a value back than to show it?', ['The rest of the program can go on using it', 'Showing is slower', 'println! is forbidden in functions', 'It isn\'t'], 0, '`main` can then decide what to do with it.'),
    mc('What does a function without `->` give back?', ['Nothing useful: the empty value ()', '0', 'An empty text', 'The last value it showed'], 0, 'Such a function only does something.', fnGives('()', 'fn f() {}', 'println!("{:?}", f());')),
    mc('What does this show?\n```\nfn f(n: i32) -> &\'static str {\n    if n > 0 { "plus" } else { "not plus" }\n}\n\nfn main() {\n    println!("{}", f(0));\n}\n```', ['not plus', 'plus', '0', 'false'], 0, '0 isn\'t greater than 0. The `if` is the last thing, so its value is the result.', fnGives('not plus', 'fn f(n: i32) -> &\'static str {\n    if n > 0 { "plus" } else { "not plus" }\n}', 'println!("{}", f(0));')),
    qShort('Which two signs stand between the brackets and the type of the result?', '->', 'Together they look like an arrow.'),
  ],
})
