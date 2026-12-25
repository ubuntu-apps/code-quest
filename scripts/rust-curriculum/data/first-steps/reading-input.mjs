// First steps: Reading input. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, exampleWith, fails, inMain, makeTopic, mc, programWith, qShort, rust, snippet, uses } from '../_builders.mjs'

const IO = ['std::io']
const READ = rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();`

export default makeTopic({
  id: 'reading_input',
  title: 'Reading input',
  paragraphs: [
    `To read something typed in, make an empty \`String\` and let \`read_line\` fill it:\n\n${exampleWith(IO, rust`let mut name = String::new();
io::stdin().read_line(&mut name).unwrap();
println!("Hello, {}!", name.trim());`)}`,
    'On CodeQuest you type the input into the **Input** box before you run the program. In a challenge it is already filled in.',
    '`use std::io;` at the top brings in the tools for input. `&mut name` lets `read_line` change your variable. You will learn more about that `&` later.',
    'Reading can fail, for example when a file is broken. `unwrap()` says: "I am sure that this works." If it doesn\'t, the program stops with a message.',
    '`read_line` also puts the line break into your text. `trim()` takes it away, together with spaces at both ends.',
    `What you read is always text. \`parse\` makes a number of it, and the type of the variable says which kind. It can fail too, so it needs an \`unwrap()\`:\n\n${exampleWith(IO, rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();
let age: i32 = line.trim().parse().unwrap();
println!("Next year you will be {}", age + 1);`)}`,
    `Two things in one line? \`split_once(' ')\` cuts the text at the first space and gives you both parts:\n\n${example(rust`let line = "Ana Rome\n";
