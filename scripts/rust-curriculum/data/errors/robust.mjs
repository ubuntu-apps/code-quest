// Handling errors: Programs that don't fall over. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, BOOK, example, fnProgram, fnTask, gives, isTrue, makeTopic, matches, mc, program, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'robust',
  title: 'Programs that don\'t fall over',
  paragraphs: [
    'Now you know all the tools. This lesson is about a habit: read your own code, and ask at each line, "what if not?"',
    'These things can panic. For each, there is a safe sister:',
    '| Can panic | Safe |\n| --- | --- |\n| `list[i]` | `list.get(i)` |\n| `a / b`, `a % b` with whole numbers | `a.checked_div(b)`, `a.checked_rem(b)` |\n| `a + b`, if it gets too large | `a.checked_add(b)`, or `saturating_add` |\n| `text[a..b]` | `text.get(a..b)` |\n| `value.unwrap()` | `match`, `?`, `unwrap_or` |\n| `x as u8` cuts silently! | `u8::try_from(x)` |',
    example(rust`let total: i32 = 2_000_000_000;
println!("{:?}", total.checked_add(500_000_000));
println!("{}", total.saturating_add(500_000_000));
println!("{:?} {}", u8::try_from(300), 300i32 as u8);`),
    'In C, a number that gets too large just goes on with nonsense, or anything may happen. That has destroyed a rocket already. In Rust, the program stops while you test. If you know that it can happen, use the `checked_` methods.',
    '**When is `unwrap` fine?** In a quick try-out, in tests, and where you can **prove** that there is a value. Then write `expect("…")` with the proof: `expect("just checked that it isn\'t empty")`.',
    '**Good order in a function:** first throw out all bad cases, with a clear message for each. After that, the rest is short and calm.',
    '**Change things last.** First all checks, and only then the changes. So nothing stays half done if something goes wrong.',
  ],
  sandboxCode: fnProgram(rust`fn average(numbers: &[i32]) -> Option<i32> {
    let mut sum: i32 = 0;
    for n in numbers {
        sum = sum.checked_add(*n)?;
    }
    sum.checked_div(numbers.len() as i32)
}`, rust`println!("{:?}", average(&[4, 8]));
println!("{:?}", average(&[]));
println!("{:?}", average(&[i32::MAX, 1]));`),
  sandboxSnippets: [
    snippet('Too large', program(rust`// Shows an error when it runs: the number is too large for an i32.
let mut n: i32 = 1;
for _ in 0..40 {
    n = n * 2;
}
println!("{n}");`)),
    snippet('Cut silently', program(rust`let people = 260;
println!("{}", people as u8);
println!("{:?}", u8::try_from(people).is_err());`)),
    snippet('A piece that might not exist', program(rust`let word = "crab";
println!("{:?} {:?}", word.get(0..2), word.get(2..9));`)),
  ],
  readMore: BOOK('ch09-03-to-panic-or-not-to-panic', 'The Rust Book: To panic! or Not to panic!'),
  challenges: [
    fnTask('easy', 'Safe division', {
      prompt: 'Write `per_person(total: i32, people: i32) -> i32`, which divides. If there are 0 people, it gives 0. It must never panic. Use `checked_div`.',
      write: 'fn per_person(total: i32, people: i32) -> i32 {\n    total.checked_div(people).unwrap_or(0)\n}',
      main: 'println!("{} {}", per_person(30, 4), per_person(30, 0));',
      hint: '`total.checked_div(people)` gives an `Option`.',
      shows: '7 0',
      calls: [['per_person(0, 5)', 0], ['per_person(-9, 3)', -3]],
      tests: [['Uses checked_div', uses('checked_div')]],
    }),
    fnTask('easy', 'A safe place', {
      prompt: 'Write `day(n: usize) -> &\'static str`, which gives the name of a day: 1 is `Monday`, 7 is `Sunday`. For everything else, it is `no such day`. Use `get`, and think of 0!',
      write: 'fn day(n: usize) -> &\'static str {\n    let days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];\n    n.checked_sub(1).and_then(|i| days.get(i)).copied().unwrap_or("no such day")\n}',
      main: 'println!("{} {} {}", day(1), day(8), day(0));',
      hint: '`n - 1` would stop the program for 0. Either ask about 0 first, or use `n.checked_sub(1)`. Or put an additional value at place 0 of the list.',
      shows: 'Monday no such day no such day',
      calls: [['day(7)', '"Sunday"'], ['day(4)', '"Thursday"']],
      tests: [['Uses get', uses('.get(')]],
    }),
    fnTask('easy', 'Doesn\'t fit', {
      prompt: 'Write `to_byte(n: i32) -> Result<u8, String>`, which gives the number as a `u8`. If it doesn\'t fit, the reason is `300 is not from 0 to 255`. Don\'t use `as`.',
      write: 'fn to_byte(n: i32) -> Result<u8, String> {\n    u8::try_from(n).map_err(|_| format!("{n} is not from 0 to 255"))\n}',
      main: 'println!("{:?} {:?} {:?}", to_byte(200), to_byte(300), to_byte(-1));',
      hint: '`u8::try_from(n).map_err(|_| …)`',
      shows: 'Ok(200) Err("300 is not from 0 to 255") Err("-1 is not from 0 to 255")',
      calls: [['to_byte(0)', 'Ok(0)'], ['to_byte(255)', 'Ok(255)'], ['to_byte(256).is_err()', true]],
      tests: [['Without as', matches('^(?![\\s\\S]*\\bas\\s+u8)')]],
    }),
    fnTask('medium', 'How large can it get?', {
      prompt: 'Write `factorial(n: u32) -> Option<u32>`: 1 × 2 × 3 … up to n. For 0, it is 1. As soon as the result is too large for a `u32`, it is `None`.',
      write: 'fn factorial(n: u32) -> Option<u32> {\n    let mut result: u32 = 1;\n    for i in 1..=n {\n        result = result.checked_mul(i)?;\n    }\n    Some(result)\n}',
      main: 'println!("{:?} {:?} {:?}", factorial(5), factorial(12), factorial(13));',
      hint: '`result = result.checked_mul(i)?;` in the loop.',
      shows: 'Some(120) Some(479001600) None',
      calls: [['factorial(0)', 'Some(1)'], ['factorial(1000)', 'None']],
    }),
    fnTask('medium', 'What if not?', {
      prompt: 'This function works for good input, but there are three ways to make it panic. Find them all. For everything that isn\'t right, it should give `None`.',
      starter: fnProgram('// "3/4" of 100 is 75\nfn share(text: &str, whole: i32) -> Option<i32> {\n    let parts: Vec<&str> = text.split(\'/\').collect();\n    let top: i32 = parts[0].parse().unwrap();\n    let bottom: i32 = parts[1].parse().unwrap();\n    Some(whole * top / bottom)\n}', 'println!("{:?}", share("3/4", 100));'),
      answer: fnProgram('// "3/4" of 100 is 75\nfn share(text: &str, whole: i32) -> Option<i32> {\n    let (top, bottom) = text.split_once(\'/\')?;\n    let top: i32 = top.parse().ok()?;\n    let bottom: i32 = bottom.parse().ok()?;\n    (whole * top).checked_div(bottom)\n}', 'println!("{:?}", share("3/4", 100));'),
      hint: 'What if there is no `/`? What if it isn\'t a number? What if the lower number is 0?',
      shows: 'Some(75)',
      calls: [['share("3", 100)', 'None'], ['share("a/b", 100)', 'None'], ['share("1/0", 100)', 'None'], ['share("1/2", 9)', 'Some(4)'], ['share("", 1)', 'None']],
    }),
    fnTask('medium', 'Up to the limit', {
      prompt: 'Write `Counter` for a `u8`: `new() -> Self`, `add(&mut self, n: u8)`, which stays at 255 if it would be more, `take(&mut self, n: u8)`, which stays at 0 if it would be less, and `value(&self) -> u8`.',
      write: 'struct Counter {\n    value: u8,\n}\n\nimpl Counter {\n    fn new() -> Self {\n        Self { value: 0 }\n    }\n\n    fn add(&mut self, n: u8) {\n        self.value = self.value.saturating_add(n);\n    }\n\n    fn take(&mut self, n: u8) {\n        self.value = self.value.saturating_sub(n);\n    }\n\n    fn value(&self) -> u8 {\n        self.value\n    }\n}',
      main: 'let mut c = Counter::new();\nc.add(200);\nc.add(100);\nprint!("{} ", c.value());\nc.take(5);\nprint!("{} ", c.value());\nc.take(255);\nprintln!("{}", c.value());',
      hint: '`saturating_add` and `saturating_sub` stop at the largest and the smallest number.',
      shows: '255 250 0',
      tests: [after('let mut c = Counter::new()', '{ c.add(1); c.add(2) }', 'c.value() == 3'), after('let mut c = Counter::new()', 'c.take(1)', 'c.value() == 0')],
    }),
    fnTask('hard', 'All or nothing', {
      prompt: 'Write `pay_all(balance: &mut u32, bills: &[u32]) -> Result<u32, String>`, which pays all bills and gives back the sum. If the money isn\'t enough, the reason is `60 needed, only 50 there`, and **nothing** is paid. If the sum of the bills is too large for a `u32`, it is `the sum is too large`.',
      write: 'fn pay_all(balance: &mut u32, bills: &[u32]) -> Result<u32, String> {\n    let mut sum: u32 = 0;\n    for bill in bills {\n        sum = sum.checked_add(*bill).ok_or("the sum is too large")?;\n    }\n    if sum > *balance {\n        return Err(format!("{sum} needed, only {balance} there"));\n    }\n    *balance -= sum;\n    Ok(sum)\n}',
      main: 'let mut balance = 50;\nfor bills in [vec![20, 40], vec![20, 10]] {\n    let result = pay_all(&mut balance, &bills);\n    println!("{result:?} {balance}");\n}',
      hint: 'First add up everything with `checked_add`, then check, and only then change the balance, once.',
      shows: 'Err("60 needed, only 50 there") 50\nOk(30) 20',
      calls: [['pay_all(&mut 5, &[])', 'Ok(0)'], ['pay_all(&mut 5, &[u32::MAX, 1])', 'Err("the sum is too large".to_string())'], ['pay_all(&mut 5, &[5])', 'Ok(5)']],
    }),
    fnTask('hard', 'A binary search without a bug', {
      prompt: 'For years, famous libraries had a mistake in this function: `(low + high) / 2` can get too large. Write `search(sorted: &[i32], wanted: i32) -> Option<usize>` yourself, without `binary_search`, and work out the middle as `low + (high - low) / 2`. It must work for an empty list, and never look at a place that doesn\'t exist.',
      write: 'fn search(sorted: &[i32], wanted: i32) -> Option<usize> {\n    let mut low = 0;\n    let mut high = sorted.len();\n    while low < high {\n        let middle = low + (high - low) / 2;\n        if sorted[middle] == wanted {\n            return Some(middle);\n        }\n        if sorted[middle] < wanted {\n            low = middle + 1;\n        } else {\n            high = middle;\n        }\n    }\n    None\n}',
      main: 'println!("{:?} {:?} {:?}", search(&[2, 5, 9, 12], 9), search(&[2, 5, 9, 12], 3), search(&[], 1));',
      hint: 'Let `high` be the first place that is **out**: it begins with `sorted.len()`. The loop runs as long as `low < high`.',
      shows: 'Some(2) None None',
      calls: [['search(&[2, 5, 9, 12], 2)', 'Some(0)'], ['search(&[2, 5, 9, 12], 12)', 'Some(3)'], ['search(&[7], 0)', 'None'], ['search(&[7], 9)', 'None']],
      tests: [['Works without binary_search', avoids('binary_search')]],
    }),
    fnTask('expert', 'Checked formula', {
      prompt: 'Write `power(base: i32, exponent: u32) -> Result<i32, MathError>`, `divide(a: i32, b: i32) -> Result<i32, MathError>` and `formula(a: i32, b: i32, n: u32) -> Result<i32, MathError>`, which works out `a` to the power of `n`, divided by `b`. The errors are `TooLarge` and `DivideByZero`. Careful: `i32::MIN / -1` is too large as well!',
      write: '#[derive(Debug, PartialEq)]\nenum MathError {\n    TooLarge,\n    DivideByZero,\n}\n\nfn power(base: i32, exponent: u32) -> Result<i32, MathError> {\n    base.checked_pow(exponent).ok_or(MathError::TooLarge)\n}\n\nfn divide(a: i32, b: i32) -> Result<i32, MathError> {\n    if b == 0 {\n        return Err(MathError::DivideByZero);\n    }\n    a.checked_div(b).ok_or(MathError::TooLarge)\n}\n\nfn formula(a: i32, b: i32, n: u32) -> Result<i32, MathError> {\n    divide(power(a, n)?, b)\n}',
      main: 'println!("{:?} {:?} {:?}", formula(2, 4, 10), formula(2, 0, 3), formula(10, 1, 10));\nprintln!("{:?}", divide(i32::MIN, -1));',
      hint: '`checked_div` gives `None` for both cases, so ask about the 0 first. `checked_pow` exists as well.',
      shows: 'Ok(256) Err(DivideByZero) Err(TooLarge)\nErr(TooLarge)',
      calls: [['power(0, 0)', 'Ok(1)'], ['power(-2, 31)', 'Ok(i32::MIN)'], ['formula(-3, 2, 3)', 'Ok(-13)'], ['formula(99, 0, 99)', 'Err(MathError::TooLarge)']],
    }),
    fnTask('expert', 'Undo it', {
      prompt: 'Write `Text` with a text and an undo: `new() -> Self`, `apply(&mut self, command: &str) -> Result<(), String>` and `text(&self) -> &str`. The commands: `add hello` adds it at the end, `cut 3` removes the last 3 **characters**, and `undo` takes back the last change. The reasons: `nothing to undo`, `only 2 characters left`, `x isn\'t a number`, `unknown command jump`. If something goes wrong, nothing changes, and there is nothing new to undo.',
      write: 'struct Text {\n    text: String,\n    before: Vec<String>,\n}\n\nimpl Text {\n    fn new() -> Self {\n        Self { text: String::new(), before: Vec::new() }\n    }\n\n    fn text(&self) -> &str {\n        &self.text\n    }\n\n    fn apply(&mut self, command: &str) -> Result<(), String> {\n        let (name, value) = command.split_once(\' \').unwrap_or((command, ""));\n        let new = match name {\n            "add" => format!("{}{value}", self.text),\n            "cut" => {\n                let n: usize = value.parse().map_err(|_| format!("{value} isn\'t a number"))?;\n                let length = self.text.chars().count();\n                let rest = length.checked_sub(n).ok_or(format!("only {length} characters left"))?;\n                self.text.chars().take(rest).collect()\n            }\n            "undo" => {\n                self.text = self.before.pop().ok_or("nothing to undo")?;\n                return Ok(());\n            }\n            _ => return Err(format!("unknown command {name}")),\n        };\n        self.before.push(std::mem::replace(&mut self.text, new));\n        Ok(())\n    }\n}',
      main: 'let mut t = Text::new();\nfor command in ["add café", "cut 1", "cut 9", "add !", "undo", "undo", "undo", "undo", "jump"] {\n    match t.apply(command) {\n        Ok(()) => println!("{:?}", t.text()),\n        Err(reason) => println!("{reason}"),\n    }\n}',
      hint: 'Work out the new text first, with all checks. Only at the very end, push the old one onto a stack and put in the new one.',
      shows: '"café"\n"caf"\nonly 3 characters left\n"caf!"\n"caf"\n"café"\n""\nnothing to undo\nunknown command jump',
      tests: [after('let mut t = Text::new()', '{ t.apply("add a b").unwrap(); let _ = t.apply("cut x"); t.apply("undo").unwrap() }', 't.text() == ""'), ['A wrong number', isTrue('Text::new().apply("cut x") == Err("x isn\'t a number".to_string())')]],
    }),
  ],
  questions: [
    mc('Which of these can never panic?', ['list.get(i)', 'list[i]', 'a / b', 'text[2..5]'], 0, 'It gives an `Option`.', gives('None', 'let list = [1, 2];\nprintln!("{:?}", list.get(9));')),
    mc('What does `i32::MAX.checked_add(1)` give?', ['None', 'The smallest number', 'i32::MAX', '0'], 0, 'It is too large, and you get to know it.', gives('None', 'println!("{:?}", i32::MAX.checked_add(1));')),
    mc('And `i32::MAX.saturating_add(1)`?', ['i32::MAX', 'None', 'The smallest number', '0'], 0, 'It stays at the limit.', gives('true', 'println!("{}", i32::MAX.saturating_add(1) == i32::MAX);')),
    mc('What is bad about `300 as u8`?', ['It silently gives 44', 'It panics', 'It isn\'t allowed', 'It gives 255'], 0, '`u8::try_from(300)` tells you that it doesn\'t fit.', gives('44', 'let n = 300;\nprintln!("{}", n as u8);')),
    mc('When is `unwrap` or `expect` fine?', ['When you can prove that there is a value', 'Always', 'With typed input', 'Never, not even in tests'], 0, 'Then the text of `expect` should give the proof.'),
    mc('In which order should a function work that changes something?', ['First all checks, then the changes', 'First the changes, then the checks', 'Always one of each', 'It doesn\'t matter'], 0, 'So nothing is left half done.'),
    mc('What does `7i32.checked_div(0)` give?', ['None', '0', 'The program stops', 'Some(0)'], 0, '`7 / 0` would stop the program.', gives('None', 'println!("{:?}", 7i32.checked_div(0));')),
    mc('What does `"crab".get(2..9)` give?', ['None', '"ab"', 'The program stops', '""'], 0, '`"crab"[2..9]` would stop it.', gives('None', 'println!("{:?}", "crab".get(2..9));')),
    qShort('Which question should you ask at each line? Fill the gap: "What if …?" Write one word.', 'not', '"What if the list isn\'t full? What if it isn\'t a number?"'),
  ],
})
