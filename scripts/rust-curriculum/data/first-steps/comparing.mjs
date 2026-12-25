// First steps: True and false. Lesson, Try-it snippets, challenges and quiz.
import { example, fails, gives, inMain, makeTopic, mc, program, qShort, rust, snippet, STD, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'comparing',
  title: 'True and false',
  paragraphs: [
    `If you compare two values, the answer is \`true\` or \`false\`. That is a type of its own, called \`bool\`, and you can keep it in a variable:\n\n${example(rust`let age = 12;
let child = age < 14;
println!("{child}");
println!("{}", age == 13);`)}`,
    'The signs are `<`, `>`, `<=` (smaller or equal), `>=` (greater or equal), `==` (equal) and `!=` (not equal). Remember: one `=` gives a variable a value, and two compare.',
    `Text can be compared as well. Every letter counts, large or small:\n\n${example(rust`let answer = "Yes";
println!("{}", answer == "yes");
println!("{}", answer.to_lowercase() == "yes");`)}`,
    'You can join several conditions. With `&&` ("and") both must be true. With `||` ("or") one is enough. And `!` ("not") turns it round.',
    example(rust`let age = 15;
let with_parents = true;
println!("{}", age >= 12 && age < 18);
println!("{}", age >= 18 || with_parents);
println!("{}", !with_parents);`),
    '`&&` comes before `||`. If you mix them, put brackets around what belongs together.',
    'Rust compares only values of the same type. An `i32` and a `u64` need `as` first, just as in calculations.',
    `Be careful with decimal numbers. They aren't perfectly exact, so ask whether two of them are **very close**:\n\n${example(rust`let sum: f64 = 0.1 + 0.2;
println!("{}", sum == 0.3);
println!("{}", (sum - 0.3).abs() < 0.0001);`)}`,
  ],
  sandboxCode: program(rust`let height = 135;
let age = 9;
println!("Tall enough: {}", height >= 120);
println!("Old enough: {}", age >= 10);`),
  sandboxSnippets: [
    snippet('And, or, not', program(rust`println!("{}", true && false);
println!("{}", true || false);
println!("{}", !true);`)),
    snippet('Letters', program(rust`println!("{}", 'a' < 'b');
println!("{}", "tea" == "Tea");`)),
    snippet('Between two numbers', program(rust`// Shows an error: write 0 < x && x < 10.
let x = 5;
println!("{}", 0 < x < 10);`)),
    snippet('Two types', program(rust`// Shows an error: the types are different.
let a: i32 = 5;
let b: u64 = 5;
println!("{}", a == b);`)),
  ],
  readMore: STD('primitive.bool', 'Rust reference: bool'),
  challenges: [
    inMain('easy', 'Passed?', {
      prompt: 'You pass with 10 points or more. Show `Passed: true` or `Passed: false`.',
      given: rust`let points = 14;`,
      add: rust`println!("Passed: {}", points >= 10);`,
      hint: 'Compare after the comma: `points >= 10`.',
      shows: 'Passed: true',
      again: [
        { swap: [['points = 14', 'points = 9']], shows: 'Passed: false' },
        { swap: [['points = 14', 'points = 10']], shows: 'Passed: true' },
      ],
    }),
    inMain('easy', 'An even number', {
      prompt: 'Show whether the number is even: `36 is even: true`.',
      given: rust`let number = 36;`,
      add: rust`println!("{number} is even: {}", number % 2 == 0);`,
      hint: 'An even number has no rest when it is divided by 2.',
      shows: '36 is even: true',
      again: { swap: [['number = 36', 'number = 7']], shows: '7 is even: false' },
    }),
    inMain('easy', 'The right word', {
      prompt: 'The password is `open sesame`. Show `Right: true` if `word` is the same, and `Right: false` otherwise.',
      given: rust`let word = "open sesame";`,
      add: rust`println!("Right: {}", word == "open sesame");`,
      hint: 'Text is compared with `==`, too.',
      shows: 'Right: true',
      again: { swap: [['word = "open sesame"', 'word = "Open Sesame"']], shows: 'Right: false' },
    }),
    inMain('medium', 'A teenager', {
      prompt: 'Teenagers are from 13 to 19 years old. Show `Teenager: true` or `Teenager: false`.',
      given: rust`let age = 13;`,
      add: rust`println!("Teenager: {}", age >= 13 && age <= 19);`,
      hint: 'Two conditions, and both must be true: `&&`.',
      shows: 'Teenager: true',
      again: [
        { swap: [['age = 13', 'age = 20']], shows: 'Teenager: false' },
        { swap: [['age = 13', 'age = 19']], shows: 'Teenager: true' },
        { swap: [['age = 13', 'age = 5']], shows: 'Teenager: false' },
      ],
    }),
    inMain('medium', 'Free entry', {
      prompt: 'Children under 6 and people of 65 or more don\'t pay. Show `Free: true` or `Free: false`.',
      given: rust`let age = 70;`,
      add: rust`println!("Free: {}", age < 6 || age >= 65);`,
      hint: 'One of the two is enough: `||`.',
      shows: 'Free: true',
      again: [
        { swap: [['age = 70', 'age = 6']], shows: 'Free: false' },
        { swap: [['age = 70', 'age = 5']], shows: 'Free: true' },
        { swap: [['age = 70', 'age = 64']], shows: 'Free: false' },
      ],
    }),
    inMain('medium', 'Not any case', {
      prompt: 'This says `Agreed: false`, although the answer means yes. Change it so that `YES`, `Yes` and `yes` all count.',
      starter: rust`let answer = "YES";
println!("Agreed: {}", answer == "yes");`,
      answer: rust`let answer = "YES";
println!("Agreed: {}", answer.to_lowercase() == "yes");`,
      hint: 'Turn the answer into small letters before you compare.',
      shows: 'Agreed: true',
      again: [
        { swap: [['"YES"', '"Yes"']], shows: 'Agreed: true' },
        { swap: [['"YES"', '"No"']], shows: 'Agreed: false' },
      ],
    }),
    inMain('hard', 'Can they ride?', {
      prompt: 'You can ride the roller coaster if you are at least 120 cm tall. And you must be at least 10 years old **or** have an adult with you. Show `Ride: true` or `Ride: false`.',
      given: rust`let height = 135;
let age = 9;
let with_adult = true;`,
      add: rust`println!("Ride: {}", height >= 120 && (age >= 10 || with_adult));`,
      hint: 'Put the part with "or" in brackets. `with_adult` is already true or false, so it needs no comparison.',
      shows: 'Ride: true',
      again: [
        { swap: [['height = 135', 'height = 110']], shows: 'Ride: false' },
        { swap: [['with_adult = true', 'with_adult = false']], shows: 'Ride: false' },
        { swap: [['height = 135', 'height = 110'], ['age = 9', 'age = 12']], shows: 'Ride: false' },
        { swap: [['age = 9', 'age = 10'], ['with_adult = true', 'with_adult = false']], shows: 'Ride: true' },
      ],
    }),
    inMain('hard', 'Enough votes', {
      prompt: 'A plan needs **more than half** of all votes. Rust refuses to compare the two numbers. Repair the last line, and leave the types as they are. It should show `Accepted: true`.',
      starter: rust`let yes: u32 = 51;
let all: u64 = 100;
println!("Accepted: {}", yes * 2 > all);`,
      answer: rust`let yes: u32 = 51;
let all: u64 = 100;
println!("Accepted: {}", yes as u64 * 2 > all);`,
      hint: 'Turn the smaller type into the larger one, before you compare: `yes as u64`.',
      shows: 'Accepted: true',
      again: [
        { swap: [['yes: u32 = 51', 'yes: u32 = 50']], shows: 'Accepted: false' },
        { swap: [['yes: u32 = 51', 'yes: u32 = 3_000_000_000'], ['all: u64 = 100', 'all: u64 = 5_000_000_000']], shows: 'Accepted: true' },
      ],
      tests: [['Keeps yes as a u32', uses('yes: u32')], ['Keeps all as a u64', uses('all: u64')]],
    }),
    inMain('expert', 'Leap year', {
      prompt: 'A year is a leap year if it can be divided by 4, but not by 100. Years that can be divided by 400 are leap years after all. Show `2024: true`.',
      given: rust`let year = 2024;`,
      add: rust`println!("{year}: {}", year % 4 == 0 && year % 100 != 0 || year % 400 == 0);`,
      hint: '"Can be divided by 4" is `year % 4 == 0`, and "not by 100" is `year % 100 != 0`.',
      shows: '2024: true',
      again: [
        { swap: [['year = 2024', 'year = 2023']], shows: '2023: false' },
        { swap: [['year = 2024', 'year = 1900']], shows: '1900: false' },
        { swap: [['year = 2024', 'year = 2000']], shows: '2000: true' },
      ],
    }),
    inMain('expert', 'Close enough', {
      prompt: 'Three parts should weigh as much as `target`. This shows `Same: false`, because decimal numbers aren\'t exact. Change the comparison: the weights are the same if they are less than 0.001 apart.',
      starter: rust`let total: f64 = 0.1 + 0.2 + 0.4;
let target: f64 = 0.7;
println!("Same: {}", total == target);`,
      answer: rust`let total: f64 = 0.1 + 0.2 + 0.4;
let target: f64 = 0.7;
println!("Same: {}", (total - target).abs() < 0.001);`,
      hint: 'Take the difference, without its minus sign, and ask whether it is smaller than 0.001.',
      shows: 'Same: true',
      again: [
        { swap: [['target: f64 = 0.7', 'target: f64 = 0.8']], shows: 'Same: false' },
        { swap: [['target: f64 = 0.7', 'target: f64 = 0.5']], shows: 'Same: false' },
      ],
    }),
  ],
  questions: [
    mc('What does `println!("{}", 5 > 5);` show?', ['false', 'true', '5', 'An error'], 0, '5 isn\'t greater than itself. `>=` would be true.', gives('false', 'println!("{}", 5 > 5);')),
    mc('What is the type of `3 < 4`?', ['bool', 'i32', 'String', 'char'], 0, 'It has only two values, `true` and `false`.', gives('true', rust`let x: bool = 3 < 4;
println!("{x}");`)),
    mc('Which sign asks whether two values are equal?', ['==', '=', '!=', '=>'], 0, 'One `=` gives a variable a value.', gives('true', 'println!("{}", 2 == 2);')),
    mc('What does `true && false` give?', ['false', 'true', 'both', 'An error'], 0, 'With "and", both must be true.', gives('false', 'println!("{}", true && false);')),
    mc('What does `!(3 == 4)` give?', ['true', 'false', '3', '4'], 0, '3 isn\'t 4, and "not false" is true.', gives('true', 'println!("{}", !(3 == 4));')),
    mc('What does `"Tea" == "tea"` give?', ['false', 'true', 'An error', 'tea'], 0, 'Large and small letters are different.', gives('false', 'println!("{}", "Tea" == "tea");')),
    mc('How do you ask whether `x` is between 1 and 6?', ['x >= 1 && x <= 6', '1 <= x <= 6', 'x >= 1 || x <= 6', 'x == 1 to 6'], 0, 'Rust doesn\'t allow two comparisons in a row.', fails('comparison operators cannot be chained', rust`let x = 3;
println!("{}", 1 <= x <= 6);`)),
    mc('Why shouldn\'t you compare decimal numbers with `==`?', ['They aren\'t perfectly exact', 'Rust doesn\'t allow it', 'It is slow', 'They are always different'], 0, 'Ask whether the difference is very small.', gives('false', 'println!("{}", 0.1 + 0.2 == 0.3);')),
    qShort('Which two signs mean "or"?', '||', 'With "or", it is enough if one side is true.', gives('true', 'println!("{}", false || true);')),
  ],
})
