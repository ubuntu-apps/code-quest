// First steps side quest (medium): A pizza evening. Lesson, Try-it snippets, challenges and quiz.
import { gives, inMain, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('medium', {
  id: 'proj_pizza',
  title: 'A pizza evening',
  paragraphs: [
    'Friends are coming, and there will be pizza. Your program works out how many to order and what everybody pays:',
    '```\nlet people = 11;\nlet slices_each = 3;\nlet price = 9.5;\n```',
    'Every pizza has 8 slices, and only whole pizzas can be ordered. This is the finished plan:',
    '```text\nPizzas:             5\nSlices left:        7\nTotal:          47.50\nEach pays:       4.32\n```',
    'The numbers of people and slices are whole numbers, but the price is an `f64`. You will need `as f64` in the right place.',
    'Four and a bit pizzas means five. You have done that before with buses: add one less than a full pizza, then divide.',
  ],
  sandboxCode: program(rust`let slices = 33;
println!("{} full pizzas", slices / 8);
println!("{} slices more", slices % 8);`),
  sandboxSnippets: [
    snippet('Always enough', program(rust`println!("{}", (32 + 7) / 8);
println!("{}", (33 + 7) / 8);`)),
    snippet('Whole times decimal', program(rust`let pizzas = 5;
let price = 9.5;
println!("{:.2}", pizzas as f64 * price);`)),
  ],
  challenges: [
    inMain('easy', 'How many slices?', {
      prompt: 'Show how many slices are needed in all: `Slices: 33`.',
      given: rust`let people = 11;
let slices_each = 3;`,
      add: rust`println!("Slices: {}", people * slices_each);`,
      hint: 'Every person gets the same number of slices.',
      shows: 'Slices: 33',
      again: { swap: [['people = 11', 'people = 4'], ['slices_each = 3', 'slices_each = 2']], shows: 'Slices: 8' },
    }),
    inMain('easy', 'What it costs', {
      prompt: 'Show the price of all pizzas with two decimals: `Total: 47.50`.',
      given: rust`let pizzas = 5;
let price = 9.5;`,
      add: rust`println!("Total: {:.2}", pizzas as f64 * price);`,
      hint: '`pizzas` is a whole number, so it needs `as f64`.',
      shows: 'Total: 47.50',
      again: { swap: [['pizzas = 5', 'pizzas = 2'], ['price = 9.5', 'price = 11.25']], shows: 'Total: 22.50' },
    }),
    inMain('medium', 'How many pizzas?', {
      prompt: 'Show how many whole pizzas are needed for that many slices: `Pizzas: 5`. A pizza has 8 slices.',
      given: rust`let slices = 33;`,
      add: rust`println!("Pizzas: {}", (slices + 7) / 8);`,
      hint: 'Add 7 before you divide by 8. Then a pizza that is only needed in part counts as a whole one.',
      shows: 'Pizzas: 5',
      again: [
        { swap: [['slices = 33', 'slices = 32']], shows: 'Pizzas: 4' },
        { swap: [['slices = 33', 'slices = 1']], shows: 'Pizzas: 1' },
      ],
    }),
    inMain('medium', 'Slices left', {
      prompt: 'Show how many slices are left after everybody has eaten: `Slices left: 7`. Work out the pizzas from `slices` first.',
      given: rust`let slices = 33;`,
      add: rust`let pizzas = (slices + 7) / 8;
println!("Slices left: {}", pizzas * 8 - slices);`,
      hint: '5 pizzas have 40 slices. Take away those that are eaten.',
      shows: 'Slices left: 7',
      again: { swap: [['slices = 33', 'slices = 16']], shows: 'Slices left: 0' },
    }),
    inMain('hard', 'One extra each?', {
      prompt: 'Is there enough left, so that **everybody** can have one more slice? Show `Enough for one more: false`.',
      given: rust`let people = 11;
let slices_each = 3;`,
      add: rust`let slices = people * slices_each;
let left = (slices + 7) / 8 * 8 - slices;
println!("Enough for one more: {}", left >= people);`,
      hint: 'Work out what is left as before, and compare it with the number of people.',
      shows: 'Enough for one more: false',
      again: [
        { swap: [['people = 11', 'people = 4'], ['slices_each = 3', 'slices_each = 3']], shows: 'Enough for one more: true' },
        { swap: [['people = 11', 'people = 7']], shows: 'Enough for one more: false' },
      ],
    }),
    inMain('expert', 'The whole plan', {
      prompt: 'Show the whole plan, 21 characters wide. A pizza has 8 slices. Prices have two decimals, and everybody pays the same.\n\n```text\nPizzas:             5\nSlices left:        7\nTotal:          47.50\nEach pays:       4.32\n```',
      given: rust`let people = 11;
let slices_each = 3;
let price = 9.5;`,
      add: rust`let slices = people * slices_each;
let pizzas = (slices + 7) / 8;
let total = pizzas as f64 * price;
println!("{:<12}{:>9}", "Pizzas:", pizzas);
println!("{:<12}{:>9}", "Slices left:", pizzas * 8 - slices);
println!("{:<12}{:>9.2}", "Total:", total);
println!("{:<12}{:>9.2}", "Each pays:", total / people as f64);`,
      hint: 'All four lines have the label in 12 places and the value in 9. For the prices, add `.2` to the width.',
      shows: 'Pizzas:             5\nSlices left:        7\nTotal:          47.50\nEach pays:       4.32',
      again: { swap: [['people = 11', 'people = 4'], ['slices_each = 3', 'slices_each = 4'], ['price = 9.5', 'price = 12.0']], shows: 'Pizzas:             2\nSlices left:        0\nTotal:          24.00\nEach pays:       6.00' },
    }),
  ],
  questions: [
    mc('What does `(16 + 7) / 8` give?', ['2', '3', '2.875', '1'], 0, '23 divided by 8 is 2, and the rest is dropped. So 16 slices need exactly 2 pizzas.', gives('2', rust`println!("{}", (16 + 7) / 8);`)),
    mc('What does `(17 + 7) / 8` give?', ['3', '2', '24', '4'], 0, 'One slice more than 16, and a third pizza is needed.', gives('3', rust`println!("{}", (17 + 7) / 8);`)),
    mc('Why is there `as f64` in `pizzas as f64 * price`?', ['Rust doesn\'t mix whole and decimal numbers', 'It rounds the result', 'It makes the program faster', 'pizzas would be too large'], 0, '`as` turns the whole number into a decimal one first.', gives('19', rust`let pizzas = 2;
println!("{}", pizzas as f64 * 9.5);`)),
    mc('What does `println!("{:>7.2}", 4.318);` show?', ['4.32, with three spaces in front', '4.318, with two spaces in front', '4.32, with three spaces behind it', '4.31, with three spaces in front'], 0, '4.32 takes 4 of the 7 places.', gives('[   4.32]', rust`println!("[{:>7.2}]", 4.318);`)),
    mc('How many places does a value take with `{:<12}{:>9}` in all?', ['21', '12', '9', '3'], 0, '12 for the label and 9 for the value.', gives('21', rust`println!("{}", format!("{:<12}{:>9}", "a", 1).len());`)),
    mc('7 people each want 3 slices, and a pizza has 8. How many slices are left?', ['3', '5', '21', '0'], 0, '21 slices need 3 pizzas with 24 slices.', gives('3', rust`println!("{}", (21 + 7) / 8 * 8 - 21);`)),
  ],
})
