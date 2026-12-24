// First steps: Decimal numbers. Lesson, Try-it snippets, challenges and quiz.
import { example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet, STD } from '../_builders.mjs'

export default makeTopic({
  id: 'decimals',
  title: 'Decimal numbers: f64',
  paragraphs: [
    `Numbers with a decimal point have the type \`f64\`. Dividing them keeps the decimals:\n\n${example(rust`let price = 2.5;
println!("{}", price * 3.0);
println!("{}", 7.0 / 2.0);`)}`,
    'Did you notice the `3.0`? Rust doesn\'t mix whole and decimal numbers: `price * 3` isn\'t compiled. Write `3.0`, and it fits.',
    `If the whole number is in a variable, turn it into a decimal number with \`as f64\`:\n\n${example(rust`let slices = 7;
let people = 2;
println!("{}", slices / people);
println!("{}", slices as f64 / people as f64);`)}`,
    'Convert **before** you divide. In `(slices / people) as f64`, the rest is already gone.',
    `Often you want to see only a few decimals. After a colon, a point and a number say how many. The number is rounded for that:\n\n${example(rust`let share = 10.0 / 3.0;
println!("{share}");
println!("{share:.2}");
println!("{:.1}", share * 2.0);`)}`,
    'The other way round, `as i32` simply cuts the decimals off: `2.99 as i32` is 2. If you want to round, use `round` first: `2.99_f64.round() as i32` is 3.',
    'Decimal numbers aren\'t perfectly exact: `0.1 + 0.2` shows `0.30000000000000004`. That is so in nearly every language. For amounts of money, many programs count in cents.',
  ],
  sandboxCode: program(rust`let price = 2.5;
let pieces = 3;
println!("{:.2}", price * pieces as f64);`),
  sandboxSnippets: [
    snippet('How many decimals?', program(rust`let third = 1.0 / 3.0;
println!("{third:.1} {third:.3} {third:.5}");`)),
    snippet('Cut off or rounded', program(rust`let height = 1.87;
println!("{}", height as i32);
println!("{}", f64::round(height));`)),
    snippet('Whole times decimal', program(rust`// Shows an error: the types are different.
println!("{}", 3 * 2.5);`)),
    snippet('Not quite exact', program(rust`println!("{}", 0.1 + 0.2);
println!("{:.2}", 0.1 + 0.2);`)),
  ],
  readMore: STD('primitive.f64', 'Rust reference: f64'),
  challenges: [
    inMain('easy', 'Three coffees', {
      prompt: 'Show what three coffees cost, with two decimals: `7.80`.',
      given: rust`let price = 2.6;`,
      add: rust`println!("{:.2}", price * 3.0);`,
      hint: 'Multiply by `3.0`, and write `{:.2}`.',
      shows: '7.80',
      again: { swap: [['price = 2.6', 'price = 3.25']], shows: '9.75' },
    }),
    inMain('easy', 'Two decimals', {
      prompt: 'This shows far too many decimals. Change it so that it shows `Each pays 14.29`.',
      starter: rust`let share = 100.0 / 7.0;
println!("Each pays {share}");`,
      answer: rust`let share = 100.0 / 7.0;
println!("Each pays {share:.2}");`,
      hint: 'Put `:.2` after the name, inside the brackets.',
      shows: 'Each pays 14.29',
      again: { swap: [['100.0', '50.0']], shows: 'Each pays 7.14' },
    }),
    inMain('easy', 'Not cut off', {
      prompt: 'This shows `4`, but half of 9 is `4.5`. Repair the calculation.',
      starter: rust`println!("{}", 9 / 2);`,
      answer: rust`println!("{}", 9.0 / 2.0);`,
      hint: 'Make decimal numbers of both.',
      shows: '4.5',
      tests: [['Rust does the calculating', matches('9(?:\\.0?|\\s*as\\s+f64)?\\)?\\s*/')]],
      typedOk: true,
    }),
    inMain('medium', 'The average', {
      prompt: 'Show the average of the three numbers with two decimals, such as `Average: 7.33`.',
      given: 'let (a, b, c) = (7, 8, 7);',
      add: 'let average = (a + b + c) as f64 / 3.0;\nprintln!("Average: {average:.2}");',
      hint: 'Turn the sum into an `f64` before you divide, and divide by `3.0`.',
      shows: 'Average: 7.33',
      again: { swap: [['(7, 8, 7)', '(1, 1, 2)']], shows: 'Average: 1.33' },
    }),
    inMain('medium', 'Price times pieces', {
      prompt: 'Rust refuses this program. Repair the calculation, so that it shows `Total: 5.40`. Leave `pieces` as a whole number.',
      starter: rust`let price = 1.35;
let pieces = 4;
println!("Total: {:.2}", price * pieces);`,
      answer: rust`let price = 1.35;
let pieces = 4;
println!("Total: {:.2}", price * pieces as f64);`,
      hint: 'Turn `pieces` into an `f64` where you multiply.',
      shows: 'Total: 5.40',
      again: { swap: [['price = 1.35', 'price = 0.5'], ['pieces = 4;', 'pieces = 9;']], shows: 'Total: 4.50' },
    }),
    inMain('medium', 'Celsius to Fahrenheit', {
      prompt: 'Turn the temperature into Fahrenheit: times 1.8, plus 32. Show it with one decimal: `70.7 F`.',
      given: rust`let celsius = 21.5;`,
      add: rust`println!("{:.1} F", celsius * 1.8 + 32.0);`,
      hint: 'The 32 must be a decimal number, too.',
      shows: '70.7 F',
      again: { swap: [['celsius = 21.5', 'celsius = -40.0']], shows: '-40.0 F' },
    }),
    inMain('hard', 'Whole and cents', {
      prompt: 'Split the amount into euros and cents: `12 euros and 75 cents`.',
      given: rust`let amount = 12.75;`,
      add: rust`let cents = f64::round(amount * 100.0) as i32;
println!("{} euros and {} cents", cents / 100, cents % 100);`,
      hint: 'Turn everything into whole cents first: `f64::round(amount * 100.0) as i32`. Then you know `/` and `%`.',
      shows: '12 euros and 75 cents',
      again: { swap: [['amount = 12.75', 'amount = 8.29']], shows: '8 euros and 29 cents' },
    }),
    inMain('hard', 'Price with tax', {
      prompt: 'Add the tax to the price. `tax` is in percent. Show the result with two decimals: `With tax: 60.38`.',
      given: rust`let price = 49.9;
let tax = 21;`,
      add: rust`let total = price * (100 + tax) as f64 / 100.0;
println!("With tax: {total:.2}");`,
      hint: 'With 21% tax, you pay 121 hundredths of the price.',
      shows: 'With tax: 60.38',
      again: { swap: [['price = 49.9', 'price = 100.0'], ['tax = 21', 'tax = 9']], shows: 'With tax: 109.00' },
    }),
    inMain('expert', 'The percentage is always 0', {
      prompt: 'This shows `0%`, and that can\'t be right. Repair it, so that it shows `85.0%`. Leave the two variables as they are.',
      starter: rust`let solved = 17;
let total = 20;
println!("{}%", solved / total * 100);`,
      answer: rust`let solved = 17;
let total = 20;
println!("{:.1}%", solved as f64 / total as f64 * 100.0);`,
      hint: '`17 / 20` is 0 in whole numbers. Convert both before you divide, and show one decimal.',
      shows: '85.0%',
      again: { swap: [['solved = 17', 'solved = 1'], ['total = 20', 'total = 3']], shows: '33.3%' },
    }),
    inMain('expert', 'Fuel for the trip', {
      prompt: 'A car needs 6.4 litres for 100 km. Show how much it needs for the trip, with one decimal, and what that costs, with two: `26.9 litres for 49.73`.',
      given: rust`let km = 420;
let per_100_km = 6.4;
let price = 1.85;`,
      add: rust`let litres = km as f64 * per_100_km / 100.0;
println!("{litres:.1} litres for {:.2}", litres * price);`,
      hint: 'Keep the litres in a variable, and round only when you show them.',
      shows: '26.9 litres for 49.73',
      again: { swap: [['km = 420', 'km = 100'], ['price = 1.85', 'price = 2.0']], shows: '6.4 litres for 12.80' },
    }),
  ],
  questions: [
    mc('What does `println!("{}", 7.0 / 2.0);` show?', ['3.5', '3', '4', '3.50'], 0, 'Two decimal numbers keep the decimals.', gives('3.5', rust`println!("{}", 7.0 / 2.0);`)),
    mc('What happens with `2 * 1.5`?', ['It isn\'t compiled: the types are different', 'It gives 3', 'It gives 2', 'It gives 3.0'], 0, 'Write `2.0 * 1.5`.', fails('E0277', 'println!("{}", 2 * 1.5);')),
    mc('What does `println!("{:.2}", 1.0 / 3.0);` show?', ['0.33', '0.3', '0.333', '.33'], 0, '`:.2` means two decimals.', gives('0.33', rust`println!("{:.2}", 1.0 / 3.0);`)),
    mc('What does `println!("{:.1}", 2.0);` show?', ['2.0', '2', '2.1', '0.2'], 0, 'One decimal, even if it is a 0.', gives('2.0', rust`println!("{:.1}", 2.0);`)),
    mc('What does `3.99 as i32` give?', ['3', '4', '3.99', 'An error'], 0, '`as` cuts the decimals off.', gives('3', rust`println!("{}", 3.99 as i32);`)),
    mc('`n` is 7. What does `n as f64 / 2.0` give?', ['3.5', '3', '4', 'An error'], 0, '`n` becomes a decimal number before the division.', gives('3.5', rust`let n = 7;
println!("{}", n as f64 / 2.0);`)),
    mc('`n` is 7. What does `(n / 2) as f64` give?', ['3', '3.5', '4', 'An error'], 0, 'The whole numbers are divided first, so the rest is gone.', gives('3', rust`let n = 7;
println!("{}", (n / 2) as f64);`)),
    mc('Why does `0.1 + 0.2` not show exactly 0.3?', ['The computer can\'t store most decimals exactly', 'It is a mistake in Rust', 'The numbers are too small', 'The type is missing'], 0, 'It is the same in nearly every language.', gives('0.30000000000000004', rust`println!("{}", 0.1 + 0.2);`)),
    qShort('Which type do decimal numbers have?', 'f64', 'The f stands for "floating point".', gives('2.5', 'let x: f64 = 2.5;\nprintln!("{x}");')),
  ],
})
