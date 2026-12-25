// Closures, iterators and tests: Functions in lists and maps. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, example, fails, fnExample, fnFails, fnProgram, fnTask, inMain, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'closure_values',
  title: 'Functions in lists and maps',
  paragraphs: [
    'A closure is a value like any other. You can put it into a struct, a list or a map, and call it later. That is how buttons, menus and plug-ins work.',
    'But every closure has a **type of its own**, even if two look exactly alike. So a list needs boxes, as you know them from traits: `Box<dyn Fn(i32) -> i32>`.',
    example(rust`let factor = 3;
let steps: Vec<Box<dyn Fn(i32) -> i32>> = vec![Box::new(|n| n + 1), Box::new(move |n| n * factor), Box::new(|n| n - 2)];
let mut n = 5;
for step in &steps {
    n = step(n);
}
println!("{n}");`),
    'If a closure takes **nothing** along, there is something simpler: a function pointer, `fn(i32) -> i32`, with a small f. It fits normal functions as well, and needs no box:',
    example(rust`let table: [(&str, fn(f64, f64) -> f64); 3] = [("+", |a, b| a + b), ("*", |a, b| a * b), ("max", f64::max)];
for (name, f) in table {
    println!("{name}: {}", f(2.0, 5.0));
}`),
    'In a `HashMap<String, Box<dyn Fn(…)>>`, you find a function by its name. So a new command is one line, and there is no `match` that gets longer and longer.',
    `If a closure is in a field, put brackets around it when calling. Otherwise Rust looks for a method with that name:\n\n${fnExample(rust`struct Button {
    label: String,
    on_click: Box<dyn Fn() -> String>,
}`, rust`let button = Button { label: "OK".to_string(), on_click: Box::new(|| "saved".to_string()) };
println!("{}: {}", button.label, (button.on_click)());`)}`,
    'A long type is easier to read with a name: `type Action = Box<dyn Fn(i32) -> i32>;`.',
  ],
  sandboxCode: fnProgram(rust`use std::collections::BTreeMap;

type Command = Box<dyn Fn(&str) -> String>;`, rust`let mut commands: BTreeMap<&str, Command> = BTreeMap::new();
commands.insert("shout", Box::new(|text| text.to_uppercase()));
commands.insert("reverse", Box::new(|text| text.chars().rev().collect()));
commands.insert("count", Box::new(|text| text.chars().count().to_string()));

for name in ["reverse", "count", "dance"] {
    match commands.get(name) {
        Some(command) => println!("{name}: {}", command("crab")),
        None => println!("{name}: unknown"),
    }
}`),
  sandboxSnippets: [
    snippet('Two types', program(rust`// Shows an error: the two closures take something along, so they have different types.
let (a, b) = (1, 2);
let list = vec![|n: i32| n + a, |n: i32| n + b];
println!("{}", list.len());`)),
    snippet('No method', fnProgram(rust`// Shows an error: run is a field, so write (task.run)().
struct Task {
    run: fn() -> i32,
}`, 'let task = Task { run: || 5 };\nprintln!("{}", task.run());')),
  ],
  readMore: BOOK('ch20-04-advanced-functions-and-closures', 'The Rust Book: Advanced Functions and Closures'),
  challenges: [
    fnTask('easy', 'All steps in a row', {
      prompt: 'Write `run(steps: &[Box<dyn Fn(i32) -> i32>], start: i32) -> i32`, which sends a number through all functions.',
      write: 'fn run(steps: &[Box<dyn Fn(i32) -> i32>], start: i32) -> i32 {\n    let mut n = start;\n    for step in steps {\n        n = step(n);\n    }\n    n\n}',
      main: 'println!("{}", run(&[Box::new(|n| n + 1), Box::new(|n| n * 10)], 4));',
      hint: 'You can call `step(n)` directly.',
      shows: '50',
      calls: [['run(&[], 3)', 3], ['run(&[Box::new(|n| -n)], 3)', -3]],
    }),
    inMain('easy', 'Into the list', {
      prompt: 'Add a third function to the list, which turns a text into capital letters.',
      starter: 'let tools: Vec<Box<dyn Fn(&str) -> String>> = vec![\n    Box::new(|text| text.trim().to_string()),\n    Box::new(|text| text.replace(\' \', "_")),\n];\nlet mut text = "  big blue sea ".to_string();\nfor tool in &tools {\n    text = tool(&text);\n}\nprintln!("{text}");',
      answer: 'let tools: Vec<Box<dyn Fn(&str) -> String>> = vec![\n    Box::new(|text| text.trim().to_string()),\n    Box::new(|text| text.replace(\' \', "_")),\n    Box::new(|text| text.to_uppercase()),\n];\nlet mut text = "  big blue sea ".to_string();\nfor tool in &tools {\n    text = tool(&text);\n}\nprintln!("{text}");',
      hint: '`Box::new(|text| text.to_uppercase()),`',
      shows: 'BIG_BLUE_SEA',
      again: { swap: [['  big blue sea ', ' a b']], shows: 'A_B' },
    }),
    fnTask('easy', 'A table of functions', {
      prompt: 'Write `table(f: fn(i32) -> i32, from: i32, to: i32) -> Vec<(i32, i32)>`, which gives all pairs of `x` and `f(x)`, including `to`.',
      write: 'fn table(f: fn(i32) -> i32, from: i32, to: i32) -> Vec<(i32, i32)> {\n    let mut rows = Vec::new();\n    for x in from..=to {\n        rows.push((x, f(x)));\n    }\n    rows\n}',
      main: 'println!("{:?}", table(|x| x * x, 1, 3));\nprintln!("{:?}", table(i32::abs, -1, 0));',
      hint: '`fn(i32) -> i32` with a small f is a function pointer. Closures that take nothing along fit, too.',
      shows: '[(1, 1), (2, 4), (3, 9)]\n[(-1, 1), (0, 0)]',
      calls: [['table(|x| x, 5, 4).len()', 0]],
    }),
    fnTask('medium', 'A calculator without a match', {
      prompt: 'Write `operations() -> HashMap<&\'static str, fn(i32, i32) -> i32>` with `+`, `-`, `*` and `max`, and `calculate(a: i32, name: &str, b: i32) -> Option<i32>`, which uses it.',
      headers: ['std::collections::HashMap'],
      write: 'fn operations() -> HashMap<&\'static str, fn(i32, i32) -> i32> {\n    let mut map: HashMap<&\'static str, fn(i32, i32) -> i32> = HashMap::new();\n    map.insert("+", |a, b| a + b);\n    map.insert("-", |a, b| a - b);\n    map.insert("*", |a, b| a * b);\n    map.insert("max", |a, b| a.max(b));\n    map\n}\n\nfn calculate(a: i32, name: &str, b: i32) -> Option<i32> {\n    let f = *operations().get(name)?;\n    Some(f(a, b))\n}',
      main: 'println!("{:?} {:?} {:?}", calculate(3, "*", 4), calculate(3, "max", 4), calculate(3, "?", 4));',
      hint: 'Write the type of the map at `let`, so that all closures become function pointers. `operations().get(name)?` gives a reference to the function.',
      shows: 'Some(12) Some(4) None',
      calls: [['calculate(3, "-", 4)', 'Some(-1)'], ['calculate(3, "+", 4)', 'Some(7)'], ['operations().len()', 4]],
    }),
    fnTask('medium', 'Buttons', {
      prompt: 'Write `Menu` with `new() -> Self`, `add(&mut self, label: &str, action: Box<dyn Fn() -> String>)` and `press(&self, label: &str) -> String`, which gives the result of the action, or `no button Quit`.',
      write: 'struct Menu {\n    buttons: Vec<(String, Box<dyn Fn() -> String>)>,\n}\n\nimpl Menu {\n    fn new() -> Self {\n        Self { buttons: Vec::new() }\n    }\n\n    fn add(&mut self, label: &str, action: Box<dyn Fn() -> String>) {\n        self.buttons.push((label.to_string(), action));\n    }\n\n    fn press(&self, label: &str) -> String {\n        for (name, action) in &self.buttons {\n            if name == label {\n                return action();\n            }\n        }\n        format!("no button {label}")\n    }\n}',
      main: 'let mut menu = Menu::new();\nlet player = "Ana".to_string();\nmenu.add("Start", Box::new(move || format!("Go, {player}!")));\nmenu.add("Help", Box::new(|| "Ask a crab".to_string()));\nprintln!("{}\\n{}\\n{}", menu.press("Start"), menu.press("Help"), menu.press("Quit"));',
      hint: 'A list of pairs, each with a label and a box, is enough. A `HashMap` works as well.',
      shows: 'Go, Ana!\nAsk a crab\nno button Quit',
      tests: [after('let mut m = Menu::new()', 'm.add("x", Box::new(|| "y".to_string()))', 'm.press("x") == "y" && m.press("x") == "y"')],
    }),
    fnTask('medium', 'Everybody gets told', {
      prompt: 'Write `Bell` with `new() -> Self`, `listen(&mut self, f: impl Fn(u32) -> String + \'static)`, which adds a listener, and `ring(&self, hour: u32) -> Vec<String>`, which calls all listeners in their order. The caller shouldn\'t have to write `Box::new`.',
      write: 'struct Bell {\n    listeners: Vec<Box<dyn Fn(u32) -> String>>,\n}\n\nimpl Bell {\n    fn new() -> Self {\n        Self { listeners: Vec::new() }\n    }\n\n    fn listen(&mut self, f: impl Fn(u32) -> String + \'static) {\n        self.listeners.push(Box::new(f));\n    }\n\n    fn ring(&self, hour: u32) -> Vec<String> {\n        self.listeners.iter().map(|f| f(hour)).collect()\n    }\n}',
      main: 'let mut bell = Bell::new();\nbell.listen(|hour| format!("{hour} o\'clock"));\nbell.listen(|hour| "ding ".repeat(hour as usize).trim_end().to_string());\nprintln!("{:?}", bell.ring(3));',
      hint: 'Put it into the box inside of `listen`: `self.listeners.push(Box::new(f));`. The `\'static` says that the closure owns everything it takes along.',
      shows: '["3 o\'clock", "ding ding ding"]',
      calls: [['Bell::new().ring(1).len()', 0]],
    }),
    fnTask('hard', 'A chain that is built', {
      prompt: 'Write `Pipeline<T>` with `new() -> Self`, `then(self, step: impl Fn(T) -> T + \'static) -> Self`, which adds a step and gives the pipeline back, and `run(&self, value: T) -> T`. So it can be written as a chain. For the box, you need `T: \'static`.',
      write: 'struct Pipeline<T> {\n    steps: Vec<Box<dyn Fn(T) -> T>>,\n}\n\nimpl<T: \'static> Pipeline<T> {\n    fn new() -> Self {\n        Self { steps: Vec::new() }\n    }\n\n    fn then(mut self, step: impl Fn(T) -> T + \'static) -> Self {\n        self.steps.push(Box::new(step));\n        self\n    }\n\n    fn run(&self, value: T) -> T {\n        let mut value = value;\n        for step in &self.steps {\n            value = step(value);\n        }\n        value\n    }\n}',
      main: 'let price = Pipeline::new().then(|p| p + 5.0).then(|p| p * 1.2).then(f64::round);\nprintln!("{} {}", price.run(10.0), price.run(20.0));\nlet name = Pipeline::new().then(|t: String| t.trim().to_string()).then(|t| t.to_lowercase());\nprintln!("{:?}", name.run("  CRAB ".to_string()));',
      hint: '`then` takes `mut self`, pushes the box, and gives back `self`.',
      shows: '18 30\n"crab"',
      calls: [['Pipeline::new().run(7)', 7], ['Pipeline::new().then(|n: i32| n - 1).then(|n| n * 2).run(5)', 8]],
    }),
    fnTask('hard', 'Rules in a table', {
      prompt: 'The famous Fizz Buzz with any rules. Write `Rules` with `new() -> Self`, `add(self, word: &str, applies: impl Fn(u32) -> bool + \'static) -> Self` and `say(&self, n: u32) -> String`: the words of all rules that apply, one after the other, or the number if none does.',
      write: 'struct Rules {\n    rules: Vec<(String, Box<dyn Fn(u32) -> bool>)>,\n}\n\nimpl Rules {\n    fn new() -> Self {\n        Self { rules: Vec::new() }\n    }\n\n    fn add(mut self, word: &str, applies: impl Fn(u32) -> bool + \'static) -> Self {\n        self.rules.push((word.to_string(), Box::new(applies)));\n        self\n    }\n\n    fn say(&self, n: u32) -> String {\n        let mut text = String::new();\n        for (word, applies) in &self.rules {\n            if applies(n) {\n                text.push_str(word);\n            }\n        }\n        if text.is_empty() { n.to_string() } else { text }\n    }\n}',
      main: 'let rules = Rules::new().add("Fizz", |n| n % 3 == 0).add("Buzz", |n| n % 5 == 0).add("!", |n| n > 14);\nfor n in [2, 3, 5, 14, 15, 16] {\n    print!("{} ", rules.say(n));\n}\nprintln!();',
      hint: 'A list of pairs: a word, and a box with the condition.',
      shows: '2 Fizz Buzz 14 FizzBuzz! !',
      calls: [['Rules::new().say(7)', '"7"'], ['Rules::new().add("a", |_| true).add("b", |_| true).say(1)', '"ab"']],
    }),
    fnTask('expert', 'Commands with undo', {
      prompt: 'Write `History` with a number: `new(value: i32) -> Self`, `apply(&mut self, change: impl FnOnce(i32) -> i32, back: impl FnOnce(i32) -> i32 + \'static)`, which changes the value and remembers how to go back, `undo(&mut self) -> bool` and `value(&self) -> i32`. A `Box<dyn FnOnce(i32) -> i32>` can be called once: exactly right for an undo.',
      write: 'struct History {\n    value: i32,\n    back: Vec<Box<dyn FnOnce(i32) -> i32>>,\n}\n\nimpl History {\n    fn new(value: i32) -> Self {\n        Self { value, back: Vec::new() }\n    }\n\n    fn apply(&mut self, change: impl FnOnce(i32) -> i32, back: impl FnOnce(i32) -> i32 + \'static) {\n        self.value = change(self.value);\n        self.back.push(Box::new(back));\n    }\n\n    fn undo(&mut self) -> bool {\n        match self.back.pop() {\n            Some(back) => {\n                self.value = back(self.value);\n                true\n            }\n            None => false,\n        }\n    }\n\n    fn value(&self) -> i32 {\n        self.value\n    }\n}',
      main: 'let mut h = History::new(10);\nh.apply(|n| n + 5, |n| n - 5);\nlet old = h.value();\nh.apply(|_| 0, move |_| old);\nprintln!("{}", h.value());\nwhile h.undo() {\n    println!("{}", h.value());\n}',
      hint: '`pop()` gives you the box itself. So you own it, and may call it: `back(self.value)`.',
      shows: '0\n15\n10',
      tests: [after('let mut h = History::new(1)', 'h.apply(|n| n * 2, |n| n / 2)', 'h.value() == 2 && h.undo() && h.value() == 1 && !h.undo()')],
    }),
    fnTask('expert', 'A timetable', {
      prompt: 'Write `Clock` with `new() -> Self`, `at(&mut self, time: u32, action: impl FnMut(u32) -> Option<u32> + \'static)` and `run(&mut self, until: u32) -> Vec<u32>`. An action is called with the time at which it is due. If it gives `Some(n)`, it is called again after `n` (at least 1), and with `None`, it is finished. `run` does everything due up to and including `until`, in the order of the time (with the same time, whichever was planned first), and gives the times of all calls.',
      write: 'struct Clock {\n    plan: Vec<(u32, u32, Box<dyn FnMut(u32) -> Option<u32>>)>,\n    count: u32,\n}\n\nimpl Clock {\n    fn new() -> Self {\n        Self { plan: Vec::new(), count: 0 }\n    }\n\n    fn put(&mut self, time: u32, action: Box<dyn FnMut(u32) -> Option<u32>>) {\n        self.count += 1;\n        self.plan.push((time, self.count, action));\n    }\n\n    fn at(&mut self, time: u32, action: impl FnMut(u32) -> Option<u32> + \'static) {\n        self.put(time, Box::new(action));\n    }\n\n    fn run(&mut self, until: u32) -> Vec<u32> {\n        let mut times = Vec::new();\n        while let Some(i) = (0..self.plan.len()).min_by_key(|i| (self.plan[*i].0, self.plan[*i].1)) {\n            if self.plan[i].0 > until {\n                break;\n            }\n            let (time, _, mut action) = self.plan.swap_remove(i);\n            times.push(time);\n            if let Some(pause) = action(time) {\n                self.put(time + pause.max(1), action);\n            }\n        }\n        times\n    }\n}',
      main: 'let mut clock = Clock::new();\nclock.at(3, |time| {\n    println!("{time}: tea is ready");\n    None\n});\nlet mut left = 3;\nclock.at(1, move |time| {\n    println!("{time}: tick {left}");\n    left -= 1;\n    if left > 0 { Some(2) } else { None }\n});\nprintln!("{:?}", clock.run(3));\nprintln!("{:?}", clock.run(99));',
      hint: 'A list of `(time, number, box)`. Look for the smallest `(time, number)`, take it out with `swap_remove`, call it, and put it back in with a new time if it wants that.',
      shows: '1: tick 3\n3: tea is ready\n3: tick 2\n[1, 3, 3]\n5: tick 1\n[5]',
      calls: [['Clock::new().run(9).len()', 0]],
      tests: [after('let mut c = Clock::new()', 'c.at(0, |t| if t < 3 { Some(0) } else { None })', 'c.run(9) == [0, 1, 2, 3]')],
    }),
  ],
  questions: [
    mc('Why can\'t a `Vec` hold two closures that take something along directly?', ['Each closure has a type of its own', 'Closures have no size', 'A Vec takes only numbers', 'It can'], 0, 'In a `Box<dyn Fn(…)>`, they fit.', fails('E0308', 'let (a, b) = (1, 2);\nlet v = vec![|n: i32| n + a, |n: i32| n + b];')),
    mc('What is `fn(i32) -> i32` with a small f?', ['A function pointer', 'A trait', 'A closure with a memory', 'A typing mistake'], 0, 'It fits functions and closures that take nothing along.'),
    mc('Does this fit?\n```\nlet k = 2;\nlet f: fn(i32) -> i32 = |n| n * k;\n```', ['No, the closure takes k along', 'Yes', 'Only if k is mut', 'Only with a semicolon'], 0, 'A function pointer has no room for `k`.', fails('E0308', 'let k = 2;\nlet f: fn(i32) -> i32 = |n| n * k;')),
    mc('How do you call a closure in the field `run`?', ['(task.run)()', 'task.run()', 'task->run()', 'run(task)'], 0, 'Without the brackets, Rust looks for a method.', fnFails('E0599', 'struct T {\n    run: fn() -> i32,\n}', 'let t = T { run: || 5 };\nt.run();')),
    mc('What is good about a map from names to functions?', ['A new command is one more entry', 'It is always sorted', 'It needs no closures', 'It checks the commands'], 0, 'And no `match` gets longer and longer.'),
    mc('What does `type Action = Box<dyn Fn() -> String>;` do?', ['It gives a long type a short name', 'It makes a new struct', 'It calls the closure', 'It makes a list'], 0, 'After that, `Vec<Action>` is easy to read.'),
    mc('Why does `listen(f: impl Fn(u32) + \'static)` need the `\'static`?', ['The stored closure must not point to something that may be gone', 'So that it is faster', 'So that it is called only once', 'Because of the u32'], 0, 'With `move`, it owns everything it needs.'),
    mc('What fits best for an undo that is used exactly once?', ['Box<dyn FnOnce()>', 'fn()', 'Box<dyn Fn()>', 'String'], 0, 'It may use up what it has taken along.'),
    qShort('Fill the gap: `let list: Vec<Box<… Fn(i32) -> i32>> = vec![];`', 'dyn', 'As with every trait in a box.'),
  ],
})
