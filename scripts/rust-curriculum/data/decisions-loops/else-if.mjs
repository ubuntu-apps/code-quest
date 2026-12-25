// Decisions and loops: else if: more than two ways. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, gives, inMain, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'else_if',
  title: 'else if: more than two ways',
  paragraphs: [
    'If there are more than two ways, add `else if` with another condition. Rust asks them from top to bottom, and runs only the **first** part whose condition is true.',
    example(rust`let degrees = 18;
if degrees < 0 {
    println!("Freezing");
} else if degrees < 15 {
    println!("Cold");
} else if degrees < 25 {
    println!("Pleasant");
} else {
    println!("Hot");
}`),
    'In the third part, you needn\'t ask whether it is at least 15. If it weren\'t, the part before would have run.',
    'So the order matters. If `degrees < 25` came first, a frosty day would be "Pleasant" as well.',
    `The chain can give a value, too. Then an \`else\` at the end is needed:\n\n${example(rust`let points = 74;
let grade = if points >= 90 {
    "A"
} else if points >= 70 {
    "B"
} else {
    "C"
};
println!("{grade}");`)}`,
    'Several separate `if`s are something else: each of them is asked, and more than one part may run.',
  ],
  sandboxCode: program(rust`let hour = 14;
if hour < 12 {
    println!("Morning");
} else if hour < 18 {
    println!("Afternoon");
} else {
    println!("Evening");
}`),
  sandboxSnippets: [
    snippet('Wrong order', program(rust`// 95 points give only a "C": the first condition is already true.
let points = 95;
if points >= 50 {
    println!("C");
} else if points >= 90 {
    println!("A");
}`)),
    snippet('Separate ifs', program(rust`let n = 30;
if n % 2 == 0 {
    println!("divisible by 2");
}
if n % 3 == 0 {
    println!("divisible by 3");
}`)),
    snippet('With a value', program(rust`let speed = 62;
let gear = if speed < 20 { 1 } else if speed < 50 { 3 } else { 5 };
println!("Gear {gear}");`)),
  ],
  readMore: BOOK('ch03-05-control-flow', 'The Rust Book: Control Flow'),
  challenges: [
    inMain('easy', 'Minus, zero or plus', {
      prompt: 'Show `minus`, `zero` or `plus`, depending on the number.',
      given: rust`let number = -4;`,
      add: rust`if number < 0 {
    println!("minus");
} else if number == 0 {
    println!("zero");
} else {
    println!("plus");
}`,
      hint: 'Two conditions, and an `else` for the rest.',
      shows: 'minus',
      again: [{ swap: [['number = -4', 'number = 0']], shows: 'zero' }, { swap: [['number = -4', 'number = 12']], shows: 'plus' }],
    }),
    inMain('easy', 'Traffic light', {
      prompt: 'Show `Go` for `green`, `Stop` for `red`, and `Careful` for everything else.',
      given: rust`let light = "yellow";`,
      add: rust`if light == "green" {
    println!("Go");
} else if light == "red" {
    println!("Stop");
} else {
    println!("Careful");
}`,
      hint: 'Texts are compared with `==`.',
      shows: 'Careful',
      again: [{ swap: [['"yellow"', '"green"']], shows: 'Go' }, { swap: [['"yellow"', '"red"']], shows: 'Stop' }],
    }),
    inMain('easy', 'What to wear', {
      prompt: 'Below 10 degrees, show `Coat`. From 10 to 19, show `Sweater`. From 20 on, show `T-shirt`.',
      given: rust`let degrees = 16;`,
      add: rust`if degrees < 10 {
    println!("Coat");
} else if degrees < 20 {
    println!("Sweater");
} else {
    println!("T-shirt");
}`,
      hint: 'In the second condition, `degrees < 20` is enough.',
      shows: 'Sweater',
      again: [{ swap: [['degrees = 16', 'degrees = 9']], shows: 'Coat' }, { swap: [['degrees = 16', 'degrees = 20']], shows: 'T-shirt' }, { swap: [['degrees = 16', 'degrees = 10']], shows: 'Sweater' }],
    }),
    inMain('medium', 'The wrong order', {
      prompt: 'With 95 points, this shows `Bronze`. Gold needs 90 points, silver 70 and bronze 50. Repair it, so that it shows `Gold`.',
      starter: rust`let points = 95;
if points >= 50 {
    println!("Bronze");
} else if points >= 70 {
    println!("Silver");
} else if points >= 90 {
    println!("Gold");
} else {
    println!("No medal");
}`,
      answer: rust`let points = 95;
if points >= 90 {
    println!("Gold");
} else if points >= 70 {
    println!("Silver");
} else if points >= 50 {
    println!("Bronze");
} else {
    println!("No medal");
}`,
      hint: 'The first condition that is true wins. So the strictest one must come first.',
      shows: 'Gold',
      again: [{ swap: [['points = 95', 'points = 70']], shows: 'Silver' }, { swap: [['points = 95', 'points = 69']], shows: 'Bronze' }, { swap: [['points = 95', 'points = 3']], shows: 'No medal' }],
    }),
    inMain('medium', 'Postage', {
      prompt: 'A letter up to 20 g costs 0.95, up to 50 g 1.10, up to 500 g 1.80, and above that 2.90. Show `Postage: 1.10`, always with two decimals.',
      given: rust`let grams = 35;`,
      add: rust`let price = if grams <= 20 {
    0.95
} else if grams <= 50 {
    1.10
} else if grams <= 500 {
    1.80
} else {
    2.90
};
println!("Postage: {price:.2}");`,
      hint: 'Let the chain give the price, and show it once at the end.',
      shows: 'Postage: 1.10',
      again: [{ swap: [['grams = 35', 'grams = 20']], shows: 'Postage: 0.95' }, { swap: [['grams = 35', 'grams = 500']], shows: 'Postage: 1.80' }, { swap: [['grams = 35', 'grams = 501']], shows: 'Postage: 2.90' }],
    }),
    inMain('medium', 'Warmer, colder', {
      prompt: 'Compare the guess with the secret number, and show `Too low`, `Too high` or `Found`.',
      given: rust`let secret = 42;
let guess = 50;`,
      add: rust`if guess < secret {
    println!("Too low");
} else if guess > secret {
    println!("Too high");
} else {
    println!("Found");
}`,
      hint: 'If the guess is neither smaller nor larger, it must be right.',
      shows: 'Too high',
      again: [{ swap: [['guess = 50', 'guess = 41']], shows: 'Too low' }, { swap: [['guess = 50', 'guess = 42']], shows: 'Found' }],
    }),
    inMain('hard', 'The middle one', {
      prompt: 'Show the middle one of three different numbers: neither the smallest nor the largest. For 9, 2 and 5, that is `5`.',
      given: rust`let a = 9;
let b = 2;
let c = 5;`,
      add: rust`if (a > b) == (a < c) {
    println!("{a}");
} else if (b > a) == (b < c) {
    println!("{b}");
} else {
    println!("{c}");
}`,
      hint: '`a` is in the middle if `b < a && a < c`, or if `c < a && a < b`. Ask the same for `b`. If it is neither, it must be `c`.',
      shows: '5',
      again: [{ swap: [['a = 9', 'a = 3']], shows: '3' }, { swap: [['b = 2', 'b = 7']], shows: '7' }, { swap: [['a = 9', 'a = 1'], ['b = 2', 'b = 4']], shows: '4' }],
    }),
    inMain('hard', 'Tickets and age', {
      prompt: 'Read an age and show the price of the ticket: below 4 years it is `free`, below 18 `6 euros`, from 65 on `7 euros`, and otherwise `10 euros`.',
      headers: ['std::io'],
      given: rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();
let age: i32 = line.trim().parse().unwrap();`,
      add: rust`if age < 4 {
    println!("free");
} else if age < 18 {
    println!("6 euros");
} else if age < 65 {
    println!("10 euros");
} else {
    println!("7 euros");
}`,
      hint: 'Go up with the age: below 4, below 18, below 65, and the rest.',
      input: '35\n',
      shows: '10 euros',
      again: [{ input: '3\n', shows: 'free' }, { input: '4\n', shows: '6 euros' }, { input: '65\n', shows: '7 euros' }, { input: '18\n', shows: '10 euros' }],
    }),
    inMain('expert', 'Income tax', {
      prompt: 'The first 10000 are free of tax. What lies between 10000 and 40000 is taxed with 20%, and everything above 40000 with 40%. Show the tax as a whole number: `Tax: 10000`.',
      given: rust`let income = 50000;`,
      add: rust`let tax = if income <= 10000 {
    0
} else if income <= 40000 {
    (income - 10000) * 20 / 100
} else {
    30000 * 20 / 100 + (income - 40000) * 40 / 100
};
println!("Tax: {tax}");`,
      hint: 'Only the part above each limit gets the higher tax. With 50000, that is 20% of 30000 and 40% of 10000.',
      shows: 'Tax: 10000',
      again: [{ swap: [['income = 50000', 'income = 9000']], shows: 'Tax: 0' }, { swap: [['income = 50000', 'income = 25000']], shows: 'Tax: 3000' }, { swap: [['income = 50000', 'income = 40000']], shows: 'Tax: 6000' }],
    }),
    inMain('expert', 'What kind of triangle?', {
      prompt: 'Show what kind of triangle the three sides make: `all equal`, `two equal`, `all different`, or `no triangle` if one side is as long as the other two together, or longer.',
      given: rust`let a = 5;
let b = 5;
let c = 8;`,
      add: rust`if a >= b + c || b >= a + c || c >= a + b {
    println!("no triangle");
} else if a == b && b == c {
    println!("all equal");
} else if a == b || b == c || a == c {
    println!("two equal");
} else {
    println!("all different");
}`,
      hint: 'Ask for `no triangle` first, then for the strictest one, `all equal`.',
      shows: 'two equal',
      again: [{ swap: [['c = 8', 'c = 10']], shows: 'no triangle' }, { swap: [['c = 8', 'c = 5']], shows: 'all equal' }, { swap: [['a = 5', 'a = 4']], shows: 'all different' }, { swap: [['a = 5', 'a = 8']], shows: 'two equal' }],
    }),
  ],
  questions: [
    mc('How many parts of an `if … else if … else` chain run?', ['Exactly one', 'All whose condition is true', 'At most two', 'None or one'], 0, 'With an `else` at the end, there is always one.'),
    mc('`n` is 15. What does this show?\n```\nif n > 5 {\n    println!("A");\n} else if n > 10 {\n    println!("B");\n}\n```', ['A', 'B', 'A and B', 'Nothing'], 0, 'The first true condition wins.', gives('A', rust`let n = 15;
if n > 5 {
    println!("A");
} else if n > 10 {
    println!("B");
}`)),
    mc('`n` is 15. What does this show?\n```\nif n > 5 {\n    println!("A");\n}\nif n > 10 {\n    println!("B");\n}\n```', ['A and B', 'Only A', 'Only B', 'Nothing'], 0, 'These are two separate `if`s, and both are asked.', gives('A\nB', rust`let n = 15;
if n > 5 {
    println!("A");
}
if n > 10 {
    println!("B");
}`)),
    mc('`n` is 0. What does this show?\n```\nif n < 0 {\n    println!("A");\n} else if n > 0 {\n    println!("B");\n}\n```', ['Nothing', 'A', 'B', 'An error'], 0, 'No condition is true, and there is no `else`.', gives('', rust`let n = 0;
if n < 0 {
    println!("A");
} else if n > 0 {
    println!("B");
}`)),
    mc('You ask for 50, 70 and 90 points or more. Which condition must come first?', ['points >= 90', 'points >= 50', 'points >= 70', 'The order doesn\'t matter'], 0, 'With `points >= 50` first, 95 points would already stop there.'),
    mc('When does `let x = if … else if …` need an `else`?', ['Always, because there must be a value', 'Never', 'Only with numbers', 'Only with more than two parts'], 0, 'If no condition were true, `x` would have no value.', fails('E0317', rust`let n = 3;
let x = if n > 5 { 1 } else if n > 4 { 2 };`)),
    mc('After `if n < 10 { … } else if n < 20 { … }`: which numbers get to the second part?', ['10 to 19', '0 to 19', '11 to 20', 'All below 20'], 0, 'Those below 10 have already been caught.'),
    mc('How do you write "otherwise, if" in Rust?', ['else if', 'elif', 'elseif', 'otherwise if'], 0, 'Two words, and then the next condition.'),
    qShort('How many `else if` may a chain have? Write "one" or "many".', 'many', 'As many as you need. For long chains, there is `match`, which comes soon.'),
  ],
})
