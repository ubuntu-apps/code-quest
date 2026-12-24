// Functions: Where names are known. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'scope_const',
  title: 'Where names are known',
  paragraphs: [
    'A variable is known from the line where it is made to the end of its block, the nearest `}`. Functions can\'t see the variables of other functions, not even those of `main`.',
    fnExample(rust`// Shows an error: total belongs to main.
fn show() {
    println!("{total}");
}`, rust`let total = 5;
show();`),
    'That is a good thing: each function can be read by itself. What it needs comes in as parameters, and what it works out goes back as a result.',
    `Every call begins with fresh variables. A function doesn't remember anything from the last time:\n\n${fnExample(rust`fn count() -> i32 {
    let mut n = 0;
    n += 1;
    n
}`, rust`println!("{} {} {}", count(), count(), count());`)}`,
    'So if something should be kept, `main` keeps it, and passes it on: `n = next(n);`.',
    `The exception are constants. A \`const\` **above** the functions is known everywhere. That is the right place for settings such as prices and limits:\n\n${fnExample(rust`const TAX: f64 = 0.21;

fn with_tax(price: f64) -> f64 {
    price * (1.0 + TAX)
}`, rust`println!("{:.2}", with_tax(100.0));`)}`,
    'You can also make a block just like that, with `{ }`. Its last line is its value, and everything made inside is gone afterwards.',
  ],
  sandboxCode: fnProgram(rust`const LIVES: i32 = 3;

fn after_hits(hits: i32) -> i32 {
    LIVES - hits
}`, rust`println!("{}", after_hits(1));`),
  sandboxSnippets: [
    snippet('Hidden for a moment', program(rust`let n = 1;
{
    let n = 2;
    println!("inside: {n}");
}
println!("outside: {n}");`)),
    snippet('A block with a value', program(rust`let area = {
    let width = 4;
    let height = 5;
    width * height
};
println!("{area}");`)),
    snippet('A constant can\'t change', fnProgram(rust`// Shows an error: a constant stays as it is.
const LIMIT: i32 = 10;`, rust`LIMIT = 20;
println!("{LIMIT}");`)),
  ],
  readMore: BOOK('ch03-01-variables-and-mutability', 'The Rust Book: Constants'),
  challenges: [
    fnTask('easy', 'It isn\'t known there', {
      prompt: '`show` doesn\'t know the variable of `main`. Give it a parameter, and call it with the value, so that it shows `Points: 40`.',
      starter: fnProgram('fn show() {\n    println!("Points: {points}");\n}', 'let points = 40;\nshow();'),
      answer: fnProgram('fn show(points: i32) {\n    println!("Points: {points}");\n}', 'let points = 40;\nshow(points);'),
      hint: 'Write `points: i32` in the first line of the function, and `show(points);` in `main`.',
      shows: 'Points: 40',
      again: { swap: [['points = 40', 'points = 7']], shows: 'Points: 7' },
    }),
    fnTask('easy', 'Always 1', {
      prompt: 'This should count the visitors, but it always shows 1. The function forgets. Let `next` take the old number and give back the new one, so that the program shows `3`.',
      starter: fnProgram('fn next() -> i32 {\n    let mut visitors = 0;\n    visitors += 1;\n    visitors\n}', 'let mut visitors = 0;\nfor _ in 0..3 {\n    visitors = next();\n}\nprintln!("{visitors}");'),
      answer: fnProgram('fn next(visitors: i32) -> i32 {\n    visitors + 1\n}', 'let mut visitors = 0;\nfor _ in 0..3 {\n    visitors = next(visitors);\n}\nprintln!("{visitors}");'),
      hint: '`main` keeps the number: `visitors = next(visitors);`.',
      shows: '3',
      calls: [['next(9)', 10]],
    }),
    fnTask('easy', 'Settings at the top', {
      prompt: 'The price of 4 stands in two functions. Make a constant `PRICE: i32` above them, and use it in both.',
      starter: fnProgram('fn cost(pieces: i32) -> i32 {\n    pieces * 4\n}\n\nfn how_many(money: i32) -> i32 {\n    money / 4\n}', 'println!("{} {}", cost(3), how_many(21));'),
      answer: fnProgram('const PRICE: i32 = 4;\n\nfn cost(pieces: i32) -> i32 {\n    pieces * PRICE\n}\n\nfn how_many(money: i32) -> i32 {\n    money / PRICE\n}', 'println!("{} {}", cost(3), how_many(21));'),
      hint: '`const PRICE: i32 = 4;` stands above the functions, outside of all brackets.',
      shows: '12 5',
      calls: [['PRICE', 4], ['cost(10)', 40], ['how_many(8)', 2]],
      tests: [['The number 4 stands there only once', matches('^[^4]*4[^4]*$')]],
    }),
    inMain('medium', 'Made too far inside', {
      prompt: '`last` is made inside the loop, so nobody knows it after that. Repair the program, so that it shows `Last: 30`.',
      starter: 'for n in [10, 20, 30] {\n    let last = n;\n}\nprintln!("Last: {last}");',
      answer: 'let mut last = 0;\nfor n in [10, 20, 30] {\n    last = n;\n}\nprintln!("Last: {last}");',
      hint: 'Make it before the loop with `let mut`, and only give it a new value inside, without `let`.',
      shows: 'Last: 30',
      again: { swap: [['[10, 20, 30]', '[4, 8]']], shows: 'Last: 8' },
    }),
    inMain('medium', 'Hidden by accident', {
      prompt: 'This shows `Total: 0`. One word too many makes a new variable in every round. Repair it, so that it shows `Total: 15`.',
      starter: 'let mut total = 0;\nfor n in [4, 5, 6] {\n    let total = total + n;\n}\nprintln!("Total: {total}");',
      answer: 'let mut total = 0;\nfor n in [4, 5, 6] {\n    total = total + n;\n}\nprintln!("Total: {total}");',
      hint: '`let` always makes a new variable. Without it, the old one gets a new value.',
      shows: 'Total: 15',
      again: { swap: [['[4, 5, 6]', '[1, 1]']], shows: 'Total: 2' },
    }),
    fnTask('medium', 'Speeding', {
      prompt: 'Make two constants, `LIMIT: i32 = 50` and `FINE: i32 = 30`, and write `fine(speed: i32) -> i32`. Whoever is above the limit pays `FINE`, and twice as much from 20 above the limit on.',
      write: 'const LIMIT: i32 = 50;\nconst FINE: i32 = 30;\n\nfn fine(speed: i32) -> i32 {\n    if speed >= LIMIT + 20 {\n        2 * FINE\n    } else if speed > LIMIT {\n        FINE\n    } else {\n        0\n    }\n}',
      main: 'println!("{} {} {}", fine(50), fine(58), fine(70));',
      hint: 'The function should contain neither 50 nor 30, only the names.',
      shows: '0 30 60',
      calls: [['fine(69)', 30], ['fine(51)', 30], ['LIMIT', 50], ['FINE', 30]],
    }),
    fnTask('hard', 'Seconds of many units', {
      prompt: 'Build constants from each other: `MINUTE: u64 = 60`, then `HOUR`, `DAY` and `WEEK`, each made from the one before. Then write `seconds(weeks: u64, days: u64, hours: u64) -> u64`.',
      write: 'const MINUTE: u64 = 60;\nconst HOUR: u64 = 60 * MINUTE;\nconst DAY: u64 = 24 * HOUR;\nconst WEEK: u64 = 7 * DAY;\n\nfn seconds(weeks: u64, days: u64, hours: u64) -> u64 {\n    weeks * WEEK + days * DAY + hours * HOUR\n}',
      main: 'println!("{}", seconds(1, 1, 1));',
      hint: '`const HOUR: u64 = 60 * MINUTE;` and so on. Constants may use other constants.',
      shows: '694800',
      calls: [['WEEK', 604800], ['seconds(0, 2, 0)', 172800], ['seconds(0, 0, 0)', 0]],
      tests: [['HOUR is made from MINUTE', matches('const\\s+HOUR[^;]*MINUTE')], ['WEEK is made from DAY', matches('const\\s+WEEK[^;]*DAY')]],
    }),
    fnTask('hard', 'Ticket numbers', {
      prompt: 'Write `take_ticket(last: i32) -> i32`, which gives back the next number. After 99 comes 1 again. `main` shows the next five tickets after 97: `98 99 1 2 3`. Make the 99 a constant `HIGHEST`.',
      write: 'const HIGHEST: i32 = 99;\n\nfn take_ticket(last: i32) -> i32 {\n    if last >= HIGHEST { 1 } else { last + 1 }\n}',
      main: 'let mut ticket = 97;\nfor _ in 0..5 {\n    ticket = take_ticket(ticket);\n    print!("{ticket} ");\n}\nprintln!();',
      hint: 'The function gets the last number and gives back the new one. `main` keeps it.',
      shows: '98 99 1 2 3',
      calls: [['take_ticket(99)', 1], ['take_ticket(1)', 2], ['HIGHEST', 99]],
    }),
    fnTask('expert', 'The highest so far', {
      prompt: 'Write `update(best: i32, points: i32) -> (i32, bool)`: the new best result, and whether it is a new record. `main` goes through all results and shows only the records: `40 52 90`. The first one is always a record.',
      write: 'fn update(best: i32, points: i32) -> (i32, bool) {\n    if points > best {\n        (points, true)\n    } else {\n        (best, false)\n    }\n}',
      main: 'let mut best = i32::MIN;\nfor points in [40, 31, 52, 52, 90, 7] {\n    let record;\n    (best, record) = update(best, points);\n    if record {\n        print!("{best} ");\n    }\n}\nprintln!();',
      hint: 'If `points` is greater than `best`, give back `(points, true)`, otherwise `(best, false)`.',
      shows: '40 52 90',
      calls: [['update(10, 10)', '(10, false)'], ['update(10, 11)', '(11, true)'], ['update(5, -1)', '(5, false)']],
    }),
    fnTask('expert', 'A random number', {
      prompt: 'Computers often make "random" numbers with a calculation. Write `next(seed: u64) -> u64`: `seed` times 1103515245 plus 12345, and of that the rest by 2147483648. And `dice(seed: u64) -> u64`, which makes 1 to 6 out of it: divide by 65536, take the rest by 6, and add 1. `main` rolls five times.',
      write: 'fn next(seed: u64) -> u64 {\n    (seed * 1103515245 + 12345) % 2147483648\n}\n\nfn dice(seed: u64) -> u64 {\n    seed / 65536 % 6 + 1\n}',
      main: 'let mut seed = 42;\nfor _ in 0..5 {\n    seed = next(seed);\n    print!("{} ", dice(seed));\n}\nprintln!();',
      hint: 'Two short functions that only calculate. `main` keeps the seed from roll to roll.',
      shows: '2 6 6 4 3',
      calls: [['next(1)', 1103527590], ['next(0)', 12345], ['dice(65536)', 2], ['dice(65535)', 1], ['dice(327680)', 6]],
    }),
  ],
  questions: [
    mc('Can a function use a variable of `main`?', ['Only if it gets it as a parameter', 'Yes, always', 'Yes, if it stands below main', 'Only if it is mut'], 0, 'Each function knows only its own variables.', fnFails('E0425', 'fn f() {\n    println!("{x}");\n}', 'let x = 1;\nf();')),
    mc('What does this show?\n```\nfn f() -> i32 {\n    let mut n = 5;\n    n += 1;\n    n\n}\n\nfn main() {\n    f();\n    println!("{}", f());\n}\n```', ['6', '7', '5', '12'], 0, 'Every call begins with a fresh `n`.', fnGives('6', 'fn f() -> i32 {\n    let mut n = 5;\n    n += 1;\n    n\n}', 'f();\nprintln!("{}", f());')),
    mc('What does this show?\n```\nlet n = 1;\n{\n    let n = 9;\n}\nprintln!("{n}");\n```', ['1', '9', '10', 'An error'], 0, 'The inner `n` is another variable, which ends at the bracket.', gives('1', 'let n = 1;\n{\n    let n = 9;\n}\nprintln!("{n}");')),
    mc('Where should a constant stand that all functions need?', ['Above the functions, outside of all brackets', 'In main', 'In each function', 'At the end of main'], 0, 'Then it is known everywhere.', fnGives('8', 'const N: i32 = 4;\n\nfn f() -> i32 {\n    N * 2\n}', 'println!("{}", f());')),
    mc('How are the names of constants written?', ['MAX_SPEED', 'max_speed', 'MaxSpeed', 'maxSpeed'], 0, 'With capital letters, everybody sees at once that it is a constant.'),
    mc('What is the value of `{ let a = 2; a * 3 }`?', ['6', '2', 'Nothing', '23'], 0, 'The last line without a semicolon is the value of a block.', gives('6', 'let x = { let a = 2; a * 3 };\nprintln!("{x}");')),
    mc('`let total = total + n;` stands in a loop, and the total stays 0. Why?', ['let makes a new variable in every round', 'n is always 0', 'total isn\'t mut', 'A loop can\'t add'], 0, 'The new one ends with the round.', gives('0', 'let total = 0;\nfor n in [1, 2] {\n    let total = total + n;\n}\nprintln!("{total}");')),
    mc('Why is it good that functions don\'t see each other\'s variables?', ['Each can be read and changed by itself', 'The program needs less memory', 'The names get shorter', 'It isn\'t good'], 0, 'Everything that goes in or out stands in the first line.'),
    qShort('Which word makes a constant?', 'const', '`const LIMIT: i32 = 50;`'),
  ],
})
