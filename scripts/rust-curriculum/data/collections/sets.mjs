// Collections: Sets and sorted maps. Lesson, Try-it snippets, challenges and quiz.
import { avoids, exampleWith, fails, fnTask, gives, inMain, isTrue, makeTopic, mc, programWith, qShort, rust, snippet, STD, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'sets',
  title: 'Sets and sorted maps',
  paragraphs: [
    'A **HashSet** is a bag in which everything is only once. It answers one question very quickly: is it in there?',
    exampleWith(['std::collections::HashSet'], rust`let mut seen = HashSet::new();
for name in ["Ana", "Ben", "Ana"] {
    if seen.insert(name) {
        println!("{name} is new");
    } else {
        println!("{name} was here before");
    }
}
println!("{}", seen.len());`),
    '`insert` gives `true` if the value is new. `contains(&x)` asks, and `remove(&x)` takes it out.',
    'Two sets can be compared, as in mathematics:',
    '| Method | What it gives |\n| --- | --- |\n| `a.intersection(&b)` | what is in both |\n| `a.union(&b)` | what is in at least one |\n| `a.difference(&b)` | what is in `a`, but not in `b` |\n| `a.is_subset(&b)` | is all of `a` also in `b`? |',
    `A \`HashSet\` and a \`HashMap\` have no order. Their sisters **BTreeSet** and **BTreeMap** are always sorted, by the key. They work in the same way and are only a little slower:\n\n${exampleWith(['std::collections::BTreeMap'], rust`let mut ages = BTreeMap::new();
ages.insert("Mia", 9);
ages.insert("Ana", 12);
for (name, age) in &ages {
    println!("{name}: {age}");
}
println!("{ages:?}");`)}`,
    'So if you want to show what is inside, a `BTreeMap` is often the simplest choice. You no longer need to sort the keys yourself.',
    'With `collect`, a list becomes a set in one step: `let set: HashSet<i32> = list.into_iter().collect();`. All doubles are gone.',
  ],
  sandboxCode: programWith(['std::collections::BTreeSet'], rust`let mine = BTreeSet::from(["tea", "bread", "milk"]);
let yours = BTreeSet::from(["milk", "eggs", "tea"]);
for item in mine.intersection(&yours) {
    println!("both: {item}");
}
for item in mine.difference(&yours) {
    println!("only mine: {item}");
}`),
  sandboxSnippets: [
    snippet('Doubles gone', programWith(['std::collections::BTreeSet'], rust`let list = vec![5, 3, 5, 1, 3];
let set: BTreeSet<i32> = list.into_iter().collect();
println!("{set:?}");`)),
    snippet('No places', programWith(['std::collections::HashSet'], rust`// Shows an error: a set has no first or second value.
let set = HashSet::from([1, 2]);
println!("{}", set[0]);`)),
  ],
  readMore: STD('collections/index', 'Rust reference: collections'),
  challenges: [
    fnTask('easy', 'How many different ones?', {
      prompt: 'Write `different(words: &[&str]) -> usize`, which says how many different words are in the list. Use a `HashSet`.',
      headers: ['std::collections::HashSet'],
      write: 'fn different(words: &[&str]) -> usize {\n    let mut seen = HashSet::new();\n    for word in words {\n        seen.insert(word);\n    }\n    seen.len()\n}',
      main: 'println!("{}", different(&["a", "b", "a", "c", "a"]));',
      hint: 'Insert everything, and ask for `len()`.',
      shows: '3',
      calls: [['different(&[])', 0], ['different(&["x", "x"])', 1]],
      tests: [['Uses a HashSet', uses('HashSet::')]],
    }),
    inMain('easy', 'Sorted by itself', {
      prompt: 'This program shows the prices in a random order. Change the kind of map in both places, so that they are always sorted by name.',
      starter: 'let mut prices = HashMap::new();\nprices.insert("tea", 3);\nprices.insert("cake", 4);\nprices.insert("soup", 6);\nfor (name, price) in &prices {\n    println!("{name} {price}");\n}',
      answer: 'let mut prices = BTreeMap::new();\nprices.insert("tea", 3);\nprices.insert("cake", 4);\nprices.insert("soup", 6);\nfor (name, price) in &prices {\n    println!("{name} {price}");\n}',
      headers: ['std::collections::{BTreeMap, HashMap}'],
      hint: '`BTreeMap::new()` instead of `HashMap::new()`. The line with `use` fetches both already.',
      shows: 'cake 4\nsoup 6\ntea 3',
      again: { swap: [['"soup"', '"apple"']], shows: 'apple 6\ncake 4\ntea 3' },
      tests: [['Uses a BTreeMap', uses('BTreeMap::')]],
    }),
    fnTask('easy', 'A pangram', {
      prompt: 'Write `is_pangram(text: &str) -> bool`: are all 26 letters from a to z in the text? Capital letters count, too.',
      headers: ['std::collections::HashSet'],
      write: 'fn is_pangram(text: &str) -> bool {\n    let mut letters = HashSet::new();\n    for letter in text.to_lowercase().chars() {\n        if letter.is_ascii_lowercase() {\n            letters.insert(letter);\n        }\n    }\n    letters.len() == 26\n}',
      main: 'println!("{}", is_pangram("The quick brown fox jumps over the lazy dog"));',
      hint: 'Collect only the letters from a to z in a set. Are there 26?',
      shows: 'true',
      calls: [['is_pangram("hello")', false], ['is_pangram("abcdefghijklmnopqrstuvwxy!")', false], ['is_pangram("abcdefghijklmnopqrstuvwxyz")', true]],
    }),
    fnTask('medium', 'What we both like', {
      prompt: 'Write `common(a: &[&str], b: &[&str]) -> Vec<String>`, which gives everything that is in both lists, sorted by the alphabet and without doubles.',
      headers: ['std::collections::BTreeSet'],
      write: 'fn common(a: &[&str], b: &[&str]) -> Vec<String> {\n    let a: BTreeSet<&&str> = a.iter().collect();\n    let b: BTreeSet<&&str> = b.iter().collect();\n    let mut result = Vec::new();\n    for item in a.intersection(&b) {\n        result.push(item.to_string());\n    }\n    result\n}',
      main: 'println!("{:?}", common(&["tea", "milk", "bread", "tea"], &["milk", "tea", "eggs"]));',
      hint: 'A `BTreeSet` is always sorted. Put both lists into one each, and loop over `a.intersection(&b)`.',
      shows: '["milk", "tea"]',
      calls: [['common(&["a"], &["b"]).len()', 0], ['common(&["b", "a", "b"], &["a", "b"])', 'vec!["a".to_string(), "b".to_string()]']],
    }),
    fnTask('medium', 'Who is missing?', {
      prompt: 'Write `missing(class: &[&str], here: &[&str]) -> Vec<String>`, which gives the names of the class who aren\'t here, in the order of the class list.',
      headers: ['std::collections::HashSet'],
      write: 'fn missing(class: &[&str], here: &[&str]) -> Vec<String> {\n    let here: HashSet<&&str> = here.iter().collect();\n    let mut result = Vec::new();\n    for name in class {\n        if !here.contains(name) {\n            result.push(name.to_string());\n        }\n    }\n    result\n}',
      main: 'println!("{:?}", missing(&["Mia", "Ana", "Ben"], &["Ben"]));',
      hint: 'The class list gives the order, and a set of those who are here answers quickly.',
      shows: '["Mia", "Ana"]',
      calls: [['missing(&["Ana"], &["Ana", "Ben"]).len()', 0], ['missing(&["b", "a"], &[])', 'vec!["b".to_string(), "a".to_string()]']],
    }),
    fnTask('medium', 'Round in circles', {
      prompt: 'Take a number, and replace it by the sum of the squares of its digits, again and again. If it reaches 1, the number is **happy**. If not, it goes round in circles for ever. Write `is_happy(n: u32) -> bool`, which notices with a set when a number comes back.',
      headers: ['std::collections::HashSet'],
      write: 'fn is_happy(n: u32) -> bool {\n    let mut seen = HashSet::new();\n    let mut n = n;\n    while n != 1 {\n        if !seen.insert(n) {\n            return false;\n        }\n        let mut sum = 0;\n        while n > 0 {\n            sum += (n % 10) * (n % 10);\n            n /= 10;\n        }\n        n = sum;\n    }\n    true\n}',
      main: 'println!("{} {}", is_happy(19), is_happy(4));',
      hint: '`seen.insert(n)` gives `false` if the number was there before.',
      shows: 'true false',
      calls: [['is_happy(1)', true], ['is_happy(7)', true], ['is_happy(2)', false], ['is_happy(100)', true]],
    }),
    fnTask('hard', 'An index', {
      prompt: 'Write `index(text: &str) -> BTreeMap<String, BTreeSet<usize>>`, as at the end of a book: for each word in small letters, the numbers of the lines in which it stands, counted from 1. Each number only once.',
      headers: ['std::collections::{BTreeMap, BTreeSet}'],
      write: 'fn index(text: &str) -> BTreeMap<String, BTreeSet<usize>> {\n    let mut result: BTreeMap<String, BTreeSet<usize>> = BTreeMap::new();\n    for (i, line) in text.lines().enumerate() {\n        for word in line.split_whitespace() {\n            result.entry(word.to_lowercase()).or_default().insert(i + 1);\n        }\n    }\n    result\n}',
      main: 'let text = "the crab\\nA crab and the sea\\nsea sea";\nfor (word, lines) in &index(text) {\n    println!("{word}: {lines:?}");\n}',
      hint: '`result.entry(…).or_default()` gives an empty set, if there is none yet. Then `insert(i + 1)`.',
      shows: 'a: {2}\nand: {2}\ncrab: {1, 2}\nsea: {2, 3}\nthe: {1, 2}',
      tests: [['An empty text has no words', isTrue('index("").is_empty()')]],
    }),
    fnTask('hard', 'The longest run', {
      prompt: 'Write `longest_run(numbers: &[i32]) -> usize`: how long is the longest chain of neighbouring numbers, wherever they stand? 100, 4, 200, 1, 3, 2 has the chain 1, 2, 3, 4, so 4. Do it without sorting: begin only with numbers whose lower neighbour isn\'t in the set.',
      headers: ['std::collections::HashSet'],
      write: 'fn longest_run(numbers: &[i32]) -> usize {\n    let mut set = HashSet::new();\n    for &n in numbers {\n        set.insert(n);\n    }\n    let mut best = 0;\n    for &n in &set {\n        if set.contains(&(n - 1)) {\n            continue;\n        }\n        let mut length = 1;\n        while set.contains(&(n + length)) {\n            length += 1;\n        }\n        best = best.max(length);\n    }\n    best as usize\n}',
      main: 'println!("{}", longest_run(&[100, 4, 200, 1, 3, 2]));',
      hint: 'Put all into a set. From each beginning, count on as long as the next number is in the set.',
      shows: '4',
      calls: [['longest_run(&[])', 0], ['longest_run(&[5, 5, 5])', 1], ['longest_run(&[-1, 0, 1])', 3]],
      tests: [['Works without sort', avoids('sort')]],
    }),
    fnTask('expert', 'Which courses first?', {
      prompt: 'Some courses need others first. The input is a list of pairs `(course, needed)`. Write `order(needs: &[(&str, &str)]) -> Option<Vec<String>>`, which gives an order in which all courses are possible. If several are possible at the same time, take the first one by the alphabet. If courses wait for each other in a circle, it is `None`.',
      headers: ['std::collections::{BTreeMap, BTreeSet}'],
      write: 'fn order(needs: &[(&str, &str)]) -> Option<Vec<String>> {\n    let mut open: BTreeMap<String, BTreeSet<String>> = BTreeMap::new();\n    for (course, needed) in needs {\n        open.entry(course.to_string()).or_default().insert(needed.to_string());\n        open.entry(needed.to_string()).or_default();\n    }\n    let mut result = Vec::new();\n    while !open.is_empty() {\n        let mut next = None;\n        for (course, waiting_for) in &open {\n            if waiting_for.is_empty() {\n                next = Some(course.clone());\n                break;\n            }\n        }\n        let course = next?;\n        open.remove(&course);\n        for waiting_for in open.values_mut() {\n            waiting_for.remove(&course);\n        }\n        result.push(course);\n    }\n    Some(result)\n}',
      main: 'println!("{:?}", order(&[("web", "code"), ("game", "code"), ("game", "maths"), ("code", "typing")]));',
      hint: 'A `BTreeMap` from each course to the set of those it is waiting for. Take the first one with an empty set, remove it everywhere, and begin again. If there is none, it is a circle.',
      shows: 'Some(["maths", "typing", "code", "game", "web"])',
      calls: [['order(&[("a", "b"), ("b", "a")])', 'None'], ['order(&[])', 'Some(vec![])'], ['order(&[("a", "b")])', 'Some(vec!["b".to_string(), "a".to_string()])']],
    }),
    fnTask('expert', 'Friends of friends', {
      prompt: 'Write `reachable(friends: &[(&str, &str)], start: &str) -> Vec<String>`: everybody whom a message reaches if each person tells all friends, sorted by the alphabet and without the first person. A friendship goes in both directions.',
      headers: ['std::collections::BTreeSet'],
      write: 'fn reachable(friends: &[(&str, &str)], start: &str) -> Vec<String> {\n    let mut known = BTreeSet::from([start.to_string()]);\n    let mut to_tell = vec![start.to_string()];\n    while let Some(person) = to_tell.pop() {\n        for (a, b) in friends {\n            let friend = if *a == person {\n                b\n            } else if *b == person {\n                a\n            } else {\n                continue;\n            };\n            if known.insert(friend.to_string()) {\n                to_tell.push(friend.to_string());\n            }\n        }\n    }\n    known.remove(start);\n    known.into_iter().collect()\n}',
      main: 'let friends = [("Ana", "Ben"), ("Mia", "Ben"), ("Leo", "Zoe"), ("Mia", "Tom")];\nprintln!("{:?}", reachable(&friends, "Ana"));',
      hint: 'One set of those who know it, and one list of those who still have to tell it. `while let Some(person) = to_tell.pop()`. Only somebody new goes onto the list.',
      shows: '["Ben", "Mia", "Tom"]',
      calls: [['reachable(&[], "x").len()', 0], ['reachable(&[("a", "b"), ("b", "c"), ("c", "a")], "a")', 'vec!["b".to_string(), "c".to_string()]']],
    }),
  ],
  questions: [
    mc('What is special about a `HashSet`?', ['Everything is in it only once', 'It is always sorted', 'It keeps the order', 'It holds only numbers'], 0, 'A second `insert` of the same value changes nothing.', gives('2', 'println!("{}", HashSet::from([1, 2, 1]).len());', ['std::collections::HashSet'])),
    mc('What does `set.insert(5)` give if 5 is in there already?', ['false', 'true', 'None', '5'], 0, '`true` means "it is new".', gives('false', 'let mut s = HashSet::from([5]);\nprintln!("{}", s.insert(5));', ['std::collections::HashSet'])),
    mc('What is the difference between `HashMap` and `BTreeMap`?', ['BTreeMap is sorted by the key', 'BTreeMap holds only texts', 'HashMap can\'t be changed', 'HashMap is always sorted'], 0, 'For showing things in order, `BTreeMap` is handy.', gives('{1: "a", 2: "b"}', 'println!("{:?}", BTreeMap::from([(2, "b"), (1, "a")]));', ['std::collections::BTreeMap'])),
    mc('What does `a.intersection(&b)` give?', ['What is in both sets', 'Everything from both sets', 'What is only in a', 'What is only in b'], 0, 'Everything together would be `union`.'),
    mc('`a` is {1, 2, 3} and `b` is {2}. What is `a.difference(&b)`?', ['1 and 3', '2', '1, 2 and 3', 'Nothing'], 0, 'What is in `a`, but not in `b`.', gives('[1, 3]', 'let a = BTreeSet::from([1, 2, 3]);\nlet b = BTreeSet::from([2]);\nprintln!("{:?}", a.difference(&b).collect::<Vec<_>>());', ['std::collections::BTreeSet'])),
    mc('Why is `set.contains(&x)` better than `list.contains(&x)` for a million values?', ['The set needn\'t look at all of them', 'Lists have no contains', 'The set is smaller', 'It isn\'t'], 0, 'A list is searched from the front to the back.'),
    mc('Can you ask a set for its first value with `set[0]`?', ['No, sets have no places', 'Yes', 'Only if it is sorted', 'Only for numbers'], 0, 'A `BTreeSet` has `first()`, though.', fails('E0608', 'let s = HashSet::from([1]);\nprintln!("{}", s[0]);', ['std::collections::HashSet'])),
    mc('What is the shortest way to a list without doubles?', ['Collect it into a set', 'Sort it', 'Clone it', 'Reverse it'], 0, 'But the order gets lost.', gives('{1, 2}', 'let s: BTreeSet<i32> = vec![2, 1, 2].into_iter().collect();\nprintln!("{s:?}");', ['std::collections::BTreeSet'])),
    qShort('Which map is always sorted by its keys?', 'BTreeMap', 'And the set is called `BTreeSet`.'),
  ],
})
