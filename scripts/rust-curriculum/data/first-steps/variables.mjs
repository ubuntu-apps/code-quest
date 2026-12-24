// First steps: Variables and numbers. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, fnTask, gives, inMain, makeTopic, mc, qShort, rust, snippet, program, programWith } from '../_builders.mjs'

export default makeTopic({
  id: 'variables',
  title: 'Variables and numbers',
  paragraphs: [
    `\`let\` makes a variable. Its name can stand right inside the \`{}\`:\n\n${example('let name = "Ann";\nlet age = 12;\nprintln!("{name} is {age}");')}`,
    `A variable **stays as it is**, unless you allow it to change with \`mut\` (for "mutable"):\n\n${example('let mut points = 10;\npoints = points + 5;\npoints += 1;\nprintln!("{points}");')}\n\nThat may seem strict. But whoever reads \`let points\` knows at once that it will never change.`,
    'Every value has a **type**. Rust mostly finds it out by itself, but you can write it down: `let age: u32 = 12;`. The most important ones:\n\n| Type | For |\n| --- | --- |\n| `i32` | whole numbers, up to about 2 billion, also below 0 |\n| `u32` | whole numbers from 0 |\n| `i64`, `u64` | very large ones |\n| `f64` | decimal numbers |\n| `bool` | `true` or `false` |\n| `char` | one character: `\'a\'` |',
    `Different types never mix by themselves. With \`as\`, you turn one number into another type:\n\n${example('let slices = 7;\nlet people = 2;\nprintln!("{}", slices / people);\nprintln!("{}", slices as f64 / people as f64);\nprintln!("{} left", slices % people);')}\n\nTwo whole numbers give a whole number again, and \`%\` the rest. After a colon, you say how many decimals you want to see: \`{price:.2}\`.`,
    `Rust also notices when a number no longer fits. Other languages quietly go on with a wrong one:\n\n${example('// Shows an error: a u8 ends at 255.\nlet mut level: u8 = 254;\nfor _ in 0..3 {\n    level += 1;\n}\nprintln!("{level}");')}`,
    'To read something typed in, make an empty text and let `read_line` fill it. `trim` takes away the line break, and `parse` makes a number of it. The `unwrap` says: "I am sure that this works." If it doesn\'t, the program stops.',
  ],
  sandboxCode: programWith(['std::io'], 'let mut line = String::new();\nio::stdin().read_line(&mut line).unwrap();\nlet n: i32 = line.trim().parse().unwrap();\nprintln!("{n} times 2 is {}", n * 2);'),
  sandboxSnippets: [
    snippet('Decimals', program('let price = 2.5;\nlet pieces = 3;\nprintln!("{:.2}", price * pieces as f64);')),
    snippet('Without mut', program('// Shows an error: points may not change.\nlet points = 10;\npoints = 20;\nprintln!("{points}");')),
  ],
  readMore: BOOK('ch03-01-variables-and-mutability', 'The Rust Book: Variables and Mutability'),
  challenges: [
    inMain('easy', 'Who is it?', {
      prompt: 'Show `Kim is 11 years old`, with the two variables.',
      given: 'let name = "Kim";\nlet age = 11;',
      add: 'println!("{name} is {age} years old");',
      hint: 'The names of the variables go between the curly brackets.',
      shows: 'Kim is 11 years old',
      again: { swap: [['"Kim"', '"Lea"'], ['11', '9']], shows: 'Lea is 9 years old' },
    }),
    inMain('easy', 'It should change', {
      prompt: 'Rust refuses this program. Change one word, so that it shows `Points: 25`.',
      starter: 'let points = 10;\npoints += 15;\nprintln!("Points: {points}");',
      answer: 'let mut points = 10;\npoints += 15;\nprintln!("Points: {points}");',
      hint: 'Allow the variable to change where it is made.',
      shows: 'Points: 25',
      again: { swap: [['10', '1']], shows: 'Points: 16' },
    }),
    inMain('medium', 'Hours and minutes', {
      prompt: 'Turn the minutes into hours and minutes: `135 minutes are 2 h 15 min`.',
      given: 'let minutes = 135;',
      add: 'println!("{minutes} minutes are {} h {} min", minutes / 60, minutes % 60);',
      hint: '`/` gives the whole hours, and `%` the rest.',
      shows: '135 minutes are 2 h 15 min',
      again: { swap: [['135', '59']], shows: '59 minutes are 0 h 59 min' },
    }),
    inMain('medium', 'The average', {
      prompt: 'Show the average of the three numbers with two decimals, such as `Average: 7.33`.',
      given: 'let (a, b, c) = (7, 8, 7);',
      add: 'let average = (a + b + c) as f64 / 3.0;\nprintln!("Average: {average:.2}");',
      hint: 'Turn the sum into an `f64` before you divide, and divide by `3.0`.',
      shows: 'Average: 7.33',
      again: { swap: [['(7, 8, 7)', '(1, 1, 2)']], shows: 'Average: 1.33' },
    }),
    inMain('hard', 'The change', {
      prompt: 'Read two numbers, one in each line: a price in cents, and how many cents somebody gives. Show the change in euros, such as `Change: 7.65`, always with two decimals.',
      headers: ['std::io'],
      starter: 'let mut line = String::new();\nio::stdin().read_line(&mut line).unwrap();\nlet price: i32 = line.trim().parse().unwrap();\n',
      answer: 'let mut line = String::new();\nio::stdin().read_line(&mut line).unwrap();\nlet price: i32 = line.trim().parse().unwrap();\nlet mut line = String::new();\nio::stdin().read_line(&mut line).unwrap();\nlet given: i32 = line.trim().parse().unwrap();\nprintln!("Change: {:.2}", (given - price) as f64 / 100.0);',
      hint: 'Read the second line just like the first, into a new empty text. 100 cents are one euro.',
      input: '235\n1000\n',
      shows: 'Change: 7.65',
      again: { input: '500\n500\n', shows: 'Change: 0.00' },
    }),
    fnTask('expert', 'Never below zero', {
      prompt: 'Lives in a game are a `u32`, which can\'t go below 0. Write `hit(lives, damage)`, which returns the lives that are left, and 0 if the damage is greater. Rust stops the program if you simply subtract too much.',
      write: rust`fn hit(lives: u32, damage: u32) -> u32 {
    if damage > lives {
        0
    } else {
        lives - damage
    }
}`,
      main: 'println!("{} {}", hit(10, 3), hit(2, 3));',
      hint: 'A function gives back its last value, without a semicolon. Compare first. Or look up `saturating_sub`.',
      shows: '7 0',
      calls: [['hit(5, 5)', 0], ['hit(0, 1)', 0], ['hit(9, 0)', 9]],
    }),
  ],
  questions: [
    mc('What does `mut` do?', ['It allows the variable to change', 'It makes the variable silent', 'It makes a number negative', 'It deletes the variable'], 0, 'Without it, Rust refuses to give the variable another value.', fails('E0384', 'let x = 1;\nprintln!("{x}");\nx = 2;\nprintln!("{x}");')),
    mc('What does `7 / 2` give?', ['3', '3.5', '4', '1'], 0, 'Two whole numbers give a whole number, and the rest is dropped.', gives('3', 'println!("{}", 7 / 2);')),
    mc('What does `7 % 2` give?', ['1', '3', '0.5', '14'], 0, 'It is the rest: 7 is 3 times 2 and 1.', gives('1', 'println!("{}", 7 % 2);')),
    mc('Which type is for decimal numbers?', ['f64', 'i32', 'u32', 'char'], 0, 'The f stands for "floating point".', gives('2.5', 'let x: f64 = 2.5;\nprintln!("{x}");')),
    mc('What happens with `2 * 1.5`?', ['It isn\'t compiled: the types are different', 'It gives 3', 'It gives 2', 'It gives 3.0'], 0, 'Write `2.0 * 1.5`, or turn a variable around with `as f64`.', fails('E0277', 'println!("{}", 2 * 1.5);')),
    qShort('Which word makes a variable?', 'let', '`let age = 12;`'),
  ],
})
