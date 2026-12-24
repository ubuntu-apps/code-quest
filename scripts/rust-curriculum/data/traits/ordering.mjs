// Traits and generics: Which one comes first?. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, fails, fnExample, fnGives, fnProgram, fnTask, gives, makeTopic, mc, program, qShort, rust, snippet, STD, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'ordering',
  title: 'Which one comes first?',
  paragraphs: [
    'Numbers and texts have an order. What about your own types? With a `derive`, Rust compares field by field, from top to bottom:',
    fnExample(rust`#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
struct Version {
    major: u32,
    minor: u32,
}`, rust`let mut list = vec![Version { major: 2, minor: 0 }, Version { major: 1, minor: 9 }, Version { major: 1, minor: 2 }];
list.sort();
println!("{list:?}");
println!("{}", Version { major: 1, minor: 9 } < Version { major: 2, minor: 0 });`),
    'With an enum, the variant that is written first is the smallest one.',
    'There are four traits, and `Ord` needs the other three: `PartialEq`, `Eq`, `PartialOrd`, `Ord`. The "partial" ones are for types where some values can\'t be compared, such as `f64` with its "not a number".',
    `If you want another order, write \`cmp\` yourself. It gives an \`Ordering\`: \`Less\`, \`Equal\` or \`Greater\`. \`partial_cmp\` then only calls it:\n\n${fnExample(rust`use std::cmp::Ordering;

#[derive(Debug, PartialEq, Eq)]
struct Player {
    name: String,
    points: u32,
}

impl Ord for Player {
    fn cmp(&self, other: &Self) -> Ordering {
        other.points.cmp(&self.points).then(self.name.cmp(&other.name))
    }
}

impl PartialOrd for Player {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}`, rust`let mut list = vec![
    Player { name: "Mia".to_string(), points: 5 },
    Player { name: "Ben".to_string(), points: 9 },
    Player { name: "Ana".to_string(), points: 5 },
];
list.sort();
for p in &list {
    println!("{} {}", p.name, p.points);
}`)}`,
    'Look closely: `other.points.cmp(&self.points)` is the wrong way round on purpose. So many points come first. And `.then(…)` decides only if the first comparison was equal.',
    'As soon as your type has `Ord`, everything works: `sort`, `max`, `min`, `BTreeMap` keys, and the `BinaryHeap`, a queue that always gives out the largest one first. `Reverse(x)` turns the order around.',
  ],
  sandboxCode: fnProgram(rust`use std::cmp::Reverse;
use std::collections::BinaryHeap;

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
enum Priority {
    Low,
    Normal,
    Urgent,
}`, rust`let mut jobs = BinaryHeap::new();
jobs.push((Priority::Low, "water the flowers"));
jobs.push((Priority::Urgent, "put out the fire"));
jobs.push((Priority::Normal, "write a letter"));
while let Some((priority, job)) = jobs.pop() {
    println!("{priority:?}: {job}");
}

let mut numbers = [3, 1, 2];
numbers.sort_by_key(|n| Reverse(*n));
println!("{numbers:?}");`),
  sandboxSnippets: [
    snippet('No order yet', fnProgram(rust`// Shows an error: a Cat has no order.
#[derive(Debug)]
struct Cat(u32);`, 'let mut cats = vec![Cat(3), Cat(1)];\ncats.sort();')),
    snippet('The three answers', program(rust`println!("{:?} {:?} {:?}", 1.cmp(&2), 2.cmp(&2), 3.cmp(&2));
println!("{:?}", "b".cmp("a").reverse());
println!("{:?}", 1.cmp(&1).then(5.cmp(&4)));`)),
  ],
  readMore: STD('cmp/index', 'Rust reference: Comparing and ordering'),
  challenges: [
    fnTask('easy', 'T-shirts', {
      prompt: 'Write the enum `Size` with `Small`, `Medium` and `Large`, so that it can be shown, compared and sorted, from small to large.',
      write: '#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]\nenum Size {\n    Small,\n    Medium,\n    Large,\n}',
      main: 'let mut sizes = vec![Size::Large, Size::Small, Size::Medium];\nsizes.sort();\nprintln!("{sizes:?} {}", Size::Large > Size::Medium);',
      hint: '`#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]`, and the variants from small to large.',
      shows: '[Small, Medium, Large] true',
      calls: [['Size::Small.max(Size::Medium)', 'Size::Medium']],
    }),
    fnTask('easy', 'Who is taller?', {
      prompt: 'Write `compare(a: u32, b: u32) -> &\'static str`, which says `smaller`, `same` or `larger`, with a `match` on `a.cmp(&b)`.',
      headers: ['std::cmp::Ordering'],
      write: 'fn compare(a: u32, b: u32) -> &\'static str {\n    match a.cmp(&b) {\n        Ordering::Less => "smaller",\n        Ordering::Equal => "same",\n        Ordering::Greater => "larger",\n    }\n}',
      main: 'println!("{} {} {}", compare(1, 2), compare(2, 2), compare(3, 2));',
      hint: 'Three arms: `Ordering::Less`, `Ordering::Equal` and `Ordering::Greater`.',
      shows: 'smaller same larger',
      calls: [['compare(0, 0)', '"same"'], ['compare(9, 1)', '"larger"']],
      tests: [['Uses cmp', uses('.cmp(')]],
    }),
    fnTask('easy', 'Which field first?', {
      prompt: 'These dates are sorted wrongly, because Rust compares the fields from top to bottom. Change the order of the fields, so that it is right.',
      starter: fnProgram('#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]\nstruct Date {\n    day: u32,\n    month: u32,\n    year: u32,\n}', 'let a = Date { day: 1, month: 5, year: 2026 };\nlet b = Date { day: 30, month: 1, year: 2025 };\nprintln!("{}", b < a);'),
      answer: fnProgram('#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]\nstruct Date {\n    year: u32,\n    month: u32,\n    day: u32,\n}', 'let a = Date { day: 1, month: 5, year: 2026 };\nlet b = Date { day: 30, month: 1, year: 2025 };\nprintln!("{}", b < a);'),
      hint: 'The most important field must stand at the top.',
      shows: 'true',
      calls: [['Date { day: 9, month: 1, year: 2026 } < Date { day: 1, month: 2, year: 2026 }', true], ['Date { day: 1, month: 1, year: 2026 } < Date { day: 2, month: 1, year: 2026 }', true]],
    }),
    fnTask('medium', 'Your own order', {
      prompt: 'Playing cards: a `Card(u32)` has the values 1 to 13, but the ace, 1, is the highest. Write `Ord` and `PartialOrd` for it.',
      headers: ['std::cmp::Ordering'],
      above: '#[derive(Debug, Clone, Copy, PartialEq, Eq)]\nstruct Card(u32);',
      write: 'impl Card {\n    fn worth(self) -> u32 {\n        if self.0 == 1 { 14 } else { self.0 }\n    }\n}\n\nimpl Ord for Card {\n    fn cmp(&self, other: &Self) -> Ordering {\n        self.worth().cmp(&other.worth())\n    }\n}\n\nimpl PartialOrd for Card {\n    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {\n        Some(self.cmp(other))\n    }\n}',
      main: 'let mut hand = [Card(5), Card(1), Card(13), Card(2)];\nhand.sort();\nprintln!("{hand:?} {}", Card(1) > Card(13));',
      hint: 'A small helper gives what a card is worth: 14 for the ace. Then compare what they are worth.',
      shows: '[Card(2), Card(5), Card(13), Card(1)] true',
      calls: [['Card(1).max(Card(12))', 'Card(1)'], ['Card(3) < Card(4)', true], ['Card(1).cmp(&Card(1))', 'Ordering::Equal']],
    }),
    fnTask('medium', 'The league table', {
      prompt: 'Write `table(teams: &mut [Team])`, which sorts: most points first, with the same points the better goal difference, and if that is the same as well, by name. Use `sort_by` with `cmp` and `then`.',
      above: '#[derive(Debug)]\nstruct Team {\n    name: &\'static str,\n    points: u32,\n    goals: i32,\n}',
      write: 'fn table(teams: &mut [Team]) {\n    teams.sort_by(|a, b| b.points.cmp(&a.points).then(b.goals.cmp(&a.goals)).then(a.name.cmp(b.name)));\n}',
      main: 'let team = |name, points, goals| Team { name, points, goals };\nlet mut teams = [team("Reds", 9, 2), team("Blues", 12, -1), team("Crabs", 9, 5), team("Bees", 9, 2)];\ntable(&mut teams);\nfor t in &teams {\n    println!("{} {} {}", t.name, t.points, t.goals);\n}',
      hint: 'For "most first", compare the wrong way round: `b.points.cmp(&a.points)`. Then `.then(…)` twice.',
      shows: 'Blues 12 -1\nCrabs 9 5\nBees 9 2\nReds 9 2',
      tests: [after('let mut t = [Team { name: "b", points: 1, goals: 0 }, Team { name: "a", points: 1, goals: 0 }]', 'table(&mut t)', 't[0].name == "a"')],
    }),
    fnTask('medium', 'The three best', {
      prompt: 'Write `best<T: Ord + Clone>(list: &[T], n: usize) -> Vec<T>`, which gives the `n` largest values, the largest first. If there are fewer, it gives all of them. The list stays as it is.',
      write: 'fn best<T: Ord + Clone>(list: &[T], n: usize) -> Vec<T> {\n    let mut sorted = list.to_vec();\n    sorted.sort_by(|a, b| b.cmp(a));\n    sorted.truncate(n);\n    sorted\n}',
      main: 'println!("{:?}", best(&[4, 9, 1, 7], 3));\nprintln!("{:?}", best(&["b", "c", "a"], 1));',
      hint: 'A copy with `to_vec()`, sort it the wrong way round with `b.cmp(a)`, and then `truncate(n)`.',
      shows: '[9, 7, 4]\n["c"]',
      calls: [['best(&[1, 2], 9)', 'vec![2, 1]'], ['best(&[1, 2], 0).len()', 0], ['best(&[5, 5, 1], 2)', 'vec![5, 5]']],
    }),
    fnTask('hard', 'In the emergency room', {
      prompt: 'Not whoever came first is treated first, but whoever is worst off. Write `Room` with `new() -> Self`, `arrive(&mut self, name: &str, danger: u32)` and `next(&mut self) -> Option<String>`. With the same danger, whoever came first is first. Use a `BinaryHeap`, with a running number and `Reverse`.',
      headers: ['std::cmp::Reverse', 'std::collections::BinaryHeap'],
      write: 'struct Room {\n    waiting: BinaryHeap<(u32, Reverse<u32>, String)>,\n    count: u32,\n}\n\nimpl Room {\n    fn new() -> Self {\n        Self { waiting: BinaryHeap::new(), count: 0 }\n    }\n\n    fn arrive(&mut self, name: &str, danger: u32) {\n        self.count += 1;\n        self.waiting.push((danger, Reverse(self.count), name.to_string()));\n    }\n\n    fn next(&mut self) -> Option<String> {\n        self.waiting.pop().map(|patient| patient.2)\n    }\n}',
      main: 'let mut room = Room::new();\nfor (name, danger) in [("Ana", 1), ("Ben", 5), ("Mia", 5), ("Leo", 3)] {\n    room.arrive(name, danger);\n}\nwhile let Some(name) = room.next() {\n    println!("{name}");\n}',
      hint: 'Tuples are compared from left to right. So `(danger, Reverse(number), name)` puts the most danger first, and then the smallest number.',
      shows: 'Ben\nMia\nLeo\nAna',
      tests: [after('let mut r = Room::new()', '{ r.arrive("z", 2); r.arrive("a", 2); r.arrive("m", 2) }', 'r.next().unwrap() == "z" && r.next().unwrap() == "a" && r.next().unwrap() == "m" && r.next().is_none()')],
    }),
    fnTask('hard', 'Decimals in order', {
      prompt: '`f64` has no `Ord`, so `sort()` doesn\'t work. But it has `total_cmp`. Write `median(values: &[f64]) -> Option<f64>`: the middle of the sorted values, or the average of the two in the middle. And `nearest(values: &[f64], goal: f64) -> Option<f64>`, the value with the smallest distance (with a tie, the first one).',
      write: 'fn median(values: &[f64]) -> Option<f64> {\n    let mut sorted = values.to_vec();\n    sorted.sort_by(|a, b| a.total_cmp(b));\n    let middle = sorted.len() / 2;\n    if sorted.is_empty() {\n        None\n    } else if sorted.len() % 2 == 1 {\n        Some(sorted[middle])\n    } else {\n        Some((sorted[middle - 1] + sorted[middle]) / 2.0)\n    }\n}\n\nfn nearest(values: &[f64], goal: f64) -> Option<f64> {\n    values.iter().copied().min_by(|a, b| (a - goal).abs().total_cmp(&(b - goal).abs()))\n}',
      main: 'let values = [3.5, 1.0, 9.5, 4.5];\nprintln!("{:?} {:?}", median(&values), median(&values[..3]));\nprintln!("{:?} {:?}", nearest(&values, 8.0), nearest(&[], 1.0));',
      hint: '`sorted.sort_by(|a, b| a.total_cmp(b))`. For the nearest: `min_by` with the distances, `(a - goal).abs()`.',
      shows: 'Some(4.0) Some(3.5)\nSome(9.5) None',
      calls: [['median(&[])', 'None'], ['median(&[7.0])', 'Some(7.0)'], ['nearest(&[1.0, 3.0], 2.0)', 'Some(1.0)']],
    }),
    fnTask('expert', 'Version numbers', {
      prompt: 'Write `Version` with `parse(text: &str) -> Option<Version>` and an order. A version is `1.2.3`, with one to any number of numbers, and maybe `-beta` behind it. Missing numbers count as 0, so `1.2` is equal to `1.2.0`. A beta comes before the finished version with the same numbers. Think of `==`, too: it must fit the order!',
      headers: ['std::cmp::Ordering'],
      write: 'struct Version {\n    numbers: Vec<u32>,\n    finished: bool,\n}\n\nimpl Version {\n    fn parse(text: &str) -> Option<Version> {\n        let (numbers, finished) = match text.strip_suffix("-beta") {\n            Some(rest) => (rest, false),\n            None => (text, true),\n        };\n        let mut numbers: Vec<u32> = numbers.split(\'.\').map(|n| n.parse().ok()).collect::<Option<_>>()?;\n        while numbers.last() == Some(&0) {\n            numbers.pop();\n        }\n        Some(Version { numbers, finished })\n    }\n}\n\nimpl Ord for Version {\n    fn cmp(&self, other: &Self) -> Ordering {\n        self.numbers.cmp(&other.numbers).then(self.finished.cmp(&other.finished))\n    }\n}\n\nimpl PartialOrd for Version {\n    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {\n        Some(self.cmp(other))\n    }\n}\n\nimpl PartialEq for Version {\n    fn eq(&self, other: &Self) -> bool {\n        self.cmp(other) == Ordering::Equal\n    }\n}\n\nimpl Eq for Version {}',
      main: 'let v = |text: &str| Version::parse(text).unwrap();\nprintln!("{} {} {}", v("1.10") > v("1.9"), v("1.2") == v("1.2.0"), v("2.0-beta") < v("2"));\nprintln!("{} {}", v("1.2.3") > v("1.2"), Version::parse("1.x").is_none());',
      hint: 'If you remove the zeros at the end when reading, you can compare the lists directly: `Vec` compares place by place, and the shorter one is smaller. `false` is smaller than `true`.',
      shows: 'true true true\ntrue true',
      calls: [['Version::parse("").is_none()', true], ['Version::parse("1..2").is_none()', true], ['Version::parse("0.0") == Version::parse("0")', true], ['Version::parse("2-beta") > Version::parse("1.9.9")', true], ['Version::parse("1-beta") == Version::parse("1")', false]],
    }),
    fnTask('expert', 'Merging many lists', {
      prompt: 'Write `merge(lists: &[Vec<i32>]) -> Vec<i32>`. Every list is sorted already. Merge them into one sorted list, without sorting it again: put the first value of each list into a `BinaryHeap`, take out the smallest one, and put in the next one from the same list. So even a hundred lists are quick.',
      headers: ['std::cmp::Reverse', 'std::collections::BinaryHeap'],
      write: 'fn merge(lists: &[Vec<i32>]) -> Vec<i32> {\n    let mut heap = BinaryHeap::new();\n    for (i, list) in lists.iter().enumerate() {\n        if let Some(&first) = list.first() {\n            heap.push(Reverse((first, i, 0)));\n        }\n    }\n    let mut result = Vec::new();\n    while let Some(Reverse((value, i, place))) = heap.pop() {\n        result.push(value);\n        if let Some(&next) = lists[i].get(place + 1) {\n            heap.push(Reverse((next, i, place + 1)));\n        }\n    }\n    result\n}',
      main: 'println!("{:?}", merge(&[vec![1, 4, 9], vec![2, 4], vec![], vec![0]]));',
      hint: 'In the heap: `Reverse((value, which list, which place))`. With `Reverse`, the smallest one comes out first.',
      shows: '[0, 1, 2, 4, 4, 9]',
      calls: [['merge(&[])', 'vec![]'], ['merge(&[vec![-3, 5]])', 'vec![-3, 5]'], ['merge(&[vec![2, 2], vec![1, 3]])', 'vec![1, 2, 2, 3]']],
      tests: [['Works without sort', avoids('sort')]],
    }),
  ],
  questions: [
    mc('How does the `derive` for `Ord` compare a struct?', ['Field by field, from top to bottom', 'By its size in memory', 'By the last field only', 'By its name'], 0, 'So the most important field belongs at the top.'),
    mc('Which variant of an enum is the smallest with `derive(PartialOrd, Ord)`?', ['The one written first', 'The one with the shortest name', 'The last one', 'They are all equal'], 0, 'From top to bottom.', fnGives('true', '#[derive(PartialEq, PartialOrd)]\nenum E {\n    Z,\n    A,\n}', 'println!("{}", E::Z < E::A);')),
    mc('What does `3.cmp(&5)` give?', ['Ordering::Less', '-2', 'true', 'Ordering::Greater'], 0, '3 is less than 5.', gives('Less', 'println!("{:?}", 3.cmp(&5));')),
    mc('What does this do?\n```\na.points.cmp(&b.points)\n    .then(a.name.cmp(&b.name))\n```', ['It compares names only if the points are equal', 'It always compares both and adds them', 'It compares names first', 'It sorts twice'], 0, 'The second one decides a tie.'),
    mc('How do you sort from the largest to the smallest?', ['sort_by(|a, b| b.cmp(a))', 'sort_by(|a, b| a.cmp(b))', 'sort().down()', 'sort(-1)'], 0, 'Compare the wrong way round, or use `Reverse`.', gives('[3, 2, 1]', 'let mut v = [2, 3, 1];\nv.sort_by(|a, b| b.cmp(a));\nprintln!("{v:?}");')),
    mc('What does a `BinaryHeap` give out first?', ['The largest value', 'The oldest value', 'The newest value', 'Any value'], 0, 'With `Reverse`, it is the smallest.', gives('Some(9)', 'let mut h = std::collections::BinaryHeap::from([4, 9, 1]);\nprintln!("{:?}", h.pop());')),
    mc('Why does `f64` have no `Ord`?', ['"Not a number" can\'t be compared', 'It is too slow', 'It is too large', 'It has one'], 0, 'With `total_cmp`, you can sort decimals nevertheless.', fails('E0277', 'let mut v = vec![2.5, 1.5];\nv.sort();')),
    mc('What does `partial_cmp` do if you have written `cmp`?', ['Some(self.cmp(other))', 'It compares half', 'None', 'It panics'], 0, 'It only calls the other one.'),
    qShort('What do you put around a value so that its order is turned around? Write the name.', 'Reverse', '`heap.push(Reverse(5))`'),
  ],
})
