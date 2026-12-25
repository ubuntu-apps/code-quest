// Collections: Which collection is right?. Lesson, Try-it snippets, challenges and quiz.
import { after, code, fnExample, fnTask, isTrue, makeTopic, matches, mc, program, programWith, qShort, rust, snippet, STD, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'choosing_collections',
  title: 'Which collection is right?',
  paragraphs: [
    'You know seven collections now. Which one is right? Ask yourself how you want to **find** things again.',
    '| What you need | Take |\n| --- | --- |\n| a list, in the order in which things came | `Vec` |\n| add and take out at both ends | `VecDeque` |\n| look something up by a key | `HashMap` |\n| the same, but sorted | `BTreeMap` |\n| only: is it in there? | `HashSet` or `BTreeSet` |\n| always the largest one next | `BinaryHeap` |',
    'If in doubt, begin with a `Vec`. For small lists, it is nearly always fast enough.',
    'For large ones, count the steps. If you ask a `Vec` with 100,000 values 100,000 times whether something is in it, that is up to 10,000,000,000 steps. A `HashSet` needs about 100,000. That is the difference between a minute and a blink.',
    'Programmers write that as **O(n)**, "the work grows with the length", and **O(1)**, "it is always the same". A loop in a loop over the same list is **O(n²)**: with ten times as many values, it takes a hundred times as long.',
    `Collections can also be put into each other: \`HashMap<String, Vec<Film>>\` keeps the films of each director. A type with a name of its own makes that easier to read: \`type Shelf = HashMap<String, Vec<Film>>;\`.\n\n${fnExample(rust`use std::collections::BTreeMap;

type Timetable = BTreeMap<u32, Vec<&'static str>>;`, rust`let mut week: Timetable = BTreeMap::new();
week.entry(2).or_default().push("maths");
week.entry(1).or_default().push("music");
week.entry(2).or_default().push("art");
println!("{week:?}");`)}`,
  ],
  sandboxCode: programWith(['std::collections::HashSet'], rust`// The same question, asked of a list and of a set
let list: Vec<i32> = (0..2_000).collect();
let set: HashSet<i32> = (0..2_000).collect();
let mut in_list = 0;
let mut in_set = 0;
for n in 1_000..3_000 {
    if list.contains(&n) {
        in_list += 1;
    }
    if set.contains(&n) {
        in_set += 1;
    }
}
println!("{in_list} {in_set}");`),
  sandboxSnippets: [
    snippet('A map of lists', programWith(['std::collections::BTreeMap'], rust`let mut by_length: BTreeMap<usize, Vec<&str>> = BTreeMap::new();
for word in ["tea", "milk", "egg", "bread", "salt"] {
    by_length.entry(word.len()).or_default().push(word);
}
for (length, words) in &by_length {
    println!("{length}: {}", words.join(", "));
}`)),
    snippet('Room from the start', program(rust`let mut v: Vec<i32> = Vec::with_capacity(100);
println!("{} values, room for at least {}", v.len(), v.capacity().min(100));
v.push(1);
println!("{}", v.len());`)),
  ],
  readMore: STD('collections/index', 'Rust reference: when to use which collection'),
  challenges: [
    fnTask('easy', 'Seats that are taken', {
      prompt: 'The only question will be: is this seat taken? Write `taken(booked: &[&str]) -> HashSet<String>`, which puts all booked seats into a set.',
      headers: ['std::collections::HashSet'],
      write: 'fn taken(booked: &[&str]) -> HashSet<String> {\n    let mut seats = HashSet::new();\n    for seat in booked {\n        seats.insert(seat.to_string());\n    }\n    seats\n}',
      main: 'let seats = taken(&["A1", "B7"]);\nprintln!("{} {}", seats.contains("B7"), seats.contains("B8"));',
      hint: 'A loop with `insert`, or `booked.iter().map(|s| s.to_string()).collect()`.',
      shows: 'true false',
      calls: [['taken(&["A1", "A1"]).len()', 1], ['taken(&[]).len()', 0]],
    }),
    fnTask('easy', 'By their first letter', {
      prompt: 'Write `by_letter(words: &[&str]) -> BTreeMap<char, Vec<String>>`, which sorts words into groups by their first letter. Empty words are left out.',
      headers: ['std::collections::BTreeMap'],
      write: 'fn by_letter(words: &[&str]) -> BTreeMap<char, Vec<String>> {\n    let mut groups: BTreeMap<char, Vec<String>> = BTreeMap::new();\n    for word in words {\n        if let Some(letter) = word.chars().next() {\n            groups.entry(letter).or_default().push(word.to_string());\n        }\n    }\n    groups\n}',
      main: 'println!("{:?}", by_letter(&["tea", "bread", "toast", ""]));',
      hint: '`word.chars().next()` gives `None` for an empty word, so `if let` leaves it out.',
      shows: '{\'b\': ["bread"], \'t\': ["tea", "toast"]}',
      calls: [['by_letter(&[]).len()', 0], ["by_letter(&[\"b\", \"a\", \"b\"])[&'b'].len()", 2]],
    }),
    fnTask('easy', 'Give it a name', {
      prompt: 'Add a line with `type`, so that `Grades` is a short name for `BTreeMap<String, Vec<i32>>`.',
      starter: 'use std::collections::BTreeMap;\n\n// Write your type here\n\nfn add(grades: &mut Grades, name: &str, grade: i32) {\n    grades.entry(name.to_string()).or_default().push(grade);\n}\n\nfn main() {\n    let mut grades: Grades = BTreeMap::new();\n    add(&mut grades, "Mia", 2);\n    add(&mut grades, "Ana", 1);\n    add(&mut grades, "Mia", 3);\n    println!("{grades:?}");\n}',
      answer: 'use std::collections::BTreeMap;\n\ntype Grades = BTreeMap<String, Vec<i32>>;\n\nfn add(grades: &mut Grades, name: &str, grade: i32) {\n    grades.entry(name.to_string()).or_default().push(grade);\n}\n\nfn main() {\n    let mut grades: Grades = BTreeMap::new();\n    add(&mut grades, "Mia", 2);\n    add(&mut grades, "Ana", 1);\n    add(&mut grades, "Mia", 3);\n    println!("{grades:?}");\n}',
      hint: '`type Grades = …;`, with a semicolon at the end.',
      shows: '{"Ana": [1], "Mia": [2, 3]}',
      again: { swap: [['"Ana", 1', '"Zoe", 5']], shows: '{"Mia": [2, 3], "Zoe": [5]}' },
      tests: [['Uses type', matches('type\\s+Grades')]],
    }),
    fnTask('medium', 'Two that fit', {
      prompt: 'Write `pair_with_sum(numbers: &[i32], wanted: i32) -> bool`: are there two numbers at different places that make the wanted sum? A loop in a loop would be too slow for a long list. Go through it once, and ask a set whether the missing part was there before.',
      headers: ['std::collections::HashSet'],
      write: 'fn pair_with_sum(numbers: &[i32], wanted: i32) -> bool {\n    let mut seen = HashSet::new();\n    for &n in numbers {\n        if seen.contains(&(wanted - n)) {\n            return true;\n        }\n        seen.insert(n);\n    }\n    false\n}',
      main: 'println!("{} {}", pair_with_sum(&[4, 9, 2, 7], 11), pair_with_sum(&[5, 1], 10));',
      hint: 'For each `n`, the missing part is `wanted - n`. Ask first, and insert `n` after that.',
      shows: 'true false',
      calls: [['pair_with_sum(&[], 0)', false], ['pair_with_sum(&[5, 5], 10)', true], ['pair_with_sum(&(1..100_000).collect::<Vec<i32>>(), 1)', false]],
      tests: [['Uses a set', uses('HashSet')]],
    }),
    fnTask('medium', 'What do you need?', {
      prompt: 'Write a struct `Recent`, which remembers the last pages, each only once, with the newest at the front: `new() -> Self`, `open(&mut self, page: &str)` and `list(&self) -> String`, joined with `, `. If a page is opened again, it moves to the front. At most 4 are kept. Choose the collection yourself.',
      write: 'struct Recent {\n    pages: Vec<String>,\n}\n\nimpl Recent {\n    fn new() -> Self {\n        Self { pages: Vec::new() }\n    }\n\n    fn open(&mut self, page: &str) {\n        self.pages.retain(|p| p != page);\n        self.pages.insert(0, page.to_string());\n        self.pages.truncate(4);\n    }\n\n    fn list(&self) -> String {\n        self.pages.join(", ")\n    }\n}',
      main: 'let mut recent = Recent::new();\nfor page in ["a", "b", "c", "a", "d", "e"] {\n    recent.open(page);\n}\nprintln!("{}", recent.list());',
      hint: 'With only 4 pages, a simple `Vec` is best. Take the old one out with `retain`, `insert(0, …)`, and `truncate(4)`.',
      shows: 'e, d, a, c',
      tests: [after('let mut r = Recent::new()', '{ r.open("x"); r.open("x") }', 'r.list() == "x"'), ['Empty at first', isTrue('Recent::new().list() == ""')]],
    }),
    fnTask('medium', 'Both directions', {
      prompt: 'Write `Codes`, which finds the name for a code, **and** the code for a name: `new() -> Self`, `add(&mut self, code: u32, name: &str)`, `name(&self, code: u32) -> Option<&String>` and `code(&self, name: &str) -> Option<u32>`. Both must be quick, so use two maps.',
      headers: ['std::collections::HashMap'],
      write: 'struct Codes {\n    names: HashMap<u32, String>,\n    codes: HashMap<String, u32>,\n}\n\nimpl Codes {\n    fn new() -> Self {\n        Self { names: HashMap::new(), codes: HashMap::new() }\n    }\n\n    fn add(&mut self, code: u32, name: &str) {\n        self.names.insert(code, name.to_string());\n        self.codes.insert(name.to_string(), code);\n    }\n\n    fn name(&self, code: u32) -> Option<&String> {\n        self.names.get(&code)\n    }\n\n    fn code(&self, name: &str) -> Option<u32> {\n        self.codes.get(name).copied()\n    }\n}',
      main: 'let mut codes = Codes::new();\ncodes.add(49, "Germany");\ncodes.add(33, "France");\nprintln!("{:?} {:?} {:?}", codes.name(33), codes.code("Germany"), codes.name(1));',
      hint: '`get` gives an `Option<&u32>`. With `.copied()`, it becomes an `Option<u32>`.',
      shows: 'Some("France") Some(49) None',
      tests: [after('let mut c = Codes::new()', 'c.add(1, "x")', 'c.code("x") == Some(1) && c.code("y").is_none()')],
    }),
    fnTask('hard', 'The longest piece without doubles', {
      prompt: 'Write `longest_unique(text: &str) -> usize`: the length of the longest piece in which no letter comes twice. For `abcabcbb` it is 3. Go through the text only once: remember in a map where each letter was last, and from where the current piece begins.',
      headers: ['std::collections::HashMap'],
      write: 'fn longest_unique(text: &str) -> usize {\n    let mut last = HashMap::new();\n    let mut start = 0;\n    let mut best = 0;\n    for (i, letter) in text.chars().enumerate() {\n        if let Some(before) = last.insert(letter, i) {\n            start = start.max(before + 1);\n        }\n        best = best.max(i + 1 - start);\n    }\n    best\n}',
      main: 'println!("{} {}", longest_unique("abcabcbb"), longest_unique("crab"));',
      hint: 'If a letter was there before, the piece must begin after that place, but never further to the left than now. `insert` gives you the old value as an `Option`.',
      shows: '3 4',
      calls: [['longest_unique("")', 0], ['longest_unique("aaaa")', 1], ['longest_unique("abba")', 2], ['longest_unique("pwwkew")', 3]],
    }),
    fnTask('hard', 'Free rooms', {
      prompt: 'Meetings are `(start, end)`, in hours. When one ends, another may begin in the same room at once. Write `rooms_needed(meetings: &[(u32, u32)]) -> usize`: how many rooms are needed at the same time? Sort them by their start, and keep the ends of the running ones in a `BinaryHeap` with the smallest first.',
      headers: ['std::cmp::Reverse', 'std::collections::BinaryHeap'],
      write: 'fn rooms_needed(meetings: &[(u32, u32)]) -> usize {\n    let mut meetings = meetings.to_vec();\n    meetings.sort();\n    let mut ends = BinaryHeap::new();\n    let mut most = 0;\n    for (start, end) in meetings {\n        while let Some(Reverse(first)) = ends.peek() {\n            if *first > start {\n                break;\n            }\n            ends.pop();\n        }\n        ends.push(Reverse(end));\n        most = most.max(ends.len());\n    }\n    most\n}',
      main: 'println!("{}", rooms_needed(&[(9, 12), (10, 11), (11, 13), (12, 14)]));',
      hint: '`ends.peek()` looks at the smallest one without taking it out. All rooms whose meeting has ended are free again.',
      shows: '2',
      calls: [['rooms_needed(&[])', 0], ['rooms_needed(&[(1, 2), (2, 3)])', 1], ['rooms_needed(&[(1, 9), (2, 9), (3, 9)])', 3]],
    }),
    fnTask('expert', 'A small memory', {
      prompt: 'A cache keeps what was used last. Write `Cache` with `new(size: usize) -> Self`, `put(&mut self, key: &str, value: i32)` and `get(&mut self, key: &str) -> Option<i32>`. Both count as "used". If a new key would be too many, the one that hasn\'t been used for the longest time goes. The size is at least 1.',
      headers: ['std::collections::{HashMap, VecDeque}'],
      write: 'struct Cache {\n    size: usize,\n    values: HashMap<String, i32>,\n    used: VecDeque<String>,\n}\n\nimpl Cache {\n    fn new(size: usize) -> Self {\n        Self { size, values: HashMap::new(), used: VecDeque::new() }\n    }\n\n    fn touch(&mut self, key: &str) {\n        self.used.retain(|k| k != key);\n        self.used.push_back(key.to_string());\n    }\n\n    fn put(&mut self, key: &str, value: i32) {\n        self.values.insert(key.to_string(), value);\n        self.touch(key);\n        if self.used.len() > self.size {\n            if let Some(old) = self.used.pop_front() {\n                self.values.remove(&old);\n            }\n        }\n    }\n\n    fn get(&mut self, key: &str) -> Option<i32> {\n        let value = self.values.get(key).copied()?;\n        self.touch(key);\n        Some(value)\n    }\n}',
      main: 'let mut cache = Cache::new(2);\ncache.put("a", 1);\ncache.put("b", 2);\nprintln!("{:?}", cache.get("a"));\ncache.put("c", 3);\nprintln!("{:?} {:?} {:?}", cache.get("a"), cache.get("b"), cache.get("c"));',
      hint: 'A map for the values, and a `VecDeque` for the order in which they were used. A helper `touch(key)` moves a key to the back. What is at the front goes first.',
      shows: 'Some(1)\nSome(1) None Some(3)',
      tests: [after('let mut c = Cache::new(1)', '{ c.put("a", 1); c.put("a", 2) }', 'c.get("a") == Some(2)'), after('let mut c = Cache::new(2)', '{ c.put("a", 1); c.put("b", 2); c.put("a", 9); c.put("c", 3) }', 'c.get("b").is_none() && c.get("a") == Some(9)')],
    }),
    fnTask('expert', 'Search in the text', {
      prompt: 'Write `Search` for a small search engine: `new(pages: &[&str]) -> Self` reads all pages **once** and remembers for each word in small letters on which pages it stands. `find(&self, question: &str) -> Vec<usize>` gives the numbers of all pages, from 0 on and in order, on which **all** words of the question stand. For an empty question, the list is empty.',
      headers: ['std::collections::{BTreeSet, HashMap}'],
      write: 'struct Search {\n    pages: HashMap<String, BTreeSet<usize>>,\n}\n\nimpl Search {\n    fn new(pages: &[&str]) -> Self {\n        let mut index: HashMap<String, BTreeSet<usize>> = HashMap::new();\n        for (i, page) in pages.iter().enumerate() {\n            for word in page.split_whitespace() {\n                index.entry(word.to_lowercase()).or_default().insert(i);\n            }\n        }\n        Self { pages: index }\n    }\n\n    fn find(&self, question: &str) -> Vec<usize> {\n        let mut result: Option<BTreeSet<usize>> = None;\n        for word in question.split_whitespace() {\n            let found = self.pages.get(&word.to_lowercase()).cloned().unwrap_or_default();\n            result = Some(match result {\n                None => found,\n                Some(before) => before.intersection(&found).copied().collect(),\n            });\n        }\n        result.unwrap_or_default().into_iter().collect()\n    }\n}',
      main: 'let search = Search::new(&["the red crab", "a red house", "The crab house is red"]);\nprintln!("{:?} {:?} {:?}", search.find("red"), search.find("crab the"), search.find("blue crab"));',
      hint: 'A `HashMap<String, BTreeSet<usize>>`. For the question, begin with the pages of the first word, and with each further one, keep only what is in both sets. `.cloned().unwrap_or_default()` gives an empty set for unknown words.',
      shows: '[0, 1, 2] [0, 2] []',
      tests: [['An empty question finds nothing', isTrue('Search::new(&["a"]).find("").is_empty()')], ['Capital letters don\'t matter', isTrue('Search::new(&["a b", "B"]).find("b") == [0, 1]')]],
    }),
  ],
  questions: [
    mc('You want to find the price for a name. Which collection?', ['HashMap', 'Vec', 'HashSet', 'BinaryHeap'], 0, 'A value for each key.'),
    mc('You want to show words sorted by the alphabet, with their number. Which one?', ['BTreeMap', 'HashMap', 'VecDeque', 'BinaryHeap'], 0, 'It is always sorted by the key.'),
    mc('You only want to know whether a user name is taken. Which one?', ['HashSet', 'Vec', 'VecDeque', 'BinaryHeap'], 0, 'The only question is: is it in there?'),
    mc('People are served in the order in which they came. Which one?', ['VecDeque', 'HashSet', 'BinaryHeap', 'BTreeMap'], 0, 'Join at the back, and leave at the front.'),
    mc('What does O(n) mean?', ['The work grows with the number of values', 'The work is always the same', 'The work is zero', 'It works only with numbers'], 0, 'Twice as many values, twice as much work.'),
    mc('A loop in a loop over the same list takes 1 second for 1,000 values. About how long does it take for 10,000?', ['100 seconds', '10 seconds', '1 second', '2 seconds'], 0, 'Ten times as many, and that ten times: O(n²).'),
    mc('What is a good first choice if you are in doubt?', ['Vec', 'BinaryHeap', 'BTreeSet', 'VecDeque'], 0, 'Simple, and fast enough for small lists.'),
    mc('What does `type Grades = BTreeMap<String, Vec<i32>>;` do?', ['It gives a long type a short name', 'It makes an empty map', 'It makes a new struct', 'It fills the map'], 0, 'Both names mean the same type.'),
    qShort('Which collection always gives you the largest value next?', 'BinaryHeap', 'With `Reverse`, the smallest one.'),
  ],
})
