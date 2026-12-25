// Decisions and loops: Combining conditions. Lesson, Try-it snippets, challenges and quiz.
import { example, gives, inMain, makeTopic, mc, program, qShort, rust, snippet, STD } from '../_builders.mjs'

export default makeTopic({
  id: 'combining',
  title: 'Combining conditions',
  paragraphs: [
    'You know `&&` ("and"), `||` ("or") and `!` ("not") already. In an `if`, they often save you from putting one `if` inside another.',
    example(rust`let age = 15;
let has_ticket = true;
if age >= 12 && has_ticket {
    println!("Come in");
}`),
    `A \`bool\` needs no comparison. Write \`if has_ticket\` and \`if !has_ticket\`, not \`if has_ticket == true\`. A good name makes a long condition easy to read:\n\n${example(rust`let day = "Sunday";
let hour = 11;
let weekend = day == "Saturday" || day == "Sunday";
if weekend && hour < 12 {
    println!("Still sleeping");
}`)}`,
    `For "between", Rust has **ranges**. \`1..=10\` means from 1 to 10, with the 10, and \`1..10\` stops before it. \`contains\` asks whether a value is inside:\n\n${example(rust`let n = 10;
println!("{}", (1..=10).contains(&n));
println!("{}", (1..10).contains(&n));`)}\n\nThe \`&\` lends the number to the question. Quest 4 explains it.`,
    'Rust stops as soon as the answer is clear. In `b != 0 && a / b > 2`, nothing is divided if `b` is 0. So put the condition that protects the other one first.',
    '"Not (A and B)" is the same as "not A, or not B". And the opposite of `n < 10` is `n >= 10`, not `n > 10`.',
  ],
  sandboxCode: program(rust`let hour = 19;
let open = (9..18).contains(&hour);
if open {
    println!("Come in");
} else {
    println!("We are closed");
}`),
  sandboxSnippets: [
    snippet('Outside a range', program(rust`let month = 13;
if !(1..=12).contains(&month) {
    println!("There is no month {month}");
}`)),
    snippet('Stops early', program(rust`let a = 10;
let b = 0;
if b != 0 && a / b > 2 {
    println!("Large");
} else {
    println!("Not divided at all");
}`)),
    snippet('Letters', program(rust`let letter = 'k';
println!("{}", ('a'..='m').contains(&letter));`)),
  ],
  readMore: STD('ops/struct.RangeInclusive', 'Rust reference: ranges'),
  challenges: [
    inMain('easy', 'Between 1 and 10', {
      prompt: 'Show `ok` if the number is from 1 to 10, with both ends, and `not ok` otherwise.',
      given: rust`let number = 10;`,
      add: rust`if (1..=10).contains(&number) {
    println!("ok");
} else {
    println!("not ok");
}`,
      hint: '`number >= 1 && number <= 10`, or `(1..=10).contains(&number)`.',
      shows: 'ok',
      again: [{ swap: [['number = 10', 'number = 11']], shows: 'not ok' }, { swap: [['number = 10', 'number = 0']], shows: 'not ok' }, { swap: [['number = 10', 'number = 1']], shows: 'ok' }],
    }),
    inMain('easy', 'Weekend', {
      prompt: 'Show `Sleep in` on Saturday and Sunday, and `Get up` on all other days.',
      given: rust`let day = "Sunday";`,
      add: rust`if day == "Saturday" || day == "Sunday" {
    println!("Sleep in");
} else {
    println!("Get up");
}`,
      hint: 'Write the comparison twice, with `||` in between.',
      shows: 'Sleep in',
      again: [{ swap: [['"Sunday"', '"Saturday"']], shows: 'Sleep in' }, { swap: [['"Sunday"', '"Friday"']], shows: 'Get up' }],
    }),
    inMain('easy', 'Umbrella', {
      prompt: 'You need an umbrella if it rains and you have **no** car. Show `Umbrella` or `No umbrella`.',
      given: rust`let rain = true;
let car = false;`,
      add: rust`if rain && !car {
    println!("Umbrella");
} else {
    println!("No umbrella");
}`,
      hint: '`!car` is true if there is no car.',
      shows: 'Umbrella',
      again: [{ swap: [['car = false', 'car = true']], shows: 'No umbrella' }, { swap: [['rain = true', 'rain = false']], shows: 'No umbrella' }],
    }),
    inMain('medium', 'Never by zero', {
      prompt: 'This program stops if there are no players. Repair the condition, so that it shows `Not enough`.',
      starter: rust`let sweets = 20;
let players = 0;
if sweets / players >= 3 && players > 0 {
    println!("At least 3 each");
} else {
    println!("Not enough");
}`,
      answer: rust`let sweets = 20;
let players = 0;
if players > 0 && sweets / players >= 3 {
    println!("At least 3 each");
} else {
    println!("Not enough");
}`,
      hint: 'Rust asks from left to right. The question that protects the other must come first.',
      shows: 'Not enough',
      again: [{ swap: [['players = 0;', 'players = 5;']], shows: 'At least 3 each' }, { swap: [['players = 0;', 'players = 9;']], shows: 'Not enough' }],
    }),
    inMain('medium', 'Always true', {
      prompt: 'This shows `Invalid` for every answer, even for `yes`. Repair the condition: only `yes` and `no` are valid.',
      starter: rust`let answer = "yes";
if answer != "yes" || answer != "no" {
    println!("Invalid");
} else {
    println!("Thank you");
}`,
      answer: rust`let answer = "yes";
if answer != "yes" && answer != "no" {
    println!("Invalid");
} else {
    println!("Thank you");
}`,
      hint: 'Every word is different from `yes` **or** from `no`. It is invalid if it is different from both.',
      shows: 'Thank you',
      again: [{ swap: [['answer = "yes"', 'answer = "no"']], shows: 'Thank you' }, { swap: [['answer = "yes"', 'answer = "maybe"']], shows: 'Invalid' }],
    }),
    inMain('medium', 'What is this sign?', {
      prompt: 'Show `digit` if the character is from 0 to 9, `letter` if it is from a to z or from A to Z, and `something else` otherwise.',
      given: rust`let sign = 'R';`,
      add: rust`if ('0'..='9').contains(&sign) {
    println!("digit");
} else if ('a'..='z').contains(&sign) || ('A'..='Z').contains(&sign) {
    println!("letter");
} else {
    println!("something else");
}`,
      hint: 'Ranges work with characters, too: `(\'a\'..=\'z\').contains(&sign)`. Or use `sign.is_ascii_digit()` and `sign.is_ascii_alphabetic()`.',
      shows: 'letter',
      again: [{ swap: [["'R'", "'7'"]], shows: 'digit' }, { swap: [["'R'", "'q'"]], shows: 'letter' }, { swap: [["'R'", "'?'"]], shows: 'something else' }],
    }),
    inMain('hard', 'Is the shop open?', {
      prompt: 'The shop is open from Monday to Friday from 9 to 18, and on Saturday from 10 to 14. At the closing hour it is closed. `day` counts from 1 (Monday) to 7. Show `open` or `closed`.',
      given: rust`let day = 6;
let hour = 11;`,
      add: rust`let weekday = day <= 5 && hour >= 9 && hour < 18;
let saturday = day == 6 && hour >= 10 && hour < 14;
if weekday || saturday {
    println!("open");
} else {
    println!("closed");
}`,
      hint: 'Two variables make it easy to read: one is true when a weekday is open, the other for Saturday.',
      shows: 'open',
      again: [{ swap: [['hour = 11', 'hour = 14']], shows: 'closed' }, { swap: [['day = 6', 'day = 5'], ['hour = 11', 'hour = 17']], shows: 'open' }, { swap: [['day = 6', 'day = 7']], shows: 'closed' }, { swap: [['day = 6', 'day = 1'], ['hour = 11', 'hour = 18']], shows: 'closed' }],
    }),
    inMain('hard', 'Keep it in the box', {
      prompt: 'The volume may only be from 0 to 100. If it is lower, make it 0, and if it is higher, 100. Show `Volume: 100`.',
      given: rust`let volume = 130;`,
      add: rust`let volume = if volume < 0 {
    0
} else if volume > 100 {
    100
} else {
    volume
};
println!("Volume: {volume}");`,
      hint: 'Let an `if` chain give the right value. (There is also `clamp`, if the type is written down.)',
      shows: 'Volume: 100',
      again: [{ swap: [['volume = 130', 'volume = -5']], shows: 'Volume: 0' }, { swap: [['volume = 130', 'volume = 64']], shows: 'Volume: 64' }],
    }),
    inMain('expert', 'Do they overlap?', {
      prompt: 'Two meetings are given by their first and last hour. Show `overlap` if they share some time, and `no overlap` otherwise. If one ends at 11 and the other begins at 11, they don\'t overlap.',
      given: rust`let (start_a, end_a) = (9, 11);
let (start_b, end_b) = (10, 12);`,
      add: rust`if start_a < end_b && start_b < end_a {
    println!("overlap");
} else {
    println!("no overlap");
}`,
      hint: 'When do they **not** overlap? If one ends before, or just when, the other begins. Turn that round.',
      shows: 'overlap',
      again: [{ swap: [['(10, 12)', '(11, 12)']], shows: 'no overlap' }, { swap: [['(10, 12)', '(8, 20)']], shows: 'overlap' }, { swap: [['(10, 12)', '(7, 9)']], shows: 'no overlap' }],
    }),
    inMain('expert', 'A valid date', {
      prompt: 'Show `valid` if day and month make a date, and `invalid` otherwise. April, June, September and November have 30 days, February has 28 here, and all others 31.',
      given: rust`let day = 31;
let month = 4;`,
      add: rust`let last = if month == 2 {
    28
} else if month == 4 || month == 6 || month == 9 || month == 11 {
    30
} else {
    31
};
if month >= 1 && month <= 12 && day >= 1 && day <= last {
    println!("valid");
} else {
    println!("invalid");
}`,
      hint: 'First find out the last day of the month. Then check month and day.',
      shows: 'invalid',
      again: [{ swap: [['day = 31', 'day = 30']], shows: 'valid' }, { swap: [['month = 4', 'month = 13']], shows: 'invalid' }, { swap: [['day = 31', 'day = 28'], ['month = 4', 'month = 2']], shows: 'valid' }, { swap: [['day = 31', 'day = 0']], shows: 'invalid' }],
    }),
  ],
  questions: [
    mc('What does `(1..5).contains(&5)` give?', ['false', 'true', '5', 'An error'], 0, 'Without the `=`, the range stops before its end.', gives('false', rust`println!("{}", (1..5).contains(&5));`)),
    mc('Which range has 10 in it?', ['1..=10', '1..10', '10..10', '11..=20'], 0, 'The `=` takes the end in.', gives('true', rust`println!("{}", (1..=10).contains(&10));`)),
    mc('What is the opposite of `n < 10`?', ['n >= 10', 'n > 10', 'n == 10', 'n != 10'], 0, '10 itself isn\'t below 10, so it belongs to the opposite.'),
    mc('`b` is 0. What happens with `b != 0 && 10 / b > 1`?', ['It is false, and nothing is divided', 'The program stops', 'It is true', 'It isn\'t compiled'], 0, 'After the first false, the answer is clear.', gives('false', rust`let b = 0;
println!("{}", b != 0 && 10 / b > 1);`)),
    mc('Which is the best way to ask whether the bool `ready` is false?', ['if !ready', 'if ready == false == true', 'if not ready', 'if ready = false'], 0, 'The `!` turns it round.', gives('wait', rust`let ready = false;
if !ready {
    println!("wait");
}`)),
    mc('`x != 1 || x != 2`: for which numbers is this true?', ['For all of them', 'For none', 'For 1 and 2', 'For all except 1 and 2'], 0, 'No number is 1 and 2 at the same time.', gives('true true true', rust`let f = |x| x != 1 || x != 2;
println!("{} {} {}", f(1), f(2), f(3));`)),
    mc('What does `true || false && false` give?', ['true', 'false', 'An error', 'Nothing'], 0, '`&&` comes first, so it is `true || (false && false)`.', gives('true', rust`println!("{}", true || false && false);`)),
    mc('"Not (rain and wind)" is the same as …', ['no rain, or no wind', 'no rain and no wind', 'rain or wind', 'rain, but no wind'], 0, 'One of them missing is enough.'),
    qShort('Which method asks whether a value is inside a range? `(1..=9).…(&n)`', 'contains', 'It gives `true` or `false`.'),
  ],
})
