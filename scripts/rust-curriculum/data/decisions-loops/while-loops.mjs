// Decisions and loops: while loops. Lesson, Try-it snippets, challenges and quiz.
import { avoids, BOOK, example, fails, gives, inMain, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'while_loops',
  title: 'while loops',
  paragraphs: [
    'A `while` loop runs its part again and again, as long as the condition is true. It asks before every round.',
    example(rust`let mut n = 1;
while n <= 5 {
    println!("Round {n}");
    n += 1;
}
println!("Done, n is now {n}");`),
    'Three things belong together: the variable gets a value **before** the loop, the condition asks for it, and something in the loop **changes** it. If the last one is missing, the loop never ends.',
    'On CodeQuest, you can press **Stop** in such a case. The program is also stopped if it shows far too much.',
    `If the condition is false at the start, the loop doesn't run at all. \`while\` is right when you don't know how many rounds there will be:\n\n${example(rust`let mut money = 100.0;
let mut years = 0;
while money < 200.0 {
    money *= 1.05;
    years += 1;
}
println!("Doubled after {years} years");`)}`,
    `With \`% 10\` and \`/ 10\` you can go through the digits of a number, from the last to the first:\n\n${example(rust`let mut rest = 2026;
while rest > 0 {
    println!("{}", rest % 10);
    rest /= 10;
}`)}`,
  ],
  sandboxCode: program(rust`let mut candles = 3;
while candles > 0 {
    println!("{candles} candles are burning");
    candles -= 1;
}
println!("It is dark");`),
  sandboxSnippets: [
    snippet('Not even once', program(rust`let n = 10;
while n < 5 {
    println!("You never see this");
}
println!("n is {n}");`)),
    snippet('In steps', program(rust`let mut n = 1;
while n < 1000 {
    print!("{n} ");
    n *= 2;
}
println!();`)),
    snippet('Below zero', program(rust`// Shows an error: a u32 can't go below 0, so n >= 0 is always true.
let mut n: u32 = 3;
while n >= 0 {
    println!("{n}");
    n -= 1;
}`)),
  ],
  readMore: BOOK('ch03-05-control-flow', 'The Rust Book: Control Flow'),
  challenges: [
    inMain('easy', 'Count to n', {
      prompt: 'Show the numbers from 1 to `n`, each in its own line.',
      given: rust`let n = 4;`,
      add: rust`let mut i = 1;
while i <= n {
    println!("{i}");
    i += 1;
}`,
      hint: 'Make `let mut i = 1;`, and go on while `i <= n`.',
      shows: '1\n2\n3\n4',
      again: { swap: [['n = 4', 'n = 2']], shows: '1\n2' },
    }),
    inMain('easy', 'Lift-off', {
      prompt: 'Count down from `n` to 1, and then show `Lift-off!`.',
      given: rust`let mut n = 3;`,
      add: rust`while n > 0 {
    println!("{n}");
    n -= 1;
}
println!("Lift-off!");`,
      hint: 'Take 1 away in every round. The last line stands after the loop.',
      shows: '3\n2\n1\nLift-off!',
      again: { swap: [['n = 3', 'n = 1']], shows: '1\nLift-off!' },
    }),
    inMain('easy', 'It never ends', {
      prompt: 'This loop never ends. Add what is missing, so that it shows 2, 4 and 6, each in its own line. (Press **Stop** if you have started it.)',
      starter: rust`let limit = 6;
let mut n = 2;
while n <= limit {
    println!("{n}");
}`,
      answer: rust`let limit = 6;
let mut n = 2;
while n <= limit {
    println!("{n}");
    n += 2;
}`,
      hint: '`n` must grow in every round, by 2.',
      shows: '2\n4\n6',
      again: { swap: [['limit = 6', 'limit = 3']], shows: '2' },
    }),
    inMain('medium', 'Add them all', {
      prompt: 'Show the sum of all numbers from 1 to `n`: `Sum: 5050`.',
      given: rust`let n = 100;`,
      add: rust`let mut sum = 0;
let mut i = 1;
while i <= n {
    sum += i;
    i += 1;
}
println!("Sum: {sum}");`,
      hint: 'Make a second variable `sum` that begins at 0, and add `i` in every round.',
      shows: 'Sum: 5050',
      again: { swap: [['n = 100', 'n = 3']], shows: 'Sum: 6' },
    }),
    inMain('medium', 'Sum of the digits', {
      prompt: 'Show the sum of the digits of `number`. For 4709 that is `20`.',
      given: rust`let number = 4709;`,
      add: rust`let mut rest = number;
let mut sum = 0;
while rest > 0 {
    sum += rest % 10;
    rest /= 10;
}
println!("{sum}");`,
      hint: '`rest % 10` is the last digit, and `rest /= 10` takes it away.',
      shows: '20',
      again: { swap: [['4709', '999']], shows: '27' },
    }),
    inMain('medium', 'Halve it', {
      prompt: 'Halve the number (whole numbers) until it is 1, and show each step in one line, with spaces: `40 20 10 5 2 1`.',
      given: rust`let mut number = 40;`,
      add: rust`while number > 1 {
    print!("{number} ");
    number /= 2;
}
println!("{number}");`,
      hint: 'Show with `print!` while the number is greater than 1. The 1 comes after the loop.',
      shows: '40 20 10 5 2 1',
      again: { swap: [['number = 40', 'number = 9']], shows: '9 4 2 1' },
    }),
    inMain('hard', 'Saving up', {
      prompt: 'You save 45 euros every month. In every 6th month, you get 30 more. Show after how many months you can pay the price: `Months: 10`.',
      given: rust`let price = 480;`,
      add: rust`let mut saved = 0;
let mut months = 0;
while saved < price {
    months += 1;
    saved += 45;
    if months % 6 == 0 {
        saved += 30;
    }
}
println!("Months: {months}");`,
      hint: 'Count the months in the loop. Whether it is a 6th one, `months % 6 == 0` tells you.',
      shows: 'Months: 10',
      again: [{ swap: [['price = 480', 'price = 300']], shows: 'Months: 6' }, { swap: [['price = 480', 'price = 45']], shows: 'Months: 1' }],
    }),
    inMain('hard', 'Largest common divisor', {
      prompt: 'Find the largest number that divides both `a` and `b`. Euclid found the trick over 2000 years ago: replace the pair by `b` and `a % b`, until `b` is 0. Then `a` is the answer. For 84 and 36, show `12`.',
      given: rust`let mut a = 84;
let mut b = 36;`,
      add: rust`while b != 0 {
    let rest = a % b;
    a = b;
    b = rest;
}
println!("{a}");`,
      hint: 'Keep the rest in a variable of its own before you change `a` and `b`.',
      shows: '12',
      again: [{ swap: [['a = 84', 'a = 17']], shows: '1' }, { swap: [['a = 84', 'a = 100'], ['b = 36', 'b = 75']], shows: '25' }],
    }),
    inMain('expert', 'The 3n + 1 puzzle', {
      prompt: 'Take a number. If it is even, halve it, otherwise take it times 3 plus 1. Go on until it is 1. Nobody knows whether that always ends! Show the number of steps and the largest number on the way. For 6: `Steps: 8, largest: 16`.',
      given: rust`let mut n: u64 = 6;`,
      add: rust`let mut steps = 0;
let mut largest = n;
while n != 1 {
    if n % 2 == 0 {
        n /= 2;
    } else {
        n = 3 * n + 1;
    }
    steps += 1;
    if n > largest {
        largest = n;
    }
}
println!("Steps: {steps}, largest: {largest}");`,
      hint: 'Two more variables: `steps`, and `largest`, which begins with `n` and is compared in every round.',
      shows: 'Steps: 8, largest: 16',
      again: [{ swap: [['n: u64 = 6', 'n: u64 = 27']], shows: 'Steps: 111, largest: 9232' }, { swap: [['n: u64 = 6', 'n: u64 = 1']], shows: 'Steps: 0, largest: 1' }],
    }),
    inMain('expert', 'In binary', {
      prompt: 'Computers write numbers with 0 and 1 only. Show the number that way: 13 is `1101`. Do it yourself, without `{:b}`: divide by 2 again and again, and put each rest **in front** of a text.',
      given: rust`let number = 13;`,
      add: rust`let mut rest = number;
let mut text = String::new();
while rest > 0 {
    text = format!("{}{text}", rest % 2);
    rest /= 2;
}
println!("{text}");`,
      hint: '`text = format!("{}{text}", rest % 2);` puts the new digit in front.',
      shows: '1101',
      again: [{ swap: [['number = 13', 'number = 64']], shows: '1000000' }, { swap: [['number = 13', 'number = 255']], shows: '11111111' }],
      tests: [['Works without {:b}', avoids(':b}')]],
    }),
  ],
  questions: [
    mc('When does a `while` loop ask its condition?', ['Before every round', 'After every round', 'Only once, at the start', 'Only at the end'], 0, 'So it may happen that it doesn\'t run at all.'),
    mc('What does this show?\n```\nlet mut n = 3;\nwhile n > 0 {\n    print!("{n}");\n    n -= 1;\n}\n```', ['321', '3210', '123', '333'], 0, 'At 0, the condition is false.', gives('321', rust`let mut n = 3;
while n > 0 {
    print!("{n}");
    n -= 1;
}`)),
    mc('How many rounds does this make?\n```\nlet mut n = 1;\nwhile n < 20 {\n    n *= 3;\n}\n```', ['3', '4', '20', '7'], 0, 'n becomes 3, 9 and 27, and 27 isn\'t below 20.', gives('3', rust`let mut n = 1;
let mut rounds = 0;
while n < 20 {
    n *= 3;
    rounds += 1;
}
println!("{rounds}");`)),
    mc('What is most often missing when a loop never ends?', ['A line that changes the variable in the condition', 'A semicolon', 'An else', 'A println!'], 0, 'Then the condition stays true for ever.'),
    mc('What does this show?\n```\nlet n = 8;\nwhile n < 5 {\n    println!("x");\n}\nprintln!("end");\n```', ['end', 'x and end', 'Nothing', 'x without an end'], 0, 'The condition is false right away.', gives('end', rust`let n = 8;
while n < 5 {
    println!("x");
}
println!("end");`)),
    mc('What is `rest` after `rest /= 10`, if it was 538?', ['53', '8', '5', '53.8'], 0, 'The last digit falls away.', gives('53', rust`let mut rest = 538;
rest /= 10;
println!("{rest}");`)),
    mc('Why is `while n >= 0` a trap if `n` is a `u32`?', ['It is always true, and then the number would go below 0', 'u32 can\'t be compared', 'It never runs', 'It is slow'], 0, 'Rust stops the program when it would go below 0.', fails('subtract with overflow', rust`let mut n: u32 = "2".parse().unwrap();
while n >= 0 {
    n -= 1;
}`)),
    mc('Where should the variable `sum` be made, if the loop adds to it?', ['Before the loop', 'Inside the loop', 'After the loop', 'In the condition'], 0, 'Inside, it would begin at 0 in every round.'),
    qShort('Which word stands before the condition of such a loop?', 'while', 'As long as the condition is true, the loop goes on.'),
  ],
})
