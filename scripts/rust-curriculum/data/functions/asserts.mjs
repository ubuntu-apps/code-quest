// Functions: Checking your functions. Lesson, Try-it snippets, challenges and quiz.
import { avoids, fails, fnExample, fnProgram, fnTask, gives, makeTopic, matches, mc, panics, program, qShort, rust, snippet, STD } from '../_builders.mjs'

export default makeTopic({
  id: 'asserts',
  title: 'Checking your functions',
  paragraphs: [
    'How do you know that a function is right? You call it with values whose answer you know, and compare. `assert_eq!` does that for you:',
    fnExample(rust`fn double(n: i32) -> i32 {
    n * 2
}`, rust`assert_eq!(double(4), 8);
assert_eq!(double(0), 0);
println!("All good");`),
    'If both are the same, nothing happens. If not, the program stops and shows you both values, on the left what you got, and on the right what you expected.',
    '`assert!` takes a condition that must be true: `assert!(is_even(4));` and `assert!(!is_even(5));`.',
    'Think of the **edges**: 0, 1, an empty text, negative numbers, and the exact limit. That is where most mistakes hide.',
    `\`panic!\` stops the program on purpose, with a message. Use it when somebody calls your function with something that makes no sense:\n\n${fnExample(rust`// Shows an error: the function refuses this price.
fn half_price(price: f64) -> f64 {
    if price < 0.0 {
        panic!("a price can't be negative: {price}");
    }
    price / 2.0
}`, rust`println!("{}", half_price(-3.0));`)}`,
    '`todo!()` is a place for something you haven\'t written yet. The program is compiled, and stops only if it gets there.',
    'Three slashes `///` above a function make a comment that explains it. Rust can build whole web pages from these.',
  ],
  sandboxCode: fnProgram(rust`/// The larger one of two numbers.
fn larger(a: i32, b: i32) -> i32 {
    if a > b { a } else { b }
}`, rust`assert_eq!(larger(3, 9), 9);
assert_eq!(larger(9, 3), 9);
assert_eq!(larger(-1, -5), -1);
assert_eq!(larger(4, 4), 4);
println!("larger works");`),
  sandboxSnippets: [
    snippet('A failed check', fnProgram(rust`// Shows an error: the check finds the mistake in the function.
fn triple(n: i32) -> i32 {
    n + 3
}`, rust`assert_eq!(triple(0), 0);`)),
    snippet('With a message', program(rust`let seats = 4;
assert!(seats > 0, "there must be a seat, but there are {seats}");
println!("ok");`)),
    snippet('Not written yet', fnProgram(rust`// Shows an error when it gets there: todo!() stops the program.
fn later() -> i32 {
    todo!()
}`, rust`println!("Before");
println!("{}", later());`)),
  ],
  readMore: STD('macro.assert_eq', 'Rust reference: assert_eq!'),
  challenges: [
    fnTask('easy', 'What the check found', {
      prompt: 'The check stops this program. The **function** is wrong, not the check. Repair it, so that it shows `ok`.',
      starter: fnProgram('fn area(width: i32, height: i32) -> i32 {\n    width + height\n}', 'assert_eq!(area(3, 5), 15);\nprintln!("ok");'),
      answer: fnProgram('fn area(width: i32, height: i32) -> i32 {\n    width * height\n}', 'assert_eq!(area(3, 5), 15);\nprintln!("ok");'),
      hint: 'The area is width times height.',
      shows: 'ok',
      calls: [['area(2, 2)', 4], ['area(7, 1)', 7]],
      tests: [['The check is still there', matches('assert_eq!\\s*\\(\\s*area\\(3, 5\\)\\s*,\\s*15\\s*\\)')]],
    }),
    fnTask('easy', 'The wrong expectation', {
      prompt: 'This time the function is right, and the **check** expects something wrong. Repair the check, so that it shows `ok`.',
      starter: fnProgram('fn minutes(hours: i32) -> i32 {\n    hours * 60\n}', 'assert_eq!(minutes(2), 200);\nprintln!("ok");'),
      answer: fnProgram('fn minutes(hours: i32) -> i32 {\n    hours * 60\n}', 'assert_eq!(minutes(2), 120);\nprintln!("ok");'),
      hint: 'How many minutes are 2 hours?',
      shows: 'ok',
      calls: [['minutes(3)', 180]],
      tests: [['Checks that 2 hours are 120 minutes', matches('assert_eq!\\s*\\(\\s*minutes\\(2\\)\\s*,\\s*120\\s*\\)')]],
    }),
    fnTask('easy', 'Four edges', {
      prompt: 'Write `sign(n: i32) -> i32`, which gives -1 for negative numbers, 0 for 0, and 1 for positive ones. `main` checks it at the edges.',
      write: 'fn sign(n: i32) -> i32 {\n    if n < 0 {\n        -1\n    } else if n == 0 {\n        0\n    } else {\n        1\n    }\n}',
      main: 'assert_eq!(sign(-1), -1);\nassert_eq!(sign(0), 0);\nassert_eq!(sign(1), 1);\nassert_eq!(sign(500), 1);\nprintln!("sign works");',
      hint: 'Three cases, with `else if`.',
      shows: 'sign works',
      calls: [['sign(-77)', -1], ['sign(3)', 1]],
    }),
    fnTask('medium', 'Write the checks', {
      prompt: 'The function is there. In `main`, check with `assert!` that 2000 and 2024 are leap years, and that 1900 and 2026 are **not**. Then show `ok`.',
      starter: fnProgram('fn is_leap(year: i32) -> bool {\n    year % 4 == 0 && year % 100 != 0 || year % 400 == 0\n}', '\n'),
      answer: fnProgram('fn is_leap(year: i32) -> bool {\n    year % 4 == 0 && year % 100 != 0 || year % 400 == 0\n}', 'assert!(is_leap(2000));\nassert!(is_leap(2024));\nassert!(!is_leap(1900));\nassert!(!is_leap(2026));\nprintln!("ok");'),
      hint: '`assert!(is_leap(2000));`, and for the others with a `!` before the call.',
      shows: 'ok',
      tests: [['Checks 2000', matches('assert\\w*!\\s*\\(\\s*is_leap\\(2000\\)')], ['Checks 2024', matches('assert\\w*!\\s*\\(\\s*is_leap\\(2024\\)')], ['Checks that 1900 isn\'t one', matches('assert\\w*!\\s*\\(\\s*(!\\s*is_leap\\(1900\\)|is_leap\\(1900\\)\\s*(,|==)\\s*false)')], ['Checks that 2026 isn\'t one', matches('assert\\w*!\\s*\\(\\s*(!\\s*is_leap\\(2026\\)|is_leap\\(2026\\)\\s*(,|==)\\s*false)')]],
      typedOk: true,
    }),
    fnTask('medium', 'The limit', {
      prompt: 'Parcels up to 5 kg cost 4 euros, up to 10 kg 7, and above that 12. One of the checks fails, because the function is wrong at a limit. Repair it, so that it shows `ok`.',
      starter: fnProgram('fn postage(kg: i32) -> i32 {\n    if kg < 5 {\n        4\n    } else if kg < 10 {\n        7\n    } else {\n        12\n    }\n}', 'assert_eq!(postage(1), 4);\nassert_eq!(postage(5), 4);\nassert_eq!(postage(10), 7);\nassert_eq!(postage(11), 12);\nprintln!("ok");'),
      answer: fnProgram('fn postage(kg: i32) -> i32 {\n    if kg <= 5 {\n        4\n    } else if kg <= 10 {\n        7\n    } else {\n        12\n    }\n}', 'assert_eq!(postage(1), 4);\nassert_eq!(postage(5), 4);\nassert_eq!(postage(10), 7);\nassert_eq!(postage(11), 12);\nprintln!("ok");'),
      hint: '"Up to 5" takes the 5 in. Look at both comparisons.',
      shows: 'ok',
      calls: [['postage(5)', 4], ['postage(6)', 7], ['postage(10)', 7], ['postage(11)', 12]],
    }),
    fnTask('medium', 'Refuse nonsense', {
      prompt: 'Write `per_person(amount: i32, people: i32) -> i32`, which divides the amount. If there are 0 people or fewer, it must stop with `panic!` and a message of your own.',
      write: 'fn per_person(amount: i32, people: i32) -> i32 {\n    if people <= 0 {\n        panic!("nobody is there to pay: {people}");\n    }\n    amount / people\n}',
      main: 'println!("{}", per_person(60, 4));',
      hint: 'Ask first: `if people <= 0 { panic!("…"); }`.',
      shows: '15',
      calls: [['per_person(10, 3)', 3]],
      tests: [panics('per_person(10, 0)'), panics('per_person(10, -2)')],
    }),
    fnTask('hard', 'Not written yet', {
      prompt: 'Somebody has planned this program, but left two `todo!()`. Write both functions: `perimeter` gives twice the sum of width and height, and `is_square` says whether both are the same.',
      starter: fnProgram('/// All four sides together.\nfn perimeter(width: i32, height: i32) -> i32 {\n    todo!()\n}\n\n/// Are all sides the same?\nfn is_square(width: i32, height: i32) -> bool {\n    todo!()\n}', 'assert_eq!(perimeter(3, 4), 14);\nassert!(is_square(5, 5));\nassert!(!is_square(5, 6));\nprintln!("done");'),
      answer: fnProgram('/// All four sides together.\nfn perimeter(width: i32, height: i32) -> i32 {\n    2 * (width + height)\n}\n\n/// Are all sides the same?\nfn is_square(width: i32, height: i32) -> bool {\n    width == height\n}', 'assert_eq!(perimeter(3, 4), 14);\nassert!(is_square(5, 5));\nassert!(!is_square(5, 6));\nprintln!("done");'),
      hint: 'Replace each `todo!()` with one line, without a semicolon.',
      shows: 'done',
      calls: [['perimeter(1, 1)', 4], ['is_square(2, 3)', false]],
      tests: [['No todo! is left', avoids('todo!')]],
    }),
    fnTask('hard', 'Find the mistake', {
      prompt: 'This function should give the number of words. The checks say that something is wrong with several spaces in a row, and with an empty text. Repair the function, and leave the checks.',
      starter: fnProgram('fn count_words(text: &str) -> usize {\n    let mut spaces = 0;\n    for letter in text.chars() {\n        if letter == \' \' {\n            spaces += 1;\n        }\n    }\n    spaces + 1\n}', 'assert_eq!(count_words("one two"), 2);\nassert_eq!(count_words("one   two "), 2);\nassert_eq!(count_words(""), 0);\nprintln!("ok");'),
      answer: fnProgram('fn count_words(text: &str) -> usize {\n    text.split_whitespace().count()\n}', 'assert_eq!(count_words("one two"), 2);\nassert_eq!(count_words("one   two "), 2);\nassert_eq!(count_words(""), 0);\nprintln!("ok");'),
      hint: 'Count the words, not the spaces: `split_whitespace()` goes through them, and `count()` counts.',
      shows: 'ok',
      calls: [['count_words("  a  b  c  ")', 3], ['count_words("   ")', 0]],
      tests: [['The checks are still there', matches('(assert_eq![\\s\\S]*){3}')]],
    }),
    fnTask('expert', 'Two ways, one answer', {
      prompt: 'A good check compares two ways to the same answer. Write `slow_sum(n: u64) -> u64`, which adds 1 to `n` in a loop, and `fast_sum(n: u64) -> u64`, which uses the formula `n * (n + 1) / 2`. `main` compares them for 0 to 200.',
      write: 'fn slow_sum(n: u64) -> u64 {\n    let mut sum = 0;\n    for i in 1..=n {\n        sum += i;\n    }\n    sum\n}\n\nfn fast_sum(n: u64) -> u64 {\n    n * (n + 1) / 2\n}',
      main: 'for n in 0..=200 {\n    assert_eq!(slow_sum(n), fast_sum(n), "different for {n}");\n}\nprintln!("The same for all of them");',
      hint: 'The loop is the one you know. In the formula, multiply before you divide.',
      shows: 'The same for all of them',
      calls: [['slow_sum(10)', 55], ['fast_sum(1_000_000)', '500_000_500_000'], ['fast_sum(0)', 0]],
      tests: [['slow_sum uses a loop', matches('\\b(for|while|loop)\\b[^;]*\\{[\\s\\S]*for n in 0\\.\\.=200')]],
    }),
    fnTask('expert', 'Clamp it', {
      prompt: 'Write `clamp(n: i32, low: i32, high: i32) -> i32`, which keeps a number between two limits: `clamp(130, 0, 100)` is 100. If `low` is greater than `high`, it must panic. Then check three cases in `main` with `assert_eq!`: one below, one above and one inside, and show `ok`.',
      starter: fnProgram('// Write your function here', '// Write your three checks here\nprintln!("ok");'),
      answer: fnProgram('fn clamp(n: i32, low: i32, high: i32) -> i32 {\n    if low > high {\n        panic!("{low} is greater than {high}");\n    }\n    if n < low {\n        low\n    } else if n > high {\n        high\n    } else {\n        n\n    }\n}', 'assert_eq!(clamp(-5, 0, 100), 0);\nassert_eq!(clamp(130, 0, 100), 100);\nassert_eq!(clamp(64, 0, 100), 64);\nprintln!("ok");'),
      hint: 'Refuse the wrong limits first. Then there are three cases.',
      shows: 'ok',
      calls: [['clamp(5, 1, 3)', 3], ['clamp(0, 1, 3)', 1], ['clamp(2, 1, 3)', 2], ['clamp(9, 4, 4)', 4]],
      tests: [panics('clamp(1, 5, 2)'), ['main has three checks', matches('(assert_eq!\\s*\\(\\s*clamp[\\s\\S]*){3}')]],
    }),
  ],
  questions: [
    mc('What happens with `assert_eq!(2 + 2, 4);`?', ['Nothing, and the program goes on', 'It shows true', 'It shows 4', 'The program stops'], 0, 'A check only speaks up when something is wrong.', gives('end', 'assert_eq!(2 + 2, 4);\nprintln!("end");')),
    mc('What happens with `assert_eq!(2 + 2, 5);`?', ['The program stops and shows both values', 'It shows false', 'Nothing', '5 becomes 4'], 0, 'You see `left: 4` and `right: 5`.', fails('left', 'assert_eq!(2 + 2, 5);')),
    mc('Which values are best for testing a function?', ['The edges, such as 0 and the exact limit', 'Only large numbers', 'Random numbers', 'Always the same one'], 0, 'Most mistakes are made at the edges.'),
    mc('What is `panic!("no seats");` for?', ['Stopping the program on purpose, with a message', 'Showing a warning', 'Repeating the function', 'Hiding a mistake'], 0, 'Better to stop than to go on with nonsense.', fails('no seats', 'panic!("no seats");')),
    mc('What does `todo!()` do?', ['It stops the program if it gets there', 'It writes the code for you', 'It shows a list', 'Nothing at all'], 0, 'Until then, the program can be compiled and tried out.', fails('not yet implemented', 'todo!();')),
    mc('What does `assert!(n > 0);` need?', ['A condition that must be true', 'Two values', 'A text', 'A function'], 0, 'For two values, there is `assert_eq!`.', fails('assertion failed', 'let n = 0;\nassert!(n > 0);')),
    mc('What does `///` above a function mean?', ['A comment that explains the function', 'The function is switched off', 'An important mistake', 'Three functions follow'], 0, 'Rust can build web pages from these comments.'),
    mc('A check fails. What is wrong?', ['Either the function or the check', 'Always the function', 'Always the check', 'The compiler'], 0, 'So first work out the right answer yourself.'),
    qShort('Which macro compares two values and stops if they are different? Write it with its `!`.', 'assert_eq!', 'The "eq" stands for "equal".'),
  ],
})
