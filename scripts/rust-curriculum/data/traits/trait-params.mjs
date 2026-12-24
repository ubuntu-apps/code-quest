// Traits and generics: Functions for everything that can …. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'trait_params',
  title: 'Functions for everything that can …',
  paragraphs: [
    'Here traits show their real strength. A function can say: "I don\'t care **what** you are, as long as you **can** do this."',
    fnExample(rust`trait Sound {
    fn sound(&self) -> String;
}

struct Duck;

struct Bell;

impl Sound for Duck {
    fn sound(&self) -> String {
        "Quack".to_string()
    }
}

impl Sound for Bell {
    fn sound(&self) -> String {
        "Ding".to_string()
    }
}

fn three_times(thing: &impl Sound) -> String {
    let s = thing.sound();
    format!("{s} {s} {s}")
}`, rust`println!("{}", three_times(&Duck));
println!("{}", three_times(&Bell));`),
    '`&impl Sound` means: a reference to anything that has the trait `Sound`. In the function, you may use exactly the methods of this trait, and nothing else.',
    'If somebody writes a new type tomorrow, and gives it the trait, your function works with it, too, without a change.',
    '`fn show(x: impl Display)` takes everything that can be shown with `{}`: numbers, texts, your own types. If two abilities are needed, use a plus: `impl Display + Clone`.',
    `There is a second way to write it, with a name for the type. Both mean the same here:\n\n${fnExample(rust`use std::fmt::Display;

fn show<T: Display>(x: T) {
    println!("<{x}>");
}`, rust`show(5);
show("five");
show('5');`)}`,
    '`<T: Display>` reads: "for any type `T` that has `Display`". You will learn more about it in the next lesson.',
    'A function can also give back `impl Trait`: "you get something with this ability, and needn\'t know the exact type". That is often used with iterators: `fn evens() -> impl Iterator<Item = i32>`.',
  ],
  sandboxCode: fnProgram(rust`use std::fmt::Display;

fn frame(x: impl Display) -> String {
    let text = x.to_string();
    let line = "-".repeat(text.chars().count());
    format!("{line}\n{text}\n{line}")
}`, rust`println!("{}", frame("Hello"));
println!("{}", frame(3.14159));`),
  sandboxSnippets: [
    snippet('Not able to', fnProgram(rust`// Shows an error: a Stone can't be shown with {}.
use std::fmt::Display;

struct Stone;

fn show(x: impl Display) {
    println!("{x}");
}`, 'show(Stone);')),
    snippet('Something iterable', fnProgram(rust`fn evens(limit: u32) -> impl Iterator<Item = u32> {
    (0..limit).filter(|n| n % 2 == 0)
}`, rust`for n in evens(10) {
    print!("{n} ");
}
println!();`)),
  ],
  readMore: BOOK('ch10-02-traits', 'The Rust Book: Traits as Parameters'),
  challenges: [
    fnTask('easy', 'Loud for everybody', {
      prompt: 'Write `loud(x: impl Display) -> String`, which gives whatever `{}` shows with a `!` behind it. It works for numbers and texts.',
      headers: ['std::fmt::Display'],
      write: 'fn loud(x: impl Display) -> String {\n    format!("{x}!")\n}',
      main: 'println!("{} {} {}", loud("hey"), loud(42), loud(\'c\'));',
      hint: '`format!("{x}!")`',
      shows: 'hey! 42! c!',
      calls: [['loud(1.5)', '"1.5!"'], ['loud(String::new())', '"!"']],
    }),
    fnTask('easy', 'The larger area', {
      prompt: 'Write `larger(a: &impl Area, b: &impl Area) -> f64`, which gives the larger of both areas. The two may be of different types.',
      above: 'trait Area {\n    fn area(&self) -> f64;\n}\n\nstruct Square(f64);\n\nstruct Rect(f64, f64);\n\nimpl Area for Square {\n    fn area(&self) -> f64 {\n        self.0 * self.0\n    }\n}\n\nimpl Area for Rect {\n    fn area(&self) -> f64 {\n        self.0 * self.1\n    }\n}',
      write: 'fn larger(a: &impl Area, b: &impl Area) -> f64 {\n    a.area().max(b.area())\n}',
      main: 'println!("{}", larger(&Square(3.0), &Rect(2.0, 5.0)));',
      hint: '`a.area().max(b.area())`',
      shows: '10',
      calls: [['larger(&Square(2.0), &Square(1.0))', '4.0'], ['larger(&Rect(1.0, 1.0), &Square(0.5))', '1.0']],
    }),
    fnTask('easy', 'With a T', {
      prompt: 'Write `twice<T: Display>(x: T) -> String`, with a name for the type, which shows a value twice with a space in between: `7 7`.',
      headers: ['std::fmt::Display'],
      write: 'fn twice<T: Display>(x: T) -> String {\n    format!("{x} {x}")\n}',
      main: 'println!("{} {}", twice(7), twice("ha"));',
      hint: '`fn twice<T: Display>(x: T) -> String`',
      shows: '7 7 ha ha',
      calls: [['twice(true)', '"true true"']],
      tests: [['Has a type parameter', matches('fn\\s+twice\\s*<')]],
    }),
    fnTask('medium', 'A race', {
      prompt: 'Write `race(a: &mut impl Runner, b: &mut impl Runner, goal: u32) -> String`. In each round, both do one step, `a` first. Who reaches the goal first? The answer is the `name()` of the winner. If both arrive in the same round, it is `draw`.',
      above: 'trait Runner {\n    fn name(&self) -> String;\n    fn step(&mut self) -> u32;\n}\n\nstruct Hare {\n    round: u32,\n}\n\nstruct Tortoise;\n\nimpl Runner for Hare {\n    fn name(&self) -> String {\n        "hare".to_string()\n    }\n\n    // Runs fast, and sleeps from the third round on\n    fn step(&mut self) -> u32 {\n        self.round += 1;\n        if self.round <= 2 { 10 } else { 0 }\n    }\n}\n\nimpl Runner for Tortoise {\n    fn name(&self) -> String {\n        "tortoise".to_string()\n    }\n\n    fn step(&mut self) -> u32 {\n        1\n    }\n}',
      write: 'fn race(a: &mut impl Runner, b: &mut impl Runner, goal: u32) -> String {\n    let (mut way_a, mut way_b) = (0, 0);\n    loop {\n        way_a += a.step();\n        way_b += b.step();\n        match (way_a >= goal, way_b >= goal) {\n            (true, true) => return "draw".to_string(),\n            (true, false) => return a.name(),\n            (false, true) => return b.name(),\n            (false, false) => {}\n        }\n    }\n}',
      main: 'println!("{}", race(&mut Hare { round: 0 }, &mut Tortoise, 15));\nprintln!("{}", race(&mut Hare { round: 0 }, &mut Tortoise, 30));',
      hint: 'Two sums, and a `loop`. After each round, match on the pair `(way_a >= goal, way_b >= goal)`.',
      shows: 'hare\ntortoise',
      calls: [['race(&mut Tortoise, &mut Tortoise, 5)', '"draw"'], ['race(&mut Tortoise, &mut Hare { round: 0 }, 1)', '"draw"'], ['race(&mut Tortoise, &mut Hare { round: 0 }, 2)', '"hare"']],
    }),
    fnTask('medium', 'All in one line', {
      prompt: 'Write `join(items: &[impl Display], sign: &str) -> String`, which joins the values of any list with a sign in between: `1-2-3`.',
      headers: ['std::fmt::Display'],
      write: 'fn join(items: &[impl Display], sign: &str) -> String {\n    let mut text = String::new();\n    for (i, item) in items.iter().enumerate() {\n        if i > 0 {\n            text.push_str(sign);\n        }\n        text.push_str(&item.to_string());\n    }\n    text\n}',
      main: 'println!("{} {}", join(&[1, 2, 3], "-"), join(&["a", "b"], ", "));',
      hint: 'Every value with `Display` has `to_string()`.',
      shows: '1-2-3 a, b',
      calls: [['join(&[1.5], "-")', '"1.5"'], ["join(&Vec::<char>::new(), \"-\")", '""']],
    }),
    fnTask('medium', 'Two abilities at once', {
      prompt: 'Write `report(x: impl Display + Debug) -> String`, which shows a value in both ways: `hi is "hi"`.',
      headers: ['std::fmt::{Debug, Display}'],
      write: 'fn report(x: impl Display + Debug) -> String {\n    format!("{x} is {x:?}")\n}',
      main: 'println!("{}", report("hi"));\nprintln!("{}", report(5));\nprintln!("{}", report(\'c\'));',
      hint: 'With a plus: `impl Display + Debug`.',
      shows: "hi is \"hi\"\n5 is 5\nc is 'c'",
      calls: [['report(2.0)', '"2 is 2.0"']],
    }),
    fnTask('hard', 'The function gives an ability', {
      prompt: 'Write `squares(limit: u32) -> impl Iterator<Item = u32>`, which gives all square numbers below the limit: 0, 1, 4, 9 … And `total(numbers: impl Iterator<Item = u32>) -> u32`, which adds up whatever iterator it gets. Don\'t make a list.',
      write: 'fn squares(limit: u32) -> impl Iterator<Item = u32> {\n    (0..).map(|n| n * n).take_while(move |square| *square < limit)\n}\n\nfn total(numbers: impl Iterator<Item = u32>) -> u32 {\n    let mut sum = 0;\n    for n in numbers {\n        sum += n;\n    }\n    sum\n}',
      main: 'for n in squares(30) {\n    println!("{n}");\n}\nprintln!("{} {}", total(squares(30)), total(1..=10));',
      hint: '`(0..).map(|n| n * n)` never ends. `.take_while(move |square| *square < limit)` stops it. The `move` takes `limit` along.',
      shows: '0\n1\n4\n9\n16\n25\n55 55',
      calls: [['squares(0).count()', 0], ['squares(17).last()', 'Some(16)'], ['total([5, 6].into_iter())', 11]],
      tests: [['Makes no list', matches('^(?![\\s\\S]*(Vec|vec!|collect))')]],
    }),
    fnTask('hard', 'Where shall it go?', {
      prompt: 'Write the trait `Output` with `line(&mut self, text: &str)`. `Screen` shows each line. `Memory { lines: Vec<String> }` keeps them. `Quiet` ignores them. Then `countdown(from: u32, out: &mut impl Output)`, which writes `3`, `2`, `1`, `Go!`. So a function can be tested without a screen.',
      write: 'trait Output {\n    fn line(&mut self, text: &str);\n}\n\nstruct Screen;\n\nstruct Memory {\n    lines: Vec<String>,\n}\n\nstruct Quiet;\n\nimpl Output for Screen {\n    fn line(&mut self, text: &str) {\n        println!("{text}");\n    }\n}\n\nimpl Output for Memory {\n    fn line(&mut self, text: &str) {\n        self.lines.push(text.to_string());\n    }\n}\n\nimpl Output for Quiet {\n    fn line(&mut self, _text: &str) {}\n}\n\nfn countdown(from: u32, out: &mut impl Output) {\n    for n in (1..=from).rev() {\n        out.line(&n.to_string());\n    }\n    out.line("Go!");\n}',
      main: 'countdown(2, &mut Screen);\ncountdown(9, &mut Quiet);\nlet mut memory = Memory { lines: vec![] };\ncountdown(3, &mut memory);\nprintln!("{:?}", memory.lines);',
      hint: 'The function only knows `out.line(…)`. What happens with it is decided by the type.',
      shows: '2\n1\nGo!\n["3", "2", "1", "Go!"]',
      tests: [after('let mut m = Memory { lines: vec![] }', 'countdown(0, &mut m)', 'm.lines == ["Go!"]'), ['countdown doesn\'t show anything itself', matches('^(?![\\s\\S]*fn\\s+countdown[^}]*println!)')]],
    }),
    fnTask('expert', 'One game, all players', {
      prompt: 'In the first lesson, you needed two functions for two kinds of players. Now one is enough. Write `tries(player: &mut impl Player, secret: i32) -> i32`, which counts the guesses, but stops after 1,000 with the result 1,000. And write a new player, `Careful::new(step: i32)`: it begins with `step`, goes up in steps of that size while it is too low, and after the first "too high" goes down one by one.',
      above: 'trait Player {\n    fn guess(&mut self) -> i32;\n    fn hear(&mut self, too_low: bool);\n}\n\nstruct Counter(i32);\n\nimpl Player for Counter {\n    fn guess(&mut self) -> i32 {\n        self.0\n    }\n\n    fn hear(&mut self, _too_low: bool) {\n        self.0 += 1;\n    }\n}\n\nstruct Stubborn;\n\nimpl Player for Stubborn {\n    fn guess(&mut self) -> i32 {\n        7\n    }\n\n    fn hear(&mut self, _too_low: bool) {}\n}',
      write: 'fn tries(player: &mut impl Player, secret: i32) -> i32 {\n    for count in 1..1000 {\n        let guess = player.guess();\n        if guess == secret {\n            return count;\n        }\n        player.hear(guess < secret);\n    }\n    1000\n}\n\nstruct Careful {\n    step: i32,\n    now: i32,\n    down: bool,\n}\n\nimpl Careful {\n    fn new(step: i32) -> Self {\n        Self { step, now: step, down: false }\n    }\n}\n\nimpl Player for Careful {\n    fn guess(&mut self) -> i32 {\n        self.now\n    }\n\n    fn hear(&mut self, too_low: bool) {\n        if !too_low {\n            self.down = true;\n        }\n        self.now += if self.down { -1 } else { self.step };\n    }\n}',
      main: 'println!("{}", tries(&mut Counter(1), 25));\nprintln!("{}", tries(&mut Careful::new(10), 25));\nprintln!("{} {}", tries(&mut Stubborn, 7), tries(&mut Stubborn, 8));',
      hint: 'The careful one guesses 10, 20, 30, 29, 28 … So it needs three things to remember: the step, the last number, and whether it is on its way down.',
      shows: '25\n8\n1 1000',
      calls: [['tries(&mut Careful::new(10), 10)', 1], ['tries(&mut Careful::new(10), 1)', 10], ['tries(&mut Careful::new(5), 15)', 3]],
    }),
    fnTask('expert', 'Read from anywhere', {
      prompt: 'Rust has a trait for everything that can be read line by line: `BufRead`. Write `sum_all(input: impl BufRead) -> Result<i32, String>`, which adds one number from each line. Empty lines are skipped. The first wrong line gives `line 2: x isn\'t a number`. `main` uses it with the real input, and the tests with a text: `"1\\n2".as_bytes()`.',
      headers: ['std::io::{self, BufRead}'],
      write: 'fn sum_all(input: impl BufRead) -> Result<i32, String> {\n    let mut sum = 0;\n    for (i, line) in input.lines().enumerate() {\n        let line = line.map_err(|e| e.to_string())?;\n        let line = line.trim();\n        if line.is_empty() {\n            continue;\n        }\n        let n: i32 = line.parse().map_err(|_| format!("line {}: {line} isn\'t a number", i + 1))?;\n        sum += n;\n    }\n    Ok(sum)\n}',
      main: 'println!("{:?}", sum_all(io::stdin().lock()));\nprintln!("{:?}", sum_all("1\\nx\\n".as_bytes()));',
      hint: '`input.lines()` works as you know it from `stdin`. Each line is a `Result`, because reading can fail as well.',
      input: '4\n\n5\n',
      shows: 'Ok(9)\nErr("line 2: x isn\'t a number")',
      again: { input: '-1\n', shows: 'Ok(-1)\nErr("line 2: x isn\'t a number")' },
      calls: [['sum_all("".as_bytes())', 'Ok(0)'], ['sum_all("\\n\\n7 x".as_bytes())', 'Err("line 3: 7 x isn\'t a number".to_string())']],
    }),
  ],
  questions: [
    mc('What does the parameter `x: &impl Sound` accept?', ['A reference to anything that has the trait Sound', 'Only the type Sound', 'Only structs', 'Everything'], 0, 'It is about what it can do, and not what it is.'),
    mc('What may you do with `x` in this function?', ['Use the methods of the trait', 'Read all fields', 'Everything', 'Nothing'], 0, 'Nothing else is known about it.', fnFails('E0609', 'trait T {}\n\nstruct S {\n    n: i32,\n}\n\nimpl T for S {}\n\nfn f(x: &impl T) -> i32 {\n    x.n\n}', 'f(&S { n: 1 });')),
    mc('What does `fn show<T: Display>(x: T)` mean?', ['T can be any type that has Display', 'T is called Display', 'x is a text', 'show is a trait'], 0, 'The same as `fn show(x: impl Display)`.', fnGives('5', 'fn show<T: std::fmt::Display>(x: T) {\n    println!("{x}");\n}', 'show(5);')),
    mc('How do you ask for two abilities?', ['impl Display + Clone', 'impl Display, Clone', 'impl Display and Clone', 'Two parameters'], 0, 'With a plus.'),
    mc('What does a function with `-> impl Iterator<Item = i32>` give back?', ['Something that can be looped over and gives i32', 'A list of i32', 'One i32', 'A trait'], 0, 'You needn\'t know the exact type.', fnGives('0 1 2', 'fn f() -> impl Iterator<Item = i32> {\n    0..3\n}', 'for n in f() {\n    print!("{n} ");\n}')),
    mc('Somebody writes a new type with the trait `Area`. What must you change in `fn larger(a: &impl Area, …)`?', ['Nothing', 'The name of the type must be added', 'The return type', 'It must be written again'], 0, 'That is the strength of traits.'),
    mc('What is good about `countdown(from, out: &mut impl Output)`, instead of `println!`?', ['The caller decides where the text goes, for example in a test', 'It is shorter', 'It is faster', 'println! is forbidden'], 0, 'So you can check what it writes.'),
    mc('What is wrong with `fn f(x: Display)`?', ['Display is a trait and not a type: write impl Display', 'Nothing', 'x must be a number', 'Display needs a semicolon'], 0, 'Rust tells you that `dyn` or `impl` is missing.', fnFails('E0782', 'fn f(x: std::fmt::Display) {}', '')),
    qShort('Which word stands before the name of a trait in a parameter: `x: … Display`?', 'impl', '`x: impl Display`'),
  ],
})
