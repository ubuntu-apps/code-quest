// Decisions and loops: Totals, counts and the best. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, gives, inMain, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'loop_patterns',
  title: 'Totals, counts and the best',
  paragraphs: [
    'A few patterns come back in nearly every program. All of them have a variable that is made **before** the loop and changed inside it.',
    '**Total**: start at 0 and add. **Count**: start at 0 and add 1 whenever something is true.',
    example(rust`let mut total = 0;
let mut large = 0;
for n in [120, 45, 300] {
    total += n;
    if n > 100 {
        large += 1;
    }
}
println!("{total} in all, {large} above 100");`),
    '`[120, 45, 300]` is an array: several values in a row. A `for` goes through it just like through a range. You will learn more about arrays in quest 6.',
    'For a **product**, start at 1. With 0, everything would stay 0.',
    `**The best**: keep the best so far, and change it when something better comes. But what should it start with? 0 is wrong if all values are negative. The smallest number there is always works: \`i32::MIN\`. For the smallest value, take \`i32::MAX\`:\n\n${example(rust`let mut coldest = i32::MAX;
for degrees in [4, -7, 2] {
    if degrees < coldest {
        coldest = degrees;
    }
}
println!("Coldest: {coldest}");`)}`,
    '**Found or not**: a `bool` that starts as `false` and becomes `true` when it happens. It never goes back.',
    'Products grow fast. A `u64` has room for numbers with 19 digits, and if even that isn\'t enough, Rust tells you.',
  ],
  sandboxCode: program(rust`let mut product: u64 = 1;
for i in 1..=15 {
    product *= i;
    println!("{i}: {product}");
}`),
  sandboxSnippets: [
    snippet('Count some', program(rust`let mut count = 0;
for i in 1..=100 {
    if i % 7 == 0 {
        count += 1;
    }
}
println!("{count}");`)),
    snippet('Was there one?', program(rust`let mut negative = false;
for n in [3, 8, -1, 5] {
    if n < 0 {
        negative = true;
    }
}
println!("{negative}");`)),
    snippet('Too large', program(rust`// Shows an error: the product no longer fits into an i32.
let mut product = 1;
for i in 1..=20 {
    product *= i;
}
println!("{product}");`)),
  ],
  readMore: BOOK('ch03-05-control-flow', 'The Rust Book: Control Flow'),
  challenges: [
    inMain('easy', 'How many passed?', {
      prompt: 'Count the results of 50 or more, and show `Passed: 3`.',
      given: rust`let results = [72, 50, 31, 90, 49];`,
      add: rust`let mut passed = 0;
for points in results {
    if points >= 50 {
        passed += 1;
    }
}
println!("Passed: {passed}");`,
      hint: 'Go through it with `for points in results`, and add 1 when the condition is true.',
      shows: 'Passed: 3',
      again: { swap: [['[72, 50, 31, 90, 49]', '[10, 20]']], shows: 'Passed: 0' },
    }),
    inMain('easy', 'All multiplied', {
      prompt: 'Multiply all the numbers, and show the result: `120`.',
      given: rust`let numbers = [2, 3, 4, 5];`,
      add: rust`let mut product = 1;
for n in numbers {
    product *= n;
}
println!("{product}");`,
      hint: 'A product starts at 1.',
      shows: '120',
      again: { swap: [['[2, 3, 4, 5]', '[7, 7, 2]']], shows: '98' },
    }),
    inMain('easy', 'Sum of the even ones', {
      prompt: 'Add up all even numbers from 1 to `n`: for 10, show `30`.',
      given: rust`let n = 10;`,
      add: rust`let mut sum = 0;
for i in 1..=n {
    if i % 2 == 0 {
        sum += i;
    }
}
println!("{sum}");`,
      hint: 'Add only if `i % 2 == 0`.',
      shows: '30',
      again: { swap: [['n = 10', 'n = 7']], shows: '12' },
    }),
    inMain('medium', 'The coldest day', {
      prompt: 'Read temperatures, one in each line, and show the lowest: `Coldest: -8`.',
      headers: ['std::io'],
      add: rust`let mut coldest = i32::MAX;
for line in io::stdin().lines() {
    let degrees: i32 = line.unwrap().trim().parse().unwrap();
    if degrees < coldest {
        coldest = degrees;
    }
}
println!("Coldest: {coldest}");`,
      hint: 'Start with `i32::MAX`, so that every real temperature is lower.',
      input: '3\n-8\n0\n-2\n',
      shows: 'Coldest: -8',
      again: { input: '25\n19\n31\n', shows: 'Coldest: 19' },
    }),
    inMain('medium', 'The average', {
      prompt: 'Show the average of the numbers with one decimal: `Average: 6.5`. Count them in the loop, too.',
      given: rust`let numbers = [8, 3, 10, 5];`,
      add: rust`let mut sum = 0;
let mut count = 0;
for n in numbers {
    sum += n;
    count += 1;
}
println!("Average: {:.1}", sum as f64 / count as f64);`,
      hint: 'You need a total and a count. Turn both into an `f64` at the end.',
      shows: 'Average: 6.5',
      again: { swap: [['[8, 3, 10, 5]', '[1, 2, 2]']], shows: 'Average: 1.7' },
    }),
    inMain('medium', 'The wrong start', {
      prompt: 'This should show the best result, but with only negative numbers it shows `Best: 0`. Repair it.',
      starter: rust`let mut best = 0;
for points in [-5, -2, -9] {
    if points > best {
        best = points;
    }
}
println!("Best: {best}");`,
      answer: rust`let mut best = i32::MIN;
for points in [-5, -2, -9] {
    if points > best {
        best = points;
    }
}
println!("Best: {best}");`,
      hint: '0 is larger than all of them. Start with the smallest number there is: `i32::MIN`.',
      shows: 'Best: -2',
      again: { swap: [['[-5, -2, -9]', '[4, 11, 7]']], shows: 'Best: 11' },
    }),
    inMain('hard', 'Factorial', {
      prompt: '5! means 1 times 2 times 3 times 4 times 5. Show the factorial of `n`: `20! = 2432902008176640000`. That needs a large type.',
      given: rust`let n = 20;`,
      add: rust`let mut product: u64 = 1;
for i in 1..=n {
    product *= i;
}
println!("{n}! = {product}");`,
      hint: 'Write down the type: `let mut product: u64 = 1;`.',
      shows: '20! = 2432902008176640000',
      again: { swap: [['n = 20', 'n = 5']], shows: '5! = 120' },
    }),
    inMain('hard', 'Best player', {
      prompt: 'Each line has a name and points. Show who has the most points, such as `Mia with 90`. If two have the same, the first one counts.',
      headers: ['std::io'],
      add: rust`let mut best_name = String::new();
let mut best_points = i32::MIN;
for line in io::stdin().lines() {
    let line = line.unwrap();
    let (name, points) = line.trim().split_once(' ').unwrap();
    let points: i32 = points.parse().unwrap();
    if points > best_points {
        best_points = points;
        best_name = name.to_string();
    }
}
println!("{best_name} with {best_points}");`,
      hint: 'Keep two things: the best points and the name that belongs to them. `name.to_string()` makes a text of its own that stays when the line is gone.',
      input: 'Ana 72\nMia 90\nBen 90\n',
      shows: 'Mia with 90',
      again: { input: 'Joe -3\nLea -1\n', shows: 'Lea with -1' },
    }),
    inMain('expert', 'The second best', {
      prompt: 'Show the largest and the second largest number: `9 and 7`. All numbers are different.',
      given: rust`let numbers = [4, 9, 1, 7, 3];`,
      add: rust`let mut first = i32::MIN;
let mut second = i32::MIN;
for n in numbers {
    if n > first {
        second = first;
        first = n;
    } else if n > second {
        second = n;
    }
}
println!("{first} and {second}");`,
      hint: 'If a number beats the first, the old first becomes the second. If not, it may still beat the second.',
      shows: '9 and 7',
      again: [{ swap: [['[4, 9, 1, 7, 3]', '[1, 2, 3]']], shows: '3 and 2' }, { swap: [['[4, 9, 1, 7, 3]', '[8, 1, 5]']], shows: '8 and 5' }],
    }),
    inMain('expert', 'The longest run', {
      prompt: 'How many days in a row did it rain at most? `1` means rain. For the days below, show `Longest: 3`.',
      given: rust`let days = [1, 0, 1, 1, 1, 0, 1, 1];`,
      add: rust`let mut longest = 0;
let mut run = 0;
for day in days {
    if day == 1 {
        run += 1;
        if run > longest {
            longest = run;
        }
    } else {
        run = 0;
    }
}
println!("Longest: {longest}");`,
      hint: 'Count the current run, and set it back to 0 on a dry day. Keep the longest one so far.',
      shows: 'Longest: 3',
      again: [{ swap: [['[1, 0, 1, 1, 1, 0, 1, 1]', '[0, 0, 0]']], shows: 'Longest: 0' }, { swap: [['[1, 0, 1, 1, 1, 0, 1, 1]', '[1, 0, 1, 1]']], shows: 'Longest: 2' }],
    }),
  ],
  questions: [
    mc('With which value does a total begin?', ['0', '1', 'i32::MIN', 'The first number'], 0, 'Adding 0 changes nothing.'),
    mc('With which value does a product begin?', ['1', '0', 'i32::MAX', '10'], 0, 'With 0, every product stays 0.'),
    mc('What is a safe start for the **largest** value?', ['i32::MIN', 'i32::MAX', '0', '1'], 0, 'Every other number is larger, so the first one is taken in any case.', gives('-2147483648', rust`println!("{}", i32::MIN);`)),
    mc('What does this show?\n```\nlet mut c = 0;\nfor n in [5, 8, 11] {\n    if n % 2 == 1 {\n        c += 1;\n    }\n}\nprintln!("{c}");\n```', ['2', '16', '3', '1'], 0, 'It counts the odd ones, 5 and 11.', gives('2', rust`let mut c = 0;
for n in [5, 8, 11] {
    if n % 2 == 1 {
        c += 1;
    }
}
println!("{c}");`)),
    mc('Why must `total` be made before the loop?', ['Otherwise it would begin at 0 in every round', 'A loop can\'t contain let', 'It is faster', 'Otherwise it can\'t be a number'], 0, 'And after the loop, nobody would know it any more.'),
    mc('A `bool` says whether something was found. What must you avoid?', ['Setting it back to false when a later value doesn\'t fit', 'Starting with false', 'Setting it to true twice', 'Showing it after the loop'], 0, 'One hit is enough. An `else` that sets it to false would forget it.'),
    mc('What happens if a product gets too large for its type?', ['Rust stops the program', 'It becomes 0', 'It is rounded', 'The type grows'], 0, 'You see "attempt to multiply with overflow".', fails('multiply with overflow', rust`let mut p = 1;
for i in 1..=20 {
    p *= i;
}
println!("{p}");`)),
    mc('What does this show?\n```\nlet mut t = 0;\nfor i in 1..=4 {\n    t += i;\n}\nprintln!("{t}");\n```', ['10', '4', '24', '6'], 0, '1 + 2 + 3 + 4.', gives('10', rust`let mut t = 0;
for i in 1..=4 {
    t += i;
}
println!("{t}");`)),
    qShort('With what value do you begin when you look for the smallest `i32`? Write it with `i32::`.', 'i32::MAX', 'Every other number is smaller.', gives('2147483647', rust`println!("{}", i32::MAX);`)),
  ],
})
