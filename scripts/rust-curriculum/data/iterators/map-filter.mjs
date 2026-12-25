// Closures, iterators and tests: Change all, keep some. Lesson, Try-it snippets, challenges and quiz.
import { avoids, BOOK, example, fails, fnProgram, fnTask, gives, makeTopic, matches, mc, program, programWith, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'map_filter',
  title: 'Change all, keep some',
  paragraphs: [
    'So many loops do the same thing: go through a list, take some values, change them, and collect them. With iterators, you say it in one line, and it reads like a sentence:',
    example(rust`let prices = [12, 45, 8, 30];

let mut cheap = Vec::new();
for price in prices {
    if price < 40 {
        cheap.push(price * 2);
    }
}
println!("{cheap:?}");

let cheap: Vec<i32> = prices.iter().filter(|p| **p < 40).map(|p| p * 2).collect();
println!("{cheap:?}");`),
    'There are three parts:',
    '1. **A source:** `list.iter()` lends the values, `list.into_iter()` gives them away, `1..=10` makes new ones, and `text.chars()` gives characters.\n2. **Any number of steps:** `map` changes each value, and `filter` lets only some through.\n3. **An end:** `collect`, `sum`, `count`, `for` … Without an end, nothing happens at all!',
    'Why the two stars in `**p`? `iter()` gives a `&i32`, and `filter` lends it once more: `&&i32`. You can also unpack that in the bars: `|&&p| p < 40`. Or you put `.copied()` behind `iter()`. Then you have normal numbers.',
    '`collect` can make many things. So say which: `let v: Vec<i32> = …` or `.collect::<Vec<i32>>()`. If you write `Vec<_>`, Rust fills in the inside itself. A `String`, a `HashSet` and a `HashMap` (out of pairs) are possible, too.',
    '`filter_map` does both at once: the closure gives `Some(new)` to keep something, and `None` to leave it out. That goes well with `parse().ok()`.',
    'Is it slower than a loop? No. Rust makes just as fast a program out of it.',
  ],
  sandboxCode: program(rust`let words = ["sea", "crab", "whale", "eel"];

let long: Vec<&&str> = words.iter().filter(|w| w.len() > 3).collect();
let loud: Vec<String> = words.iter().map(|w| w.to_uppercase()).collect();
let first: String = words.iter().filter_map(|w| w.chars().next()).collect();
println!("{long:?}\n{loud:?}\n{first}");

let squares: Vec<u32> = (1..=5).map(|n| n * n).collect();
println!("{squares:?}");`),
  sandboxSnippets: [
    snippet('Nothing happens', program(rust`// Shows an error: without an end, the iterator does nothing. Rust warns about it here.
let list = [1, 2, 3];
list.iter().map(|n| println!("{n}"));`)),
    snippet('What shall it be?', program(rust`// Shows an error: collect must know what to make.
let list = [1, 2, 3];
let double = list.iter().map(|n| n * 2).collect();
println!("{}", double.len());`)),
    snippet('Into a map', programWith(['std::collections::BTreeMap'], rust`let lengths: BTreeMap<&str, usize> = ["sea", "crab"].iter().map(|w| (*w, w.len())).collect();
println!("{lengths:?}");`)),
  ],
  readMore: BOOK('ch13-02-iterators', 'The Rust Book: Iterators'),
  challenges: [
    fnTask('easy', 'Double everything', {
      prompt: 'Write `doubled(list: &[i32]) -> Vec<i32>` with `map` and `collect`.',
      write: 'fn doubled(list: &[i32]) -> Vec<i32> {\n    list.iter().map(|n| n * 2).collect()\n}',
      main: 'println!("{:?}", doubled(&[1, 5, -3]));',
      hint: '`list.iter().map(|n| …).collect()`',
      shows: '[2, 10, -6]',
      calls: [['doubled(&[]).len()', 0]],
      tests: [['Uses map', uses('.map(')]],
    }),
    fnTask('easy', 'Only positive ones', {
      prompt: 'Write `positive(list: &[i32]) -> Vec<i32>`, which keeps only the numbers above 0. Use `filter`.',
      write: 'fn positive(list: &[i32]) -> Vec<i32> {\n    list.iter().copied().filter(|n| *n > 0).collect()\n}',
      main: 'println!("{:?}", positive(&[3, -1, 0, 8]));',
      hint: '`list.iter().copied().filter(|n| *n > 0).collect()`. The `copied()` makes normal numbers out of the references.',
      shows: '[3, 8]',
      calls: [['positive(&[-1]).len()', 0], ['positive(&[1])', 'vec![1]']],
      tests: [['Uses filter', uses('.filter(')]],
    }),
    fnTask('easy', 'First letters', {
      prompt: 'Write `initials(name: &str) -> String`, which gives the first letter of each word, as capitals: `ada lovelace` gives `AL`. `collect` can make a `String` out of characters.',
      write: 'fn initials(name: &str) -> String {\n    name.split_whitespace().filter_map(|word| word.chars().next()).map(|c| c.to_ascii_uppercase()).collect()\n}',
      main: 'println!("{}", initials("ada lovelace"));',
      hint: '`name.split_whitespace().filter_map(|word| word.chars().next())`, then a `map`, and `collect()`.',
      shows: 'AL',
      calls: [['initials("")', '""'], ['initials(" one  Two three ")', '"OTT"']],
    }),
    fnTask('medium', 'Who has passed?', {
      prompt: 'Write `passed(results: &[(&str, u32)]) -> Vec<String>`, the names of all with 50 points or more, in capital letters, in alphabetical order.',
      write: 'fn passed(results: &[(&str, u32)]) -> Vec<String> {\n    let mut names: Vec<String> = results.iter().filter(|r| r.1 >= 50).map(|r| r.0.to_uppercase()).collect();\n    names.sort();\n    names\n}',
      main: 'println!("{:?}", passed(&[("mia", 80), ("ben", 49), ("ana", 50)]));',
      hint: 'First `filter`, then `map`, and `collect`. Sorting is done afterwards, in the finished list.',
      shows: '["ANA", "MIA"]',
      calls: [['passed(&[]).len()', 0], ['passed(&[("x", 0)]).len()', 0]],
    }),
    fnTask('medium', 'Repair the chain', {
      prompt: 'This chain does things in the wrong order: it should give the lengths of all words **without** spaces around, but leave out empty ones. For `"sea,  , crab "` it should be `[3, 4]`.',
      starter: fnProgram("fn lengths(text: &str) -> Vec<usize> {\n    text.split(',').filter(|part| !part.is_empty()).map(|part| part.trim()).map(|part| part.len()).collect()\n}", 'println!("{:?}", lengths("sea,  , crab "));'),
      answer: fnProgram("fn lengths(text: &str) -> Vec<usize> {\n    text.split(',').map(|part| part.trim()).filter(|part| !part.is_empty()).map(|part| part.len()).collect()\n}", 'println!("{:?}", lengths("sea,  , crab "));'),
      hint: 'A part of only spaces isn\'t empty yet. So trim first, and then filter.',
      shows: '[3, 4]',
      calls: [['lengths("")', 'Vec::<usize>::new()'], ['lengths(" a ,b")', 'vec![1, 1]']],
    }),
    fnTask('medium', 'Looking up prices', {
      prompt: 'Write `prices(wanted: &[&str], list: &HashMap<&str, u32>) -> Vec<(String, u32)>`, which gives name and price for all wanted things that are in the list, in the order of `wanted`. Unknown ones are left out.',
      headers: ['std::collections::HashMap'],
      write: 'fn prices(wanted: &[&str], list: &HashMap<&str, u32>) -> Vec<(String, u32)> {\n    wanted.iter().filter_map(|name| Some((name.to_string(), *list.get(name)?))).collect()\n}',
      main: 'let list = HashMap::from([("tea", 3), ("cake", 5)]);\nprintln!("{:?}", prices(&["cake", "fish", "tea"], &list));',
      hint: 'In the closure of `filter_map`, `?` works with an `Option`: `Some((name.to_string(), *list.get(name)?))`.',
      shows: '[("cake", 5), ("tea", 3)]',
      calls: [['prices(&["x"], &HashMap::new()).len()', 0]],
    }),
    fnTask('hard', 'Secret writing', {
      prompt: 'Write `shift(text: &str, by: u8) -> String`, which moves each letter from a to z and A to Z forward by `by` places. After z comes a again. Everything else stays. Use `map` over `chars()`. `by` may be larger than 26.',
      write: "fn shift(text: &str, by: u8) -> String {\n    let by = by % 26;\n    text.chars()\n        .map(|c| match c {\n            'a'..='z' => ((c as u8 - b'a' + by) % 26 + b'a') as char,\n            'A'..='Z' => ((c as u8 - b'A' + by) % 26 + b'A') as char,\n            _ => c,\n        })\n        .collect()\n}",
      main: 'let secret = shift("Hello, xyz!", 3);\nprintln!("{secret} {}", shift(&secret, 23));',
      hint: '`(c as u8 - b\'a\' + by) % 26 + b\'a\'` gives the new letter as a number, and `as char` turns it back.',
      shows: 'Khoor, abc! Hello, xyz!',
      calls: [['shift("Zé", 1)', '"Aé"'], ['shift("abc", 26)', '"abc"'], ['shift("a", 255)', '"v"']],
      tests: [['Uses map', uses('.map(')]],
    }),
    fnTask('hard', 'Turn the table', {
      prompt: 'Write `turned(table: &[Vec<i32>]) -> Vec<Vec<i32>>`, which makes rows out of columns: `[[1, 2, 3], [4, 5, 6]]` becomes `[[1, 4], [2, 5], [3, 6]]`. If the rows have different lengths, count only the columns that all have. Two `map`, one in the other, and no `push`.',
      write: 'fn turned(table: &[Vec<i32>]) -> Vec<Vec<i32>> {\n    let columns = table.iter().map(|row| row.len()).min().unwrap_or(0);\n    (0..columns).map(|c| table.iter().map(|row| row[c]).collect()).collect()\n}',
      main: 'println!("{:?}", turned(&[vec![1, 2, 3], vec![4, 5, 6]]));',
      hint: 'The outer one goes through the numbers of the columns, and the inner one takes `row[c]` from every row.',
      shows: '[[1, 4], [2, 5], [3, 6]]',
      calls: [['turned(&[]).len()', 0], ['turned(&[vec![1, 2], vec![3]])', 'vec![vec![1, 3]]'], ['turned(&[vec![7]])', 'vec![vec![7]]']],
      tests: [['Without push', avoids('.push(')]],
    }),
    fnTask('expert', 'Report from a file', {
      prompt: 'Write `report(text: &str) -> Vec<String>`. Each line is `city;temperature`, such as `Oslo;-3.5`. Broken lines are skipped, and so are those with a `#` at the beginning. Give lines such as `Oslo: -3.5 C (cold)`, with one decimal place: below 5 it is `cold`, below 20 `mild`, and otherwise `warm`. The warmest city comes first.',
      write: "fn report(text: &str) -> Vec<String> {\n    let mut cities: Vec<(&str, f64)> = text\n        .lines()\n        .filter(|line| !line.starts_with('#'))\n        .filter_map(|line| line.split_once(';'))\n        .filter_map(|(city, temp)| Some((city.trim(), temp.trim().parse().ok()?)))\n        .collect();\n    cities.sort_by(|a, b| b.1.total_cmp(&a.1));\n    cities\n        .iter()\n        .map(|(city, temp)| {\n            let word = match temp {\n                t if *t < 5.0 => \"cold\",\n                t if *t < 20.0 => \"mild\",\n                _ => \"warm\",\n            };\n            format!(\"{city}: {temp:.1} C ({word})\")\n        })\n        .collect()\n}",
      main: 'let text = "# weather\\nOslo;-3.5\\nRome;24\\noops\\nParis;x\\nBerlin; 11.25";\nprintln!("{}", report(text).join("\\n"));',
      hint: 'First a chain that gives `Vec<(&str, f64)>`, then sort with `total_cmp`, and then a second chain with `map` for the lines.',
      shows: 'Rome: 24.0 C (warm)\nBerlin: 11.2 C (mild)\nOslo: -3.5 C (cold)',
      calls: [['report("").len()', 0], ['report("A;5\\nB;20")', 'vec!["B: 20.0 C (warm)".to_string(), "A: 5.0 C (mild)".to_string()]']],
    }),
    fnTask('expert', 'Your own map', {
      prompt: 'How do `map` and `filter` work? Write them yourself, as structs with a closure in them: `my_map(iter, f)` gives a `MyMap`, and `my_filter(iter, good)` a `MyFilter`. Both are iterators. For example: `struct MyMap<I, F> { inner: I, f: F }` and `impl<I: Iterator, B, F: FnMut(I::Item) -> B> Iterator for MyMap<I, F>`. Don\'t use the finished ones.',
      write: 'struct MyMap<I, F> {\n    inner: I,\n    f: F,\n}\n\nimpl<I: Iterator, B, F: FnMut(I::Item) -> B> Iterator for MyMap<I, F> {\n    type Item = B;\n\n    fn next(&mut self) -> Option<B> {\n        let value = self.inner.next()?;\n        Some((self.f)(value))\n    }\n}\n\nstruct MyFilter<I, F> {\n    inner: I,\n    good: F,\n}\n\nimpl<I: Iterator, F: FnMut(&I::Item) -> bool> Iterator for MyFilter<I, F> {\n    type Item = I::Item;\n\n    fn next(&mut self) -> Option<I::Item> {\n        loop {\n            let value = self.inner.next()?;\n            if (self.good)(&value) {\n                return Some(value);\n            }\n        }\n    }\n}\n\nfn my_map<I: Iterator, B, F: FnMut(I::Item) -> B>(inner: I, f: F) -> MyMap<I, F> {\n    MyMap { inner, f }\n}\n\nfn my_filter<I: Iterator, F: FnMut(&I::Item) -> bool>(inner: I, good: F) -> MyFilter<I, F> {\n    MyFilter { inner, good }\n}',
      main: 'let odd = my_filter(1..10, |n| n % 2 == 1);\nlet squares = my_map(odd, |n| n * n);\nprintln!("{:?}", squares.collect::<Vec<i32>>());\nprintln!("{:?}", my_map("ab".chars(), |c| c.to_string() + "!").collect::<Vec<_>>());',
      hint: 'The `next` of the map asks the inner one once. That of the filter asks until something good comes, in a `loop`.',
      shows: '[1, 9, 25, 49, 81]\n["a!", "b!"]',
      calls: [['my_filter(0..5, |_| false).count()', 0], ['my_map(0..3, |n| n + 1).sum::<i32>()', 6]],
      tests: [['Without the finished ones', matches('^(?![\\s\\S]*\\.(map|filter|filter_map)\\()')]],
    }),
  ],
  questions: [
    mc('What does `map` do?', ['It changes each value', 'It keeps only some values', 'It draws a map', 'It adds everything up'], 0, 'As many come out as go in.'),
    mc('What does `filter` do?', ['It lets only values through for which the closure gives true', 'It changes each value', 'It removes the doubles', 'It sorts'], 0, 'The values themselves stay as they are.'),
    mc('What does this show?\n```\nlet v: Vec<i32> = (1..=6).filter(|n| n % 3 == 0).map(|n| n * 10).collect();\nprintln!("{v:?}");\n```', ['[30, 60]', '[3, 6]', '[10, 20, 30, 40, 50, 60]', '[]'], 0, 'Only 3 and 6 get through.', gives('[30, 60]', 'let v: Vec<i32> = (1..=6).filter(|n| n % 3 == 0).map(|n| n * 10).collect();\nprintln!("{v:?}");')),
    mc('What does `list.iter().map(|n| n * 2);` do, without anything behind it?', ['Nothing', 'It doubles the list', 'It shows the list', 'It panics'], 0, 'An iterator only works when somebody asks for its values.'),
    mc('Why does `collect` often need a type?', ['It can make a Vec, a String, a map and more', 'It is a slow method', 'Because of the closure', 'It never needs one'], 0, '`Vec<_>` is enough, Rust fills in the rest.', fails('E0283', 'let d = [1].iter().map(|n| n * 2).collect();')),
    mc('What does `filter_map` expect from its closure?', ['An Option: Some(new) or None', 'true or false', 'A list', 'Nothing'], 0, 'It is a filter and a map in one.', gives('[1, 3]', 'let v: Vec<i32> = ["1", "x", "3"].iter().filter_map(|w| w.parse().ok()).collect();\nprintln!("{v:?}");')),
    mc('What is the difference between `iter()` and `into_iter()` for a `Vec`?', ['iter() lends the values, into_iter() gives them away', 'iter() is slower', 'into_iter() goes backwards', 'There is none'], 0, 'After `into_iter()`, the list is used up.'),
    mc('Are iterator chains slower than loops?', ['No, they are just as fast', 'Yes, about ten times', 'Only with map', 'Only with long lists'], 0, 'Rust makes the same kind of machine code out of them.'),
    qShort('Which method at the end of a chain makes a `Vec` out of it? Write its name only.', 'collect', '`.collect::<Vec<_>>()`'),
  ],
})
