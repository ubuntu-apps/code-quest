// Ownership and borrowing: A piece of a list: &[T]. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, BOOK, example, fails, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'list_slices',
  title: 'A piece of a list: &[T]',
  paragraphs: [
    'You have looped over arrays such as `[4, 8, 15]`. An array is a row of values of the same type, and you reach each one with its place in square brackets, counted from 0:',
    example(rust`let points = [40, 72, 55];
println!("{} {}", points[0], points.len());`),
    `To hand an array to a function, lend it as a **slice**, with the type \`&[i32]\`. So the function works for lists of any length:\n\n${fnExample(rust`fn total(numbers: &[i32]) -> i32 {
    let mut sum = 0;
    for n in numbers {
        sum += n;
    }
    sum
}`, rust`println!("{}", total(&[1, 2, 3]));
let week = [5, 0, 7, 3];
println!("{} {}", total(&week), total(&week[..2]));`)}`,
    '`&week[..2]` is a slice of a slice: only the first two values, and nothing is copied. The function doesn\'t even notice.',
    `With \`&mut [i32]\`, the function may change the values, but not how many there are:\n\n${fnExample(rust`fn double_all(numbers: &mut [i32]) {
    for n in numbers {
        *n *= 2;
    }
}`, rust`let mut a = [1, 2, 3];
double_all(&mut a);
println!("{a:?}");`)}`,
    '**What if the place doesn\'t exist?** In C, `points[7]` simply reads some other memory, and that is how many attacks begin. In Rust, the program stops with a clear message.',
    'If you aren\'t sure, ask with `numbers.get(7)`. It gives `Some(&value)`, or `None`.',
    'For places, Rust uses the type `usize`, which can\'t be negative. Turn another number into it with `n as usize`.',
  ],
  sandboxCode: fnProgram(rust`fn largest(numbers: &[i32]) -> i32 {
    let mut best = numbers[0];
    for &n in numbers {
        if n > best {
            best = n;
        }
    }
    best
}`, rust`let a = [3, 9, 4, 1];
println!("{}", largest(&a));
println!("{}", largest(&a[2..]));`),
  sandboxSnippets: [
    snippet('Past the end', program(rust`// Shows an error: the array has only 3 places.
let points = [40, 72, 55];
let place = points.len();
println!("{}", points[place]);`)),
    snippet('Ask with get', program(rust`let points = [40, 72, 55];
for place in [1, 7] {
    match points.get(place) {
        Some(p) => println!("{place}: {p}"),
        None => println!("{place}: there is nothing"),
    }
}`)),
    snippet('The first and the last', program(rust`let points = [40, 72, 55];
println!("{:?} {:?}", points.first(), points.last());
let empty: [i32; 0] = [];
println!("{:?}", empty.first());`)),
  ],
  readMore: BOOK('ch04-03-slices', 'The Rust Book: The Slice Type'),
  challenges: [
    inMain('easy', 'First and last', {
      prompt: 'Show the first and the last number: `4 and 42`. It must work for every length.',
      given: 'let numbers = [4, 8, 15, 16, 23, 42];',
      add: 'println!("{} and {}", numbers[0], numbers[numbers.len() - 1]);',
      hint: 'The places begin at 0, so the last one is `numbers.len() - 1`.',
      shows: '4 and 42',
      again: { swap: [['[4, 8, 15, 16, 23, 42]', '[7, 1]']], shows: '7 and 1' },
    }),
    fnTask('easy', 'The sum of any list', {
      prompt: 'Write `total(numbers: &[i32]) -> i32`, which adds up all the numbers of a lent list.',
      write: 'fn total(numbers: &[i32]) -> i32 {\n    let mut sum = 0;\n    for n in numbers {\n        sum += n;\n    }\n    sum\n}',
      main: 'let week = [5, 0, 7, 3];\nprintln!("{}", total(&week));',
      hint: 'It is the loop you know, inside a function.',
      shows: '15',
      calls: [['total(&[])', 0], ['total(&[-1, 1, 10])', 10]],
    }),
    fnTask('easy', 'Only the weekend', {
      prompt: '`total` is there. In `main`, show the sum of the whole week, and then the sum of the last two days, each in its own line. Use a slice for it.',
      starter: fnProgram('fn total(numbers: &[i32]) -> i32 {\n    let mut sum = 0;\n    for n in numbers {\n        sum += n;\n    }\n    sum\n}', 'let week = [1, 2, 3, 4, 5, 20, 30];\n'),
      answer: fnProgram('fn total(numbers: &[i32]) -> i32 {\n    let mut sum = 0;\n    for n in numbers {\n        sum += n;\n    }\n    sum\n}', 'let week = [1, 2, 3, 4, 5, 20, 30];\nprintln!("{}", total(&week));\nprintln!("{}", total(&week[5..]));'),
      hint: '`&week[5..]` begins at the sixth day.',
      shows: '65\n50',
      again: { swap: [['[1, 2, 3, 4, 5, 20, 30]', '[1, 1, 1, 1, 1, 1, 2]']], shows: '8\n3' },
    }),
    fnTask('medium', 'Find the place', {
      prompt: 'Write `place_of(numbers: &[i32], wanted: i32) -> i32`, which gives the place of the first `wanted`, or -1 if it isn\'t there.',
      write: 'fn place_of(numbers: &[i32], wanted: i32) -> i32 {\n    for (i, n) in numbers.iter().enumerate() {\n        if *n == wanted {\n            return i as i32;\n        }\n    }\n    -1\n}',
      main: 'println!("{} {}", place_of(&[5, 8, 2], 2), place_of(&[5, 8, 2], 7));',
      hint: '`numbers.iter().enumerate()` gives the place and a reference to the number. `i` is a `usize`, so give back `i as i32`.',
      shows: '2 -1',
      calls: [['place_of(&[3, 3], 3)', 0], ['place_of(&[], 1)', -1]],
    }),
    fnTask('medium', 'More for everybody', {
      prompt: 'Write `add_bonus(points: &mut [i32], bonus: i32)`, which adds the bonus to every number, but none may get above 100.',
      write: 'fn add_bonus(points: &mut [i32], bonus: i32) {\n    for p in points {\n        *p = (*p + bonus).min(100);\n    }\n}',
      main: 'let mut points = [40, 95, 72];\nadd_bonus(&mut points, 10);\nprintln!("{points:?}");',
      hint: 'In `for p in points`, each `p` is a `&mut i32`: `*p = (*p + bonus).min(100);`.',
      shows: '[50, 100, 82]',
      tests: [after('let mut a = [0, 100]', 'add_bonus(&mut a, 1)', 'a == [1, 100]'), after('let mut a: [i32; 0] = []', 'add_bonus(&mut a, 1)', 'a.is_empty()')],
    }),
    inMain('medium', 'No crash, please', {
      prompt: 'This stops when the place doesn\'t exist. Use `get` and a `match`, so that it shows `No seat 9`. For a place that exists, it shows `Seat 1: Ben`.',
      starter: 'let seats = ["Ana", "Ben", "Mia"];\nlet wanted = 9;\nprintln!("Seat {wanted}: {}", seats[wanted]);',
      answer: 'let seats = ["Ana", "Ben", "Mia"];\nlet wanted = 9;\nmatch seats.get(wanted) {\n    Some(name) => println!("Seat {wanted}: {name}"),\n    None => println!("No seat {wanted}"),\n}',
      hint: '`match seats.get(wanted)` with the arms `Some(name) => …` and `None => …`.',
      shows: 'No seat 9',
      again: { swap: [['wanted = 9', 'wanted = 1']], shows: 'Seat 1: Ben' },
    }),
    fnTask('hard', 'Always growing?', {
      prompt: 'Write `is_sorted(numbers: &[i32]) -> bool`, which says whether no number is smaller than the one before it. A list with one number or none is sorted. Write the loop yourself.',
      write: 'fn is_sorted(numbers: &[i32]) -> bool {\n    for i in 1..numbers.len() {\n        if numbers[i] < numbers[i - 1] {\n            return false;\n        }\n    }\n    true\n}',
      main: 'println!("{} {}", is_sorted(&[1, 3, 3, 9]), is_sorted(&[1, 5, 2]));',
      hint: 'Compare each place with the one before, beginning at place 1. For an empty list, `1..0` is an empty range.',
      shows: 'true false',
      calls: [['is_sorted(&[])', true], ['is_sorted(&[4])', true], ['is_sorted(&[2, 1])', false]],
      tests: [['Has a loop of its own', matches('\\b(for|while|loop)\\b')]],
    }),
    fnTask('hard', 'Turn it round', {
      prompt: 'Write `turn(numbers: &mut [i32])`, which turns the order of the numbers round, in the list itself. Don\'t use `reverse`. The method `numbers.swap(i, j)` swaps two places.',
      write: 'fn turn(numbers: &mut [i32]) {\n    let length = numbers.len();\n    for i in 0..length / 2 {\n        numbers.swap(i, length - 1 - i);\n    }\n}',
      main: 'let mut a = [1, 2, 3, 4, 5];\nturn(&mut a);\nprintln!("{a:?}");',
      hint: 'Swap the first with the last, the second with the last but one, and so on. Go only up to the middle, or everything is turned back again.',
      shows: '[5, 4, 3, 2, 1]',
      tests: [after('let mut a = [1, 2]', 'turn(&mut a)', 'a == [2, 1]'), after('let mut a = [7]', 'turn(&mut a)', 'a == [7]'), after('let mut a: [i32; 0] = []', 'turn(&mut a)', 'a.is_empty()'), ['Works without reverse', avoids('.reverse(')]],
    }),
    fnTask('expert', 'The best three days', {
      prompt: 'Write `best_run(days: &[i32], length: usize) -> i32`, which gives the largest sum of `length` days **in a row**. If there are fewer days than `length`, or `length` is 0, the result is 0. The numbers are never negative.',
      write: 'fn best_run(days: &[i32], length: usize) -> i32 {\n    if length == 0 || days.len() < length {\n        return 0;\n    }\n    let mut best = 0;\n    for start in 0..=days.len() - length {\n        let mut sum = 0;\n        for day in &days[start..start + length] {\n            sum += day;\n        }\n        best = best.max(sum);\n    }\n    best\n}',
      main: 'println!("{}", best_run(&[2, 9, 1, 8, 7, 0], 3));',
      hint: 'Settle the special cases first, because a `usize` can\'t go below 0. Then take the slice `&days[start..start + length]` for every start.',
      shows: '18',
      calls: [['best_run(&[2, 9, 1, 8, 7, 0], 2)', 15], ['best_run(&[5, 5], 3)', 0], ['best_run(&[5, 6], 2)', 11], ['best_run(&[1], 0)', 0], ['best_run(&[1, 2, 9], 1)', 9]],
    }),
    fnTask('expert', 'Search by halves', {
      prompt: 'The numbers are sorted. Write `find(numbers: &[i32], wanted: i32) -> bool`, which looks in the middle and then goes on with only one half, as a **slice**. So it needs about 20 steps for a million numbers. Don\'t use `contains` or `binary_search`, or a `for` loop.',
      write: 'fn find(numbers: &[i32], wanted: i32) -> bool {\n    if numbers.is_empty() {\n        return false;\n    }\n    let middle = numbers.len() / 2;\n    if numbers[middle] == wanted {\n        true\n    } else if numbers[middle] < wanted {\n        find(&numbers[middle + 1..], wanted)\n    } else {\n        find(&numbers[..middle], wanted)\n    }\n}',
      main: 'let numbers = [2, 5, 8, 12, 16, 23, 38];\nprintln!("{} {}", find(&numbers, 23), find(&numbers, 9));',
      hint: 'If the list is empty, it isn\'t there. If the middle one is too small, go on with `&numbers[middle + 1..]`, otherwise with `&numbers[..middle]`.',
      shows: 'true false',
      calls: [['find(&[], 1)', false], ['find(&[7], 7)', true], ['find(&[1, 3], 3)', true], ['find(&[1, 3], 0)', false], ['find(&[1, 3, 5], 5)', true]],
      tests: [['Without contains, binary_search or for', matches('^(?![\\s\\S]*(contains|binary_search|\\bfor\\b))')]],
    }),
  ],
  questions: [
    mc('Which place does the first value of an array have?', ['0', '1', '-1', 'first'], 0, 'So the last one is `len() - 1`.', gives('7', 'let a = [7, 8];\nprintln!("{}", a[0]);')),
    mc('What does Rust do with `points[7]` if there are only 3 values?', ['It stops the program', 'It gives 0', 'It reads some other memory', 'It gives the last one'], 0, 'In C, it would read some other memory, which is dangerous.', fails('index out of bounds', 'let points = [1, 2, 3];\nlet i = points.len() + 4;\nprintln!("{}", points[i]);')),
    mc('What does `[1, 2, 3].get(7)` give?', ['None', '0', 'Some(7)', 'It stops the program'], 0, '`get` is the careful way to ask.', gives('None', 'println!("{:?}", [1, 2, 3].get(7));')),
    mc('Why does a function better take `&[i32]` than `&[i32; 3]`?', ['It works for every length', 'It is faster', 'It copies the values', 'It can be changed'], 0, 'With `[i32; 3]`, the length is part of the type.', fnFails('E0308', 'fn f(a: &[i32; 3]) {\n    println!("{}", a[0]);\n}', 'f(&[1, 2]);')),
    mc('`a` is `[5, 6, 7, 8]`. What is `&a[1..3]`?', ['[6, 7]', '[5, 6, 7]', '[6, 7, 8]', '[5, 6]'], 0, 'From place 1, and up to but not including place 3.', gives('[6, 7]', 'let a = [5, 6, 7, 8];\nprintln!("{:?}", &a[1..3]);')),
    mc('What may a function do with a `&mut [i32]`?', ['Change the values, but not their number', 'Add new values', 'Only look', 'Make the list shorter'], 0, 'A slice always keeps its length.'),
    mc('Which type do places in a list have?', ['usize', 'i32', 'f64', 'char'], 0, 'It is never negative.', fails('E0277', 'let a = [1, 2];\nlet i: i32 = 1;\nprintln!("{}", a[i]);')),
    mc('How do you change every number in `for p in points`, if `points` is a `&mut [i32]`?', ['*p += 1;', 'p += 1;', '&p += 1;', 'points += 1;'], 0, 'Each `p` is a reference to the number.', fnGives('[2, 3]', 'fn f(points: &mut [i32]) {\n    for p in points {\n        *p += 1;\n    }\n}', 'let mut a = [1, 2];\nf(&mut a);\nprintln!("{a:?}");')),
    qShort('Which method gives the number of values in a list? Write its name only.', 'len', '`numbers.len()`', gives('3', 'println!("{}", [4, 5, 6].len());')),
  ],
})
