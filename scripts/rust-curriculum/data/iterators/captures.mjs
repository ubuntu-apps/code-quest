// Closures, iterators and tests: What a closure takes along. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, example, fails, fnExample, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'captures',
  title: 'What a closure takes along',
  paragraphs: [
    'A closure uses variables from around it. But **how**? Does it borrow them, or own them? The rules are the ones you know from ownership, and Rust always chooses the gentlest way that is enough:',
    '| In the closure, the variable is … | Then the closure … |\n| --- | --- |\n| only read | borrows it (`&`) |\n| changed | borrows it to change it (`&mut`) |\n| used up (moved) | owns it |',
    example(rust`let mut count = 0;
let mut click = || count += 1;
click();
click();
println!("{count}");`),
    'Note the `mut` before `click`: calling it changes something, so the closure itself must be `mut`. And as long as `click` is still used, nobody else may touch `count`. That is the rule with the one `&mut`.',
    `Often a closure must live longer than the variables around it, for example if a function gives it back. Then it has to **own** them. For that, there is \`move\`:\n\n${fnExample(rust`fn adder(n: i32) -> impl Fn(i32) -> i32 {
    move |x| x + n
}`, rust`let add_five = adder(5);
let add_ten = adder(10);
println!("{} {}", add_five(1), add_ten(1));`)}`,
    'Without `move`, the closure would point to `n`. But `n` is gone when `adder` ends. Rust notices that and suggests the `move`.',
    'With small types such as `i32`, `move` makes a copy. So the closure has a number of its own from then on:',
    example(rust`let mut count = 10;
let mut own = move || {
    count += 1;
    count
};
println!("{} {} {count}", own(), own());`),
    'A `String` really moves in. After that, you can\'t use it outside any more, unless you have made a `clone()` before.',
  ],
  sandboxCode: fnProgram(rust`fn counter() -> impl FnMut() -> u32 {
    let mut n = 0;
    move || {
        n += 1;
        n
    }
}`, rust`let mut a = counter();
let mut b = counter();
println!("{} {} {}", a(), a(), a());
println!("{}", b());`),
  sandboxSnippets: [
    snippet('Not while it is borrowed', program(rust`// Shows an error: count is still borrowed by click.
let mut count = 0;
let mut click = || count += 1;
click();
println!("{count}");
click();`)),
    snippet('It would point to nothing', fnProgram(rust`// Shows an error: n is gone when the function ends.
fn adder(n: i32) -> impl Fn(i32) -> i32 {
    |x| x + n
}`, 'println!("{}", adder(5)(1));')),
    snippet('Moved in', program(rust`// Shows an error: the name belongs to the closure now.
let name = String::from("crab");
let hello = move || println!("Hello {name}");
hello();
println!("{name}");`)),
  ],
  readMore: BOOK('ch13-01-closures', 'The Rust Book: Capturing References or Moving Ownership'),
  challenges: [
    inMain('easy', 'Add it up', {
      prompt: 'Write a closure `pay`, which adds its parameter to `total`.',
      starter: 'let mut total = 0;\n// Write pay here\npay(5);\npay(20);\nprintln!("{total}");',
      answer: 'let mut total = 0;\nlet mut pay = |amount: i32| total += amount;\npay(5);\npay(20);\nprintln!("{total}");',
      hint: 'It changes something, so `let mut pay = |amount: i32| …;`.',
      shows: '25',
      again: { swap: [['pay(20)', 'pay(-1)']], shows: '4' },
      tests: [['Is a closure', matches('let\\s+mut\\s+pay\\s*=\\s*\\|')]],
    }),
    fnTask('easy', 'Give a function back', {
      prompt: 'Write `times(n: i32) -> impl Fn(i32) -> i32`, which gives back a closure that multiplies by `n`.',
      write: 'fn times(n: i32) -> impl Fn(i32) -> i32 {\n    move |x| x * n\n}',
      main: 'let double = times(2);\nlet triple = times(3);\nprintln!("{} {}", double(7), triple(7));',
      hint: '`move |x| x * n`',
      shows: '14 21',
      calls: [['times(0)(9)', 0], ['times(-1)(9)', -9]],
    }),
    inMain('easy', 'Used too early', {
      prompt: 'Here `log` is still borrowed when it is shown. Change the order of the lines, so that it shows `["start", "end"]`.',
      starter: 'let mut log = Vec::new();\nlet mut note = |text: &str| log.push(text.to_string());\nnote("start");\nprintln!("{log:?}");\nnote("end");',
      answer: 'let mut log = Vec::new();\nlet mut note = |text: &str| log.push(text.to_string());\nnote("start");\nnote("end");\nprintln!("{log:?}");',
      hint: 'After the last call of `note`, `log` is free again.',
      shows: '["start", "end"]',
      again: { swap: [['"start"', '"go"']], shows: '["go", "end"]' },
      tests: [['Still uses note twice', matches('note\\("end"\\)')]],
    }),
    fnTask('medium', 'A counter to take along', {
      prompt: 'Write `counter(start: i32, step: i32) -> impl FnMut() -> i32`. The first call gives `start`, and each further one `step` more.',
      write: 'fn counter(start: i32, step: i32) -> impl FnMut() -> i32 {\n    let mut next = start;\n    move || {\n        let now = next;\n        next += step;\n        now\n    }\n}',
      main: 'let mut tens = counter(10, 10);\nlet mut down = counter(3, -1);\nprintln!("{} {} {}", tens(), tens(), tens());\nprintln!("{} {}", down(), down());',
      hint: 'A variable in the function, and a `move || { … }` that owns it. Remember the old value before you change it.',
      shows: '10 20 30\n3 2',
      calls: [['counter(5, 1)()', 5]],
      tests: [after('let mut c = counter(0, 2)', '{ c(); c(); }', 'c() == 4')],
    }),
    fnTask('medium', 'A text of its own', {
      prompt: 'Write `wrapper(before: &str, after: &str) -> impl Fn(&str) -> String`, which gives back a closure that puts any text between the two. It must work even if `before` and `after` are gone already, so make a `String` out of both.',
      write: 'fn wrapper(before: &str, after: &str) -> impl Fn(&str) -> String + use<> {\n    let (before, after) = (before.to_string(), after.to_string());\n    move |text| format!("{before}{text}{after}")\n}',
      main: 'let quote = wrapper("<<", ">>");\nprintln!("{} {}", quote("hi"), quote(""));',
      hint: '`let before = before.to_string();`, the same for `after`, and then `move |text: &str| format!("{before}{text}{after}")`.',
      shows: '<<hi>> <<>>',
      calls: [['wrapper("(", ")")("x")', '"(x)"']],
    }),
    fnTask('medium', 'Only every third', {
      prompt: 'Write `every(n: u32) -> impl FnMut() -> bool`, whose closure gives `true` on every `n`-th call: for 3 it is no, no, yes, no, no, yes … For 0, it is always `false`.',
      write: 'fn every(n: u32) -> impl FnMut() -> bool {\n    let mut calls = 0;\n    move || {\n        calls += 1;\n        if calls == n {\n            calls = 0;\n            return true;\n        }\n        false\n    }\n}',
      main: 'let mut third = every(3);\nfor _ in 0..7 {\n    print!("{} ", third());\n}\nprintln!();',
      hint: 'Count the calls. At `n`, begin with 0 again.',
      shows: 'false false true false false true false',
      calls: [['every(1)()', true], ['every(0)()', false]],
      tests: [after('let mut e = every(2)', 'e()', 'e() && !e() && e()')],
    }),
    fnTask('hard', 'Remember the largest', {
      prompt: 'Write `record() -> impl FnMut(i32) -> Option<i32>`. The closure gets a number. If it is larger than all before, it gives `Some` with the lead over the old record, for the first number `Some(0)`. Otherwise it gives `None`.',
      write: 'fn record() -> impl FnMut(i32) -> Option<i32> {\n    let mut best: Option<i32> = None;\n    move |n| {\n        let lead = match best {\n            Some(old) if n <= old => return None,\n            Some(old) => n - old,\n            None => 0,\n        };\n        best = Some(n);\n        Some(lead)\n    }\n}',
      main: 'let mut jump = record();\nfor n in [350, 340, 420, 420, 421] {\n    println!("{:?}", jump(n));\n}',
      hint: 'The closure owns `best: Option<i32>`. In a closure, `return` leaves only the closure.',
      shows: 'Some(0)\nNone\nSome(70)\nNone\nSome(1)',
      tests: [after('let mut r = record()', 'r(-9)', 'r(-10).is_none() && r(-5) == Some(4)')],
    }),
    fnTask('hard', 'Not so fast', {
      prompt: 'Write `limiter(max: usize, window: u64) -> impl FnMut(u64) -> bool`. The closure gets the time of a request in seconds, and says whether it is allowed: at most `max` allowed requests within the last `window` seconds. A request from exactly `window` seconds ago doesn\'t count any more. Refused ones don\'t count at all. The times never get smaller.',
      headers: ['std::collections::VecDeque'],
      write: 'fn limiter(max: usize, window: u64) -> impl FnMut(u64) -> bool {\n    let mut times = VecDeque::new();\n    move |now| {\n        while times.front().is_some_and(|old| now - old >= window) {\n            times.pop_front();\n        }\n        if times.len() < max {\n            times.push_back(now);\n            return true;\n        }\n        false\n    }\n}',
      main: 'let mut allow = limiter(2, 10);\nfor time in [0, 1, 2, 10, 10, 11] {\n    print!("{time}:{} ", allow(time));\n}\nprintln!();',
      hint: 'Keep the times of the allowed ones in a `VecDeque`. First throw out the old ones at the front, and then count.',
      shows: '0:true 1:true 2:false 10:true 10:false 11:true',
      tests: [after('let mut a = limiter(0, 5)', '()', '!a(1)'), after('let mut a = limiter(1, 5)', '{ a(1); a(2); }', 'a(6) && !a(10) && a(11)')],
    }),
    fnTask('expert', 'Both in one', {
      prompt: 'Write `compose(f: impl Fn(i32) -> i32, g: impl Fn(i32) -> i32) -> impl Fn(i32) -> i32`, which gives a new function: first `f`, then `g`. And `repeat(f: impl Fn(i32) -> i32, n: usize) -> impl Fn(i32) -> i32`, which uses `f` `n` times.',
      write: 'fn compose(f: impl Fn(i32) -> i32, g: impl Fn(i32) -> i32) -> impl Fn(i32) -> i32 {\n    move |x| g(f(x))\n}\n\nfn repeat(f: impl Fn(i32) -> i32, n: usize) -> impl Fn(i32) -> i32 {\n    move |x| {\n        let mut value = x;\n        for _ in 0..n {\n            value = f(value);\n        }\n        value\n    }\n}',
      main: 'let add_then_double = compose(|x| x + 1, |x| x * 2);\nprintln!("{} {}", add_then_double(5), repeat(|x| x * 2, 10)(1));\nprintln!("{}", repeat(add_then_double, 2)(0));',
      hint: 'The new closure must own both functions: `move |x| g(f(x))`.',
      shows: '12 1024\n6',
      calls: [['repeat(|x| x + 1, 0)(7)', 7], ['compose(|x| -x, |x| x - 1)(3)', -4]],
    }),
    fnTask('expert', 'A little machine', {
      prompt: 'Write `parser(commands: &str) -> Option<impl FnMut(i32) -> i32>`. The text has commands separated by spaces: `add 5`, `mul 2`, or `sum`, which gives the total of everything that has come to this place so far (including now). If something isn\'t understood, it is `None`. The closure sends a number through all commands. It must own everything, so that the text may be gone.',
      write: '#[derive(Clone)]\nenum Command {\n    Add(i32),\n    Mul(i32),\n    Sum(i32),\n}\n\nfn parser(commands: &str) -> Option<impl FnMut(i32) -> i32 + use<>> {\n    let mut list = Vec::new();\n    let mut words = commands.split_whitespace();\n    while let Some(word) = words.next() {\n        list.push(match word {\n            "add" => Command::Add(words.next()?.parse().ok()?),\n            "mul" => Command::Mul(words.next()?.parse().ok()?),\n            "sum" => Command::Sum(0),\n            _ => return None,\n        });\n    }\n    Some(move |n| {\n        let mut value = n;\n        for command in &mut list {\n            match command {\n                Command::Add(x) => value += *x,\n                Command::Mul(x) => value *= *x,\n                Command::Sum(total) => {\n                    *total += value;\n                    value = *total;\n                }\n            }\n        }\n        value\n    })\n}',
      main: 'let mut run = parser("add 1 mul 2 sum").unwrap();\nprintln!("{} {} {}", run(1), run(2), run(0));\nprintln!("{} {}", parser("add x").is_none(), parser("jump").is_none());',
      hint: 'First turn the text into a `Vec` of an enum. `Sum(i32)` carries its total. The closure owns the list, and goes through `&mut list`. `words.next()?` gives the number that belongs to a command.',
      shows: '4 10 12\ntrue true',
      calls: [['parser("").unwrap()(7)', 7], ['parser("add").is_none()', true], ['parser("mul -1 add 3").unwrap()(5)', -2]],
    }),
  ],
  questions: [
    mc('A closure only reads a variable. How does it take it along?', ['As a reference', 'As a copy of everything', 'It moves it in', 'It can\'t'], 0, 'The gentlest way that is enough.'),
    mc('Why must it be `let mut click = || count += 1;`?', ['Calling it changes something', 'All closures need mut', 'Because of the +=1', 'It needn\'t be'], 0, 'The closure holds a `&mut` to `count`.', fails('E0596', 'let mut count = 0;\nlet click = || count += 1;\nclick();')),
    mc('What does `move` do?', ['The closure owns what it uses', 'The closure is moved to the end', 'It makes it faster', 'It deletes the variables'], 0, 'Needed if it lives longer than the variables around it.'),
    mc('What does this show?\n```\nlet mut n = 1;\nlet mut f = move || { n += 1; n };\nf();\nprintln!("{} {n}", f());\n```', ['3 1', '3 3', '2 1', '1 1'], 0, 'The closure has a copy of its own of the number.', gives('3 1', 'let mut n = 1;\nlet mut f = move || { n += 1; n };\nf();\nprintln!("{} {n}", f());')),
    mc('After `let hello = move || println!("{name}");` with a `String`: can you still use `name`?', ['No, it belongs to the closure now', 'Yes, always', 'Only after hello()', 'Only with &name'], 0, 'Make a `clone()` before, if you need it.', fails('E0382', 'let name = String::from("a");\nlet hello = move || println!("{name}");\nprintln!("{name}");')),
    mc('Two closures come from two calls of `counter()`. Do they share their number?', ['No, each has its own', 'Yes', 'Only if they are mut', 'Only the first one counts'], 0, 'Each call makes a new variable.'),
    mc('What does `return` do in a closure?', ['It leaves only the closure', 'It ends the program', 'It leaves the function around it', 'It isn\'t allowed'], 0, 'The function around it goes on.', gives('1 2', 'let f = |x: i32| {\n    if x > 0 {\n        return 1;\n    }\n    0\n};\nprintln!("{} 2", f(5));')),
    mc('What is the return type of a function that gives back a closure?', ['impl Fn(i32) -> i32', 'Closure', '|i32| -> i32', 'fn'], 0, 'Every closure has a type of its own that can\'t be written, so you say what it can do.'),
    qShort('Which word makes a closure own the variables it uses?', 'move', '`move |x| x + n`'),
  ],
})
