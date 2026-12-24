// Handling errors: When something goes wrong. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, BOOK, fails, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, panics, program, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'panics',
  title: 'When something goes wrong',
  paragraphs: [
    'A file is missing. Somebody types "ten" instead of 10. A list is empty. Things go wrong all the time, and a good program knows what to do then. In Rust, there are two kinds of trouble.',
    '**1. Something expected goes wrong.** A person mistypes. That is normal, and the program should go on. For this, there are `Option` and `Result`, and most of this quest is about them.',
    '**2. The program itself is wrong.** A place in a list doesn\'t exist, although you were sure. Then going on would only do more damage. So the program stops at once. In Rust, that is called a **panic**:',
    '```rust\nlet numbers = [1, 2, 3];\nlet place = numbers.len();\nprintln!("{}", numbers[place]); // panics\n```',
    'The message says what happened and in which line: `index out of bounds: the len is 3 but the index is 3`. Read it slowly. It nearly always tells you everything you need.',
    'You can start a panic yourself:',
    '| Line | When does it stop the program? |\n| --- | --- |\n| `panic!("message")` | always |\n| `assert!(x > 0, "message")` | if `x > 0` isn\'t true |\n| `value.expect("message")` | if there is no value |\n| `unreachable!()` | in a place that can never be reached |\n| `todo!()` | in a part that you haven\'t written yet |',
    'A panic is safe. Rust still cleans up everything that was owned, and nobody can read foreign memory. In C, the same mistake may go unnoticed, or open the door to an attacker.',
    'So a simple rule: **panic for mistakes of the programmer, `Result` for everything that may happen in real life.**',
  ],
  sandboxCode: fnProgram(rust`fn price_each(total: i32, people: i32) -> i32 {
    assert!(people > 0, "nobody is there to pay");
    total / people
}`, rust`println!("{}", price_each(30, 5));
println!("{}", price_each(31, 5));`),
  sandboxSnippets: [
    snippet('Past the end', program(rust`// Shows an error when it runs, with the line in which it happened.
let numbers = [1, 2, 3];
let place = numbers.len();
println!("{}", numbers[place]);`)),
    snippet('Not written yet', fnProgram(rust`fn tax(_price: f64) -> f64 {
    // Shows an error when it runs: this part is still missing.
    todo!()
}`, 'println!("{}", tax(10.0));')),
    snippet('expect says why', program(rust`// Shows an error with your own words in it.
let names: Vec<&str> = Vec::new();
let first = names.first().expect("the list of names must not be empty");
println!("{first}");`)),
  ],
  readMore: BOOK('ch09-01-unrecoverable-errors-with-panic', 'The Rust Book: panic!'),
  challenges: [
    fnTask('easy', 'Stop at nonsense', {
      prompt: 'Write `set_volume(percent: i32) -> i32`, which gives the number back. If it isn\'t from 0 to 100, the function stops with the message `volume must be from 0 to 100`.',
      write: 'fn set_volume(percent: i32) -> i32 {\n    assert!((0..=100).contains(&percent), "volume must be from 0 to 100");\n    percent\n}',
      main: 'println!("{}", set_volume(70));',
      hint: '`assert!(condition, "message");`. The condition must be true if all is well.',
      shows: '70',
      calls: [['set_volume(0)', 0], ['set_volume(100)', 100]],
      tests: [panics('set_volume(101)'), panics('set_volume(-1)')],
    }),
    inMain('easy', 'Say why', {
      prompt: 'The list can\'t be empty, says the plan. Take the largest number out of the `Option` with `expect` and a message, and show it: `Best: 9`.',
      given: 'let results = [4, 9, 7];\nlet best = results.iter().max();',
      add: 'let best = best.expect("there must be at least one result");\nprintln!("Best: {best}");',
      hint: '`best.expect("…")` gives the value, or stops with your message.',
      shows: 'Best: 9',
      again: { swap: [['[4, 9, 7]', '[-3]']], shows: 'Best: -3' },
      tests: [['Uses expect with a message', matches('\\.expect\\(\\s*"[^"]+"')]],
    }),
    fnTask('easy', 'Repair the loop', {
      prompt: 'This function panics, because its last round goes past the end. Repair it, so that it gives the largest number of a list. The list is never empty.',
      starter: fnProgram('fn largest(numbers: &[i32]) -> i32 {\n    let mut best = numbers[0];\n    for i in 1..=numbers.len() {\n        if numbers[i] > best {\n            best = numbers[i];\n        }\n    }\n    best\n}', 'println!("{}", largest(&[3, 8, 5]));'),
      answer: fnProgram('fn largest(numbers: &[i32]) -> i32 {\n    let mut best = numbers[0];\n    for i in 1..numbers.len() {\n        if numbers[i] > best {\n            best = numbers[i];\n        }\n    }\n    best\n}', 'println!("{}", largest(&[3, 8, 5]));'),
      hint: 'The last place is `len() - 1`, so the range must not include `len()`. Even safer: `for &n in numbers`.',
      shows: '8',
      calls: [['largest(&[7])', 7], ['largest(&[-5, -2])', -2], ['largest(&[1, 2, 3])', 3]],
    }),
    fnTask('medium', 'No panic, please', {
      prompt: 'Write `letter_at(word: &str, place: usize) -> char`, which gives the letter at a place, counted from 0. If there is none, it gives a `?`. It must never panic.',
      write: "fn letter_at(word: &str, place: usize) -> char {\n    word.chars().nth(place).unwrap_or('?')\n}",
      main: 'println!("{} {}", letter_at("crab", 1), letter_at("crab", 9));',
      hint: '`word.chars().nth(place)` gives an `Option<char>`.',
      shows: 'r ?',
      calls: [["letter_at(\"\", 0)", "'?'"], ["letter_at(\"né\", 1)", "'é'"], ["letter_at(\"ab\", 2)", "'?'"]],
    }),
    fnTask('medium', 'Two kinds of trouble', {
      prompt: 'Write `share(total: i32, people: i32) -> Option<i32>`: how much does each one get? If it doesn\'t come out even, that is normal: `None`. But a negative number of people, or 0, is a mistake in the program: stop with the message `people must be positive`.',
      write: 'fn share(total: i32, people: i32) -> Option<i32> {\n    assert!(people > 0, "people must be positive");\n    if total % people == 0 { Some(total / people) } else { None }\n}',
      main: 'println!("{:?} {:?}", share(30, 5), share(31, 5));',
      hint: 'First `assert!`, and then `Some` or `None`.',
      shows: 'Some(6) None',
      calls: [['share(0, 3)', 'Some(0)']],
      tests: [panics('share(10, 0)'), panics('share(10, -2)')],
    }),
    fnTask('medium', 'Never reached', {
      prompt: 'Write `side(coin: u32) -> &\'static str`, which gives `heads` for even numbers and `tails` for odd ones, with a `match` on `coin % 2`. Rust demands an arm for all other numbers, although there are none. Use `unreachable!()` there.',
      write: 'fn side(coin: u32) -> &\'static str {\n    match coin % 2 {\n        0 => "heads",\n        1 => "tails",\n        _ => unreachable!(),\n    }\n}',
      main: 'println!("{} {}", side(4), side(7));',
      hint: '`_ => unreachable!(),` tells Rust and the reader: this can\'t happen.',
      shows: 'heads tails',
      calls: [['side(0)', '"heads"'], ['side(1)', '"tails"']],
      tests: [['Uses unreachable!', uses('unreachable!')]],
    }),
    fnTask('hard', 'An account that is always right', {
      prompt: 'Write `Account` with `new(start: i32) -> Self`, `pay_in(&mut self, amount: i32)`, `pay_out(&mut self, amount: i32) -> bool` and `balance(&self) -> i32`. An amount that isn\'t positive, or a negative start, is a mistake of the programmer, so stop. Too little money is normal, so `false`, and nothing changes.',
      write: 'struct Account {\n    balance: i32,\n}\n\nimpl Account {\n    fn new(start: i32) -> Self {\n        assert!(start >= 0, "the start must not be negative");\n        Self { balance: start }\n    }\n\n    fn pay_in(&mut self, amount: i32) {\n        assert!(amount > 0, "the amount must be positive");\n        self.balance += amount;\n    }\n\n    fn pay_out(&mut self, amount: i32) -> bool {\n        assert!(amount > 0, "the amount must be positive");\n        if amount > self.balance {\n            return false;\n        }\n        self.balance -= amount;\n        true\n    }\n\n    fn balance(&self) -> i32 {\n        self.balance\n    }\n}',
      main: 'let mut a = Account::new(50);\na.pay_in(20);\nprintln!("{} {} {}", a.pay_out(100), a.pay_out(30), a.balance());',
      hint: 'An `assert!` at the beginning of three methods, and an `if` in one of them.',
      shows: 'false true 40',
      tests: [panics('Account::new(-1)'), panics('Account::new(0).pay_in(0)'), panics('Account::new(9).pay_out(-5)'), after('let mut a = Account::new(5)', 'a.pay_out(5)', 'a.balance() == 0')],
    }),
    fnTask('hard', 'Check the matrix', {
      prompt: 'Write `diagonal(grid: &[Vec<i32>]) -> i32`, which adds up the numbers from the upper left to the lower right. It needs as many rows as columns. If a row has the wrong length, stop with a message that names it: `row 1 has 3 columns, not 2`.',
      write: 'fn diagonal(grid: &[Vec<i32>]) -> i32 {\n    let mut sum = 0;\n    for (i, row) in grid.iter().enumerate() {\n        assert!(row.len() == grid.len(), "row {i} has {} columns, not {}", row.len(), grid.len());\n        sum += row[i];\n    }\n    sum\n}',
      main: 'println!("{}", diagonal(&[vec![1, 2], vec![3, 4]]));',
      hint: 'The message of `assert!` works like `println!`: `"row {i} has {} columns, not {}", row.len(), grid.len()`.',
      shows: '5',
      calls: [['diagonal(&[])', 0], ['diagonal(&[vec![7]])', 7]],
      tests: [panics('diagonal(&[vec![1, 2], vec![1, 2, 3]])'), panics('diagonal(&[vec![1, 2], vec![1]])'), ['Has a message of its own', matches('columns, not')]],
    }),
    fnTask('expert', 'A safe ring', {
      prompt: 'Write `Ring` for the last `size` measurements: `new(size: usize) -> Self` (a size of 0 is a mistake, so stop), `add(&mut self, value: f64)`, which throws out the oldest one if it is full, and `average(&self) -> Option<f64>`, which is `None` as long as there are no values. A value that isn\'t a real number (`value.is_nan()`) is a mistake, too.',
      headers: ['std::collections::VecDeque'],
      write: 'struct Ring {\n    size: usize,\n    values: VecDeque<f64>,\n}\n\nimpl Ring {\n    fn new(size: usize) -> Self {\n        assert!(size > 0, "a ring needs room for at least one value");\n        Self { size, values: VecDeque::new() }\n    }\n\n    fn add(&mut self, value: f64) {\n        assert!(!value.is_nan(), "a measurement must be a number");\n        if self.values.len() == self.size {\n            self.values.pop_front();\n        }\n        self.values.push_back(value);\n    }\n\n    fn average(&self) -> Option<f64> {\n        if self.values.is_empty() {\n            return None;\n        }\n        Some(self.values.iter().sum::<f64>() / self.values.len() as f64)\n    }\n}',
      main: 'let mut ring = Ring::new(2);\nprintln!("{:?}", ring.average());\nfor value in [1.0, 2.0, 6.0] {\n    ring.add(value);\n    println!("{:?}", ring.average());\n}',
      hint: 'Two `assert!` for the mistakes, and an `Option` for the normal case that nothing is there yet.',
      shows: 'None\nSome(1.0)\nSome(1.5)\nSome(4.0)',
      tests: [panics('Ring::new(0)'), panics('Ring::new(1).add(f64::NAN)')],
    }),
    fnTask('expert', 'Which one is it?', {
      prompt: 'Write `nth_word(text: &str, n: usize) -> &str`, which gives the n-th word, counted from **1**. If the text has fewer words, stop with a message such as `the text has only 2 words, not 5`. If `n` is 0, stop with `words are counted from 1`. Use no `unwrap` and no square brackets.',
      write: 'fn nth_word(text: &str, n: usize) -> &str {\n    assert!(n > 0, "words are counted from 1");\n    let Some(word) = text.split_whitespace().nth(n - 1) else {\n        panic!("the text has only {} words, not {n}", text.split_whitespace().count());\n    };\n    word\n}',
      main: 'println!("{}", nth_word("crabs walk sideways", 2));',
      hint: '`let Some(word) = … else { panic!(…); };`. A `panic!` leaves the function, too.',
      shows: 'walk',
      calls: [['nth_word("one", 1)', '"one"'], ['nth_word(" a  b ", 2)', '"b"']],
      tests: [panics('nth_word("a", 0)'), panics('nth_word("a b", 5)'), ['Without unwrap', avoids('unwrap')]],
    }),
  ],
  questions: [
    mc('What is a panic?', ['The program stops, because something is wrong in it', 'A slow program', 'A mistake that the compiler finds', 'A question to the user'], 0, 'With a message and the line in which it happened.'),
    mc('When is a panic the right answer?', ['When the programmer has made a mistake', 'When somebody mistypes', 'When a file is missing', 'Always'], 0, 'For what may happen in real life, there are `Option` and `Result`.'),
    mc('What does `assert!(x > 0, "…")` do if `x` is 5?', ['Nothing, the program goes on', 'It stops the program', 'It shows the message', 'It gives true'], 0, 'It only stops if the condition isn\'t true.', gives('ok', 'let x = 5;\nassert!(x > 0, "no");\nprintln!("ok");')),
    mc('What is better about `expect("…")` than `unwrap()`?', ['The message says why a value must be there', 'It never stops the program', 'It is faster', 'It gives 0'], 0, 'Your future self will be grateful.', fails('no name', 'let n: Option<i32> = None;\nn.expect("no name");')),
    mc('What does `todo!()` do?', ['It compiles, but stops if the program gets there', 'It writes a list of tasks', 'It is only a comment', 'It leaves the function out'], 0, 'So you can write the rest first.', fails('not yet implemented', 'todo!();')),
    mc('What happens to memory when a Rust program panics?', ['Everything that is owned is cleaned up', 'It is lost until the computer restarts', 'Other programs can read it', 'Nothing is ever cleaned up'], 0, 'A panic is a safe way to stop.'),
    mc('`numbers` has 3 values. Which place makes the program stop?', ['numbers[3]', 'numbers[0]', 'numbers[2]', 'numbers[1]'], 0, 'The places are 0, 1 and 2.', fails('index out of bounds', 'let v = vec![1, 2, 3];\nprintln!("{}", v[3]);')),
    mc('Somebody types a wrong date into a form. What should the program do?', ['Say so and ask again', 'Panic', 'Take today\'s date silently', 'Close itself'], 0, 'People mistype. That is no mistake of the program.'),
    qShort('Which macro stops the program at once with a message? Write it with its `!`.', 'panic!', '`panic!("message")`'),
  ],
})
