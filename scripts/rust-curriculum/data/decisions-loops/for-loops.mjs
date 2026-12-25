// Decisions and loops: for loops and ranges. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, exampleWith, fails, gives, inMain, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'for_loops',
  title: 'for loops and ranges',
  paragraphs: [
    'When you know which numbers you want to go through, `for` is shorter and safer than `while`. It takes one value after the other from a **range**:',
    example(rust`for i in 1..=5 {
    println!("Round {i}");
}`),
    'You needn\'t make `i` first or change it. The loop does both, and it always ends.',
    `\`1..=5\` goes up to 5. \`1..5\` stops **before** 5, so it gives 1, 2, 3 and 4. And \`0..n\` makes exactly \`n\` rounds. If you don't need the number, call it \`_\`:\n\n${example(rust`for _ in 0..3 {
    print!("Hip hip ");
}
println!("hooray!");`)}`,
    `\`.rev()\` goes backwards, and \`.step_by(n)\` makes larger steps. Put the range in brackets for that:\n\n${example(rust`for i in (1..=5).rev() {
    print!("{i} ");
}
println!();
for i in (0..=100).step_by(25) {
    print!("{i} ");
}
println!();`)}`,
    'The first number must be the smaller one. `5..1` isn\'t an error, but it is empty, and the loop doesn\'t run at all.',
    `You can also go through all lines that were typed in. Each one might fail, so it needs an \`unwrap()\`:\n\n${exampleWith(['std::io'], rust`for line in io::stdin().lines() {
    let line = line.unwrap();
    println!("You wrote: {line}");
}`)}`,
  ],
  sandboxCode: program(rust`for i in 1..=10 {
    println!("{i} times 7 is {}", i * 7);
}`),
  sandboxSnippets: [
    snippet('Without the end', program(rust`for i in 0..3 {
    println!("{i}");
}`)),
    snippet('Backwards', program(rust`for i in (1..=3).rev() {
    println!("{i} ...");
}
println!("Go!");`)),
    snippet('Empty range', program(rust`for i in 5..1 {
    println!("You never see {i}");
}
println!("Done");`)),
    snippet('Known only inside', program(rust`// Shows an error: i is only known in the loop.
for i in 0..3 {
    println!("{i}");
}
println!("{i}");`)),
  ],
  readMore: BOOK('ch03-05-control-flow', 'The Rust Book: Control Flow'),
  challenges: [
    inMain('easy', 'Three cheers', {
      prompt: 'Show `Hooray!` as many times as `times` says, each in its own line.',
      given: rust`let times = 3;`,
      add: rust`for _ in 0..times {
    println!("Hooray!");
}`,
      hint: '`0..times` makes exactly that many rounds.',
      shows: 'Hooray!\nHooray!\nHooray!',
      again: { swap: [['times = 3', 'times = 1']], shows: 'Hooray!' },
    }),
    inMain('easy', 'From a to b', {
      prompt: 'Show all numbers from `a` to `b`, with both, in one line and with a space after each: `4 5 6 7`.',
      given: rust`let a = 4;
let b = 7;`,
      add: rust`for i in a..=b {
    print!("{i} ");
}
println!();`,
      hint: 'The range is `a..=b`, and `print!("{i} ")` stays on the line.',
      shows: '4 5 6 7',
      again: { swap: [['a = 4', 'a = -1'], ['b = 7', 'b = 1']], shows: '-1 0 1' },
    }),
    inMain('easy', 'One round too few', {
      prompt: 'The last page is missing. Repair the range, so that it shows `Page 1`, `Page 2` and `Page 3`.',
      starter: rust`let pages = 3;
for page in 1..pages {
    println!("Page {page}");
}`,
      answer: rust`let pages = 3;
for page in 1..=pages {
    println!("Page {page}");
}`,
      hint: 'With `=`, the last number is included.',
      shows: 'Page 1\nPage 2\nPage 3',
      again: { swap: [['pages = 3', 'pages = 1']], shows: 'Page 1' },
    }),
    inMain('medium', 'The times table', {
      prompt: 'Show the table of `n` from 1 to 5, such as `3 x 8 = 24`. For 8, it begins like this:\n\n```text\n1 x 8 = 8\n2 x 8 = 16\n```',
      given: rust`let n = 8;`,
      add: rust`for i in 1..=5 {
    println!("{i} x {n} = {}", i * n);
}`,
      hint: 'Only `i` changes from line to line.',
      shows: '1 x 8 = 8\n2 x 8 = 16\n3 x 8 = 24\n4 x 8 = 32\n5 x 8 = 40',
      again: { swap: [['n = 8', 'n = 3']], shows: '1 x 3 = 3\n2 x 3 = 6\n3 x 3 = 9\n4 x 3 = 12\n5 x 3 = 15' },
    }),
    inMain('medium', 'Backwards in steps', {
      prompt: 'Count down from `start` to 0 in steps of 5: `20 15 10 5 0`. `start` can always be divided by 5.',
      given: rust`let start = 20;`,
      add: rust`for i in (0..=start).rev().step_by(5) {
    print!("{i} ");
}
println!();`,
      hint: 'First `rev()`, then `step_by(5)`: `(0..=start).rev().step_by(5)`.',
      shows: '20 15 10 5 0',
      again: { swap: [['start = 20', 'start = 10']], shows: '10 5 0' },
    }),
    inMain('medium', 'Everything typed in', {
      prompt: 'The input has one number in each line. You don\'t know how many there are. Show the double of each.',
      headers: ['std::io'],
      add: rust`for line in io::stdin().lines() {
    let n: i32 = line.unwrap().trim().parse().unwrap();
    println!("{}", n * 2);
}`,
      hint: '`for line in io::stdin().lines()`, and then `line.unwrap().trim().parse().unwrap()`.',
      input: '4\n10\n-3\n',
      shows: '8\n20\n-6',
      again: { input: '100\n', shows: '200' },
    }),
    inMain('hard', 'With commas', {
      prompt: 'Show the numbers from 1 to `n` with commas between them, but none at the end: `1, 2, 3, 4`.',
      given: rust`let n = 4;`,
      add: rust`for i in 1..=n {
    if i > 1 {
        print!(", ");
    }
    print!("{i}");
}
println!();`,
      hint: 'Show the comma **before** each number, except for the first.',
      shows: '1, 2, 3, 4',
      again: [{ swap: [['n = 4', 'n = 1']], shows: '1' }, { swap: [['n = 4', 'n = 2']], shows: '1, 2' }],
    }),
    inMain('hard', 'FizzBuzz', {
      prompt: 'The famous task: go from 1 to `n`. Show `Fizz` for numbers that can be divided by 3, `Buzz` for 5, `FizzBuzz` for both, and otherwise the number.',
      given: rust`let n = 15;`,
      add: rust`for i in 1..=n {
    match (i % 3, i % 5) {
        (0, 0) => println!("FizzBuzz"),
        (0, _) => println!("Fizz"),
        (_, 0) => println!("Buzz"),
        _ => println!("{i}"),
    }
}`,
      hint: 'You have already solved it for one number. Now put it into a loop.',
      shows: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz',
      again: { swap: [['n = 15', 'n = 5']], shows: '1\n2\nFizz\n4\nBuzz' },
    }),
    inMain('expert', 'Fibonacci', {
      prompt: 'In this famous row, each number is the sum of the two before it. It begins with 0 and 1. Show the first `count` numbers in one line, with a space after each: `0 1 1 2 3 5 8 13`.',
      given: rust`let count = 8;`,
      add: rust`let mut a = 0;
let mut b = 1;
for _ in 0..count {
    print!("{a} ");
    let next = a + b;
    a = b;
    b = next;
}
println!();`,
      hint: 'Keep two neighbours, `a` and `b`. In each round, show `a`, and move both one place on.',
      shows: '0 1 1 2 3 5 8 13',
      again: [{ swap: [['count = 8', 'count = 1']], shows: '0' }, { swap: [['count = 8', 'count = 12']], shows: '0 1 1 2 3 5 8 13 21 34 55 89' }],
    }),
    inMain('expert', 'Money in the bank', {
      prompt: 'The money grows by 3% each year, and at the end of each year, 100 more are paid in. Show the amount after each year, with two decimals:\n\n```text\nYear 1: 1130.00\nYear 2: 1263.90\nYear 3: 1401.82\n```',
      given: rust`let mut money = 1000.0;
let years = 3;`,
      add: rust`for year in 1..=years {
    money = money * 1.03 + 100.0;
    println!("Year {year}: {money:.2}");
}`,
      hint: 'In each round: times 1.03, plus 100. Round only when you show it.',
      shows: 'Year 1: 1130.00\nYear 2: 1263.90\nYear 3: 1401.82',
      again: { swap: [['money = 1000.0', 'money = 0.0'], ['years = 3', 'years = 2']], shows: 'Year 1: 100.00\nYear 2: 203.00' },
    }),
  ],
  questions: [
    mc('Which numbers does `for i in 0..4` go through?', ['0, 1, 2, 3', '0, 1, 2, 3, 4', '1, 2, 3, 4', '1, 2, 3'], 0, 'Without the `=`, the end isn\'t included.', gives('0123', rust`for i in 0..4 {
    print!("{i}");
}`)),
    mc('How many rounds does `for _ in 1..=10` make?', ['10', '9', '11', '1'], 0, 'From 1 to 10, with both ends.', gives('10', rust`println!("{}", (1..=10).count());`)),
    mc('How do you go from 5 down to 1?', ['(1..=5).rev()', '5..=1', '(5..1).back()', '1..=5 - 1'], 0, 'A range always goes up. `rev` turns it round.', gives('54321', rust`for i in (1..=5).rev() {
    print!("{i}");
}`)),
    mc('What does this show?\n```\nfor i in (0..10).step_by(4) {\n    print!("{i} ");\n}\n```', ['0 4 8', '0 4', '4 8', '0 4 8 12'], 0, '12 would be past the end.', gives('0 4 8', rust`for i in (0..10).step_by(4) {
    print!("{i} ");
}`)),
    mc('What happens with `for i in 5..1`?', ['The loop doesn\'t run', 'It counts down', 'The program stops', 'It never ends'], 0, 'The range is empty.', gives('done', rust`for i in 5..1 {
    println!("{i}");
}
println!("done");`)),
    mc('Why is the loop variable often called `_`?', ['Because the number isn\'t needed', 'Because it is a secret', 'It makes the loop faster', 'It counts backwards'], 0, 'It says that you only want the rounds.'),
    mc('When is `while` the better choice?', ['When you don\'t know how many rounds there will be', 'When you count from 1 to 10', 'Always', 'When you need the number'], 0, 'For example: until the money has doubled.'),
    mc('Where is `i` known in `for i in 0..3 { … }`?', ['Only inside the loop', 'In the whole program', 'After the loop', 'Before the loop'], 0, 'Each round gets a new `i`.', fails('E0425', rust`for i in 0..3 {}
println!("{i}");`)),
    qShort('How do you write the range from 1 to 6, with the 6?', '1..=6', 'The `=` takes the end in.', gives('6', rust`println!("{}", (1..=6).count());`)),
  ],
})
