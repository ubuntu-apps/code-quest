// First steps: Showing values. Lesson, Try-it snippets, challenges and quiz.
import { example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet, STD } from '../_builders.mjs'

export default makeTopic({
  id: 'showing_values',
  title: 'Showing values',
  paragraphs: [
    'You have already met the `{}`: it is a place in the text, and the value for it stands after the comma.',
    example(rust`println!("{}", 12 + 30);
println!("12 + 30");`),
    'The second line shows `12 + 30`, because everything between the quotes is just text. Rust only calculates outside of it.',
    'Several places are filled from left to right, and there must be exactly as many values as places. Rust counts them before the program runs.',
    example(rust`println!("{} and {} make {}", 4, 5, 4 + 5);`),
    'A number in the brackets says **which** value you want, counted from 0. So you can use one value more than once.',
    example(rust`println!("{0}, {1}, {0}!", "left", "right");`),
    'The signs for calculating are `+`, `-`, `*` (times) and `/` (divided by). As in maths, `*` and `/` come before `+` and `-`, and round brackets come first.',
    example(rust`println!("{}", 2 + 3 * 4);
println!("{}", (2 + 3) * 4);`),
    'The first thing in `println!` must always be a text. `println!(42)` isn\'t allowed, but `println!("{}", 42)` is.',
  ],
  sandboxCode: program(rust`println!("{} tickets cost {} euros", 3, 3 * 12);
println!("One hour has {} seconds", 60 * 60);`),
  sandboxSnippets: [
    snippet('Which one first?', program(rust`println!("{}", 10 - 4 / 2);
println!("{}", (10 - 4) / 2);`)),
    snippet('The same value twice', program(rust`println!("{0} + {0} = {1}", 6, 6 + 6);`)),
    snippet('Too few values', program(rust`// Shows an error: there are two places, but only one value.
println!("{} and {}", 1);`)),
    snippet('Not a text', program(rust`// Shows an error: the first thing must be a text.
println!(42);`)),
  ],
  readMore: STD('fmt/index', 'Rust reference: formatting'),
  challenges: [
    inMain('easy', 'Work it out', {
      prompt: 'Let Rust multiply 37 by 48, and show only the result.',
      add: rust`println!("{}", 37 * 48);`,
      hint: 'The text is just `"{}"`, and the calculation stands after the comma.',
      shows: '1776',
      tests: [['Rust does the calculating', matches('\\*')]],
      typedOk: true,
    }),
    inMain('easy', 'Not as text', {
      prompt: 'This shows `12 + 30`. Change it, so that it shows the result `42`.',
      starter: rust`println!("12 + 30");`,
      answer: rust`println!("{}", 12 + 30);`,
      hint: 'Take the calculation out of the quotes, and leave a `{}` there.',
      shows: '42',
      tests: [['Rust does the calculating', matches('\\+')]],
      typedOk: true,
    }),
    inMain('easy', 'A week in hours', {
      prompt: 'Show `A week has 168 hours`. Let Rust work out the number.',
      add: rust`println!("A week has {} hours", 7 * 24);`,
      hint: 'Seven days with 24 hours each.',
      shows: 'A week has 168 hours',
      tests: [['Rust does the calculating', matches('\\*')]],
      typedOk: true,
    }),
    inMain('medium', 'One value too few', {
      prompt: 'Rust refuses this line. Repair it, so that it shows `3 kg of rice`.',
      starter: rust`println!("{} kg of {}", 3);`,
      answer: rust`println!("{} kg of {}", 3, "rice");`,
      hint: 'There are two places, so there must be two values. A text needs its quotes.',
      shows: '3 kg of rice',
      typedOk: true,
    }),
    inMain('medium', 'Brackets', {
      prompt: 'Two adults and three children each pay 4 euros. This shows 14, which is wrong. Repair the calculation, so that it shows `20`.',
      starter: rust`println!("{}", 2 + 3 * 4);`,
      answer: rust`println!("{}", (2 + 3) * 4);`,
      hint: 'The people must be added first.',
      shows: '20',
      tests: [['Uses brackets', matches('\\(\\s*[23]\\s*\\+')]],
      typedOk: true,
    }),
    inMain('medium', 'Tick, tock', {
      prompt: 'Show `tick tock tick tock`. Write the word `tick` and the word `tock` only **once** each.',
      add: rust`println!("{0} {1} {0} {1}", "tick", "tock");`,
      hint: '`{0}` is the first value and `{1}` the second.',
      shows: 'tick tock tick tock',
      tests: [['Writes tick only once', matches('^(?:(?!tick)[\\s\\S])*tick(?:(?!tick)[\\s\\S])*$')], ['Writes tock only once', matches('^(?:(?!tock)[\\s\\S])*tock(?:(?!tock)[\\s\\S])*$')]],
      typedOk: true,
    }),
    inMain('hard', 'The sum itself', {
      prompt: 'Show the whole calculation: `125 / 5 = 25`. Let Rust work out the result.',
      add: rust`println!("125 / 5 = {}", 125 / 5);`,
      hint: 'The first part is text. The calculation stands once more after the comma.',
      shows: '125 / 5 = 25',
      tests: [['Rust does the calculating', matches('125\\s*/\\s*5\\s*\\)')]],
      typedOk: true,
    }),
    inMain('hard', 'Three lines at once', {
      prompt: 'Show this with a single `println!`, and let Rust add up the two numbers:\n\n```text\nMonday: 14\nTuesday: 28\nTogether: 42\n```',
      add: rust`println!("Monday: {}\nTuesday: {}\nTogether: {}", 14, 28, 14 + 28);`,
      hint: 'The text has three `{}` and two `\\n`.',
      shows: 'Monday: 14\nTuesday: 28\nTogether: 42',
      tests: [['Uses println! once', matches('^(?:(?!print)[\\s\\S])*println!(?:(?!print)[\\s\\S])*$')], ['Rust does the calculating', matches('\\+')]],
      typedOk: true,
    }),
    inMain('expert', 'Two kinds of February', {
      prompt: 'Show the seconds in February, for 28 and for 29 days, and how many more there are in a leap year. Let Rust work out all three.\n\n```text\n28 days: 2419200\n29 days: 2505600\nMore: 86400\n```',
      add: rust`println!("28 days: {}", 28 * 24 * 60 * 60);
println!("29 days: {}", 29 * 24 * 60 * 60);
println!("More: {}", (29 - 28) * 24 * 60 * 60);`,
      hint: 'A day has `24 * 60 * 60` seconds.',
      shows: '28 days: 2419200\n29 days: 2505600\nMore: 86400',
      tests: [['Rust does the calculating', matches('2[89]\\s*\\*')]],
      typedOk: true,
    }),
    inMain('expert', 'Repair the receipt', {
      prompt: 'Repair this receipt. 3 pizzas cost 9 euros each, 2 juices cost 3 euros each, and there is a discount of 5 euros on everything:\n\n```text\n3 pizzas: 27\n2 juices: 6\nTo pay: 28\n```',
      starter: rust`println!("{} pizzas: {}", 3 * 9, 3);
println!("2 juices: 2 * 3");
println!("To pay: {}", 3 * (9 + 2) * 3 - 5);`,
      answer: rust`println!("{} pizzas: {}", 3, 3 * 9);
println!("2 juices: {}", 2 * 3);
println!("To pay: {}", 3 * 9 + 2 * 3 - 5);`,
      hint: 'In the first line, the values are in the wrong order. In the second, the calculation is only text. In the third, look at the brackets.',
      shows: '3 pizzas: 27\n2 juices: 6\nTo pay: 28',
      tests: [['Rust does the calculating', matches('-\\s*5')]],
      typedOk: true,
    }),
  ],
  questions: [
    mc('What does `println!("2 + 3");` show?', ['2 + 3', '5', '23', 'An error'], 0, 'What stands in quotes is only text.', gives('2 + 3', rust`println!("2 + 3");`)),
    mc('What does `println!("{}", 2 + 3 * 2);` show?', ['8', '10', '7', '12'], 0, '`*` comes before `+`.', gives('8', rust`println!("{}", 2 + 3 * 2);`)),
    mc('What does `println!("{}", (8 - 2) / 2);` show?', ['3', '7', '6', '4'], 0, 'The brackets come first: 6 divided by 2.', gives('3', rust`println!("{}", (8 - 2) / 2);`)),
    mc('What does `println!("{1}{0}", "a", "b");` show?', ['ba', 'ab', '10', 'aa'], 0, 'The values are counted from 0, so `{1}` is the second.', gives('ba', rust`println!("{1}{0}", "a", "b");`)),
    mc('What happens with `println!("{} {}", 7);`?', ['It isn\'t compiled: a value is missing', 'It shows 7', 'It shows 7 7', 'It shows 7 and an empty place'], 0, 'Rust counts places and values before the program runs.', fails('2 positional arguments', rust`println!("{} {}", 7);`)),
    mc('Which line shows the number 9?', ['println!("{}", 9);', 'println!(9);', 'println!({9});', 'println!("{}");'], 0, 'The first thing in `println!` must be a text.', gives('9', rust`println!("{}", 9);`)),
    mc('What does this show?\n```\nprintln!("{0} {0} {1}", 5, 6);\n```', ['5 5 6', '5 6 5', '5 6 6', '0 0 1'], 0, '`{0}` is the first value, both times.', gives('5 5 6', rust`println!("{0} {0} {1}", 5, 6);`)),
    mc('What happens with `println!("{}", 1, 2);`?', ['It isn\'t compiled: a value has no place', 'It shows 1', 'It shows 1 2', 'It shows 3'], 0, 'Every value needs its place.', fails('argument never used', rust`println!("{}", 1, 2);`)),
    qShort('Which sign stands for "times" in Rust?', '*', '`3 * 4` gives 12.', gives('12', rust`println!("{}", 3 * 4);`)),
  ],
})
