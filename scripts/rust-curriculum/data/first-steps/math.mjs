// First steps: Maths and characters. Lesson, Try-it snippets, challenges and quiz.
import { example, fails, gives, inMain, makeTopic, mc, program, qShort, rust, snippet, STD, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'math',
  title: 'Maths and characters',
  paragraphs: [
    `Numbers in Rust can do a lot by themselves. As with text, you write a point and then what you want:\n\n${example(rust`let area: f64 = 50.0;
println!("{:.2}", area.sqrt());
println!("{}", area.max(80.0));
println!("{}", area.powi(2));`)}`,
    'Here are the most useful ones for decimal numbers:\n\n| Code | Gives |\n| --- | --- |\n| `x.sqrt()` | the square root |\n| `x.powi(3)` | x times x times x |\n| `x.round()` | rounded to a whole number |\n| `x.floor()`, `x.ceil()` | the next whole number below, or above |\n| `x.abs()` | without a minus sign |\n| `x.min(y)`, `x.max(y)` | the smaller, or the larger of two |',
    'Whole numbers have `abs`, `min`, `max` and `pow` as well.',
    `For these, Rust must know exactly which type a number has. So write it down where you make the variable: \`let area: f64 = 50.0;\`. The number pi is waiting in the library:\n\n${example(rust`let pi = std::f64::consts::PI;
println!("{pi:.4}");`)}`,
    `A single character has the type \`char\` and stands in **single** quotes. Behind each one is a number, and the letters follow one after the other:\n\n${example(rust`let letter = 'a';
println!("{}", letter as u32);
println!("{}", (b'a' + 1) as char);`)}`,
    '`b\'a\'` is the number of the letter `a` as a `u8`. And `as char` turns a `u8` back into a character.',
    `Characters can do something, too:\n\n${example(rust`println!("{}", 'x'.to_ascii_uppercase());
println!("{}", '7'.is_ascii_digit());
println!("{}", '7'.to_digit(10).unwrap() + 1);`)}\n\nThe 10 in \`to_digit(10)\` stands for our usual digits 0 to 9. The \`unwrap\` is there because the character might not be a digit.`,
  ],
  sandboxCode: program(rust`let side: f64 = 7.0;
println!("Area: {}", side.powi(2));
println!("Diagonal: {:.2}", (2.0 * side.powi(2)).sqrt());`),
  sandboxSnippets: [
    snippet('Three ways to round', program(rust`let x: f64 = 2.4;
println!("{} {} {}", x.round(), x.floor(), x.ceil());`)),
    snippet('Smaller and larger', program(rust`let a: i32 = 12;
let b: i32 = 7;
println!("{} {}", a.min(b), a.max(b));`)),
    snippet('The next letter', program(rust`let letter = 'm';
let next = (letter as u8 + 1) as char;
println!("{letter} {next}");`)),
    snippet('Which type?', program(rust`// Shows an error: write the type down: let x: f64 = 9.0;
let x = 9.0;
println!("{}", x.sqrt());`)),
  ],
  readMore: STD('primitive.f64', 'Rust reference: f64'),
  challenges: [
    inMain('easy', 'The side of a square', {
      prompt: 'A square has an area of 144 square metres. Show how long its side is: `Side: 12 m`.',
      given: rust`let area: f64 = 144.0;`,
      add: rust`println!("Side: {} m", area.sqrt());`,
      hint: '`area.sqrt()` is the square root.',
      shows: 'Side: 12 m',
      again: { swap: [['area: f64 = 144.0', 'area: f64 = 2.25']], shows: 'Side: 1.5 m' },
    }),
    inMain('easy', 'How far apart?', {
      prompt: 'Show how many floors there are between the two people, never below 0: `9 floors`.',
      given: rust`let ana: i32 = -2;
let ben: i32 = 7;`,
      add: rust`println!("{} floors", (ana - ben).abs());`,
      hint: 'Take the difference in brackets, and `abs()` of it.',
      shows: '9 floors',
      again: { swap: [['ana: i32 = -2', 'ana: i32 = 12']], shows: '5 floors' },
    }),
    inMain('easy', 'Best and worst', {
      prompt: 'Show the largest and the smallest of the three results: `Best: 31, worst: 12`.',
      given: rust`let a: i32 = 12;
let b: i32 = 31;
let c: i32 = 25;`,
      add: rust`println!("Best: {}, worst: {}", a.max(b).max(c), a.min(b).min(c));`,
      hint: 'The larger one of the first two, and then of that and the third: `a.max(b).max(c)`.',
      shows: 'Best: 31, worst: 12',
      again: { swap: [['c: i32 = 25', 'c: i32 = 99'], ['a: i32 = 12', 'a: i32 = 40']], shows: 'Best: 99, worst: 31' },
    }),
    inMain('medium', 'Enough paint', {
      prompt: 'One can is enough for 12 square metres. Show how many cans you have to buy, as a whole number: `4 cans`.',
      given: rust`let wall: f64 = 38.5;`,
      add: rust`println!("{} cans", (wall / 12.0).ceil());`,
      hint: '`38.5 / 12.0` is about 3.2. Go to the next whole number above: `ceil`.',
      shows: '4 cans',
      again: { swap: [['wall: f64 = 38.5', 'wall: f64 = 24.0']], shows: '2 cans' },
    }),
    inMain('medium', 'A round pool', {
      prompt: 'Show the area of a round pool with two decimals: pi times radius times radius. `Area: 28.27`',
      given: rust`let radius: f64 = 3.0;`,
      add: rust`println!("Area: {:.2}", std::f64::consts::PI * radius.powi(2));`,
      hint: 'Pi is `std::f64::consts::PI`, and `radius.powi(2)` is the radius times itself.',
      shows: 'Area: 28.27',
      again: { swap: [['radius: f64 = 3.0', 'radius: f64 = 12.0']], shows: 'Area: 452.39' },
    }),
    inMain('medium', 'From digit to number', {
      prompt: 'The digit is a character. Turn it into a number, and show what it is times 3: `7 times 3 is 21`.',
      given: rust`let digit = '7';`,
      add: rust`println!("{digit} times 3 is {}", digit.to_digit(10).unwrap() * 3);`,
      hint: '`digit.to_digit(10).unwrap()` is the number.',
      shows: '7 times 3 is 21',
      again: { swap: [["'7'", "'4'"]], shows: '4 times 3 is 12' },
    }),
    inMain('hard', 'Name with a capital', {
      prompt: 'Somebody typed the name in small letters. Show it with a capital letter in front: `Maria`. There are only letters from a to z.',
      given: rust`let name = "maria";`,
      add: rust`let first = name.chars().nth(0).unwrap().to_ascii_uppercase();
println!("{first}{}", &name[1..]);`,
      hint: 'The first character with `chars().nth(0).unwrap()`, made large with `to_ascii_uppercase()`. The rest is `&name[1..]`.',
      shows: 'Maria',
      again: { swap: [['"maria"', '"ben"']], shows: 'Ben' },
    }),
    inMain('hard', 'Straight across the field', {
      prompt: 'You can walk along two sides of a field, or straight across. The way across is the square root of `a` times `a` plus `b` times `b`. Show it, and how much shorter it is: `100 m, 40 m shorter`.',
      given: rust`let a: f64 = 60.0;
let b: f64 = 80.0;`,
      add: rust`let across = (a.powi(2) + b.powi(2)).sqrt();
println!("{across} m, {} m shorter", a + b - across);`,
      hint: 'Put the sum in brackets, and take `sqrt()` of all of it.',
      shows: '100 m, 40 m shorter',
      again: { swap: [['a: f64 = 60.0', 'a: f64 = 5.0'], ['b: f64 = 80.0', 'b: f64 = 12.0']], shows: '13 m, 4 m shorter' },
    }),
    inMain('expert', 'Round to 5 cents', {
      prompt: 'In some countries, shops round to 5 cents. Show the rounded price with two decimals. 7.23 becomes `7.25`.',
      given: rust`let price: f64 = 7.23;`,
      add: rust`println!("{:.2}", (price * 20.0).round() / 20.0);`,
      hint: 'There are 20 times 5 cents in one euro. Count those, round, and turn them back.',
      shows: '7.25',
      again: { swap: [['price: f64 = 7.23', 'price: f64 = 3.02']], shows: '3.00' },
    }),
    inMain('expert', 'A secret letter', {
      prompt: 'Replace the letter by the one 3 places further on. After `z` it goes on with `a`, so `y` becomes `b`. There are only small letters from a to z.',
      given: rust`let letter = 'y';`,
      add: rust`let place = letter as u8 - b'a';
println!("{}", (b'a' + (place + 3) % 26) as char);`,
      hint: 'First the place in the alphabet, from 0 to 25: `letter as u8 - b\'a\'`. Then `% 26` jumps back to the beginning.',
      shows: 'b',
      again: [
        { swap: [["'y'", "'a'"]], shows: 'd' },
        { swap: [["'y'", "'w'"]], shows: 'z' },
      ],
      tests: [['Uses % to jump back', uses('%')]],
    }),
  ],
  questions: [
    mc('What does `9.0_f64.sqrt()` give?', ['3', '81', '4.5', '18'], 0, '3 times 3 is 9.', gives('3', rust`println!("{}", 9.0_f64.sqrt());`)),
    mc('What does `4.1_f64.ceil()` give?', ['5', '4', '4.1', '41'], 0, '`ceil` goes to the next whole number above.', gives('5', rust`println!("{}", 4.1_f64.ceil());`)),
    mc('What does `4.9_f64.floor()` give?', ['4', '5', '4.9', '0'], 0, '`floor` goes to the next whole number below.', gives('4', rust`println!("{}", 4.9_f64.floor());`)),
    mc('What does `(3 - 10_i32).abs()` give?', ['7', '-7', '13', '30'], 0, 'The difference without its minus sign.', gives('7', rust`println!("{}", (3 - 10_i32).abs());`)),
    mc('How do you write a single character?', ['\'a\'', '"a"', 'char(a)', '(a)'], 0, 'Double quotes make a text, even if there is only one letter in it.', fails('E0308', rust`let c: char = "a";
println!("{c}");`)),
    mc('What does `(b\'c\' + 2) as char` give?', ['e', 'c2', 'd', '101'], 0, 'The letters follow one after the other: c, d, e.', gives('e', rust`println!("{}", (b'c' + 2) as char);`)),
    mc('What does `2_i32.pow(5)` give?', ['32', '10', '25', '7'], 0, '2 times 2 times 2 times 2 times 2.', gives('32', rust`println!("{}", 2_i32.pow(5));`)),
    mc('Why is `let x = 9.0;` followed by `x.sqrt()` an error?', ['Rust must know the exact type first', '9 has no square root', 'sqrt needs a whole number', 'mut is missing'], 0, 'Write `let x: f64 = 9.0;`.', fails('E0689', rust`let x = 9.0;
println!("{}", x.sqrt());`)),
    qShort('What does `5.max(8)` give, if both are of type i32?', '8', 'The larger of the two.', gives('8', rust`println!("{}", 5_i32.max(8));`)),
  ],
})
