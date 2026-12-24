// Decisions and loops side quest (medium): A week of steps. Lesson, Try-it snippets, challenges and quiz.
import { fails, gives, inMain, makeProject, mc, program, programWith, rust, snippet } from '../_builders.mjs'

export default makeProject('medium', {
  id: 'proj_steps',
  title: 'A week of steps',
  paragraphs: [
    'A watch counts the steps of each day. Write a program that reads them, one day in each line, and makes a report:',
    '```text\n8200\n12500\n4100\n10000\n```',
    '```text\nDay 1  ########\nDay 2  ############ goal\nDay 3  ####\nDay 4  ########## goal\nTotal: 34800\nBest: day 2 with 12500\nGoals: 2, longest run: 1\n```',
    'Each `#` stands for 1000 full steps. The goal is 10000 steps or more. And the longest run says how many days **in a row** the goal was reached.',
    'You will need a total, a count, the best, and a run: all of them in the same loop.',
  ],
  sandboxCode: program(rust`let steps = 8200;
println!("{}", "#".repeat(steps / 1000));`),
  sandboxSnippets: [
    snippet('Which day?', program(rust`let days = [8200, 12500, 4100];
for (i, steps) in days.into_iter().enumerate() {
    println!("Day {}: {steps}", i + 1);
}`)),
    snippet('Count along', programWith(['std::io'], rust`let mut day = 0;
for line in io::stdin().lines() {
    day += 1;
    println!("Day {day}: {}", line.unwrap());
}`)),
  ],
  challenges: [
    inMain('easy', 'One bar', {
      prompt: 'Show a `#` for every 1000 full steps, and ` goal` behind it if there are 10000 or more: `############ goal`.',
      given: rust`let steps = 12500;`,
      add: rust`let bar = "#".repeat(steps / 1000);
if steps >= 10000 {
    println!("{bar} goal");
} else {
    println!("{bar}");
}`,
      hint: '`"#".repeat(steps / 1000)` is the bar.',
      shows: '############ goal',
      again: [{ swap: [['steps = 12500', 'steps = 4100']], shows: '####' }, { swap: [['steps = 12500', 'steps = 10000']], shows: '########## goal' }],
    }),
    inMain('easy', 'The total', {
      prompt: 'Read the steps, one day in each line, and show the total: `Total: 34800`.',
      headers: ['std::io'],
      add: rust`let mut total = 0;
for line in io::stdin().lines() {
    let steps: i32 = line.unwrap().trim().parse().unwrap();
    total += steps;
}
println!("Total: {total}");`,
      hint: 'Go through the lines, turn each into a number, and add it.',
      input: '8200\n12500\n4100\n10000\n',
      shows: 'Total: 34800',
      again: { input: '500\n', shows: 'Total: 500' },
    }),
    inMain('medium', 'The best day', {
      prompt: 'Show the best day and its steps: `Best: day 2 with 12500`. The days count from 1. If two are the same, the earlier one counts.',
      given: rust`let days = [8200, 12500, 4100, 12500];`,
      add: rust`let mut best_day = 0;
let mut best_steps = 0;
let mut day = 0;
for steps in days {
    day += 1;
    if steps > best_steps {
        best_steps = steps;
        best_day = day;
    }
}
println!("Best: day {best_day} with {best_steps}");`,
      hint: 'Count the day in the loop. When there is a better one, keep both the steps and the day.',
      shows: 'Best: day 2 with 12500',
      again: { swap: [['[8200, 12500, 4100, 12500]', '[900, 30, 70]']], shows: 'Best: day 1 with 900' },
    }),
    inMain('medium', 'The average without lazy days', {
      prompt: 'Days with fewer than 1000 steps don\'t count, because the watch was at home. Show the average of the others as a whole number: `Average: 8000`. If there are none, show `No data`.',
      given: rust`let days = [8200, 300, 7800, 0];`,
      add: rust`let mut total = 0;
let mut count = 0;
for steps in days {
    if steps < 1000 {
        continue;
    }
    total += steps;
    count += 1;
}
if count == 0 {
    println!("No data");
} else {
    println!("Average: {}", total / count);
}`,
      hint: '`continue` skips the lazy days. And never divide by 0.',
      shows: 'Average: 8000',
      again: [{ swap: [['[8200, 300, 7800, 0]', '[10, 20]']], shows: 'No data' }, { swap: [['[8200, 300, 7800, 0]', '[1000, 999]']], shows: 'Average: 1000' }],
    }),
    inMain('hard', 'Goals in a row', {
      prompt: 'Count how often the goal of 10000 was reached, and how many days in a row at most: `Goals: 4, longest run: 3`.',
      given: rust`let days = [10000, 3000, 11000, 12000, 10500, 200];`,
      add: rust`let mut goals = 0;
let mut run = 0;
let mut longest = 0;
for steps in days {
    if steps >= 10000 {
        goals += 1;
        run += 1;
        if run > longest {
            longest = run;
        }
    } else {
        run = 0;
    }
}
println!("Goals: {goals}, longest run: {longest}");`,
      hint: 'Three variables: all goals, the current run, and the longest so far. Without a goal, the run goes back to 0.',
      shows: 'Goals: 4, longest run: 3',
      again: [{ swap: [['[10000, 3000, 11000, 12000, 10500, 200]', '[1, 2, 3]']], shows: 'Goals: 0, longest run: 0' }, { swap: [['[10000, 3000, 11000, 12000, 10500, 200]', '[10000, 10000, 5, 10000]']], shows: 'Goals: 3, longest run: 2' }],
    }),
    inMain('expert', 'The whole report', {
      prompt: 'Read the days, and show the whole report:\n\n```text\nDay 1  ########\nDay 2  ############ goal\nDay 3  ####\nDay 4  ########## goal\nTotal: 34800\nBest: day 2 with 12500\nGoals: 2, longest run: 1\n```',
      headers: ['std::io'],
      add: rust`let mut day = 0;
let mut total = 0;
let mut best_day = 0;
let mut best_steps = 0;
let mut goals = 0;
let mut run = 0;
let mut longest = 0;
for line in io::stdin().lines() {
    let steps: usize = line.unwrap().trim().parse().unwrap();
    day += 1;
    total += steps;
    if steps > best_steps {
        best_steps = steps;
        best_day = day;
    }
    let bar = "#".repeat(steps / 1000);
    if steps >= 10000 {
        println!("Day {day}  {bar} goal");
        goals += 1;
        run += 1;
        if run > longest {
            longest = run;
        }
    } else {
        println!("Day {day}  {bar}");
        run = 0;
    }
}
println!("Total: {total}");
println!("Best: day {best_day} with {best_steps}");
println!("Goals: {goals}, longest run: {longest}");`,
      hint: 'Put all the parts into one loop. `repeat` wants the type `usize`, which is for counting and for places: `let steps: usize = …`.',
      input: '8200\n12500\n4100\n10000\n',
      shows: 'Day 1  ########\nDay 2  ############ goal\nDay 3  ####\nDay 4  ########## goal\nTotal: 34800\nBest: day 2 with 12500\nGoals: 2, longest run: 1',
      again: { input: '10000\n10900\n', shows: 'Day 1  ########## goal\nDay 2  ########## goal\nTotal: 20900\nBest: day 2 with 10900\nGoals: 2, longest run: 2' },
    }),
  ],
  questions: [
    mc('What does `"#".repeat(4900 / 1000)` give?', ['####', '#####', '4900 signs', '#'], 0, '4900 / 1000 is 4 in whole numbers.', gives('####', rust`println!("{}", "#".repeat(4900 / 1000));`)),
    mc('Two days have the same best result. Which one does `if steps > best` keep?', ['The first', 'The last', 'Both', 'None'], 0, 'With `>=`, it would be the last one.'),
    mc('Why must you check whether `count` is 0 before you calculate the average?', ['Dividing by 0 stops the program', 'The average would be negative', 'count could be a text', 'You needn\'t'], 0, 'Rust stops a whole-number division by 0.', fails('divide by zero', rust`let count: i32 = "0".parse().unwrap();
println!("{}", 10 / count);`)),
    mc('What must happen with the current run on a day without a goal?', ['It goes back to 0', 'It stays as it is', 'It becomes the longest', 'It goes down by 1'], 0, 'The next run begins again.'),
    mc('What is the type `usize` for?', ['For counting and for places, never below 0', 'For texts', 'For decimal numbers', 'For very small numbers'], 0, '`repeat`, `len` and `count` work with it.', fails('E0308', rust`let n: i32 = 3;
println!("{}", "#".repeat(n));`)),
    mc('Where do the lines `Total:` and `Best:` belong?', ['After the loop', 'In the loop', 'Before the loop', 'In the else'], 0, 'Only then have all days been seen.'),
  ],
})
