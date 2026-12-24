// Closures, iterators and tests: Tools for every chain. Lesson, Try-it snippets, challenges and quiz.
import { example, fnTask, gives, makeTopic, matches, mc, program, qShort, rust, snippet, STD, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'chain_tools',
  title: 'Tools for every chain',
  paragraphs: [
    'With `map` and `filter`, you get far. With these tools, you get everywhere:',
    '| Tool | What it does |\n| --- | --- |\n| `enumerate()` | number and value: `(0, a)`, `(1, b)` |\n| `zip(other)` | pairs from two iterators |\n| `chain(other)` | first one, then the other |\n| `rev()` | backwards |\n| `take(n)`, `skip(n)` | only the first `n`, or all but those |\n| `take_while(…)`, `skip_while(…)` | as long as something is true |\n| `step_by(n)` | every `n`-th |\n| `flat_map(…)` | several values out of each one |\n| `cycle()` | round and round for ever |\n| `inspect(…)` | only look, for searching for mistakes |',
    example(rust`let names = ["Ana", "Ben", "Mia"];
let points = [7, 9, 4];
for (place, (name, p)) in names.iter().zip(points).enumerate() {
    println!("{}. {name}: {p}", place + 1);
}
let pairs: Vec<(i32, i32)> = (1..=3).flat_map(|a| (a..=3).map(move |b| (a, b))).collect();
println!("{pairs:?}");`),
    'For slices, there are two more that look at **several neighbours**: `windows(2)` slides along (1 2, 2 3, 3 4), and `chunks(2)` cuts into pieces (1 2, 3 4).',
    example(rust`let temps = [12, 15, 14, 18];
let rising = temps.windows(2).filter(|pair| pair[1] > pair[0]).count();
println!("{rising}");
for piece in temps.chunks(3) {
    println!("{piece:?}");
}`),
    '**Everything is lazy.** A chain does nothing until somebody asks for a value, and then only as much as needed. So `(1..).map(|n| n * n).find(|n| *n > 500)` is no endless loop, although there are endlessly many numbers in front.',
    '`peekable()` lets you look at the next value without taking it. You need that when a program reads text piece by piece.',
  ],
  sandboxCode: program(rust`let week: Vec<&str> = ["Mon", "Tue", "Wed"].iter().copied().cycle().take(7).collect();
println!("{week:?}");

let all: Vec<i32> = (1..4).chain(7..9).rev().collect();
println!("{all:?}");

let first = (1..).map(|n| n * n).inspect(|n| print!("[{n}] ")).find(|n| *n > 20);
println!("{first:?}");`),
  sandboxSnippets: [
    snippet('Backwards from where?', program(rust`// Shows an error: something without an end can't go backwards.
for n in (1..).rev().take(3) {
    println!("{n}");
}`)),
    snippet('Peek at the next one', program(rust`let mut signs = "aaabcc".chars().peekable();
while let Some(sign) = signs.next() {
    let mut count = 1;
    while signs.peek() == Some(&sign) {
        signs.next();
        count += 1;
    }
    print!("{sign}{count} ");
}
println!();`)),
  ],
  readMore: STD('iter/trait.Iterator', 'Rust reference: Iterator'),
  challenges: [
    fnTask('easy', 'A numbered list', {
      prompt: 'Write `numbered(items: &[&str]) -> Vec<String>`: `1. tea`, `2. cake` … Use `enumerate`.',
      write: 'fn numbered(items: &[&str]) -> Vec<String> {\n    items.iter().enumerate().map(|(i, item)| format!("{}. {item}", i + 1)).collect()\n}',
      main: 'println!("{}", numbered(&["tea", "cake"]).join("\\n"));',
      hint: '`.enumerate().map(|(i, item)| format!("{}. {item}", i + 1))`',
      shows: '1. tea\n2. cake',
      calls: [['numbered(&[]).len()', 0]],
      tests: [['Uses enumerate', uses('.enumerate()')]],
    }),
    fnTask('easy', 'How many are the same?', {
      prompt: 'Write `hits(guess: &str, word: &str) -> usize`, at how many places both words have the same letter. Use `zip`.',
      write: 'fn hits(guess: &str, word: &str) -> usize {\n    guess.chars().zip(word.chars()).filter(|(a, b)| a == b).count()\n}',
      main: 'println!("{} {}", hits("crab", "grub"), hits("sea", "seat"));',
      hint: '`guess.chars().zip(word.chars())` gives pairs. Then `filter` and `count`.',
      shows: '2 3',
      calls: [['hits("", "abc")', 0], ['hits("ab", "ba")', 0]],
      tests: [['Uses zip', uses('.zip(')]],
    }),
    fnTask('easy', 'Going up', {
      prompt: 'Write `rises(values: &[i32]) -> usize`, how often a value is larger than the one before it. Use `windows(2)`.',
      write: 'fn rises(values: &[i32]) -> usize {\n    values.windows(2).filter(|pair| pair[1] > pair[0]).count()\n}',
      main: 'println!("{}", rises(&[1, 3, 2, 5, 5, 6]));',
      hint: '`values.windows(2).filter(|pair| pair[1] > pair[0]).count()`',
      shows: '3',
      calls: [['rises(&[])', 0], ['rises(&[7])', 0], ['rises(&[1, 2, 3])', 2]],
      tests: [['Uses windows', uses('.windows(')]],
    }),
    fnTask('medium', 'In small packets', {
      prompt: 'Write `card(number: &str) -> String`, which puts digits into groups of 4 with spaces in between: `1234567890` becomes `1234 5678 90`. Use `chunks` on a `Vec<char>`.',
      write: 'fn card(number: &str) -> String {\n    let digits: Vec<char> = number.chars().collect();\n    let groups: Vec<String> = digits.chunks(4).map(|group| group.iter().collect()).collect();\n    groups.join(" ")\n}',
      main: 'println!("{}", card("1234567890"));',
      hint: 'First a `Vec<char>`, then `.chunks(4).map(|group| group.iter().collect::<String>())`, and `join(" ")`.',
      shows: '1234 5678 90',
      calls: [['card("")', '""'], ['card("1234")', '"1234"'], ['card("12345")', '"1234 5"']],
      tests: [['Uses chunks', uses('.chunks(')]],
    }),
    fnTask('medium', 'Every word of every line', {
      prompt: 'Write `words(lines: &[&str]) -> Vec<String>`, all words of all lines in small letters, each only once, in alphabetical order. Use `flat_map`.',
      headers: ['std::collections::BTreeSet'],
      write: 'fn words(lines: &[&str]) -> Vec<String> {\n    let set: BTreeSet<String> = lines.iter().flat_map(|line| line.split_whitespace()).map(|word| word.to_lowercase()).collect();\n    set.into_iter().collect()\n}',
      main: 'println!("{:?}", words(&["The big sea", "the crab", ""]));',
      hint: '`lines.iter().flat_map(|line| line.split_whitespace())`. A `BTreeSet` is sorted and has no doubles.',
      shows: '["big", "crab", "sea", "the"]',
      calls: [['words(&[]).len()', 0], ['words(&["b a", "A"])', 'vec!["a".to_string(), "b".to_string()]']],
      tests: [['Uses flat_map', matches('\\.(flat_map|flatten)\\(')]],
    }),
    fnTask('medium', 'The check digit', {
      prompt: 'The last digit of a book number (ISBN with 13 digits) is a check. Take the digits alternately times 1 and times 3, and add everything up. If the sum can be divided by 10, it is right. Write `valid(isbn: &str) -> bool`. Hyphens are skipped. Use `zip` with `[1, 3].iter().cycle()`.',
      write: 'fn valid(isbn: &str) -> bool {\n    let digits: Option<Vec<u32>> = isbn.chars().filter(|c| *c != \'-\').map(|c| c.to_digit(10)).collect();\n    let Some(digits) = digits else {\n        return false;\n    };\n    let sum: u32 = digits.iter().zip([1, 3].iter().cycle()).map(|(d, factor)| d * factor).sum();\n    digits.len() == 13 && sum % 10 == 0\n}',
      main: 'println!("{} {}", valid("978-0-306-40615-7"), valid("978-0-306-40615-8"));',
      hint: 'Collect the digits as an `Option<Vec<u32>>`, so that a wrong character is noticed. There must be exactly 13 of them.',
      shows: 'true false',
      calls: [['valid("")', false], ['valid("978030640615x")', false], ['valid("9780306406157")', true], ['valid("0")', false]],
    }),
    fnTask('hard', 'Shorter texts', {
      prompt: 'Write `pack(text: &str) -> String`, which makes `a3bc2` out of `aaabcc`: the letter, and how often it stands there, if more than once. And `unpack(text: &str) -> String` for the way back. The text has no digits. Use `peekable()`.',
      write: "fn pack(text: &str) -> String {\n    let mut result = String::new();\n    let mut signs = text.chars().peekable();\n    while let Some(sign) = signs.next() {\n        let mut count = 1;\n        while signs.next_if_eq(&sign).is_some() {\n            count += 1;\n        }\n        result.push(sign);\n        if count > 1 {\n            result.push_str(&count.to_string());\n        }\n    }\n    result\n}\n\nfn unpack(text: &str) -> String {\n    let mut result = String::new();\n    let mut signs = text.chars().peekable();\n    while let Some(sign) = signs.next() {\n        let mut count = 0;\n        while let Some(digit) = signs.peek().and_then(|c| c.to_digit(10)) {\n            signs.next();\n            count = count * 10 + digit as usize;\n        }\n        result.push_str(&sign.to_string().repeat(count.max(1)));\n    }\n    result\n}",
      main: 'println!("{} {}", pack("aaabcc"), unpack("a3bc2"));\nprintln!("{}", unpack(&pack("zzzzzzzzzzzz!")) == "zzzzzzzzzzzz!");',
      hint: '`signs.next_if_eq(&sign)` takes the next one only if it is the same. When unpacking, there may be several digits: `count = count * 10 + digit`.',
      shows: 'a3bc2 aaabcc\ntrue',
      calls: [['pack("")', '""'], ['pack("éé")', '"é2"'], ['unpack("x12").len()', 12], ['unpack("")', '""']],
    }),
    fnTask('hard', 'The mean of neighbours', {
      prompt: 'Write `smooth(values: &[f64], size: usize) -> Vec<f64>`, the averages of all `size` neighbours: for `[1, 2, 6]` and 2, that is `[1.5, 4]`. If `size` is 0 or too large, it is empty. And `peaks(values: &[f64]) -> Vec<usize>`, the places that are larger than both of their neighbours.',
      write: 'fn smooth(values: &[f64], size: usize) -> Vec<f64> {\n    if size == 0 {\n        return Vec::new();\n    }\n    values.windows(size).map(|part| part.iter().sum::<f64>() / size as f64).collect()\n}\n\nfn peaks(values: &[f64]) -> Vec<usize> {\n    values.windows(3).enumerate().filter(|(_, w)| w[1] > w[0] && w[1] > w[2]).map(|(i, _)| i + 1).collect()\n}',
      main: 'println!("{:?}", smooth(&[1.0, 2.0, 6.0], 2));\nprintln!("{:?}", peaks(&[1.0, 5.0, 2.0, 2.5, 2.0, 9.0]));',
      hint: '`windows(0)` would panic, so ask before. With `windows(3).enumerate()`, the middle one has the place `i + 1`.',
      shows: '[1.5, 4.0]\n[1, 3]',
      calls: [['smooth(&[1.0], 2).len()', 0], ['smooth(&[1.0], 0).len()', 0], ['smooth(&[3.0, 5.0], 1)', 'vec![3.0, 5.0]'], ['peaks(&[1.0, 2.0]).len()', 0]],
    }),
    fnTask('expert', 'All right triangles', {
      prompt: 'Write `triangles(max: u32) -> impl Iterator<Item = (u32, u32, u32)>`, all `(a, b, c)` with `a < b < c`, `c` at most `max`, and `a² + b² = c²`, sorted by `c`, and then by `a`. It must be lazy: a `flat_map` with a closure, and no list. Then `first_with(sum: u32) -> Option<(u32, u32, u32)>`, the first triangle whose sides add up to `sum`.',
      write: 'fn triangles(max: u32) -> impl Iterator<Item = (u32, u32, u32)> {\n    (1..=max)\n        .flat_map(|c| (1..c).flat_map(move |a| (a + 1..c).map(move |b| (a, b, c))))\n        .filter(|(a, b, c)| a * a + b * b == c * c)\n}\n\nfn first_with(sum: u32) -> Option<(u32, u32, u32)> {\n    triangles(sum).find(|(a, b, c)| a + b + c == sum)\n}',
      main: 'println!("{:?}", triangles(20).take(4).collect::<Vec<_>>());\nprintln!("{:?} {:?}", first_with(60), first_with(7));',
      hint: 'Three stages in each other: `(1..=max).flat_map(|c| (1..c).flat_map(move |a| (a + 1..c).map(move |b| (a, b, c))))`. Then a `filter`.',
      shows: '[(3, 4, 5), (6, 8, 10), (5, 12, 13), (9, 12, 15)]\nSome((15, 20, 25)) None',
      calls: [['triangles(4).count()', 0], ['triangles(25).last()', 'Some((15, 20, 25))'], ['first_with(12)', 'Some((3, 4, 5))']],
      tests: [['Makes no list', matches('^(?![\\s\\S]*fn\\s+triangles[\\s\\S]*(Vec|vec!)[\\s\\S]*fn\\s+main)')]],
    }),
    fnTask('expert', 'Two sorted ones', {
      prompt: 'Write `merged(a: impl Iterator<Item = i32>, b: impl Iterator<Item = i32>) -> impl Iterator<Item = i32>`. Both are sorted, and the result is sorted, too. It must be lazy, so it also works with iterators that never end. Tip: `std::iter::from_fn(move || …)` makes an iterator out of a closure that gives an `Option`.',
      write: 'fn merged(a: impl Iterator<Item = i32>, b: impl Iterator<Item = i32>) -> impl Iterator<Item = i32> {\n    let (mut a, mut b) = (a.peekable(), b.peekable());\n    std::iter::from_fn(move || match (a.peek(), b.peek()) {\n        (Some(x), Some(y)) if x <= y => a.next(),\n        (Some(_), None) => a.next(),\n        _ => b.next(),\n    })\n}',
      main: 'let threes = (1..).map(|n| n * 3);\nlet fives = (1..).map(|n| n * 5);\nprintln!("{:?}", merged(threes, fives).take(8).collect::<Vec<_>>());\nprintln!("{:?}", merged([1, 9].into_iter(), [4].into_iter()).collect::<Vec<_>>());',
      hint: 'Make both `peekable()`. The closure looks at both next values, and takes the smaller one. If one has ended, take the other.',
      shows: '[3, 5, 6, 9, 10, 12, 15, 15]\n[1, 4, 9]',
      calls: [['merged(0..0, 0..0).count()', 0], ['merged(0..0, 5..7).collect::<Vec<_>>()', 'vec![5, 6]'], ['merged(5..7, 0..0).collect::<Vec<_>>()', 'vec![5, 6]']],
    }),
  ],
  questions: [
    mc('What does `[1, 2].iter().zip(["a", "b", "c"])` give?', ['Two pairs: (1, a) and (2, b)', 'Three pairs', 'Five values', 'An error'], 0, 'It ends with the shorter one.', gives('2', 'println!("{}", [1, 2].iter().zip(["a", "b", "c"]).count());')),
    mc('How many pieces does `[1, 2, 3, 4].windows(2)` give?', ['3', '2', '4', '8'], 0, '1 2, then 2 3, then 3 4.', gives('3', 'println!("{}", [1, 2, 3, 4].windows(2).count());')),
    mc('And `[1, 2, 3, 4, 5].chunks(2)`?', ['3, and the last one is shorter', '2', '4', '5'], 0, '1 2, 3 4, and 5.', gives('3', 'println!("{}", [1, 2, 3, 4, 5].chunks(2).count());')),
    mc('Why does `(1..).map(|n| n * n).find(|n| *n > 500)` end?', ['Values are only worked out as long as they are needed', 'Rust stops after 500', 'It doesn\'t end', '1.. ends at 500'], 0, 'As soon as `find` has something, nobody asks any more.', gives('Some(529)', 'println!("{:?}", (1..).map(|n| n * n).find(|n| *n > 500));')),
    mc('What does `flat_map` do?', ['It turns each value into several, all in one row', 'It makes a map', 'It flattens numbers to 0', 'It removes empty texts'], 0, 'For example every line into its words.'),
    mc('What does `(1..=3).chain(8..=9).rev()` begin with?', ['9', '1', '3', '8'], 0, 'First both together, then backwards.', gives('Some(9)', 'println!("{:?}", (1..=3).chain(8..=9).rev().next());')),
    mc('What do you need `peek()` for?', ['To look at the next value without taking it', 'To see the last value', 'To count', 'To go back'], 0, 'The iterator must be made `peekable()` first.'),
    mc('What is the difference between `filter(|n| *n < 5)` and `take_while(|n| *n < 5)`?', ['take_while stops at the first one that doesn\'t fit', 'filter stops earlier', 'take_while is only for texts', 'There is none'], 0, '`filter` goes on to the end.', gives('[1, 2] [1]', 'let v = [1, 9, 2];\nlet a: Vec<_> = v.iter().filter(|n| **n < 5).collect();\nlet b: Vec<_> = v.iter().take_while(|n| **n < 5).collect();\nprintln!("{a:?} {b:?}");')),
    qShort('Which method gives you number and value together: `(0, a)`, `(1, b)` …? Write its name only.', 'enumerate', '`for (i, x) in list.iter().enumerate()`'),
  ],
})
