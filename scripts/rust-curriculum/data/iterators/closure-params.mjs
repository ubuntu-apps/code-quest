// Closures, iterators and tests: Functions as parameters. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'closure_params',
  title: 'Functions as parameters',
  paragraphs: [
    'You can write functions that get other functions. So the frame is always the same, and the caller fills in what should happen:',
    fnExample(rust`fn repeat(times: u32, action: impl Fn(u32)) {
    for i in 1..=times {
        action(i);
    }
}

fn apply_to_all(numbers: &mut [i32], change: impl Fn(i32) -> i32) {
    for n in numbers {
        *n = change(*n);
    }
}`, rust`repeat(3, |i| println!("Round {i}"));
let mut numbers = [1, 2, 3];
apply_to_all(&mut numbers, |n| n * 10);
println!("{numbers:?}");`),
    '`impl Fn(i32) -> i32` means: "something that can be called with an `i32` and gives an `i32`". There are three such traits, and they fit exactly to what a closure takes along:',
    '| Trait | Can be called | For closures that … |\n| --- | --- | --- |\n| `Fn` | as often as you like | only read |\n| `FnMut` | as often as you like, but changes something | change |\n| `FnOnce` | only once | use something up |',
    'In your function, ask for as little as possible: `FnOnce` if you call it only once, `FnMut` if you call it several times, and `Fn` only if it really mustn\'t change anything. A closure that fulfils `Fn` may be used everywhere.',
    `With \`FnMut\`, the parameter must be \`mut\`:\n\n${fnExample(rust`fn count_down(from: u32, mut action: impl FnMut(u32)) {
    for n in (1..=from).rev() {
        action(n);
    }
}`, rust`let mut sum = 0;
count_down(4, |n| sum += n);
println!("{sum}");`)}`,
    'A normal function fits as well. You simply give its name without brackets: `apply_to_all(&mut numbers, i32::abs)`.',
  ],
  sandboxCode: fnProgram(rust`fn find(list: &[i32], good: impl Fn(i32) -> bool) -> Option<i32> {
    for &n in list {
        if good(n) {
            return Some(n);
        }
    }
    None
}`, rust`let list = [3, 8, 15, 22];
println!("{:?}", find(&list, |n| n % 2 == 0));
println!("{:?}", find(&list, |n| n > 10));
println!("{:?}", find(&list, |n| n < 0));`),
  sandboxSnippets: [
    snippet('It wants to change something', fnProgram(rust`// Shows an error: Fn doesn't allow changes, FnMut would.
fn twice(action: impl Fn()) {
    action();
    action();
}`, 'let mut count = 0;\ntwice(|| count += 1);\nprintln!("{count}");')),
    snippet('Only once', fnProgram(rust`fn finish(action: impl FnOnce() -> String) -> usize {
    action().len()
}`, 'let name = String::from("crab");\nprintln!("{}", finish(move || name));')),
    snippet('A function by its name', fnProgram(rust`fn apply(f: impl Fn(i32) -> i32, x: i32) -> i32 {
    f(x)
}

fn double(n: i32) -> i32 {
    n * 2
}`, 'println!("{} {}", apply(double, 4), apply(i32::abs, -4));')),
  ],
  readMore: BOOK('ch13-01-closures', 'The Rust Book: Closures and the Fn Traits'),
  challenges: [
    fnTask('easy', 'Twice', {
      prompt: 'Write `twice(f: impl Fn(i32) -> i32, x: i32) -> i32`, which uses `f` twice: `f(f(x))`.',
      write: 'fn twice(f: impl Fn(i32) -> i32, x: i32) -> i32 {\n    f(f(x))\n}',
      main: 'println!("{} {}", twice(|n| n + 3, 10), twice(|n| n * n, 3));',
      hint: 'You call `f` like a normal function.',
      shows: '16 81',
      calls: [['twice(|n| -n, 5)', 5], ['twice(i32::abs, -2)', 2]],
    }),
    fnTask('easy', 'How many are good?', {
      prompt: 'Write `count(list: &[i32], good: impl Fn(i32) -> bool) -> usize`, which counts the numbers for which `good` gives `true`.',
      write: 'fn count(list: &[i32], good: impl Fn(i32) -> bool) -> usize {\n    let mut n = 0;\n    for &x in list {\n        if good(x) {\n            n += 1;\n        }\n    }\n    n\n}',
      main: 'let list = [4, -1, 7, 0];\nprintln!("{} {}", count(&list, |n| n > 0), count(&list, |n| n == 5));',
      hint: 'A loop, and in it `if good(x) { … }`.',
      shows: '2 0',
      calls: [['count(&[], |_| true)', 0], ['count(&[1, 2, 3], |n| n % 2 == 1)', 2]],
    }),
    fnTask('easy', 'It may change something', {
      prompt: 'Write `each_char(text: &str, mut action: impl FnMut(char))`, which calls `action` for each character.',
      write: 'fn each_char(text: &str, mut action: impl FnMut(char)) {\n    for sign in text.chars() {\n        action(sign);\n    }\n}',
      main: 'let mut capitals = 0;\neach_char("Hello World", |c| {\n    if c.is_uppercase() {\n        capitals += 1;\n    }\n});\nprintln!("{capitals}");',
      hint: 'The `mut` stands before the name of the parameter.',
      shows: '2',
      tests: [after('let mut t = String::new()', 'each_char("né", |c| t.insert(0, c))', 't == "én"')],
    }),
    fnTask('medium', 'Your own filter', {
      prompt: 'Write `keep(list: Vec<String>, good: impl Fn(&str) -> bool) -> Vec<String>`, which keeps only the good texts, and `change(list: &[String], f: impl Fn(&str) -> String) -> Vec<String>`, which gives a new list with every text changed. Don\'t use `filter` or `map`.',
      write: 'fn keep(list: Vec<String>, good: impl Fn(&str) -> bool) -> Vec<String> {\n    let mut result = Vec::new();\n    for text in list {\n        if good(&text) {\n            result.push(text);\n        }\n    }\n    result\n}\n\nfn change(list: &[String], f: impl Fn(&str) -> String) -> Vec<String> {\n    let mut result = Vec::new();\n    for text in list {\n        result.push(f(text));\n    }\n    result\n}',
      main: 'let words = vec!["crab".to_string(), "sea".to_string(), "coral".to_string()];\nlet words = keep(words, |w| w.starts_with(\'c\'));\nprintln!("{:?}", change(&words, |w| w.to_uppercase()));',
      hint: '`keep` owns the list, so the good texts can move into the new one.',
      shows: '["CRAB", "CORAL"]',
      calls: [['keep(vec![], |_| true).len()', 0], ['change(&["a".to_string()], |t| t.repeat(3))', 'vec!["aaa".to_string()]']],
      tests: [['Without filter and map', matches('^(?![\\s\\S]*\\.(filter|map|retain)\\()')]],
    }),
    fnTask('medium', 'Try again', {
      prompt: 'Write `retry(max: u32, mut action: impl FnMut(u32) -> Result<String, String>) -> Result<String, String>`. It calls `action` with the number of the attempt (from 1 on), until it is `Ok`, but at most `max` times. Then it gives the last error, or `no attempts` if `max` is 0.',
      write: 'fn retry(max: u32, mut action: impl FnMut(u32) -> Result<String, String>) -> Result<String, String> {\n    let mut last = Err("no attempts".to_string());\n    for attempt in 1..=max {\n        last = action(attempt);\n        if last.is_ok() {\n            break;\n        }\n    }\n    last\n}',
      main: 'let load = |n: u32| if n < 3 { Err(format!("attempt {n} failed")) } else { Ok("loaded".to_string()) };\nprintln!("{:?}", retry(5, load));\nprintln!("{:?} {:?}", retry(2, load), retry(0, load));',
      hint: 'Remember the last result, and leave the loop when it is `Ok`.',
      shows: 'Ok("loaded")\nErr("attempt 2 failed") Err("no attempts")',
      tests: [after('let mut calls = 0', '{ let _ = retry(9, |_| { calls += 1; Ok(String::new()) }); }', 'calls == 1')],
    }),
    fnTask('medium', 'Only if needed', {
      prompt: 'Write `Lazy` with a value that is worked out only when it is first asked for: `Lazy::new() -> Self` and `get(&mut self, work: impl FnOnce() -> String) -> &str`. The first time, it calls `work` and remembers the result. After that, `work` isn\'t called any more.',
      write: 'struct Lazy {\n    value: Option<String>,\n}\n\nimpl Lazy {\n    fn new() -> Self {\n        Self { value: None }\n    }\n\n    fn get(&mut self, work: impl FnOnce() -> String) -> &str {\n        self.value.get_or_insert_with(work)\n    }\n}',
      main: 'let mut page = Lazy::new();\nfor _ in 0..2 {\n    let text = page.get(|| {\n        println!("loading");\n        "Hello".to_string()\n    });\n    println!("{text}");\n}',
      hint: 'An `Option<String>` inside. It has a fitting method: `get_or_insert_with(work)`.',
      shows: 'loading\nHello\nHello',
      tests: [after('let mut l = Lazy::new()', 'l.get(|| "a".to_string())', 'l.get(|| panic!("called again")) == "a"')],
    }),
    fnTask('hard', 'Group by anything', {
      prompt: 'Write `group_by<T, K: Ord>(list: Vec<T>, key: impl Fn(&T) -> K) -> BTreeMap<K, Vec<T>>`, which sorts all values into groups. The closure says to which group a value belongs.',
      headers: ['std::collections::BTreeMap'],
      write: 'fn group_by<T, K: Ord>(list: Vec<T>, key: impl Fn(&T) -> K) -> BTreeMap<K, Vec<T>> {\n    let mut groups = BTreeMap::new();\n    for value in list {\n        groups.entry(key(&value)).or_insert_with(Vec::new).push(value);\n    }\n    groups\n}',
      main: 'println!("{:?}", group_by(vec![1, 2, 3, 4, 5], |n| n % 2 == 0));\nprintln!("{:?}", group_by(vec!["sea", "crab", "sun"], |w| w.len()));',
      hint: 'First ask for the key with `key(&value)`, and then move the value into its list.',
      shows: '{false: [1, 3, 5], true: [2, 4]}\n{3: ["sea", "sun"], 4: ["crab"]}',
      calls: [['group_by(Vec::<i32>::new(), |n| *n).len()', 0], ['group_by(vec!["b", "a", "b"], |w| w.to_string())["b"].len()', 2]],
    }),
    fnTask('hard', 'Where is zero?', {
      prompt: 'Write `zero(f: impl Fn(f64) -> f64, low: f64, high: f64) -> Option<f64>`, which finds a place where `f` is 0, by halving: look at the middle, and go on with the half in which the sign changes. Stop after 60 rounds and give the middle. If `f(low)` and `f(high)` have the same sign and neither is 0, it is `None`.',
      write: 'fn zero(f: impl Fn(f64) -> f64, low: f64, high: f64) -> Option<f64> {\n    let (mut low, mut high) = (low, high);\n    if f(low) * f(high) > 0.0 {\n        return None;\n    }\n    for _ in 0..60 {\n        let middle = (low + high) / 2.0;\n        if f(low) * f(middle) <= 0.0 {\n            high = middle;\n        } else {\n            low = middle;\n        }\n    }\n    Some((low + high) / 2.0)\n}',
      main: 'println!("{:.5}", zero(|x| x * x - 2.0, 0.0, 2.0).unwrap());\nprintln!("{:.5}", zero(|x| 10.0 - 4.0 * x, 0.0, 100.0).unwrap());\nprintln!("{:?}", zero(|x| x * x + 1.0, -5.0, 5.0));',
      hint: 'If two numbers have different signs, their product is negative.',
      shows: '1.41421\n2.50000\nNone',
      calls: [['(zero(|x| x, 0.0, 5.0).unwrap()).abs() < 0.0001', true], ['(zero(|x| x - 5.0, 0.0, 5.0).unwrap() - 5.0).abs() < 0.0001', true]],
    }),
    fnTask('expert', 'Before and after', {
      prompt: 'Write `with_log<T>(log: &mut Vec<String>, name: &str, action: impl FnOnce() -> T) -> T`, which notes `begin save` before the action and `end save` after it, and gives back its result. And `transaction(balance: &mut i32, action: impl FnOnce(&mut i32) -> Result<(), String>) -> Result<(), String>`, which puts the balance back to its old value if the action gives an `Err`, or if the balance is negative afterwards (reason: `not enough money`).',
      write: 'fn with_log<T>(log: &mut Vec<String>, name: &str, action: impl FnOnce() -> T) -> T {\n    log.push(format!("begin {name}"));\n    let result = action();\n    log.push(format!("end {name}"));\n    result\n}\n\nfn transaction(balance: &mut i32, action: impl FnOnce(&mut i32) -> Result<(), String>) -> Result<(), String> {\n    let before = *balance;\n    let mut result = action(balance);\n    if result.is_ok() && *balance < 0 {\n        result = Err("not enough money".to_string());\n    }\n    if result.is_err() {\n        *balance = before;\n    }\n    result\n}',
      main: 'let mut log = Vec::new();\nlet n = with_log(&mut log, "count", || 6 * 7);\nprintln!("{n} {log:?}");\n\nlet mut balance = 100;\nlet pay = |price: i32| move |b: &mut i32| {\n    *b -= price;\n    Ok(())\n};\nprintln!("{:?} {balance}", transaction(&mut balance, pay(60)));\nprintln!("{:?}", transaction(&mut balance, pay(60)));\nprintln!("{balance}");',
      hint: 'Remember the balance first. After the action, there are two reasons to go back: an `Err`, or a negative balance.',
      shows: '42 ["begin count", "end count"]\nOk(()) 40\nErr("not enough money")\n40',
      tests: [after('let mut b = 5', '{ let _ = transaction(&mut b, |b| { *b = 99; Err("no".to_string()) }); }', 'b == 5'), ['Hands on the reason', isTrue('transaction(&mut 1, |_| Err("no".to_string())) == Err("no".to_string())')]],
    }),
    fnTask('expert', 'The best way to search', {
      prompt: 'Write a general search: `search<S: Clone + Ord>(start: S, neighbours: impl Fn(&S) -> Vec<S>, goal: impl Fn(&S) -> bool) -> Option<usize>`. It gives the smallest number of steps from the start to a goal, or `None`. It works for a maze, for numbers, for anything, because the closures know the rules. Use breadth-first search, and remember what you have seen in a `BTreeSet`.',
      headers: ['std::collections::{BTreeSet, VecDeque}'],
      write: 'fn search<S: Clone + Ord>(start: S, neighbours: impl Fn(&S) -> Vec<S>, goal: impl Fn(&S) -> bool) -> Option<usize> {\n    let mut seen = BTreeSet::from([start.clone()]);\n    let mut queue = VecDeque::from([(start, 0)]);\n    while let Some((state, steps)) = queue.pop_front() {\n        if goal(&state) {\n            return Some(steps);\n        }\n        for next in neighbours(&state) {\n            if seen.insert(next.clone()) {\n                queue.push_back((next, steps + 1));\n            }\n        }\n    }\n    None\n}',
      main: '// From 1 to 100: plus 1 or times 2\nlet steps = search(1, |n: &i32| if *n > 100 { vec![] } else { vec![n + 1, n * 2] }, |n| *n == 100);\nprintln!("{steps:?}");\n\n// Two jugs with 5 and 3 litres: how do you get exactly 4?\nlet pour = |&(a, b): &(i32, i32)| {\n    let (to_b, to_a) = (a.min(3 - b), b.min(5 - a));\n    vec![(5, b), (a, 3), (0, b), (a, 0), (a - to_b, b + to_b), (a + to_a, b - to_a)]\n};\nprintln!("{:?}", search((0, 0), pour, |jugs| jugs.0 == 4));',
      hint: 'A queue with pairs `(state, steps)`. `seen.insert(…)` gives `true` only for something new.',
      shows: 'Some(8)\nSome(6)',
      calls: [['search(5, |_| vec![], |n| *n == 5)', 'Some(0)'], ['search(5, |_| vec![5], |n| *n == 6)', 'None']],
    }),
  ],
  questions: [
    mc('What does the parameter `f: impl Fn(i32) -> bool` accept?', ['Anything that can be called with an i32 and gives a bool', 'Only functions with the name f', 'An i32 or a bool', 'Only closures without parameters'], 0, 'Closures and normal functions.'),
    mc('A closure changes a variable from around it. Which trait fits?', ['FnMut', 'Fn', 'FnOnly', 'Mut'], 0, '`Fn` would only allow reading.', fnFails('E0594', 'fn twice(f: impl Fn()) {\n    f();\n    f();\n}', 'let mut n = 0;\ntwice(|| n += 1);')),
    mc('Your function calls the closure exactly once. What do you ask for?', ['FnOnce, because every closure fits then', 'Fn', 'FnMut', 'Nothing'], 0, 'Ask for as little as possible.'),
    mc('What is forbidden with an `impl FnOnce()`?', ['Calling it a second time', 'Calling it at all', 'Giving something back', 'Reading variables'], 0, 'It may have used something up.', fnFails('E0382', 'fn f(action: impl FnOnce()) {\n    action();\n    action();\n}', 'f(|| {});')),
    mc('How do you pass the normal function `double`?', ['apply(double, 4)', 'apply(double(), 4)', 'apply(fn double, 4)', 'apply(&&double(4))'], 0, 'Only the name, without brackets. With them, it would be called at once.'),
    mc('What does `fn go(mut f: impl FnMut())` need the `mut` for?', ['Calling an FnMut changes it', 'It is a typing mistake', 'So that f can be replaced', 'For the speed'], 0, 'Rust asks for it.', fnFails('E0596', 'fn go(f: impl FnMut()) {\n    f();\n}', 'go(|| {});')),
    mc('What is good about functions such as `retry(5, |n| load(n))`?', ['The frame is written once and works for every action', 'They are shorter to call than load', 'They never fail', 'They need no memory'], 0, 'What changes comes in as a closure.'),
    mc('What does this show?\n```\nfn apply(f: impl Fn(i32) -> i32) -> i32 { f(3) }\nprintln!("{}", apply(|x| x * x));\n```', ['9', '3', '6', 'An error'], 0, '`x` is 3.', fnGives('9', 'fn apply(f: impl Fn(i32) -> i32) -> i32 { f(3) }', 'println!("{}", apply(|x| x * x));')),
    qShort('Which of the three traits can only be called once? Write its name.', 'FnOnce', '`Fn`, `FnMut` and `FnOnce`.'),
  ],
})
