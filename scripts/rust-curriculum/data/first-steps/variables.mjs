// First steps: Variables. Lesson, Try-it snippets, challenges and quiz.
import { avoids, BOOK, example, fails, gives, inMain, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'variables',
  title: 'Variables',
  paragraphs: [
    `\`let\` makes a variable: a name for a value. The name can stand right inside the \`{}\`:\n\n${example(rust`let name = "Ann";
let age = 12;
println!("{name} is {age}");`)}`,
    'Only a name may stand there. A calculation still goes after the comma: `println!("{}", age + 1);`.',
    `A variable **stays as it is**, unless you allow it to change with \`mut\` (for "mutable"):\n\n${example(rust`let mut points = 10;
points = points + 5;
points += 1;
println!("{points}");`)}`,
    'That may seem strict. But whoever reads `let points` knows at once that it will never change. `points += 1` is short for `points = points + 1`.',
    `You can also use \`let\` again with the same name. That makes a **new** variable, which hides the old one:\n\n${example(rust`let price = 20;
let price = price - 5;
println!("{price}");`)}`,
    'Every value has a **type**, such as `i32` for whole numbers. Rust mostly finds it out by itself, but you can write it down: `let age: i32 = 12;`.',
    `For values that never change in the whole program, there is \`const\`. Its name has capital letters, and its type must always be there:\n\n${example(rust`const PLAYERS: i32 = 11;
println!("Two teams have {} players", 2 * PLAYERS);`)}`,
    'Names are written in small letters, with `_` between the words: `best_score`. They can\'t begin with a digit or have spaces in them.',
  ],
  sandboxCode: program(rust`let name = "Kim";
let mut points = 10;
println!("{name} has {points} points");
points += 5;
println!("Now {name} has {points}");`),
  sandboxSnippets: [
    snippet('Without mut', program(rust`// Shows an error: points may not change.
let points = 10;
points = 20;
println!("{points}");`)),
    snippet('The same name again', program(rust`let distance = 5;
let distance = distance * 2;
println!("{distance}");`)),
    snippet('With a type', program(rust`let floor: i32 = -2;
println!("The garage is on floor {floor}");`)),
    snippet('No value', program(rust`// Shows an error: age has no value yet.
let age: i32;
println!("{age}");`)),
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
      prompt: 'Rust refuses this program. Add one word, so that it shows `Points: 25`.',
      starter: 'let points = 10;\npoints += 15;\nprintln!("Points: {points}");',
      answer: 'let mut points = 10;\npoints += 15;\nprintln!("Points: {points}");',
      hint: 'Allow the variable to change where it is made.',
      shows: 'Points: 25',
      again: { swap: [['10', '1']], shows: 'Points: 16' },
    }),
    inMain('easy', 'Next year', {
      prompt: 'Show how old Kim will be next year: `Next year: 12`.',
      given: rust`let age = 11;`,
      add: rust`println!("Next year: {}", age + 1);`,
      hint: 'A calculation goes after the comma, not into the `{}`.',
      shows: 'Next year: 12',
      again: { swap: [['11', '40']], shows: 'Next year: 41' },
    }),
    inMain('medium', 'Before and after', {
      prompt: 'Show the level, make it 1 higher, and show it again:\n\n```text\nBefore: 3\nAfter: 4\n```',
      given: rust`let mut level = 3;`,
      add: rust`println!("Before: {level}");
level += 1;
println!("After: {level}");`,
      hint: 'The order of the lines matters. `level += 1;` stands between the two `println!`.',
      shows: 'Before: 3\nAfter: 4',
      again: { swap: [['level = 3', 'level = 99']], shows: 'Before: 99\nAfter: 100' },
    }),
    inMain('medium', 'The same name again', {
      prompt: 'Repair this program **without** `mut`, so that it shows `Double: 14`.',
      starter: rust`let width = 7;
width = width * 2;
println!("Double: {width}");`,
      answer: rust`let width = 7;
let width = width * 2;
println!("Double: {width}");`,
      hint: 'Make a new variable with the same name: put `let` in front.',
      shows: 'Double: 14',
      again: { swap: [['width = 7', 'width = 50']], shows: 'Double: 100' },
      tests: [['Works without mut', avoids('mut')]],
    }),
    inMain('medium', 'Keep the best', {
      prompt: 'A new round begins. Keep the points in a new variable called `best`, set `points` to 0, and show both: `Best: 80, points: 0`.',
      given: rust`let mut points = 80;`,
      add: rust`let best = points;
points = 0;
println!("Best: {best}, points: {points}");`,
      hint: 'First `let best = points;`, and only then change `points`.',
      shows: 'Best: 80, points: 0',
      again: { swap: [['points = 80', 'points = 315']], shows: 'Best: 315, points: 0' },
    }),
    inMain('hard', 'Swap two values', {
      prompt: 'Swap the values of `a` and `b`, and show them: `a = 8, b = 3`.',
      given: rust`let mut a = 3;
let mut b = 8;`,
      add: rust`let old_a = a;
a = b;
b = old_a;
println!("a = {a}, b = {b}");`,
      hint: 'After `a = b;` the old value of `a` would be lost. Keep it in a third variable first.',
      shows: 'a = 8, b = 3',
      again: { swap: [['a = 3', 'a = 100']], shows: 'a = 8, b = 100' },
    }),
    inMain('hard', 'A constant is missing something', {
      prompt: 'Repair the constant, and use it instead of a number in the `println!`, so that it shows `3 hours are 180 minutes`.',
      starter: rust`const MINUTES = 60;
let hours = 3;
println!("{hours} hours are {} minutes", hours);`,
      answer: rust`const MINUTES: i32 = 60;
let hours = 3;
println!("{hours} hours are {} minutes", hours * MINUTES);`,
      hint: 'A constant always needs its type: `const MINUTES: i32 = 60;`. Then multiply.',
      shows: '3 hours are 180 minutes',
      again: { swap: [['hours = 3', 'hours = 10'], ['= 60', '= 50']], shows: '10 hours are 500 minutes' },
    }),
    inMain('expert', 'Four mistakes with names', {
      prompt: 'Rust finds four mistakes here. Repair them so that it shows `6 apples for Ben`. Keep the variable names `apples` and `friend`.',
      starter: rust`let apples = 4;
let friend = Ben;
Apples += 2;
println!("{aples} apples for {friend}");`,
      answer: rust`let mut apples = 4;
let friend = "Ben";
apples += 2;
println!("{apples} apples for {friend}");`,
      hint: 'Look at the quotes, the capital letter and the spelling. And is `apples` allowed to change?',
      shows: '6 apples for Ben',
      again: { swap: [['apples = 4', 'apples = 10']], shows: '12 apples for Ben' },
    }),
    inMain('expert', 'Pass it round', {
      prompt: 'Three children pass on their cards. Ann gets the cards of Ben, Ben those of Cem, and Cem those of Ann. Show `Ann 5, Ben 9, Cem 2`.',
      given: rust`let mut ann = 2;
let mut ben = 5;
let mut cem = 9;`,
      add: rust`let old_ann = ann;
ann = ben;
ben = cem;
cem = old_ann;
println!("Ann {ann}, Ben {ben}, Cem {cem}");`,
      hint: 'Like swapping, with one more step. Whose value would be lost first?',
      shows: 'Ann 5, Ben 9, Cem 2',
      again: { swap: [['ann = 2', 'ann = 30'], ['cem = 9', 'cem = 7']], shows: 'Ann 5, Ben 7, Cem 30' },
    }),
  ],
  questions: [
    mc('What does `mut` do?', ['It allows the variable to change', 'It makes the variable silent', 'It makes a number negative', 'It deletes the variable'], 0, 'Without it, Rust refuses to give the variable another value.', fails('E0384', 'let x = 1;\nprintln!("{x}");\nx = 2;\nprintln!("{x}");')),
    mc('What does this show?\n```\nlet mut x = 5;\nx += 3;\nprintln!("{x}");\n```', ['8', '5', '3', '53'], 0, '`x += 3` is short for `x = x + 3`.', gives('8', rust`let mut x = 5;
x += 3;
println!("{x}");`)),
    mc('What does this show?\n```\nlet x = 2;\nlet x = x * 10;\nprintln!("{x}");\n```', ['20', '2', '10', 'An error, because mut is missing'], 0, 'The second `let` makes a new variable, so no `mut` is needed.', gives('20', rust`let x = 2;
let x = x * 10;
println!("{x}");`)),
    mc('What must a `const` always have?', ['A type', 'The word mut', 'A capital C', 'A text'], 0, 'For example `const PLAYERS: i32 = 11;`.', fails('missing type', rust`const PLAYERS = 11;
println!("{PLAYERS}");`)),
    mc('What does this show?\n```\nlet mut a = 1;\nlet b = a;\na = 7;\nprintln!("{b}");\n```', ['1', '7', '8', '0'], 0, '`b` got the value that `a` had at that moment.', gives('1', rust`let mut a = 1;
let b = a;
a = 7;
println!("{b}");`)),
    mc('Which name follows Rust\'s style?', ['best_score', 'BestScore', 'best score', '1st_score'], 0, 'Small letters, with `_` between the words.', gives('7', rust`let best_score = 7;
println!("{best_score}");`)),
    mc('What happens with `println!("{age + 1}");`?', ['It isn\'t compiled: only a name may stand there', 'It shows the age plus 1', 'It shows age + 1', 'It shows the age and a 1'], 0, 'Write `println!("{}", age + 1);`.', fails('invalid format string', rust`let age = 4;
println!("{age + 1}");`)),
    mc('What happens if you show a variable that has no value yet?', ['The program isn\'t compiled', 'It shows 0', 'It shows nothing', 'It shows a random number'], 0, 'Rust never lets you use a value that isn\'t there. In C, you could get anything.', fails('E0381', rust`let age: i32;
println!("{age}");`)),
    qShort('Which word makes a variable?', 'let', '`let age = 12;`'),
  ],
})