let (name, town) = line.trim().split_once(' ').unwrap();
println!("{name} lives in {town}");`)}`,
    'For the next line, make a new empty `String`, or empty the old one with `line.clear();`. `read_line` doesn\'t begin again, it **adds** to what is there.',
  ],
  sandboxCode: programWith(IO, rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();
let n: i32 = line.trim().parse().unwrap();
println!("{n} times 2 is {}", n * 2);`),
  sandboxSnippets: [
    snippet('A name', programWith(IO, rust`let mut name = String::new();
io::stdin().read_line(&mut name).unwrap();
let name = name.trim();
println!("Hello, {name}!");`)),
    snippet('Decimals', programWith(IO, rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();
let price: f64 = line.trim().parse().unwrap();
println!("Half of it is {:.2}", price / 2.0);`)),
    snippet('Not a number', programWith([], rust`// Shows an error: this text isn't a number.
let age: i32 = "twelve".parse().unwrap();
println!("{age}");`)),
    snippet('Without unwrap', programWith([], rust`// Shows an error: parse might fail, so it doesn't give a number directly.
let age: i32 = "12".parse();
println!("{age}");`)),
  ],
  readMore: BOOK('ch02-00-guessing-game-tutorial', 'The Rust Book: a guessing game'),
  challenges: [
    inMain('easy', 'Hello, you', {
      prompt: 'Read a name and greet it. For `Ana`, show `Hello, Ana!`',
      headers: IO,
      given: rust`let mut name = String::new();
io::stdin().read_line(&mut name).unwrap();`,
      add: rust`println!("Hello, {}!", name.trim());`,
      hint: 'The name is already read. `name.trim()` is the name without the line break.',
      input: 'Ana\n',
      shows: 'Hello, Ana!',
      again: { input: 'Omar\n', shows: 'Hello, Omar!' },
    }),
    inMain('easy', 'Twice as much', {
      prompt: 'Read a whole number and show its double. For `21`, show `42`.',
      headers: IO,
      given: READ,
      add: rust`let number: i32 = line.trim().parse().unwrap();
println!("{}", number * 2);`,
      hint: '`let number: i32 = line.trim().parse().unwrap();` makes a number of the line.',
      input: '21\n',
      shows: '42',
      again: { input: '-4\n', shows: '-8' },
    }),
    inMain('easy', 'Half price', {
      prompt: 'Read a price such as `9.90` and show half of it with two decimals: `4.95`.',
      headers: IO,
      given: READ,
      add: rust`let price: f64 = line.trim().parse().unwrap();
println!("{:.2}", price / 2.0);`,
      hint: 'This time the variable is an `f64`.',
      input: '9.90\n',
      shows: '4.95',
      again: { input: '25\n', shows: '12.50' },
    }),
    inMain('medium', 'Name and age', {
      prompt: 'Read a name, and in the next line an age. For `Ana` and `11`, show `Ana will be 12 next year.`',
      headers: IO,
      given: rust`let mut name = String::new();
io::stdin().read_line(&mut name).unwrap();`,
      add: rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();
let age: i32 = line.trim().parse().unwrap();
println!("{} will be {} next year.", name.trim(), age + 1);`,
      hint: 'Read the second line into a new empty `String`, and parse it.',
      input: 'Ana\n11\n',
      shows: 'Ana will be 12 next year.',
      again: { input: 'Ben\n39\n', shows: 'Ben will be 40 next year.' },
    }),
    inMain('medium', 'Read twice, wrong once', {
      prompt: 'This program should read two numbers and add them. For `12` and `30`, it should show `Sum: 42`, but it stops at the second one: `line` still holds the first. Add what is missing.',
      headers: IO,
      starter: rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();
let a: i32 = line.trim().parse().unwrap();
io::stdin().read_line(&mut line).unwrap();
let b: i32 = line.trim().parse().unwrap();
println!("Sum: {}", a + b);`,
      answer: rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();
let a: i32 = line.trim().parse().unwrap();
line.clear();
io::stdin().read_line(&mut line).unwrap();
let b: i32 = line.trim().parse().unwrap();
println!("Sum: {}", a + b);`,
      hint: 'Empty the text before you read again: `line.clear();`.',
      input: '12\n30\n',
      shows: 'Sum: 42',
      again: { input: '-5\n5\n', shows: 'Sum: 0' },
    }),
    inMain('medium', 'The area', {
      prompt: 'Read the width and the height, which stand in **one** line. For `6 4`, show `Area: 24`.',
      headers: IO,
      given: READ,
      add: rust`let (width, height) = line.trim().split_once(' ').unwrap();
let width: i32 = width.parse().unwrap();
let height: i32 = height.parse().unwrap();
println!("Area: {}", width * height);`,
      hint: '`let (width, height) = line.trim().split_once(\' \').unwrap();` gives two texts. Parse both.',
      input: '6 4\n',
      shows: 'Area: 24',
      again: { input: '15 3\n', shows: 'Area: 45' },
    }),
    inMain('hard', 'The change', {
      prompt: 'Read two numbers, one in each line: a price in cents, and how many cents somebody gives. Show the change in euros, always with two decimals, such as `Change: 7.65`.',
      headers: IO,
      given: rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();
let price: i32 = line.trim().parse().unwrap();`,
      add: rust`line.clear();
io::stdin().read_line(&mut line).unwrap();
let given: i32 = line.trim().parse().unwrap();
println!("Change: {:.2}", (given - price) as f64 / 100.0);`,
      hint: 'Read the second line just like the first. 100 cents are one euro.',
      input: '235\n1000\n',
      shows: 'Change: 7.65',
      again: { input: '500\n500\n', shows: 'Change: 0.00' },
    }),
    inMain('hard', 'Minutes since midnight', {
      prompt: 'Read a time such as `7:45` and show the minutes since midnight: `465`.',
      headers: IO,
      given: READ,
      add: rust`let (hour, minute) = line.trim().split_once(':').unwrap();
let hour: i32 = hour.parse().unwrap();
let minute: i32 = minute.parse().unwrap();
println!("{}", hour * 60 + minute);`,
      hint: '`split_once` can also cut at the colon: `split_once(\':\')`.',
      input: '7:45\n',
      shows: '465',
      again: { input: '23:05\n', shows: '1385' },
    }),
    inMain('expert', 'How long did it take?', {
      prompt: 'Read a start and an end time from two lines, such as `9:50` and `11:15`, and show how long it took: `1 h 25 min`. Both are on the same day.',
      headers: IO,
      add: rust`let mut start = String::new();
io::stdin().read_line(&mut start).unwrap();
let mut end = String::new();
io::stdin().read_line(&mut end).unwrap();
let (h1, m1) = start.trim().split_once(':').unwrap();
let (h2, m2) = end.trim().split_once(':').unwrap();
let (h1, m1): (i32, i32) = (h1.parse().unwrap(), m1.parse().unwrap());
let (h2, m2): (i32, i32) = (h2.parse().unwrap(), m2.parse().unwrap());
let minutes = (h2 * 60 + m2) - (h1 * 60 + m1);
println!("{} h {} min", minutes / 60, minutes % 60);`,
      hint: 'Turn both times into minutes, take the difference, and split it with `/ 60` and `% 60`.',
      input: '9:50\n11:15\n',
      shows: '1 h 25 min',
      again: { input: '0:05\n23:00\n', shows: '22 h 55 min' },
    }),
    inMain('expert', 'A calculation', {
      prompt: 'Read a sum such as `12 + 30` and show all of it with the result: `12 + 30 = 42`. The sign is always `+`, but there may be no spaces: `5+6` gives `5 + 6 = 11`.',
      headers: IO,
      given: READ,
      add: rust`let (a, b) = line.split_once('+').unwrap();
let a: i32 = a.trim().parse().unwrap();
let b: i32 = b.trim().parse().unwrap();
println!("{a} + {b} = {}", a + b);`,
      hint: 'Cut at the `+`, and `trim` both parts. Then it works with and without spaces.',
      input: '12 + 30\n',
      shows: '12 + 30 = 42',
      again: { input: '5+6\n', shows: '5 + 6 = 11' },
      tests: [['Uses split_once', uses('split_once')]],
    }),
  ],
  questions: [
    mc('What does `read_line` give you?', ['A text, with the line break at the end', 'A number', 'A text without the line break', 'One character'], 0, 'That is why `trim()` nearly always follows.'),
    mc('What does `trim()` do?', ['It takes away spaces and line breaks at both ends', 'It takes away all spaces', 'It makes the text shorter by one', 'It turns text into a number'], 0, 'Spaces in the middle stay.', { code: programWith([], rust`println!("[{}]", "  a b \n".trim());`), output: '[a b]' }),
    mc('How does `parse` know which kind of number you want?', ['From the type you write, such as `let n: i32`', 'It always makes an i32', 'It asks the user', 'From the first digit'], 0, 'Without a type, Rust asks you for one.', fails('type annotations needed', rust`let n = "5".parse().unwrap();
println!("{n}");`)),
    mc('What happens with `"abc".parse::<i32>().unwrap()`?', ['The program stops with a message', 'It gives 0', 'It gives 3', 'It isn\'t compiled'], 0, 'Whether a text is a number shows only when the program runs.', fails('InvalidDigit', rust`println!("{}", "abc".parse::<i32>().unwrap());`)),
    mc('What does `read_line` do if there is already text in the variable?', ['It adds the new line to it', 'It replaces it', 'It stops the program', 'It reads nothing'], 0, 'Use `line.clear();` or a new `String`.'),
    mc('What does this show?\n```\nlet (a, b) = "red-blue".split_once(\'-\').unwrap();\nprintln!("{b}");\n```', ['blue', 'red', '-blue', 'red-blue'], 0, 'The text is cut at the dash, and the dash itself is gone.', { code: programWith([], rust`let (a, b) = "red-blue".split_once('-').unwrap();
println!("{b}");`), output: 'blue' }),
    mc('Why does `read_line` need `&mut line`?', ['It has to change your variable', 'It makes reading faster', 'It is the name of the keyboard', 'Because line is a number'], 0, 'You lend it the variable, and it may change it.', fails('E0308', rust`let mut line = String::new();
std::io::stdin().read_line(line).unwrap();`)),
    mc('What does `unwrap()` say?', ['"I am sure that this works", and otherwise the program stops', '"Try it again"', '"Ignore any mistake"', '"Show the value"'], 0, 'Later you will learn better ways to deal with mistakes.'),
    qShort('Which word empties a String? `line.…();`', 'clear', 'The variable stays, and its text is empty.', { code: programWith([], rust`let mut line = String::from("abc");
line.clear();
println!("[{line}]");`), output: '[]' }),
  ],
})
