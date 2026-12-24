// Collections: Going through a vector. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, BOOK, example, fails, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'vec_loops',
  title: 'Going through a vector',
  paragraphs: [
    'There are three ways to loop over a vector. They are the three ways to hand something over: look, change, or use up.',
    '| Loop | Each `x` is | Afterwards |\n| --- | --- | --- |\n| `for x in &v` | a `&`, to look | the vector is still there |\n| `for x in &mut v` | a `&mut`, to change | the vector is still there |\n| `for x in v` | the value itself | the vector is used up |',
    example(rust`let mut prices = vec![10, 20, 30];
for p in &mut prices {
    *p += 1;
}
for p in &prices {
    print!("{p} ");
}
println!();`),
    'The first one is right most of the time. Take the third if you want to move the values somewhere else, for example into another list.',
    `With the place: \`v.iter().enumerate()\`. Two lists at once: \`a.iter().zip(&b)\`. \`iter()\` means the same as \`&v\`, and is needed when a method follows:\n\n${example(rust`let names = vec!["Ana", "Ben"];
let points = vec![72, 90];
for (i, (name, p)) in names.iter().zip(&points).enumerate() {
    println!("{}. {name}: {p}", i + 1);
}`)}`,
    `To compare neighbours, use \`windows(2)\`, and for groups \`chunks(3)\`. Both give slices:\n\n${example(rust`let temps = vec![15, 18, 17];
for pair in temps.windows(2) {
    println!("{:+}", pair[1] - pair[0]);
}`)}`,
    'You can\'t add or remove anything while a loop goes through the vector. Collect what you want to do, or use `retain`, which keeps only what fits: `v.retain(|n| *n > 0);`.',
  ],
  sandboxCode: program(rust`let words = vec!["to", "be", "or", "not"];
for (i, word) in words.iter().enumerate() {
    println!("{i}: {word}");
}
for group in words.chunks(2) {
    println!("{group:?}");
}`),
  sandboxSnippets: [
    snippet('Used up', program(rust`// Shows an error: the first loop has used the list up.
let names = vec![String::from("Ana")];
for name in names {
    println!("{name}");
}
println!("{}", names.len());`)),
    snippet('Removed while looping', program(rust`// Shows an error: the loop still looks into the list.
let mut v = vec![1, -2, 3];
for n in &v {
    if *n < 0 {
        v.pop();
    }
}`)),
    snippet('Keep only some', program(rust`let mut v = vec![1, -2, 3, -4];
v.retain(|n| *n > 0);
println!("{v:?}");`)),
  ],
  readMore: BOOK('ch08-01-vectors', 'The Rust Book: Vectors'),
  challenges: [
    inMain('easy', 'All a bit more expensive', {
      prompt: 'Add 5 to every price in the list itself, and then show the list: `[15, 25, 8]`.',
      given: 'let mut prices = vec![10, 20, 3];',
      add: 'for p in &mut prices {\n    *p += 5;\n}\nprintln!("{prices:?}");',
      hint: '`for p in &mut prices`, and inside `*p += 5;`.',
      shows: '[15, 25, 8]',
      again: { swap: [['vec![10, 20, 3]', 'vec![0]']], shows: '[5]' },
    }),
    inMain('easy', 'Looked at, not used up', {
      prompt: 'The loop uses the list up, so the last line fails. Add one sign, so that it shows both names, and then `2 names`.',
      starter: 'let names = vec![String::from("Ana"), String::from("Ben")];\nfor name in names {\n    println!("{name}");\n}\nprintln!("{} names", names.len());',
      answer: 'let names = vec![String::from("Ana"), String::from("Ben")];\nfor name in &names {\n    println!("{name}");\n}\nprintln!("{} names", names.len());',
      hint: '`for name in &names`',
      shows: 'Ana\nBen\n2 names',
      again: { swap: [['"Ana"', '"Mia"']], shows: 'Mia\nBen\n2 names' },
      tests: [['Without a copy', avoids('clone')]],
    }),
    inMain('easy', 'A numbered list', {
      prompt: 'Show the list with numbers from 1 on: `1. tea`, `2. milk` and so on.',
      given: 'let items = vec!["tea", "milk", "sugar"];',
      add: 'for (i, item) in items.iter().enumerate() {\n    println!("{}. {item}", i + 1);\n}',
      hint: '`items.iter().enumerate()` counts from 0, so show `i + 1`.',
      shows: '1. tea\n2. milk\n3. sugar',
      again: { swap: [['"milk", ', '']], shows: '1. tea\n2. sugar' },
    }),
    fnTask('medium', 'Two lists at once', {
      prompt: 'Write `total(prices: &[f64], pieces: &[i32]) -> f64`: each price times the pieces at the same place, and all added up.',
      write: 'fn total(prices: &[f64], pieces: &[i32]) -> f64 {\n    let mut sum = 0.0;\n    for (price, n) in prices.iter().zip(pieces) {\n        sum += price * *n as f64;\n    }\n    sum\n}',
      main: 'println!("{:.2}", total(&[2.5, 4.0], &[2, 3]));',
      hint: '`for (price, n) in prices.iter().zip(pieces)`. The number of pieces must become an `f64`: `*n as f64`.',
      shows: '17.00',
      calls: [['total(&[], &[])', '0.0'], ['total(&[0.5], &[3])', 1.5]],
    }),
    fnTask('medium', 'Up or down?', {
      prompt: 'Write `changes(values: &[i32]) -> Vec<i32>`, which gives the difference of each value to the one before it: 5, 8, 6 gives 3, -2.',
      write: 'fn changes(values: &[i32]) -> Vec<i32> {\n    let mut result = Vec::new();\n    for pair in values.windows(2) {\n        result.push(pair[1] - pair[0]);\n    }\n    result\n}',
      main: 'println!("{:?}", changes(&[5, 8, 6]));',
      hint: '`values.windows(2)` gives slices with two neighbours each.',
      shows: '[3, -2]',
      calls: [['changes(&[7]).len()', 0], ['changes(&[]).len()', 0], ['changes(&[1, 1, 2])', 'vec![0, 1]']],
    }),
    fnTask('medium', 'Throw out the bad ones', {
      prompt: 'Write `clean(values: &mut Vec<i32>) -> usize`, which removes all negative numbers from the list and gives back how many there were.',
      write: 'fn clean(values: &mut Vec<i32>) -> usize {\n    let before = values.len();\n    values.retain(|n| *n >= 0);\n    before - values.len()\n}',
      main: 'let mut values = vec![4, -1, 0, -7, 9];\nlet removed = clean(&mut values);\nprintln!("{removed} {values:?}");',
      hint: '`values.retain(|n| *n >= 0);` keeps what fits. Compare the length before and after.',
      shows: '2 [4, 0, 9]',
      tests: [after('let mut v = vec![-1, -1]', 'clean(&mut v)', 'v.is_empty()'), after('let mut v = vec![1]; let n', 'n = clean(&mut v)', 'n == 0 && v == [1]')],
    }),
    fnTask('hard', 'Sort them into two', {
      prompt: 'Write `divide(names: Vec<String>) -> (Vec<String>, Vec<String>)`, which takes the list and **moves** the names into two new ones: up to 4 letters, and longer. Nothing may be copied.',
      write: 'fn divide(names: Vec<String>) -> (Vec<String>, Vec<String>) {\n    let mut short = Vec::new();\n    let mut long = Vec::new();\n    for name in names {\n        if name.chars().count() <= 4 {\n            short.push(name);\n        } else {\n            long.push(name);\n        }\n    }\n    (short, long)\n}',
      main: 'let names = vec!["Ana".to_string(), "Maximilian".to_string(), "Zoé!".to_string()];\nlet (short, long) = divide(names);\nprintln!("{short:?} {long:?}");',
      hint: '`for name in names`, without a `&`, gives you each `String` itself. So it can move on.',
      shows: '["Ana", "Zoé!"] ["Maximilian"]',
      calls: [['divide(vec![])', '(vec![], vec![])']],
      tests: [['Without a copy', matches('^(?![\\s\\S]*(clone|to_owned)\\()')]],
    }),
    fnTask('hard', 'The best week', {
      prompt: 'Write `best_week(days: &[i32]) -> Option<(usize, i32)>`. The days are in weeks of seven, and the last week may be shorter. Give the number of the week with the largest sum, counted from 1, and its sum. If two are the same, it is the earlier one. Without days, it is `None`.',
      write: 'fn best_week(days: &[i32]) -> Option<(usize, i32)> {\n    let mut best: Option<(usize, i32)> = None;\n    for (i, week) in days.chunks(7).enumerate() {\n        let mut sum = 0;\n        for day in week {\n            sum += day;\n        }\n        match best {\n            Some((_, most)) if most >= sum => {}\n            _ => best = Some((i + 1, sum)),\n        }\n    }\n    best\n}',
      main: 'println!("{:?}", best_week(&[1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 9]));',
      hint: '`days.chunks(7).enumerate()` gives the weeks with their numbers.',
      shows: 'Some((2, 14))',
      calls: [['best_week(&[])', 'None'], ['best_week(&[-5])', 'Some((1, -5))'], ['best_week(&[1, 0, 0, 0, 0, 0, 0, 1])', 'Some((1, 1))']],
    }),
    fnTask('expert', 'Smooth it', {
      prompt: 'Write `smooth(values: &[f64], width: usize) -> Vec<f64>`, which gives the average of each `width` neighbours: 1, 2, 3, 10 with 2 gives 1.5, 2.5, 6.5. With a width of 0, or if there are fewer values, the result is empty.',
      write: 'fn smooth(values: &[f64], width: usize) -> Vec<f64> {\n    let mut result = Vec::new();\n    if width == 0 {\n        return result;\n    }\n    for part in values.windows(width) {\n        let mut sum = 0.0;\n        for v in part {\n            sum += v;\n        }\n        result.push(sum / width as f64);\n    }\n    result\n}',
      main: 'println!("{:?}", smooth(&[1.0, 2.0, 3.0, 10.0], 2));',
      hint: '`windows(0)` would stop the program, so settle that first. If there are too few values, `windows` gives nothing by itself.',
      shows: '[1.5, 2.5, 6.5]',
      calls: [['smooth(&[1.0], 2).len()', 0], ['smooth(&[1.0], 0).len()', 0], ['smooth(&[4.0, 8.0], 1)', 'vec![4.0, 8.0]'], ['smooth(&[1.0, 2.0, 6.0], 3)', 'vec![3.0]']],
    }),
    fnTask('expert', 'The game of life', {
      prompt: 'In this simple world, each cell is alive (`true`) or not. In the next step, a cell is alive if **exactly one** of its two neighbours is alive now. Outside of the list, nothing lives. Write `next(cells: &[bool]) -> Vec<bool>`. `main` draws ten steps, and a famous triangle appears.',
      write: 'fn next(cells: &[bool]) -> Vec<bool> {\n    let mut result = Vec::new();\n    for i in 0..cells.len() {\n        let left = i > 0 && cells[i - 1];\n        let right = i + 1 < cells.len() && cells[i + 1];\n        result.push(left != right);\n    }\n    result\n}',
      main: 'let mut cells = vec![false; 15];\ncells[7] = true;\nfor _ in 0..4 {\n    for cell in &cells {\n        print!("{}", if *cell { \'#\' } else { \'.\' });\n    }\n    println!();\n    cells = next(&cells);\n}',
      hint: '`i > 0 && cells[i - 1]` is safe at the left end. "Exactly one of two" means that they are different: `left != right`.',
      shows: '.......#.......\n......#.#......\n.....#...#.....\n....#.#.#.#....',
      calls: [['next(&[])', 'Vec::<bool>::new()'], ['next(&[true])', 'vec![false]'], ['next(&[true, true])', 'vec![true, true]'], ['next(&[true, false, true])', 'vec![false, false, false]']],
    }),
  ],
  questions: [
    mc('What is `x` in `for x in &v`, if `v` is a `Vec<i32>`?', ['A &i32', 'An i32', 'A place', 'A &mut i32'], 0, 'You only look, and the vector is still there afterwards.'),
    mc('Which loop can change the values in the vector?', ['for x in &mut v', 'for x in &v', 'for x in v', 'None'], 0, 'With `*x` you reach the value.', gives('[2, 3]', 'let mut v = vec![1, 2];\nfor x in &mut v {\n    *x += 1;\n}\nprintln!("{v:?}");')),
    mc('What about `v` after `for x in v { … }`?', ['It is used up', 'It is empty, but can be used', 'It is unchanged', 'It is sorted'], 0, 'The values have moved into the loop.', fails('E0382', 'let v = vec![1];\nfor x in v {}\nprintln!("{}", v.len());')),
    mc('What does `[1, 4, 9].windows(2)` give?', ['[1, 4] and [4, 9]', '[1, 4] and [9]', '[1], [4] and [9]', '[1, 9]'], 0, 'Each value is once on the right and once on the left.', gives('2', 'println!("{}", [1, 4, 9].windows(2).count());')),
    mc('And `[1, 4, 9].chunks(2)`?', ['[1, 4] and [9]', '[1, 4] and [4, 9]', '[1, 4, 9]', '[4, 9] and [1]'], 0, 'Groups without overlapping. The last one may be shorter.', gives('[1, 4] [9]', 'for c in [1, 4, 9].chunks(2) {\n    print!("{c:?} ");\n}')),
    mc('What does `a.iter().zip(&b)` do if `b` is shorter?', ['It stops at the end of b', 'It stops the program', 'It fills up with 0', 'It begins with b again'], 0, 'There are only as many pairs as in the shorter list.', gives('1', 'println!("{}", [1, 2, 3].iter().zip(&[9]).count());')),
    mc('What does `v.retain(|n| *n > 0)` do?', ['It keeps only the positive numbers', 'It removes the positive numbers', 'It counts them', 'It makes them positive'], 0, 'What isn\'t kept is gone.', gives('[1, 3]', 'let mut v = vec![1, -2, 3];\nv.retain(|n| *n > 0);\nprintln!("{v:?}");')),
    mc('Why can\'t you `push` into a vector while looping over it?', ['The loop might look at memory that is no longer valid', 'push is too slow', 'The vector is full', 'You can'], 0, 'It is the same rule of lending as always.', fails('E0502', 'let mut v = vec![1];\nfor x in &v {\n    v.push(*x);\n}')),
    qShort('Which method adds the place to each value of an iterator? Write its name only.', 'enumerate', 'It counts from 0.'),
  ],
})
