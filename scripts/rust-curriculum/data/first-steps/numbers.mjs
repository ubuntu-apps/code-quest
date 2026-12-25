// First steps: Whole numbers. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, gives, inMain, makeTopic, mc, program, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'numbers',
  title: 'Whole numbers',
  paragraphs: [
    `If you divide two whole numbers, the result is a whole number again, and the rest is dropped. \`%\` gives you that rest:\n\n${example(rust`let sweets = 17;
let children = 5;
println!("Each gets {}", sweets / children);
println!("{} are left", sweets % children);`)}`,
    'Together they are very useful. 135 minutes are `135 / 60` = 2 hours and `135 % 60` = 15 minutes.',
    'There are several types for whole numbers. The letter says whether a number may be below 0, and the number how much room it has:\n\n| Type | From | To |\n| --- | --- | --- |\n| `u8` | 0 | 255 |\n| `u32` | 0 | about 4 billion |\n| `i32` | about -2 billion | about 2 billion |\n| `u64` | 0 | a number with 20 digits |\n| `i64` | the same below 0 | a number with 19 digits |',
    'If you don\'t say anything, Rust takes `i32`. In long numbers, `_` makes reading easier: `8_000_000`.',
    `Different types never mix by themselves. With \`as\`, you turn a number into another type:\n\n${example(rust`let people: u64 = 8_000_000_000;
let hands: i32 = 2;
println!("{}", people * hands as u64);`)}`,
    `What if a number no longer fits? Many languages quietly go on with a wrong one. Rust stops the program and tells you:\n\n${example(rust`// Shows an error: a u8 ends at 255.
let mut level: u8 = 254;
level += 1;
println!("{level}");
level += 1;
println!("{level}");`)}`,
    'It also stops if you divide by 0, or if a `u32` would go below 0.',
  ],
  sandboxCode: program(rust`let minutes = 135;
println!("{} h {} min", minutes / 60, minutes % 60);`),
  sandboxSnippets: [
    snippet('Even or odd?', program(rust`// The rest is 0 for even numbers and 1 for odd ones.
println!("{}", 36 % 2);
println!("{}", 37 % 2);`)),
    snippet('Below zero', program(rust`println!("{}", -7 / 2);
println!("{}", -7 % 2);`)),
    snippet('Two types', program(rust`// Shows an error: the types are different.
let a: i32 = 5;
let b: u64 = 7;
println!("{}", a + b);`)),
    snippet('The limits', program(rust`println!("{} to {}", i32::MIN, i32::MAX);
println!("{} to {}", u8::MIN, u8::MAX);`)),
  ],
  readMore: BOOK('ch03-02-data-types', 'The Rust Book: Data Types'),
  challenges: [
    inMain('easy', 'Full boxes', {
      prompt: '6 eggs go into a box. Show how many boxes get full: `Full boxes: 8`.',
      given: rust`let eggs = 50;`,
      add: rust`println!("Full boxes: {}", eggs / 6);`,
      hint: 'Dividing drops the rest, which is just what you need here.',
      shows: 'Full boxes: 8',
      again: { swap: [['eggs = 50', 'eggs = 5']], shows: 'Full boxes: 0' },
    }),
    inMain('easy', 'Eggs left over', {
      prompt: 'Again 6 eggs go into a box. Show how many are left over: `Left over: 2`.',
      given: rust`let eggs = 50;`,
      add: rust`println!("Left over: {}", eggs % 6);`,
      hint: 'The rest is `%`.',
      shows: 'Left over: 2',
      again: { swap: [['eggs = 50', 'eggs = 60']], shows: 'Left over: 0' },
    }),
    inMain('easy', 'The short way', {
      prompt: 'Make `coins` three times as large with `*=`, take away 4 with `-=`, and show it: `Coins: 14`.',
      given: rust`let mut coins = 6;`,
      add: rust`coins *= 3;
coins -= 4;
println!("Coins: {coins}");`,
      hint: '`*=` and `-=` work just like `+=`.',
      shows: 'Coins: 14',
      again: { swap: [['coins = 6', 'coins = 10']], shows: 'Coins: 26' },
      tests: [['Uses *=', uses('*=')], ['Uses -=', uses('-=')]],
    }),
    inMain('medium', 'Hours and minutes', {
      prompt: 'Turn the minutes into hours and minutes: `135 minutes are 2 h 15 min`.',
      given: 'let minutes = 135;',
      add: 'println!("{minutes} minutes are {} h {} min", minutes / 60, minutes % 60);',
      hint: '`/` gives the whole hours, and `%` the rest.',
      shows: '135 minutes are 2 h 15 min',
      again: { swap: [['135', '59']], shows: '59 minutes are 0 h 59 min' },
    }),
    inMain('medium', 'The last two digits', {
      prompt: 'Split the year into its first and its last two digits: `20 and 26`.',
      given: rust`let year = 2026;`,
      add: rust`println!("{} and {}", year / 100, year % 100);`,
      hint: 'Divide by 100, and take the rest.',
      shows: '20 and 26',
      again: { swap: [['2026', '1987']], shows: '19 and 87' },
    }),
    inMain('medium', 'Too large for its type', {
      prompt: 'The kilometre counter stops the program. Give it a type with enough room, so that it shows `Now: 270 km`.',
      starter: rust`let mut km: u8 = 250;
km += 20;
println!("Now: {km} km");`,
      answer: rust`let mut km: u32 = 250;
km += 20;
println!("Now: {km} km");`,
      hint: 'A `u8` ends at 255. A `u32` goes up to about 4 billion.',
      shows: 'Now: 270 km',
      again: { swap: [['= 250', '= 99_990']], shows: 'Now: 100010 km' },
    }),
    inMain('hard', 'Enough buses', {
      prompt: '40 people fit into a bus. Show how many buses are needed, so that everybody gets a seat: `Buses: 4`.',
      given: rust`let people = 125;`,
      add: rust`println!("Buses: {}", (people + 39) / 40);`,
      hint: '`125 / 40` is 3, and 5 people would have to stay. Add 39 before you divide.',
      shows: 'Buses: 4',
      again: [
        { swap: [['people = 125', 'people = 80']], shows: 'Buses: 2' },
        { swap: [['people = 125', 'people = 81']], shows: 'Buses: 3' },
      ],
    }),
    inMain('hard', 'Different types', {
      prompt: 'A town eats 3 rolls for each person and day. Rust doesn\'t want to multiply. Repair the last line, so that it shows `Rolls: 2550000000`. Leave the two types as they are.',
      starter: rust`let people: u64 = 850_000_000;
let rolls: i32 = 3;
println!("Rolls: {}", people * rolls);`,
      answer: rust`let people: u64 = 850_000_000;
let rolls: i32 = 3;
println!("Rolls: {}", people * rolls as u64);`,
      hint: 'Turn the smaller type into the larger one: `rolls as u64`. The other way round, the result wouldn\'t fit.',
      shows: 'Rolls: 2550000000',
      again: { swap: [['850_000_000', '1_000']], shows: 'Rolls: 3000' },
      tests: [['Keeps people as a u64', uses('people: u64')], ['Keeps rolls as an i32', uses('rolls: i32')]],
    }),
    inMain('expert', 'Fewest coins', {
      prompt: 'Pay the cents with as few coins as possible. There are coins of 25, 10, 5 and 1. For 93, show:\n\n```text\n25: 3\n10: 1\n5: 1\n1: 3\n```',
      given: rust`let mut cents = 93;`,
      add: rust`println!("25: {}", cents / 25);
cents %= 25;
println!("10: {}", cents / 10);
cents %= 10;
println!("5: {}", cents / 5);
cents %= 5;
println!("1: {cents}");`,
      hint: 'Begin with the largest coin. Then go on with the rest: `cents %= 25;`.',
      shows: '25: 3\n10: 1\n5: 1\n1: 3',
      again: { swap: [['cents = 93', 'cents = 70']], shows: '25: 2\n10: 2\n5: 0\n1: 0' },
    }),
    inMain('expert', 'Which day was it?', {
      prompt: 'The days of the week are 0 (Monday) to 6 (Sunday). Today is day `today`, and `days` says how far to go. It may be **below 0**, for the past. Show the day there: 5 days before Wednesday (2) is `Day 4`.\n\nCareful: `-3 % 7` gives -3, not 4.',
      given: rust`let today: i32 = 2;
let days: i32 = -5;`,
      add: rust`let day = ((today + days) % 7 + 7) % 7;
println!("Day {day}");`,
      hint: 'If the rest is below 0, add 7. To make it right for all numbers, add 7 always and take the rest once more. Or look up `rem_euclid`.',
      shows: 'Day 4',
      again: [
        { swap: [['days: i32 = -5', 'days: i32 = 10']], shows: 'Day 5' },
        { swap: [['days: i32 = -5', 'days: i32 = -100']], shows: 'Day 0' },
      ],
    }),
  ],
  questions: [
    mc('What does `7 / 2` give?', ['3', '3.5', '4', '1'], 0, 'Two whole numbers give a whole number, and the rest is dropped.', gives('3', 'println!("{}", 7 / 2);')),
    mc('What does `7 % 2` give?', ['1', '3', '0.5', '14'], 0, 'It is the rest: 7 is 3 times 2 and 1.', gives('1', 'println!("{}", 7 % 2);')),
    mc('What does `20 % 5` give?', ['0', '4', '5', '1'], 0, '20 can be divided by 5 without a rest.', gives('0', 'println!("{}", 20 % 5);')),
    mc('Which type can go below 0?', ['i32', 'u32', 'u8', 'u64'], 0, 'The types with `u` begin at 0.', gives('-3', rust`let x: i32 = -3;
println!("{x}");`)),
    mc('What happens when a number gets too large for its type?', ['Rust stops the program and says so', 'It goes on with a wrong number', 'The type grows', 'The number becomes 0'], 0, 'A wrong number that nobody notices would be much worse.', fails('attempt to add with overflow', rust`let text = "255";
let mut x: u8 = text.parse().unwrap();
x += 1;
println!("{x}");`)),
    mc('`a` is an `i32` and `b` a `u64`. What happens with `a + b`?', ['It isn\'t compiled: the types are different', 'The result is a u64', 'The result is an i32', 'The program stops when it runs'], 0, 'Turn one of them around with `as`.', fails('E0308', rust`let a: i32 = 1;
let b: u64 = 2;
println!("{}", a + b);`)),
    mc('What is `1_000_000`?', ['One million, easier to read', 'A text', 'An error', '1 with 6 decimals'], 0, 'Rust skips the `_` in a number.', gives('1000000', 'println!("{}", 1_000_000);')),
    mc('How do you get the last digit of the number `n`?', ['n % 10', 'n / 10', 'n - 10', '10 % n'], 0, 'It is the rest after dividing by 10.', gives('7', rust`let n = 12347;
println!("{}", n % 10);`)),
    qShort('Which type does Rust take for a whole number if you don\'t say anything?', 'i32', 'It has 32 bits, and it can go below 0.'),
  ],
})
