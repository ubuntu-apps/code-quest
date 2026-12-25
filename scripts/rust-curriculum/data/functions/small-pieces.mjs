// Functions: Building with small functions. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fnExample, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'small_pieces',
  title: 'Building with small functions',
  paragraphs: [
    'Good programs are made of many small functions. Each does **one** thing, and its name says what.',
    fnExample(rust`fn read_number() -> i32 {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    line.trim().parse().unwrap()
}

fn is_even(n: i32) -> bool {
    n % 2 == 0
}`, rust`let n = read_number();
if is_even(n) {
    println!("{n} is even");
} else {
    println!("{n} is odd");
}`),
    '`main` then reads like a short story: read a number, look whether it is even, show the answer. You needn\'t know how `read_number` does it.',
    'Keep three jobs apart: **reading**, **working out** and **showing**. A function that only works something out can be used and tested everywhere.',
    'You can use `std::io::stdin()` without a `use` line if you write the whole path.',
    'When should you make a new function? When the same lines come a second time. When you want to write a comment above a few lines: their name could be that comment. Or when a function no longer fits on your screen.',
    'Begin with `main`. Write the calls you wish you had, and then write these functions one after the other.',
  ],
  sandboxCode: fnProgram(rust`fn price(pieces: i32) -> i32 {
    pieces * 4
}

fn discount(amount: i32) -> i32 {
    if amount >= 20 { amount / 10 } else { 0 }
}

fn to_pay(pieces: i32) -> i32 {
    price(pieces) - discount(price(pieces))
}`, rust`for pieces in [2, 5, 10] {
    println!("{pieces}: {}", to_pay(pieces));
}`),
  sandboxSnippets: [
    snippet('Built on each other', fnProgram(rust`fn square(n: i32) -> i32 {
    n * n
}

fn sum_of_squares(a: i32, b: i32) -> i32 {
    square(a) + square(b)
}`, 'println!("{}", sum_of_squares(3, 4));')),
    snippet('A helper for reading', fnProgram(rust`fn read_line() -> String {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    line.trim().to_string()
}`, rust`let text = read_line();
println!("You wrote [{text}]");`)),
  ],
  readMore: BOOK('ch03-03-how-functions-work', 'The Rust Book: Functions'),
  challenges: [
    fnTask('easy', 'Your own reader', {
      prompt: 'Write `read_number() -> i32`, which reads one line and gives back the number in it. `main` adds two of them.',
      write: 'fn read_number() -> i32 {\n    let mut line = String::new();\n    std::io::stdin().read_line(&mut line).unwrap();\n    line.trim().parse().unwrap()\n}',
      main: 'let a = read_number();\nlet b = read_number();\nprintln!("{}", a + b);',
      hint: 'The last line is `line.trim().parse().unwrap()`, without a semicolon. Rust sees from `-> i32` which number you want.',
      input: '20\n22\n',
      shows: '42',
      again: { input: '-5\n3\n', shows: '-2' },
    }),
    fnTask('easy', 'main tells the story', {
      prompt: 'Write the two functions that `main` wishes for: `area(width: i32, height: i32) -> i32`, and `cans(area: i32) -> i32`. One can is enough for 10 square metres, and you can only buy whole ones.',
      write: 'fn area(width: i32, height: i32) -> i32 {\n    width * height\n}\n\nfn cans(area: i32) -> i32 {\n    (area + 9) / 10\n}',
      main: 'let wall = area(7, 3);\nprintln!("{} cans", cans(wall));',
      hint: 'For `cans`, add 9 before you divide by 10.',
      shows: '3 cans',
      calls: [['cans(20)', 2], ['cans(1)', 1], ['cans(0)', 0], ['area(5, 6)', 30]],
    }),
    fnTask('easy', 'Built on each other', {
      prompt: '`square` is there. Write `cube(n: i32) -> i32` (n times n times n) and `difference(a: i32, b: i32) -> i32` (the cube of a minus the square of b), and use the functions you have.',
      above: 'fn square(n: i32) -> i32 {\n    n * n\n}',
      write: 'fn cube(n: i32) -> i32 {\n    n * square(n)\n}\n\nfn difference(a: i32, b: i32) -> i32 {\n    cube(a) - square(b)\n}',
      main: 'println!("{}", difference(3, 5));',
      hint: '`cube` is `n * square(n)`.',
      shows: '2',
      calls: [['cube(-2)', -8], ['difference(2, 3)', -1]],
      tests: [['Uses square', matches('square\\([\\s\\S]*square\\(')]],
    }),
    fnTask('medium', 'Two jobs in one', {
      prompt: '`average` works something out **and** shows it, so `main` can\'t compare it. Split it: let `average` only give back the value, and let `main` show it, so that you see `6.5` and then `Above 6`.',
      starter: fnProgram('fn average(a: f64, b: f64) {\n    println!("{}", (a + b) / 2.0);\n}', 'average(5.0, 8.0);\n'),
      answer: fnProgram('fn average(a: f64, b: f64) -> f64 {\n    (a + b) / 2.0\n}', 'let result = average(5.0, 8.0);\nprintln!("{result}");\nif result > 6.0 {\n    println!("Above 6");\n}'),
      hint: 'Give `average` a result with `-> f64`. In `main`, keep it in a variable, show it, and ask whether it is above 6.0.',
      shows: '6.5\nAbove 6',
      calls: [['average(1.0, 2.0)', 1.5]],
      again: { swap: [['5.0, 8.0', '1.0, 2.0']], shows: '1.5' },
    }),
    fnTask('medium', 'Only good answers', {
      prompt: 'Write `read_between(low: i32, high: i32) -> i32`, which reads numbers until one of them is from `low` to `high`, and gives that one back. For every other, it shows `Not between 1 and 6`, with the right numbers.',
      write: 'fn read_between(low: i32, high: i32) -> i32 {\n    loop {\n        let mut line = String::new();\n        std::io::stdin().read_line(&mut line).unwrap();\n        let n: i32 = line.trim().parse().unwrap();\n        if n >= low && n <= high {\n            return n;\n        }\n        println!("Not between {low} and {high}");\n    }\n}',
      main: 'println!("Good: {}", read_between(1, 6));\nprintln!("Good: {}", read_between(10, 20));',
      hint: 'A `loop` that is left with `return n;`.',
      input: '9\n0\n4\n15\n',
      shows: 'Not between 1 and 6\nNot between 1 and 6\nGood: 4\nGood: 15',
      again: { input: '6\n9\n10\n', shows: 'Good: 6\nNot between 10 and 20\nGood: 10' },
    }),
    fnTask('medium', 'Goals of a match', {
      prompt: 'Write `points(own: i32, other: i32) -> i32`: 3 for a win, 1 for a draw, 0 for a defeat. And `season(a: i32, b: i32, c: i32, d: i32) -> i32`, which adds the points of two matches: `a` to `b`, and `c` to `d`.',
      write: 'fn points(own: i32, other: i32) -> i32 {\n    if own > other {\n        3\n    } else if own == other {\n        1\n    } else {\n        0\n    }\n}\n\nfn season(a: i32, b: i32, c: i32, d: i32) -> i32 {\n    points(a, b) + points(c, d)\n}',
      main: 'println!("{}", season(2, 1, 0, 0));',
      hint: '`season` calls `points` twice.',
      shows: '4',
      calls: [['points(0, 1)', 0], ['season(5, 0, 1, 0)', 6], ['season(0, 1, 2, 3)', 0]],
    }),
    fnTask('hard', 'A number in words', {
      prompt: 'Write `digit(n: i32) -> &\'static str`, which gives the English word for 0 to 9, and `in_words(n: i32) -> String`, which says a number from 0 to 99 digit by digit: 42 is `four two`, and 7 is `seven`. (`&\'static str` is the type for text in quotes that a function gives back.)',
      write: 'fn digit(n: i32) -> &\'static str {\n    match n {\n        0 => "zero",\n        1 => "one",\n        2 => "two",\n        3 => "three",\n        4 => "four",\n        5 => "five",\n        6 => "six",\n        7 => "seven",\n        8 => "eight",\n        _ => "nine",\n    }\n}\n\nfn in_words(n: i32) -> String {\n    if n < 10 {\n        digit(n).to_string()\n    } else {\n        format!("{} {}", digit(n / 10), digit(n % 10))\n    }\n}',
      main: 'println!("{}", in_words(42));',
      hint: 'A `match` for the digit. For two digits, `in_words` calls it twice and joins the words with `format!`.',
      shows: 'four two',
      calls: [['in_words(7)', '"seven"'], ['in_words(90)', '"nine zero"'], ['digit(3)', '"three"'], ['in_words(0)', '"zero"']],
    }),
    fnTask('hard', 'Read a money text', {
      prompt: 'Write `to_cents(text: &str) -> i32`: `"12.50"` is 1250. The text may have two decimals, one, or none at all: `"3.5"` is 350, and `"7"` is 700.',
      write: 'fn to_cents(text: &str) -> i32 {\n    if !text.contains(\'.\') {\n        let euros: i32 = text.parse().unwrap();\n        return euros * 100;\n    }\n    let (euros, cents) = text.split_once(\'.\').unwrap();\n    let euros: i32 = euros.parse().unwrap();\n    let mut value: i32 = cents.parse().unwrap();\n    if cents.len() == 1 {\n        value *= 10;\n    }\n    euros * 100 + value\n}',
      main: 'println!("{}", to_cents("12.50"));',
      hint: 'Settle the case without a point first. Then cut at the point. If there is only one decimal, it counts ten times.',
      shows: '1250',
      calls: [['to_cents("3.5")', 350], ['to_cents("7")', 700], ['to_cents("0.05")', 5], ['to_cents("100.99")', 10099]],
    }),
    fnTask('expert', 'Check a card number', {
      prompt: 'Card numbers have a check built in. Go from the right: every second digit is doubled, and if that gives more than 9, take 9 away. All digits together must add up to a number that can be divided by 10. Write `is_card(number: &str) -> bool`, with a helper `doubled(digit: u32) -> u32`. Spaces don\'t count.',
      write: 'fn doubled(digit: u32) -> u32 {\n    if digit * 2 > 9 { digit * 2 - 9 } else { digit * 2 }\n}\n\nfn is_card(number: &str) -> bool {\n    let mut sum = 0;\n    let mut place = 0;\n    for sign in number.chars().rev() {\n        if sign == \' \' {\n            continue;\n        }\n        let digit = sign.to_digit(10).unwrap();\n        sum += if place % 2 == 1 { doubled(digit) } else { digit };\n        place += 1;\n    }\n    sum % 10 == 0\n}',
      main: 'println!("{}", is_card("4539 1488 0343 6467"));',
      hint: 'Go through `number.chars().rev()`, and count the digits yourself, because of the spaces. The last digit is at place 0 and isn\'t doubled.',
      shows: 'true',
      calls: [['is_card("4539 1488 0343 6468")', false], ['doubled(7)', 5], ['doubled(4)', 8], ['is_card("79927398713")', true], ['is_card("79927398710")', false]],
    }),
    fnTask('expert', 'A guessing game', {
      prompt: 'Write three functions, and `main` is done: `read_guess() -> i32` reads a number. `answer(secret: i32, guess: i32) -> &\'static str` gives `"higher"`, `"lower"` or `"right"`. `play(secret: i32) -> i32` reads guesses and shows each answer until it is right, and gives back how many tries it took.',
      write: 'fn read_guess() -> i32 {\n    let mut line = String::new();\n    std::io::stdin().read_line(&mut line).unwrap();\n    line.trim().parse().unwrap()\n}\n\nfn answer(secret: i32, guess: i32) -> &\'static str {\n    if guess < secret {\n        "higher"\n    } else if guess > secret {\n        "lower"\n    } else {\n        "right"\n    }\n}\n\nfn play(secret: i32) -> i32 {\n    let mut tries = 0;\n    loop {\n        let guess = read_guess();\n        tries += 1;\n        println!("{}", answer(secret, guess));\n        if guess == secret {\n            return tries;\n        }\n    }\n}',
      main: 'let tries = play(37);\nprintln!("{tries} tries");',
      hint: '`play` holds a `loop`. It calls the other two, and is left with `return tries;`.',
      input: '50\n25\n37\n',
      shows: 'lower\nhigher\nright\n3 tries',
      again: { input: '37\n', shows: 'right\n1 tries' },
      calls: [['answer(5, 9)', '"lower"'], ['answer(5, 1)', '"higher"']],
    }),
  ],
  questions: [
    mc('How many jobs should a function have?', ['One', 'As many as possible', 'Two', 'At least three'], 0, 'Then a short name can say what it does.'),
    mc('Which three jobs should be kept apart?', ['Reading, working out, showing', 'Adding, dividing, comparing', 'Beginning, middle, end', 'Numbers, texts, lists'], 0, 'A function that only works something out can be used everywhere.'),
    mc('When is it time for a new function?', ['When the same lines come a second time', 'After every ten lines', 'Only at the end', 'When there are too many variables in main'], 0, 'Then a mistake has to be repaired only once.'),
    mc('What does this show?\n```\nfn a(n: i32) -> i32 {\n    n + 1\n}\n\nfn b(n: i32) -> i32 {\n    a(n) * a(n)\n}\n\nfn main() {\n    println!("{}", b(2));\n}\n```', ['9', '4', '6', '5'], 0, '`a(2)` is 3, and 3 times 3 is 9.', fnGives('9', 'fn a(n: i32) -> i32 {\n    n + 1\n}\n\nfn b(n: i32) -> i32 {\n    a(n) * a(n)\n}', 'println!("{}", b(2));')),
    mc('Which function is the easiest to test?', ['One that gets values and gives back a result', 'One that reads from the input', 'One that shows something', 'main'], 0, 'You call it and compare the result.'),
    mc('Which is the best name for a function that counts the words of a text?', ['count_words', 'do_it', 'text2', 'function1'], 0, 'Whoever reads the call knows what happens.'),
    mc('How does `parse()` know in `read_number() -> i32` that you want an `i32`?', ['From the type of the result', 'It always gives an i32', 'From the input', 'From the name'], 0, 'Rust follows the types through the whole function.'),
    mc('How can you use `stdin` without a `use` line?', ['With the whole path: std::io::stdin()', 'Not at all', 'With import io', 'With stdin.io()'], 0, 'A `use` only makes the path shorter.'),
    qShort('A function never ends its `loop` with `break`, but with a value for its caller. Which word does it use?', 'return', 'It leaves the loop and the function at once.'),
  ],
})
