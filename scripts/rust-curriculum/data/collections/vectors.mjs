// Collections: Vectors: lists that grow. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, BOOK, example, fails, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'vectors',
  title: 'Vectors: lists that grow',
  paragraphs: [
    'An array has a fixed length. A **vector** can grow and shrink. It is the most common collection in Rust. Its type is `Vec<i32>`, a list of `i32`:',
    example(rust`let mut numbers = vec![3, 8];
numbers.push(5);
println!("{numbers:?} has {} values", numbers.len());
let last = numbers.pop();
println!("{last:?} is out, {numbers:?} is left");`),
    '`vec![…]` makes a vector with values, and `Vec::new()` an empty one. `push` adds a value at the end, and `pop` takes the last one out. It gives an `Option`, because the vector may be empty.',
    'You reach a value with its place: `numbers[0]`. If the place doesn\'t exist, the program stops with a message, and never reads foreign memory. With `numbers.get(9)`, you get an `Option` instead.',
    '| Method | What it does |\n| --- | --- |\n| `insert(0, 7)` | puts a value at a place |\n| `remove(1)` | takes the value at a place out, and gives it to you |\n| `contains(&5)` | is it in there? |\n| `first()`, `last()` | an `Option` with a reference |\n| `clear()` | removes everything |\n| `extend([1, 2])` | adds several values |',
    'If Rust can\'t see what should be in an empty vector, write it down: `let mut names: Vec<String> = Vec::new();`.',
    'A vector **owns** its values. When it ends, they are all cleaned up. Functions that only look take a slice, `&[i32]`, and you call them with `&numbers`. If a function should add something, it needs `&mut Vec<i32>`.',
  ],
  sandboxCode: program(rust`let mut names = Vec::new();
names.push("Ana");
names.push("Ben");
names.insert(0, "Mia");
println!("{names:?}");
println!("{}", names.contains(&"Ben"));`),
  sandboxSnippets: [
    snippet('Past the end', program(rust`// Shows an error: there is no place 3.
let numbers = vec![1, 2, 3];
println!("{}", numbers[3]);`)),
    snippet('Of what?', program(rust`// Shows an error: nothing tells Rust what is in the list.
let list = Vec::new();
println!("{}", list.len());`)),
    snippet('Lent while it grows', program(rust`// Shows an error: first looks into the list, which may move when it grows.
let mut numbers = vec![1, 2, 3];
let first = &numbers[0];
numbers.push(4);
println!("{first}");`)),
  ],
  readMore: BOOK('ch08-01-vectors', 'The Rust Book: Vectors'),
  challenges: [
    inMain('easy', 'Add one', {
      prompt: 'Add 9 to the end of the list, and show the whole list and its length: `[4, 7, 9] 3`.',
      starter: 'let numbers = vec![4, 7];\n',
      answer: 'let mut numbers = vec![4, 7];\nnumbers.push(9);\nprintln!("{numbers:?} {}", numbers.len());',
      hint: 'The list must be `mut`. `{numbers:?}` shows it.',
      shows: '[4, 7, 9] 3',
      again: { swap: [['vec![4, 7]', 'vec![1]']], shows: '[1, 9] 2' },
    }),
    fnTask('easy', 'Count down into a list', {
      prompt: 'Write `countdown(from: i32) -> Vec<i32>`, which gives a list with the numbers from `from` down to 1.',
      write: 'fn countdown(from: i32) -> Vec<i32> {\n    let mut list = Vec::new();\n    for i in (1..=from).rev() {\n        list.push(i);\n    }\n    list\n}',
      main: 'println!("{:?}", countdown(4));',
      hint: 'Start with `Vec::new()`, push in a loop over `(1..=from).rev()`, and give the list back.',
      shows: '[4, 3, 2, 1]',
      calls: [['countdown(1)', 'vec![1]'], ['countdown(0).len()', 0]],
    }),
    fnTask('easy', 'Only the large ones', {
      prompt: 'Write `large(numbers: &[i32], limit: i32) -> Vec<i32>`, which gives a new list with all numbers above the limit.',
      write: 'fn large(numbers: &[i32], limit: i32) -> Vec<i32> {\n    let mut result = Vec::new();\n    for &n in numbers {\n        if n > limit {\n            result.push(n);\n        }\n    }\n    result\n}',
      main: 'let numbers = vec![5, 12, 8, 30];\nprintln!("{:?}", large(&numbers, 8));',
      hint: '`for &n in numbers` gives you the numbers themselves.',
      shows: '[12, 30]',
      calls: [['large(&[], 0).len()', 0], ['large(&[1, 2, 3], 0)', 'vec![1, 2, 3]']],
    }),
    fnTask('medium', 'Read them all', {
      prompt: 'The input has one number in each line. Write `read_numbers() -> Vec<i32>`, which reads all of them. `main` shows them, and how far each is from the last one.',
      write: 'fn read_numbers() -> Vec<i32> {\n    let mut numbers = Vec::new();\n    for line in std::io::stdin().lines() {\n        numbers.push(line.unwrap().trim().parse().unwrap());\n    }\n    numbers\n}',
      main: 'let numbers = read_numbers();\nprintln!("{numbers:?}");\nfor n in &numbers {\n    println!("{}", numbers[numbers.len() - 1] - n);\n}',
      hint: 'Push `line.unwrap().trim().parse().unwrap()`. Rust knows from the type of the result that you want `i32`.',
      input: '3\n10\n12\n',
      shows: '[3, 10, 12]\n9\n2\n0',
      again: { input: '-1\n', shows: '[-1]\n0' },
    }),
    fnTask('medium', 'No doubles', {
      prompt: 'Write `unique(numbers: &[i32]) -> Vec<i32>`, which keeps each number only once, in the order in which they first appear.',
      write: 'fn unique(numbers: &[i32]) -> Vec<i32> {\n    let mut result = Vec::new();\n    for n in numbers {\n        if !result.contains(n) {\n            result.push(*n);\n        }\n    }\n    result\n}',
      main: 'println!("{:?}", unique(&[5, 3, 5, 9, 3]));',
      hint: '`result.contains(n)` wants a reference, and `n` is one already.',
      shows: '[5, 3, 9]',
      calls: [['unique(&[]).len()', 0], ['unique(&[1, 1, 1])', 'vec![1]'], ['unique(&[2, 1])', 'vec![2, 1]']],
    }),
    fnTask('medium', 'Next, please', {
      prompt: 'Write a struct `Queue` with a list of names, and the methods `new() -> Self`, `join(&mut self, name: &str)` and `next(&mut self) -> Option<String>`, which takes out the one who has waited longest.',
      write: 'struct Queue {\n    names: Vec<String>,\n}\n\nimpl Queue {\n    fn new() -> Self {\n        Self { names: Vec::new() }\n    }\n\n    fn join(&mut self, name: &str) {\n        self.names.push(name.to_string());\n    }\n\n    fn next(&mut self) -> Option<String> {\n        if self.names.is_empty() {\n            return None;\n        }\n        Some(self.names.remove(0))\n    }\n}',
      main: 'let mut q = Queue::new();\nq.join("Ana");\nq.join("Ben");\nprintln!("{:?} {:?} {:?}", q.next(), q.next(), q.next());',
      hint: '`remove(0)` takes out the first one, but stops the program if the list is empty. So ask first.',
      shows: 'Some("Ana") Some("Ben") None',
      tests: [after('let mut q = Queue::new()', '{ q.join("a"); q.join("b"); q.next(); q.join("c") }', 'q.next() == Some("b".to_string()) && q.next() == Some("c".to_string()) && q.next().is_none()')],
    }),
    fnTask('hard', 'Merge two sorted lists', {
      prompt: 'Both lists are sorted. Write `merge(a: &[i32], b: &[i32]) -> Vec<i32>`, which makes one sorted list out of them by always taking the smaller of the two next numbers. Don\'t use `sort`.',
      write: 'fn merge(a: &[i32], b: &[i32]) -> Vec<i32> {\n    let mut result = Vec::new();\n    let (mut i, mut j) = (0, 0);\n    while i < a.len() && j < b.len() {\n        if a[i] <= b[j] {\n            result.push(a[i]);\n            i += 1;\n        } else {\n            result.push(b[j]);\n            j += 1;\n        }\n    }\n    result.extend(&a[i..]);\n    result.extend(&b[j..]);\n    result\n}',
      main: 'println!("{:?}", merge(&[1, 5, 9], &[2, 3, 10, 12]));',
      hint: 'Two places, one for each list. When one list is used up, add the rest of the other with `extend(&a[i..])`.',
      shows: '[1, 2, 3, 5, 9, 10, 12]',
      calls: [['merge(&[], &[4])', 'vec![4]'], ['merge(&[1, 1], &[1])', 'vec![1, 1, 1]'], ['merge(&[7, 8], &[1])', 'vec![1, 7, 8]']],
      tests: [['Works without sort', avoids('sort')]],
    }),
    fnTask('hard', 'Everybody one place on', {
      prompt: 'Write `rotate(list: &mut Vec<String>, steps: usize)`: in each step, the first one goes to the end. It must also work with an empty list and with more steps than names. Nothing may be cloned, and don\'t use `rotate_left`.',
      write: 'fn rotate(list: &mut Vec<String>, steps: usize) {\n    if list.is_empty() {\n        return;\n    }\n    for _ in 0..steps % list.len() {\n        let first = list.remove(0);\n        list.push(first);\n    }\n}',
      main: 'let mut names = vec!["Ana".to_string(), "Ben".to_string(), "Mia".to_string()];\nrotate(&mut names, 4);\nprintln!("{names:?}");',
      hint: '`remove(0)` moves the text out to you, and `push` moves it in again at the end.',
      shows: '["Ben", "Mia", "Ana"]',
      tests: [after('let mut l: Vec<String> = Vec::new()', 'rotate(&mut l, 3)', 'l.is_empty()'), after('let mut l = vec!["a".to_string(), "b".to_string()]', 'rotate(&mut l, 0)', 'l == ["a", "b"]'), ['Without a copy', avoids('clone')], ['Works without rotate_left', matches('^(?![\\s\\S]*rotate_(left|right))')]],
    }),
    fnTask('expert', 'All prime numbers', {
      prompt: 'Write `primes(limit: usize) -> Vec<usize>` with the sieve of Eratosthenes: begin with a list of `true` for every number. Then cross out all multiples of 2, of 3, and so on. What is left from 2 on is prime. It must be fast for a million.',
      write: 'fn primes(limit: usize) -> Vec<usize> {\n    let mut is_prime = vec![true; limit + 1];\n    let mut result = Vec::new();\n    for n in 2..=limit {\n        if is_prime[n] {\n            result.push(n);\n            for multiple in (n * 2..=limit).step_by(n) {\n                is_prime[multiple] = false;\n            }\n        }\n    }\n    result\n}',
      main: 'println!("{:?}", primes(30));',
      hint: '`vec![true; limit + 1]` makes a list with that many `true`. The multiples come from `(n * 2..=limit).step_by(n)`.',
      shows: '[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]',
      calls: [['primes(1).len()', 0], ['primes(0).len()', 0], ['primes(2)', 'vec![2]'], ['primes(200_000).len()', 17984]],
    }),
    fnTask('expert', 'Without a gap', {
      prompt: 'Write `ranges(numbers: &[i32]) -> Vec<(i32, i32)>`. The numbers are sorted and all different. Put neighbours together: 1, 2, 3, 7, 9, 10 becomes `(1, 3), (7, 7), (9, 10)`.',
      write: 'fn ranges(numbers: &[i32]) -> Vec<(i32, i32)> {\n    let mut result: Vec<(i32, i32)> = Vec::new();\n    for &n in numbers {\n        match result.last_mut() {\n            Some((_, end)) if *end + 1 == n => *end = n,\n            _ => result.push((n, n)),\n        }\n    }\n    result\n}',
      main: 'println!("{:?}", ranges(&[1, 2, 3, 7, 9, 10]));',
      hint: 'If the number follows the end of the last range, make that range longer. `result.last_mut()` gives an `Option` with a `&mut` to the last value.',
      shows: '[(1, 3), (7, 7), (9, 10)]',
      calls: [['ranges(&[]).len()', 0], ['ranges(&[5])', 'vec![(5, 5)]'], ['ranges(&[-1, 0, 1])', 'vec![(-1, 1)]']],
    }),
  ],
  questions: [
    mc('What is the difference between an array and a vector?', ['A vector can grow', 'An array can grow', 'A vector holds only numbers', 'There is none'], 0, 'The length of an array is part of its type.'),
    mc('What does `vec![1, 2].pop()` give?', ['Some(2)', '2', 'Some(1)', 'None'], 0, 'The last value, wrapped in an `Option`.', gives('Some(2)', 'println!("{:?}", vec![1, 2].pop());')),
    mc('What does `v.get(10)` give if there are only 3 values?', ['None', '0', 'The program stops', 'The last value'], 0, '`v[10]` would stop the program.', gives('None', 'let v = vec![1, 2, 3];\nprintln!("{:?}", v.get(10));')),
    mc('How do you add a value at the end?', ['v.push(5)', 'v.add(5)', 'v + 5', 'v[5]'], 0, 'The vector must be `mut`.', gives('[1, 5]', 'let mut v = vec![1];\nv.push(5);\nprintln!("{v:?}");')),
    mc('What does `vec![0; 4]` make?', ['[0, 0, 0, 0]', '[0, 4]', '[4]', '[0, 1, 2, 3]'], 0, 'The value first, and then how often.', gives('[0, 0, 0, 0]', 'println!("{:?}", vec![0; 4]);')),
    mc('What is the best parameter for a function that only looks at a list of numbers?', ['&[i32]', 'Vec<i32>', '&mut Vec<i32>', '[i32]'], 0, 'It takes arrays, vectors, and pieces of both.'),
    mc('What is wrong here?\n```\nlet mut v = vec![1];\nlet first = &v[0];\nv.push(2);\nprintln!("{first}");\n```', ['v is changed while first looks into it', 'v[0] doesn\'t exist', 'push needs two values', 'Nothing'], 0, 'When it grows, the list may move to another place in memory.', fails('E0502', 'let mut v = vec![1];\nlet first = &v[0];\nv.push(2);\nprintln!("{first}");')),
    mc('What does `v.remove(0)` do with `[7, 8, 9]`?', ['It gives 7, and [8, 9] is left', 'It gives 9', 'It makes the first value 0', 'It removes all zeros'], 0, 'The others move forward.', gives('7 [8, 9]', 'let mut v = vec![7, 8, 9];\nlet x = v.remove(0);\nprintln!("{x} {v:?}");')),
    qShort('What is the type of a growing list of `i32`?', 'Vec<i32>', 'Between the angle brackets stands what is in it.'),
  ],
})
