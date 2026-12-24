// Decisions and loops: if and else. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'if_else',
  title: 'if and else',
  paragraphs: [
    'So far, every line of your programs was run. With `if`, a part runs only when a condition is true. With `else`, you say what happens otherwise.',
    example(rust`let battery = 12;
if battery < 20 {
    println!("Please charge me");
} else {
    println!("All fine");
}
println!("This line always runs");`),
    'The condition needs no round brackets, but the curly ones must always be there, even around a single line.',
    'The condition must be a `bool`. Some languages take any number as true or false, but Rust doesn\'t: `if battery` isn\'t compiled, `if battery > 0` is.',
    `In Rust, an \`if\` can also **give a value**. The last line of each part, without a semicolon, is the result:\n\n${example(rust`let age = 9;
let price = if age < 12 { 5 } else { 8 };
println!("{price} euros");`)}`,
    'Both parts must then give the same type, and the `else` can\'t be missing. Notice the semicolon at the very end: it ends the `let`.',
    'What you make inside `{ }` is only known there. If you need it afterwards, make the variable before the `if`, or let the `if` give the value.',
  ],
  sandboxCode: program(rust`let temperature = 31;
if temperature > 30 {
    println!("Time for ice cream");
} else {
    println!("Time for tea");
}`),
  sandboxSnippets: [
    snippet('Only an if', program(rust`let stock = 2;
if stock < 5 {
    println!("Order more");
}
println!("Stock: {stock}");`)),
    snippet('Gives a value', program(rust`let hour = 15;
let greeting = if hour < 12 { "Good morning" } else { "Good day" };
println!("{greeting}");`)),
    snippet('Not a bool', program(rust`// Shows an error: a number is neither true nor false.
let n = 3;
if n {
    println!("yes");
}`)),
    snippet('Known only inside', program(rust`// Shows an error: text is only known between its brackets.
if true {
    let text = "hello";
}
println!("{text}");`)),
  ],
  readMore: BOOK('ch03-05-control-flow', 'The Rust Book: Control Flow'),
  challenges: [
    inMain('easy', 'Low battery', {
      prompt: 'If the battery is below 20, show `Charge me`. Show nothing otherwise.',
      given: rust`let battery = 15;`,
      add: rust`if battery < 20 {
    println!("Charge me");
}`,
      hint: '`if battery < 20 { … }`, and no `else`.',
      shows: 'Charge me',
      again: [{ swap: [['battery = 15', 'battery = 20']], shows: '' }, { swap: [['battery = 15', 'battery = 19']], shows: 'Charge me' }],
    }),
    inMain('easy', 'Even or odd', {
      prompt: 'Show `even` or `odd`, depending on the number.',
      given: rust`let number = 7;`,
      add: rust`if number % 2 == 0 {
    println!("even");
} else {
    println!("odd");
}`,
      hint: 'An even number has no rest: `number % 2 == 0`.',
      shows: 'odd',
      again: { swap: [['number = 7', 'number = 48']], shows: 'even' },
    }),
    inMain('easy', 'The larger one', {
      prompt: 'Show the larger one of the two numbers. If both are the same, show that number.',
      given: rust`let a = 17;
let b = 42;`,
      add: rust`if a > b {
    println!("{a}");
} else {
    println!("{b}");
}`,
      hint: 'If `a > b`, show `a`, otherwise `b`.',
      shows: '42',
      again: [{ swap: [['a = 17', 'a = 99']], shows: '99' }, { swap: [['a = 17', 'a = 42']], shows: '42' }],
    }),
    inMain('medium', 'A number isn\'t true', {
      prompt: 'Rust refuses this condition. Repair it: if there are any messages, show how many, and otherwise `No messages`.',
      starter: rust`let messages = 3;
if messages {
    println!("{messages} messages");
} else {
    println!("No messages");
}`,
      answer: rust`let messages = 3;
if messages > 0 {
    println!("{messages} messages");
} else {
    println!("No messages");
}`,
      hint: 'Compare: `if messages > 0`.',
      shows: '3 messages',
      again: { swap: [['messages = 3', 'messages = 0']], shows: 'No messages' },
    }),
    inMain('medium', 'One apple, two apples', {
      prompt: 'Show `1 apple`, but `2 apples`. Zero counts like many: `0 apples`. Let the `if` give the word.',
      given: rust`let count = 2;`,
      add: rust`let word = if count == 1 { "apple" } else { "apples" };
println!("{count} {word}");`,
      hint: '`let word = if count == 1 { "apple" } else { "apples" };`',
      shows: '2 apples',
      again: [{ swap: [['count = 2', 'count = 1']], shows: '1 apple' }, { swap: [['count = 2', 'count = 0']], shows: '0 apples' }],
    }),
    inMain('medium', 'Known too late', {
      prompt: 'The variable `price` isn\'t known in the last line. Repair the program, so that it shows `Price: 5`.',
      starter: rust`let age = 9;
if age < 12 {
    let price = 5;
} else {
    let price = 8;
}
println!("Price: {price}");`,
      answer: rust`let age = 9;
let price = if age < 12 { 5 } else { 8 };
println!("Price: {price}");`,
      hint: 'Let the `if` give the value: `let price = if … { 5 } else { 8 };`.',
      shows: 'Price: 5',
      again: { swap: [['age = 9', 'age = 12']], shows: 'Price: 8' },
    }),
    inMain('hard', 'Discount', {
      prompt: 'From 100 euros on, you get 10% off. Show what is to pay, with two decimals: `To pay: 108.00`.',
      given: rust`let amount = 120.0;`,
      add: rust`let to_pay = if amount >= 100.0 { amount * 0.9 } else { amount };
println!("To pay: {to_pay:.2}");`,
      hint: '10% off means times 0.9. Both parts must give a decimal number.',
      shows: 'To pay: 108.00',
      again: [{ swap: [['amount = 120.0', 'amount = 99.5']], shows: 'To pay: 99.50' }, { swap: [['amount = 120.0', 'amount = 100.0']], shows: 'To pay: 90.00' }],
    }),
    inMain('hard', 'In order', {
      prompt: 'Show the two numbers with the smaller one first: `17 42`. Swap them in an `if`, when they stand the wrong way round, and use a single `println!`.',
      given: rust`let mut a = 42;
let mut b = 17;`,
      add: rust`if a > b {
    let old_a = a;
    a = b;
    b = old_a;
}
println!("{a} {b}");`,
      hint: 'Swap only if `a > b`. After that, `a` is always the smaller one.',
      shows: '17 42',
      again: [{ swap: [['a = 42', 'a = 3']], shows: '3 17' }, { swap: [['a = 42', 'a = 100'], ['b = 17', 'b = -5']], shows: '-5 100' }],
      tests: [['Uses println! once', matches('^(?:(?!println)[\\s\\S])*println!(?:(?!println)[\\s\\S])*$')]],
    }),
    inMain('expert', 'Safe dividing', {
      prompt: 'Read two whole numbers, one in each line. Show the first divided by the second with two decimals, such as `2.50`. If the second is 0, show `Can\'t divide by 0`.',
      headers: ['std::io'],
      add: rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();
let a: i32 = line.trim().parse().unwrap();
line.clear();
io::stdin().read_line(&mut line).unwrap();
let b: i32 = line.trim().parse().unwrap();
if b == 0 {
    println!("Can't divide by 0");
} else {
    println!("{:.2}", a as f64 / b as f64);
}`,
      hint: 'Ask for `b == 0` first. In the `else`, turn both into an `f64`.',
      input: '5\n2\n',
      shows: '2.50',
      again: [{ input: '7\n0\n', shows: 'Can\'t divide by 0' }, { input: '0\n4\n', shows: '0.00' }],
    }),
    inMain('expert', 'Overtime', {
      prompt: 'Up to 40 hours are paid with 15 euros each. Every hour above that gets 22. Show the pay for the week: `Pay: 710`.',
      given: rust`let hours = 45;`,
      add: rust`let pay = if hours > 40 { 40 * 15 + (hours - 40) * 22 } else { hours * 15 };
println!("Pay: {pay}");`,
      hint: 'With 45 hours, 40 are paid normally, and only 5 with 22 euros.',
      shows: 'Pay: 710',
      again: [{ swap: [['hours = 45', 'hours = 40']], shows: 'Pay: 600' }, { swap: [['hours = 45', 'hours = 12']], shows: 'Pay: 180' }],
    }),
  ],
  questions: [
    mc('What does this show?\n```\nlet n = 5;\nif n > 5 {\n    println!("A");\n} else {\n    println!("B");\n}\n```', ['B', 'A', 'A and B', 'Nothing'], 0, '5 isn\'t greater than 5.', gives('B', rust`let n = 5;
if n > 5 {
    println!("A");
} else {
    println!("B");
}`)),
    mc('Which condition does Rust accept, if `n` is an `i32`?', ['if n != 0 { … }', 'if n { … }', 'if (n) { … }', 'if n = 1 { … }'], 0, 'The condition must be a `bool`.', fails('E0308', rust`let n = 1;
if n {
    println!("a");
}`)),
    mc('What does this show?\n```\nlet x = if 3 > 2 { 10 } else { 20 };\nprintln!("{x}");\n```', ['10', '20', 'true', 'An error'], 0, 'The `if` gives the value of the part that runs.', gives('10', rust`let x = if 3 > 2 { 10 } else { 20 };
println!("{x}");`)),
    mc('Why is `let x = if a { 1 } else { "one" };` an error?', ['Both parts must give the same type', 'An if can\'t give a value', 'The semicolon is wrong', 'a can\'t be a condition'], 0, 'Otherwise nobody would know which type `x` has.', fails('E0308', rust`let a = true;
let x = if a { 1 } else { "one" };`)),
    mc('May you leave out the curly brackets around a single line?', ['No, never', 'Yes, always', 'Only after else', 'Only if the line is short'], 0, 'That prevents a mistake that is common in C.', fails('expected `{`', rust`if true println!("a");`)),
    mc('When can the `else` be left out?', ['When the if doesn\'t give a value', 'Never', 'Always', 'Only at the end of the program'], 0, 'With `let x = if …`, there must be a value in any case.', fails('E0317', rust`let x = if 2 > 1 { 5 };`)),
    mc('Where is a variable known that you make inside `{ }`?', ['Only between these brackets', 'In the whole program', 'From there to the end', 'Only in its own line'], 0, 'It ends at the closing bracket.', fails('E0425', rust`{
    let a = 1;
}
println!("{a}");`)),
    mc('What does this show?\n```\nlet mut n = 1;\nif n == 1 {\n    n = 2;\n}\nif n == 2 {\n    n = 3;\n}\nprintln!("{n}");\n```', ['3', '2', '1', 'An error'], 0, 'The second `if` is asked after the first one has changed `n`.', gives('3', rust`let mut n = 1;
if n == 1 {
    n = 2;
}
if n == 2 {
    n = 3;
}
println!("{n}");`)),
    qShort('Which word begins the part that runs when the condition is false?', 'else', 'It always belongs to the `if` before it.'),
  ],
})
