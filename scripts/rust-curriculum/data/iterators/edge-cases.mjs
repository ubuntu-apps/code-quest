// Closures, iterators and tests: Where the mistakes hide. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fails, fnExample, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'edge_cases',
  title: 'Where the mistakes hide',
  paragraphs: [
    'Mistakes don\'t like the middle. They hide at the **edges**: nothing, one, the first, the last, exactly at the limit, much too large. If you check those, you find most of them.',
    '| Input | Look at |\n| --- | --- |\n| A list | empty, one value, two equal ones, sorted, the wrong way round |\n| A number | 0, 1, -1, the limit, the limit + 1, the largest one |\n| A text | empty, only spaces, `é` and 🦀, a break at the end |\n| A range | beginning = end, beginning after the end |',
    'Besides single examples, there is a second way: **rules that always count**, no matter what the input is. That is called property testing:',
    fnExample(rust`fn reversed(text: &str) -> String {
    text.chars().rev().collect()
}`, rust`for text in ["", "a", "crab", "ét🦀"] {
    assert_eq!(reversed(&reversed(text)), text, "twice is the same as before");
    assert_eq!(reversed(text).len(), text.len(), "nothing gets lost");
}
println!("the rules are true");`),
    'Good rules are, for example:',
    '- **There and back:** unpacking what was packed gives the old thing.\n- **Something stays:** the length, the sum, the values.\n- **Two ways, one result:** your fast function and a simple, slow one always agree.\n- **Twice is like once:** what is sorted stays the same when it is sorted again.',
    'With a small generator for random numbers, you can try such rules with thousands of inputs. If one fails, you look for the **smallest** input that still goes wrong. Then the mistake is nearly always clear at once.',
    'And one more rule from practice: every mistake that you find gets a test of its own. Then it never comes back.',
  ],
  sandboxCode: fnProgram(rust`// A small generator: always the same numbers, so that a mistake can be repeated
struct Dice(u32);

impl Dice {
    fn next(&mut self, limit: u32) -> u32 {
        self.0 = self.0.wrapping_mul(1_103_515_245).wrapping_add(12_345);
        (self.0 >> 16) % limit
    }
}

fn halves(n: u32) -> (u32, u32) {
    (n / 2, n - n / 2)
}`, rust`let mut dice = Dice(1);
for _ in 0..1000 {
    let n = dice.next(10_000);
    let (a, b) = halves(n);
    assert!(a + b == n && b - a <= 1, "wrong for {n}");
}
println!("1000 numbers tried");`),
  sandboxSnippets: [
    snippet('Found by a rule', fnProgram(rust`// Shows an error when it runs: the average is wrong for some numbers.
fn middle(a: u8, b: u8) -> u8 {
    a / 2 + b / 2
}`, rust`for a in 0..=255u8 {
    let m = middle(a, a);
    assert_eq!(m, a, "the middle of {a} and {a}");
}`)),
    snippet('Every possible value', fnProgram(rust`fn middle(a: u8, b: u8) -> u8 {
    ((a as u16 + b as u16) / 2) as u8
}`, rust`for a in 0..=255u8 {
    for b in a..=255 {
        let m = middle(a, b);
        assert!(a <= m && m <= b);
    }
}
println!("all pairs are fine");`)),
  ],
  readMore: BOOK('ch11-03-test-organization', 'The Rust Book: Test Organization'),
  challenges: [
    fnTask('easy', 'The edge of the list', {
      prompt: 'This function works in the middle, but not at the edges. It should give the average of a value and its neighbours, as far as they exist. Repair it.',
      starter: fnProgram('fn around(list: &[i32], i: usize) -> i32 {\n    (list[i - 1] + list[i] + list[i + 1]) / 3\n}', 'let list = [3, 6, 9];\nprintln!("{} {} {}", around(&list, 0), around(&list, 1), around(&list, 2));'),
      answer: fnProgram('fn around(list: &[i32], i: usize) -> i32 {\n    let part = &list[i.saturating_sub(1)..(i + 2).min(list.len())];\n    part.iter().sum::<i32>() / part.len() as i32\n}', 'let list = [3, 6, 9];\nprintln!("{} {} {}", around(&list, 0), around(&list, 1), around(&list, 2));'),
      hint: 'Take a slice from `i.saturating_sub(1)` to `(i + 2).min(list.len())`. Its length says by how much you have to divide.',
      shows: '4 6 7',
      calls: [['around(&[5], 0)', 5], ['around(&[1, 3], 1)', 2]],
    }),
    fnTask('easy', 'Write down the edges', {
      prompt: 'A ticket: up to 5 years it is free, 6 to 17 costs 5, 18 to 64 costs 10, and from 65 on 7. Write `price_works(f: fn(u32) -> u32) -> bool`, which finds everybody who is off by one at a limit.',
      write: 'fn price_works(f: fn(u32) -> u32) -> bool {\n    let cases = [(0, 0), (5, 0), (6, 5), (17, 5), (18, 10), (64, 10), (65, 7), (120, 7)];\n    cases.iter().all(|(age, price)| f(*age) == *price)\n}',
      main: 'println!("{}", price_works(|age| match age {\n    0..=5 => 0,\n    6..=17 => 5,\n    18..=64 => 10,\n    _ => 7,\n}));',
      hint: 'At each limit, check both sides: 5 and 6, 17 and 18, 64 and 65.',
      shows: 'true',
      calls: [
        ['price_works(|a| match a { 0..=4 => 0, 5..=17 => 5, 18..=64 => 10, _ => 7 })', false],
        ['price_works(|a| match a { 0..=6 => 0, 7..=17 => 5, 18..=64 => 10, _ => 7 })', false],
        ['price_works(|a| match a { 0..=5 => 0, 6..=18 => 5, 19..=64 => 10, _ => 7 })', false],
        ['price_works(|a| match a { 0..=5 => 0, 6..=16 => 5, 17..=64 => 10, _ => 7 })', false],
        ['price_works(|a| match a { 0..=5 => 0, 6..=17 => 5, 18..=65 => 10, _ => 7 })', false],
        ['price_works(|a| match a { 0..=5 => 0, 6..=17 => 5, 18..=63 => 10, _ => 7 })', false],
      ],
    }),
    fnTask('easy', 'Not every letter is one byte', {
      prompt: 'This function cuts a text, but it panics with `é` and 🦀. Repair it, so that it gives the first `n` **characters**.',
      starter: fnProgram('fn start(text: &str, n: usize) -> String {\n    text[..n].to_string()\n}', 'println!("{} {} {}", start("crab", 2), start("🦀🦀🦀", 1), start("né", 9));'),
      answer: fnProgram('fn start(text: &str, n: usize) -> String {\n    text.chars().take(n).collect()\n}', 'println!("{} {} {}", start("crab", 2), start("🦀🦀🦀", 1), start("né", 9));'),
      hint: '`chars()`, `take(n)` and `collect()`.',
      shows: 'cr 🦀 né',
      calls: [['start("", 3)', '""'], ['start("abc", 0)', '""']],
    }),
    fnTask('medium', 'There and back', {
      prompt: 'Write `to_text(seconds: u32) -> String`, which gives `1:02:05`, and `to_seconds(text: &str) -> Option<u32>` for the way back. Then `works_for(limit: u32) -> bool`, which checks for all numbers below the limit that there and back gives the same.',
      write: "fn to_text(seconds: u32) -> String {\n    format!(\"{}:{:02}:{:02}\", seconds / 3600, seconds / 60 % 60, seconds % 60)\n}\n\nfn to_seconds(text: &str) -> Option<u32> {\n    let parts: Vec<u32> = text.split(':').map(|part| part.parse().ok()).collect::<Option<_>>()?;\n    match parts[..] {\n        [h, m, s] if m < 60 && s < 60 => Some(h * 3600 + m * 60 + s),\n        _ => None,\n    }\n}\n\nfn works_for(limit: u32) -> bool {\n    (0..limit).all(|n| to_seconds(&to_text(n)) == Some(n))\n}",
      main: 'println!("{} {:?} {}", to_text(3725), to_seconds("1:02:05"), works_for(10_000));',
      hint: '`(0..limit).all(|n| to_seconds(&to_text(n)) == Some(n))`',
      shows: '1:02:05 Some(3725) true',
      calls: [['to_text(0)', '"0:00:00"'], ['to_seconds("1:60:00")', 'None'], ['to_seconds("1:2")', 'None'], ['to_seconds("a:b:c")', 'None'], ['to_text(360_000)', '"100:00:00"']],
    }),
    fnTask('medium', 'A generator', {
      prompt: 'Write `Dice(u32)` with `next(&mut self, limit: u32) -> u32` as in the lesson, and `list(&mut self) -> Vec<i32>`, a random list: first the length with `next(8)`, and then so many values, each `next(21)` minus 10. So there are short lists with doubles and negative numbers.',
      write: 'struct Dice(u32);\n\nimpl Dice {\n    fn next(&mut self, limit: u32) -> u32 {\n        self.0 = self.0.wrapping_mul(1_103_515_245).wrapping_add(12_345);\n        (self.0 >> 16) % limit\n    }\n\n    fn list(&mut self) -> Vec<i32> {\n        let length = self.next(8);\n        (0..length).map(|_| self.next(21) as i32 - 10).collect()\n    }\n}',
      main: 'let mut dice = Dice(7);\nlet lists: Vec<Vec<i32>> = (0..500).map(|_| dice.list()).collect();\nprintln!("{}", lists.iter().any(|l| l.is_empty()));\nprintln!("{}", lists.iter().all(|l| l.len() < 8));\nprintln!("{}", lists.iter().flatten().all(|n| (-10..=10).contains(n)));\nprintln!("{}", Dice(7).list() == lists[0]);',
      hint: '`(0..length).map(|_| self.next(21) as i32 - 10).collect()`',
      shows: 'true\ntrue\ntrue\ntrue',
      typedOk: true,
      tests: [['Different numbers come', isTrue('{ let mut d = Dice(1); let v: Vec<u32> = (0..20).map(|_| d.next(100)).collect(); let mut s = v.clone(); s.sort(); s.dedup(); s.len() > 10 }')], ['The lesson\'s formula', isTrue('Dice(1).next(1000) == ((1u32.wrapping_mul(1_103_515_245).wrapping_add(12_345)) >> 16) % 1000')]],
    }),
    fnTask('medium', 'Two ways, one result', {
      prompt: 'Write `slow(list: &[i32]) -> i32`, the largest sum of neighbouring values, simply with all possible pieces (`list[a..b]`, the empty one counts as 0). The function `fast` is there, but is it right? `agree(lists: &[Vec<i32>]) -> Option<Vec<i32>>` gives the first list for which the two differ, or `None`.',
      above: '// Keeps the best sum that ends here, and the best one at all\nfn fast(list: &[i32]) -> i32 {\n    let (mut here, mut best) = (0, 0);\n    for n in list {\n        here = (here + n).max(0);\n        best = best.max(here);\n    }\n    best\n}',
      write: 'fn slow(list: &[i32]) -> i32 {\n    let mut best = 0;\n    for a in 0..list.len() {\n        for b in a + 1..=list.len() {\n            best = best.max(list[a..b].iter().sum());\n        }\n    }\n    best\n}\n\nfn agree(lists: &[Vec<i32>]) -> Option<Vec<i32>> {\n    lists.iter().find(|list| slow(list) != fast(list)).cloned()\n}',
      main: 'let lists = [vec![], vec![-3], vec![2, -1, 4, -9, 3], vec![5, 5]];\nprintln!("{:?}", lists.iter().map(|l| slow(l)).collect::<Vec<_>>());\nprintln!("{:?}", agree(&lists));',
      hint: 'Two loops, for beginning and end, and `list[a..b].iter().sum()`. For `agree`: `find` and then `cloned()`.',
      shows: '[0, 0, 5, 10]\nNone',
      calls: [['slow(&[-1, 3, -1, 3, -9])', 5], ['agree(&[])', 'None']],
      tests: [['slow doesn\'t use fast', matches('^(?![\\s\\S]*fn\\s+slow[^}]*fast\\()')]],
    }),
    fnTask('hard', 'The smallest example', {
      prompt: 'A rule fails for a long list. Write `shrink(list: Vec<i32>, fails: fn(&[i32]) -> bool) -> Vec<i32>`, which makes it as short as possible: try to leave out one value after the other, from the front. If it **still** fails, keep the shorter list and begin at the front again. Stop when no value can be left out any more.',
      write: 'fn shrink(list: Vec<i32>, fails: fn(&[i32]) -> bool) -> Vec<i32> {\n    let mut list = list;\n    let mut i = 0;\n    while i < list.len() {\n        let mut shorter = list.clone();\n        shorter.remove(i);\n        if fails(&shorter) {\n            list = shorter;\n            i = 0;\n        } else {\n            i += 1;\n        }\n    }\n    list\n}',
      main: '// fails if the sum is over 10\nprintln!("{:?}", shrink(vec![1, 2, 9, 0, 3, 8], |l| l.iter().sum::<i32>() > 10));\n// fails if a value is there twice\nprintln!("{:?}", shrink(vec![4, 7, 1, 7, 9], |l| (0..l.len()).any(|i| l[..i].contains(&l[i]))));',
      hint: 'A copy without the value at place `i`. If it still fails, it is the new list, and `i` goes back to 0. Otherwise `i += 1`.',
      shows: '[3, 8]\n[7, 7]',
      calls: [['shrink(vec![5], |_| true).len()', 0], ['shrink(vec![5, 6], |l| l.len() == 2)', 'vec![5, 6]'], ['shrink(vec![], |_| true).len()', 0]],
    }),
    fnTask('hard', 'Rules for a set', {
      prompt: '`Tiny` is a set with a sorted `Vec`. It has two mistakes. Find them with rules, and repair it: after `insert(x)`, `contains(x)` is always true. A value is never there twice. The list is always sorted. After `remove(x)`, `contains(x)` is false, and all others are still there.',
      starter: fnProgram('#[derive(Default)]\nstruct Tiny {\n    values: Vec<i32>,\n}\n\nimpl Tiny {\n    fn contains(&self, x: i32) -> bool {\n        self.values.binary_search(&x).is_ok()\n    }\n\n    fn insert(&mut self, x: i32) {\n        let place = self.values.iter().position(|v| *v > x).unwrap_or(0);\n        self.values.insert(place, x);\n    }\n\n    fn remove(&mut self, x: i32) {\n        if let Ok(place) = self.values.binary_search(&x) {\n            self.values.remove(place);\n        }\n    }\n}', 'let mut set = Tiny::default();\nfor x in [5, 2, 9, 5, 2] {\n    set.insert(x);\n}\nprintln!("{:?}", set.values);\nset.remove(5);\nprintln!("{} {}", set.contains(5), set.contains(9));'),
      answer: fnProgram('#[derive(Default)]\nstruct Tiny {\n    values: Vec<i32>,\n}\n\nimpl Tiny {\n    fn contains(&self, x: i32) -> bool {\n        self.values.binary_search(&x).is_ok()\n    }\n\n    fn insert(&mut self, x: i32) {\n        if let Err(place) = self.values.binary_search(&x) {\n            self.values.insert(place, x);\n        }\n    }\n\n    fn remove(&mut self, x: i32) {\n        if let Ok(place) = self.values.binary_search(&x) {\n            self.values.remove(place);\n        }\n    }\n}', 'let mut set = Tiny::default();\nfor x in [5, 2, 9, 5, 2] {\n    set.insert(x);\n}\nprintln!("{:?}", set.values);\nset.remove(5);\nprintln!("{} {}", set.contains(5), set.contains(9));'),
      hint: 'Both mistakes are in `insert`: a value that is larger than all others belongs at the end, and one that is there already doesn\'t belong in again. `binary_search` gives `Err(place)` with the right place for a new value.',
      shows: '[2, 5, 9]\nfalse true',
      tests: [['Always sorted, never twice', isTrue('{ let mut s = Tiny::default(); for x in [3, 1, 2, 3, 0, 9, 9, -4] { s.insert(x); } s.values == [-4, 0, 1, 2, 3, 9] }')], ['Removing twice is fine', isTrue('{ let mut s = Tiny::default(); s.insert(1); s.insert(2); s.remove(1); s.remove(1); s.values == [2] }')]],
    }),
    fnTask('expert', 'The rule finder', {
      prompt: 'Write `check<T: Debug + Clone>(tries: u32, make: fn(&mut Dice) -> T, rule: fn(&T) -> bool) -> Result<u32, String>`. It makes `tries` inputs with a `Dice(1)` and checks the rule for each. If all are fine, it is `Ok(tries)`, and otherwise `Err("try 5: [1, 2]")` with the number of the try (from 1 on) and the first input that failed. Then use it in `finds_the_bug() -> bool`: it is true if the rule "sorting twice is the same as sorting once" is fine 100 times, but "the first is the smallest" is found to be wrong for unsorted lists. Think of the empty list.',
      headers: ['std::fmt::Debug'],
      above: 'struct Dice(u32);\n\nimpl Dice {\n    fn next(&mut self, limit: u32) -> u32 {\n        self.0 = self.0.wrapping_mul(1_103_515_245).wrapping_add(12_345);\n        (self.0 >> 16) % limit\n    }\n\n    fn list(&mut self) -> Vec<u32> {\n        (0..self.next(6)).map(|_| self.next(10)).collect()\n    }\n}',
      write: 'fn check<T: Debug + Clone>(tries: u32, make: fn(&mut Dice) -> T, rule: fn(&T) -> bool) -> Result<u32, String> {\n    let mut dice = Dice(1);\n    for n in 1..=tries {\n        let input = make(&mut dice);\n        if !rule(&input) {\n            return Err(format!("try {n}: {input:?}"));\n        }\n    }\n    Ok(tries)\n}\n\nfn finds_the_bug() -> bool {\n    let twice = check(100, |dice| dice.list(), |list| {\n        let mut once = list.clone();\n        once.sort();\n        let mut twice = once.clone();\n        twice.sort();\n        once == twice\n    });\n    let first = check(100, |dice| dice.list(), |list| list.first() == list.iter().min());\n    twice == Ok(100) && first.is_err()\n}',
      main: 'println!("{:?}", check(1000, |dice| dice.next(50), |n| n * 2 / 2 == *n));\nprintln!("{}", check(1000, |dice| dice.next(50), |n| *n < 49).is_err());\nprintln!("{}", finds_the_bug());',
      hint: 'A loop from 1 to `tries`. In `finds_the_bug`, the second rule is `list.first() == list.iter().min()`. Both are `None` for the empty list.',
      shows: 'Ok(1000)\ntrue\ntrue',
      calls: [['check(0, |d| d.next(5), |_| false)', 'Ok(0)'], ['check(9, |_| 7, |n| *n != 7)', 'Err("try 1: 7".to_string())'], ['check(9, |_| vec!["a"], |v| v.is_empty())', 'Err("try 1: [\\"a\\"]".to_string())']],
    }),
    fnTask('expert', 'A model next to it', {
      prompt: 'You have written a fast `Ring`, a queue with a fixed number of places. Is it right? Compare it with a simple model, a `VecDeque`. Write `Ring` with `new(size: usize) -> Self`, `push(&mut self, x: u32) -> bool` (`false` if it is full) and `pop(&mut self) -> Option<u32>`, with a `Vec` whose length never changes. And `same_as_model(size: usize, steps: &[Option<u32>]) -> bool`: `Some(x)` means push and `None` pop, and after each step both must give the same answer.',
      headers: ['std::collections::VecDeque'],
      write: 'struct Ring {\n    places: Vec<u32>,\n    start: usize,\n    count: usize,\n}\n\nimpl Ring {\n    fn new(size: usize) -> Self {\n        Self { places: vec![0; size], start: 0, count: 0 }\n    }\n\n    fn push(&mut self, x: u32) -> bool {\n        let size = self.places.len();\n        if self.count == size {\n            return false;\n        }\n        self.places[(self.start + self.count) % size] = x;\n        self.count += 1;\n        true\n    }\n\n    fn pop(&mut self) -> Option<u32> {\n        if self.count == 0 {\n            return None;\n        }\n        let x = self.places[self.start];\n        self.start = (self.start + 1) % self.places.len();\n        self.count -= 1;\n        Some(x)\n    }\n}\n\nfn same_as_model(size: usize, steps: &[Option<u32>]) -> bool {\n    let mut ring = Ring::new(size);\n    let mut model = VecDeque::new();\n    steps.iter().all(|step| match step {\n        Some(x) => {\n            let room = model.len() < size;\n            if room {\n                model.push_back(*x);\n            }\n            ring.push(*x) == room\n        }\n        None => ring.pop() == model.pop_front(),\n    })\n}',
      main: 'let mut ring = Ring::new(2);\nprintln!("{} {} {}", ring.push(1), ring.push(2), ring.push(3));\nprintln!("{:?} {} {:?} {:?} {:?}", ring.pop(), ring.push(4), ring.pop(), ring.pop(), ring.pop());\nprintln!("{}", same_as_model(3, &[Some(1), Some(2), None, Some(3), Some(4), Some(5), None, None, None, None]));',
      hint: 'Two numbers: where it begins, and how many there are. The place for a new value is `(start + count) % size`. Think of a size of 0: it is always full and always empty.',
      shows: 'true true false\nSome(1) true Some(2) Some(4) None\ntrue',
      calls: [['same_as_model(0, &[Some(1), None])', true], ['same_as_model(1, &[Some(1), None, Some(2), Some(3), None, None])', true], ['Ring::new(0).push(1)', false], ['Ring::new(0).pop()', 'None']],
    }),
  ],
  questions: [
    mc('Where do most mistakes hide?', ['At the edges: empty, first, last, limit', 'In the middle', 'In the comments', 'In the longest line'], 0, 'So test those first.'),
    mc('Which inputs are most important for "from 18 on"?', ['17 and 18', '5 and 50', '18 and 100', '20 and 30'], 0, 'Directly on both sides of the limit.'),
    mc('What is a rule that always counts for sorting?', ['The result has the same values as before', 'The result is shorter', 'The first one stays at the front', 'The sum is 0'], 0, 'And it is in order, of course.'),
    mc('Why does the generator always give the same numbers for the same start?', ['So that a mistake found can be repeated', 'It is broken', 'Random numbers are forbidden', 'It is faster'], 0, 'A mistake that you can\'t repeat is hard to find.'),
    mc('A test fails with a list of 40 numbers. What helps?', ['Looking for the smallest list that still fails', 'Trying a longer list', 'Deleting the test', 'Starting the computer again'], 0, 'That is called shrinking.'),
    mc('What does "two ways, one result" mean?', ['A fast function is compared with a simple, slow one', 'Two people write the test', 'The function is called twice', 'There are two tests'], 0, 'The simple one is easy to get right.'),
    mc('You have found and corrected a mistake. What now?', ['Write a test, so that it never comes back', 'Forget it', 'Write a comment', 'Delete the function'], 0, 'Good projects collect such tests for years.'),
    mc('Which text is a good test for "the first three characters"?', ['"né🦀x"', '"abcdef"', '"hello"', '"12345"'], 0, 'Some characters have more than one byte.', fails('byte index', 'let text = "né🦀x";\nprintln!("{}", &text[..2]);')),
    qShort('What is the name for looking for the smallest input that still fails? One word, with -ing.', 'shrinking', 'Then the reason is often clear at once.'),
  ],
})
