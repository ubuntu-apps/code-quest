// Collections: HashMap: looking things up. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, exampleWith, fails, fnTask, gives, inMain, isTrue, makeTopic, mc, program, programWith, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'hash_maps',
  title: 'HashMap: looking things up',
  paragraphs: [
    'A dictionary has a meaning for each word. A **HashMap** works the same way: it keeps a **value** for each **key**, and finds it at once, no matter how many there are.',
    exampleWith(['std::collections::HashMap'], rust`let mut prices = HashMap::new();
prices.insert("tea", 3);
prices.insert("cake", 4);
println!("{:?}", prices.get("tea"));
println!("{:?}", prices.get("soup"));`),
    '`get` gives an `Option`, because the key may be missing. `prices["tea"]` gives the value directly, but stops the program if there is none.',
    'Each key exists only once. If you `insert` it again, the new value replaces the old one.',
    `Very often you want to say: "take the value, or begin with 0, and then change it". That is \`entry\`:\n\n${exampleWith(['std::collections::HashMap'], rust`let mut counts = HashMap::new();
for letter in "banana".chars() {
    *counts.entry(letter).or_insert(0) += 1;
}
println!("{} {}", counts[&'a'], counts[&'n']);`)}`,
    'The type is `HashMap<String, i32>`: first the key, then the value. You need the line `use std::collections::HashMap;`.',
    '**The order is random**, and different each time. If you want to show everything in order, collect the keys, sort them, and go through them. In the next lesson, you will meet a map that is always sorted.',
    'More methods: `contains_key("tea")`, `remove("tea")`, `len()`, `keys()`, `values()`. A loop gives pairs: `for (name, price) in &prices`.',
  ],
  sandboxCode: programWith(['std::collections::HashMap'], rust`let mut phone = HashMap::new();
phone.insert("Ana", "555-1234");
phone.insert("Ben", "555-9876");
for name in ["Ana", "Mia"] {
    match phone.get(name) {
        Some(number) => println!("{name}: {number}"),
        None => println!("{name}: unknown"),
    }
}`),
  sandboxSnippets: [
    snippet('Not there', programWith(['std::collections::HashMap'], rust`// Shows an error: with square brackets, the key must exist.
let mut prices = HashMap::new();
prices.insert("tea", 3);
println!("{}", prices["soup"]);`)),
    snippet('Shown in order', programWith(['std::collections::HashMap'], rust`let mut ages = HashMap::new();
ages.insert("Mia", 9);
ages.insert("Ana", 12);
let mut names: Vec<_> = ages.keys().collect();
names.sort();
for name in names {
    println!("{name}: {}", ages[name]);
}`)),
    snippet('use forgotten', program(rust`// Shows an error: HashMap must be fetched with use first.
let map: HashMap<i32, i32> = HashMap::new();`)),
  ],
  readMore: BOOK('ch08-03-hash-maps', 'The Rust Book: Hash Maps'),
  challenges: [
    inMain('easy', 'A price list', {
      prompt: 'Make a `HashMap` with the prices `tea` 3 and `cake` 4, and show the price of `wanted`, or `not on the menu`.',
      headers: ['std::collections::HashMap'],
      given: 'let wanted = "cake";',
      add: 'let mut prices = HashMap::new();\nprices.insert("tea", 3);\nprices.insert("cake", 4);\nmatch prices.get(wanted) {\n    Some(price) => println!("{price}"),\n    None => println!("not on the menu"),\n}',
      hint: 'Two times `insert`, and then a `match` on `prices.get(wanted)`.',
      shows: '4',
      again: [{ swap: [['"cake"', '"tea"']], shows: '3' }, { swap: [['"cake"', '"soup"']], shows: 'not on the menu' }],
      tests: [['Uses a HashMap', uses('HashMap::')]],
    }),
    fnTask('easy', 'Count the letters', {
      prompt: 'Write `count(text: &str) -> HashMap<char, i32>`, which says how often each character is in the text.',
      headers: ['std::collections::HashMap'],
      write: 'fn count(text: &str) -> HashMap<char, i32> {\n    let mut counts = HashMap::new();\n    for letter in text.chars() {\n        *counts.entry(letter).or_insert(0) += 1;\n    }\n    counts\n}',
      main: 'let counts = count("banana");\nprintln!("{} {} {}", counts[&\'b\'], counts[&\'a\'], counts[&\'n\']);',
      hint: '`*counts.entry(letter).or_insert(0) += 1;` in the loop.',
      shows: '1 3 2',
      tests: [['An empty text has no letters', isTrue('count("").is_empty()')], ['Spaces count, too', isTrue('count("a a")[&\' \'] == 1 && count("a a").len() == 2')]],
    }),
    fnTask('easy', 'Translate it', {
      prompt: 'Write `translate(word: &str, words: &HashMap<String, String>) -> String`, which gives the meaning of the word. If it isn\'t in the dictionary, it gives the word itself.',
      headers: ['std::collections::HashMap'],
      write: 'fn translate(word: &str, words: &HashMap<String, String>) -> String {\n    match words.get(word) {\n        Some(meaning) => meaning.clone(),\n        None => word.to_string(),\n    }\n}',
      main: 'let mut words = HashMap::new();\nwords.insert("gato".to_string(), "cat".to_string());\nwords.insert("mar".to_string(), "sea".to_string());\nprintln!("{} {}", translate("mar", &words), translate("taxi", &words));',
      hint: 'The dictionary is only lent, so the result needs a copy: `meaning.clone()`.',
      shows: 'sea taxi',
      again: { swap: [['translate("mar"', 'translate("gato"']], shows: 'cat taxi' },
    }),
    fnTask('medium', 'The warehouse', {
      prompt: 'Write `Store` with a map from names to numbers, and `new() -> Self`, `add(&mut self, item: &str, n: i32)` and `take(&mut self, item: &str, n: i32) -> bool`. If there isn\'t enough of it, or nothing at all, nothing changes and the answer is `false`.',
      headers: ['std::collections::HashMap'],
      write: 'struct Store {\n    items: HashMap<String, i32>,\n}\n\nimpl Store {\n    fn new() -> Self {\n        Self { items: HashMap::new() }\n    }\n\n    fn add(&mut self, item: &str, n: i32) {\n        *self.items.entry(item.to_string()).or_insert(0) += n;\n    }\n\n    fn take(&mut self, item: &str, n: i32) -> bool {\n        match self.items.get_mut(item) {\n            Some(there) if *there >= n => {\n                *there -= n;\n                true\n            }\n            _ => false,\n        }\n    }\n}',
      main: 'let mut store = Store::new();\nstore.add("tea", 5);\nstore.add("tea", 2);\nprintln!("{} {} {}", store.take("tea", 6), store.take("tea", 6), store.take("milk", 1));',
      hint: '`get_mut(item)` gives an `Option` with a `&mut` to the number. A guard asks whether it is enough.',
      shows: 'true false false',
      tests: [after('let mut s = Store::new()', '{ s.add("a", 1); s.add("a", 1) }', '!s.take("a", 3) && s.take("a", 2) && !s.take("a", 1)')],
    }),
    fnTask('medium', 'In the right order', {
      prompt: 'Write `report(points: &HashMap<String, i32>) -> String`, which gives one line for each name, sorted by the alphabet: `Ana: 72`. The lines are joined with `\\n`.',
      headers: ['std::collections::HashMap'],
      write: 'fn report(points: &HashMap<String, i32>) -> String {\n    let mut names: Vec<&String> = points.keys().collect();\n    names.sort();\n    let mut lines = Vec::new();\n    for name in names {\n        lines.push(format!("{name}: {}", points[name]));\n    }\n    lines.join("\\n")\n}',
      main: 'let mut points = HashMap::new();\nfor (name, p) in [("Mia", 81), ("Ana", 72), ("Ben", 90)] {\n    points.insert(name.to_string(), p);\n}\nprintln!("{}", report(&points));',
      hint: 'Collect `points.keys()` into a vector, sort it, and look each one up.',
      shows: 'Ana: 72\nBen: 90\nMia: 81',
      again: { swap: [['("Ben", 90)', '("Aba", 1)']], shows: 'Aba: 1\nAna: 72\nMia: 81' },
      calls: [['report(&HashMap::new())', '""']],
    }),
    fnTask('medium', 'The first double', {
      prompt: 'Write `first_double(names: &[&str]) -> Option<(usize, usize)>`, which gives the two places of the first name that comes for the second time. It should go through the list only once.',
      headers: ['std::collections::HashMap'],
      write: 'fn first_double(names: &[&str]) -> Option<(usize, usize)> {\n    let mut seen = HashMap::new();\n    for (i, name) in names.iter().enumerate() {\n        if let Some(first) = seen.get(name) {\n            return Some((*first, i));\n        }\n        seen.insert(name, i);\n    }\n    None\n}',
      main: 'println!("{:?}", first_double(&["Ana", "Ben", "Mia", "Ben", "Ana"]));',
      hint: 'Keep the place of each name in a map. Look first whether it is in there, and insert it after that.',
      shows: 'Some((1, 3))',
      calls: [['first_double(&["a", "b"])', 'None'], ['first_double(&[])', 'None'], ['first_double(&["a", "a", "a"])', 'Some((0, 1))']],
      tests: [['Uses a HashMap', uses('HashMap')]],
    }),
    fnTask('hard', 'Who is in which team?', {
      prompt: 'Write `teams(players: &[(&str, &str)]) -> HashMap<String, Vec<String>>`, which gets pairs of name and team, and gives for each team the list of its players, in the order in which they came.',
      headers: ['std::collections::HashMap'],
      write: 'fn teams(players: &[(&str, &str)]) -> HashMap<String, Vec<String>> {\n    let mut result: HashMap<String, Vec<String>> = HashMap::new();\n    for (name, team) in players {\n        result.entry(team.to_string()).or_default().push(name.to_string());\n    }\n    result\n}',
      main: 'let t = teams(&[("Ana", "red"), ("Ben", "blue"), ("Mia", "red")]);\nprintln!("{:?} {:?}", t["red"], t["blue"]);',
      hint: '`result.entry(…).or_default()` gives an empty list if there is none yet. Then `push` right away.',
      shows: '["Ana", "Mia"] ["Ben"]',
      tests: [['Nobody, no teams', isTrue('teams(&[]).is_empty()')], ['The order stays', isTrue('teams(&[("z", "t"), ("a", "t")])["t"] == ["z", "a"]')]],
    }),
    fnTask('hard', 'The most common word', {
      prompt: 'Write `most_common(text: &str) -> Option<(String, i32)>`, which gives the most frequent word in small letters, and how often it comes. If several are the same, take the first one by the alphabet. The order in a `HashMap` is random, so your answer must not depend on it.',
      headers: ['std::collections::HashMap'],
      write: 'fn most_common(text: &str) -> Option<(String, i32)> {\n    let mut counts: HashMap<String, i32> = HashMap::new();\n    for word in text.split_whitespace() {\n        *counts.entry(word.to_lowercase()).or_insert(0) += 1;\n    }\n    let mut best: Option<(String, i32)> = None;\n    for (word, count) in counts {\n        let better = match &best {\n            None => true,\n            Some((w, c)) => count > *c || count == *c && word < *w,\n        };\n        if better {\n            best = Some((word, count));\n        }\n    }\n    best\n}',
      main: 'println!("{:?}", most_common("the cat and The dog and a bird"));',
      hint: 'A word is better if it comes more often, or just as often and stands earlier in the alphabet. Or collect all pairs into a vector and sort it.',
      shows: 'Some(("and", 2))',
      calls: [['most_common("")', 'None'], ['most_common("z y x")', 'Some(("x".to_string(), 1))'], ['most_common("b a b")', 'Some(("b".to_string(), 2))']],
    }),
    fnTask('expert', 'Words with the same letters', {
      prompt: 'Write `anagrams(words: &[&str]) -> Vec<Vec<String>>`, which gives groups of words with the same letters, such as `eat`, `tea`, `ate`. Only groups with at least two words count. The words in a group are sorted, and the groups are sorted, too.',
      headers: ['std::collections::HashMap'],
      write: 'fn anagrams(words: &[&str]) -> Vec<Vec<String>> {\n    let mut groups: HashMap<Vec<char>, Vec<String>> = HashMap::new();\n    for word in words {\n        let mut key: Vec<char> = word.chars().collect();\n        key.sort();\n        groups.entry(key).or_default().push(word.to_string());\n    }\n    let mut result = Vec::new();\n    for (_, mut group) in groups {\n        if group.len() > 1 {\n            group.sort();\n            result.push(group);\n        }\n    }\n    result.sort();\n    result\n}',
      main: 'println!("{:?}", anagrams(&["tea", "dog", "eat", "god", "cat", "ate"]));',
      hint: 'Words with the same letters become the same when their letters are sorted. Use these sorted letters as the key. A `Vec<char>` can be a key.',
      shows: '[["ate", "eat", "tea"], ["dog", "god"]]',
      calls: [['anagrams(&["a", "b"]).len()', 0], ['anagrams(&["ab", "ba"])', 'vec![vec!["ab".to_string(), "ba".to_string()]]']],
    }),
    fnTask('expert', 'Remember the answers', {
      prompt: 'The number of ways up a staircase with 1, 2 or 3 steps at a time is quickly worked out with recursion, but very slowly, because the same numbers come again and again. Write `ways(n: u64, known: &mut HashMap<u64, u64>) -> u64`, which looks first whether the answer is known, and otherwise works it out and remembers it. For 0 steps, there is one way.',
      headers: ['std::collections::HashMap'],
      write: 'fn ways(n: u64, known: &mut HashMap<u64, u64>) -> u64 {\n    if n == 0 {\n        return 1;\n    }\n    if let Some(answer) = known.get(&n) {\n        return *answer;\n    }\n    let mut sum = 0;\n    for step in 1..=3 {\n        if step <= n {\n            sum += ways(n - step, known);\n        }\n    }\n    known.insert(n, sum);\n    sum\n}',
      main: 'let mut known = HashMap::new();\nprintln!("{} {}", ways(4, &mut known), ways(60, &mut known));',
      hint: 'Three parts: the known cases, the calculation with three calls, and `known.insert(n, sum);` before you give it back. `known` is already a `&mut`, so just hand it on.',
      shows: '7 4680045560037375',
      tests: [['1, 2 and 3 steps', isTrue('{ let mut k = HashMap::new(); ways(1, &mut k) == 1 && ways(2, &mut k) == 2 && ways(3, &mut k) == 4 && ways(0, &mut k) == 1 }')], ['Remembers the answers', isTrue('{ let mut k = HashMap::new(); ways(10, &mut k); k.get(&10) == Some(&274) }')]],
    }),
  ],
  questions: [
    mc('What does a `HashMap` keep?', ['A value for each key', 'Values in a fixed order', 'Only numbers', 'Only keys'], 0, 'Like a dictionary.'),
    mc('What does `map.get("x")` give if there is no `"x"`?', ['None', '0', 'The program stops', 'An empty text'], 0, 'With `map["x"]`, the program would stop.', gives('None', 'let map: std::collections::HashMap<&str, i32> = std::collections::HashMap::new();\nprintln!("{:?}", map.get("x"));')),
    mc('You insert `"tea"` twice, with 3 and then with 5. What is in the map?', ['tea with 5', 'tea with 3', 'tea twice', 'tea with 8'], 0, 'Each key exists only once.', gives('1 5', 'let mut m = HashMap::new();\nm.insert("tea", 3);\nm.insert("tea", 5);\nprintln!("{} {}", m.len(), m["tea"]);', ['std::collections::HashMap'])),
    mc('What does `*m.entry(k).or_insert(0) += 1;` do?', ['It counts: begins with 0 if needed, and adds 1', 'It sets everything to 0', 'It inserts 1 only if k is missing', 'It adds 1 to the key'], 0, 'The most common line with a `HashMap`.', gives('2', 'let mut m = HashMap::new();\nfor k in ["a", "a"] {\n    *m.entry(k).or_insert(0) += 1;\n}\nprintln!("{}", m["a"]);', ['std::collections::HashMap'])),
    mc('In which order does a loop go through a `HashMap`?', ['In a random one', 'As they were inserted', 'By the alphabet', 'By value'], 0, 'If you need an order, sort the keys.'),
    mc('What is needed at the top of the program?', ['use std::collections::HashMap;', 'use HashMap;', 'import HashMap', 'Nothing'], 0, '`Vec` and `String` are always there, `HashMap` isn\'t.', fails('E0433', 'let m = HashMap::new();')),
    mc('Which type has a map from names to a list of numbers?', ['HashMap<String, Vec<i32>>', 'HashMap<Vec<i32>, String>', 'Vec<String, i32>', 'HashMap<String>'], 0, 'First the key, then the value.'),
    mc('How do you change a value that is already in the map?', ['With get_mut', 'With get', 'Not at all', 'With change'], 0, '`get_mut` gives an `Option` with a `&mut`.', gives('9', 'let mut m = HashMap::from([("a", 1)]);\nif let Some(n) = m.get_mut("a") {\n    *n = 9;\n}\nprintln!("{}", m["a"]);', ['std::collections::HashMap'])),
    qShort('In a map, you look up the value with the … ? One word.', 'key', 'Like the word in a dictionary.'),
  ],
})
