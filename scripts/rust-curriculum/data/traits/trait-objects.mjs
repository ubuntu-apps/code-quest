// Traits and generics: Different things in one list. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnProgram, fnTask, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'trait_objects',
  title: 'Different things in one list',
  paragraphs: [
    'You have circles and squares, and both have the trait `Shape`. Now you want all of them in **one** list. But a `Vec` holds only one type! What now?',
    '`Box<dyn Shape>` means: "a box with something in it that has the trait `Shape`". Boxes all have the same size, no matter what is in them:',
    fnExample(rust`trait Shape {
    fn area(&self) -> f64;
}

struct Square(f64);

struct Rect(f64, f64);

impl Shape for Square {
    fn area(&self) -> f64 {
        self.0 * self.0
    }
}

impl Shape for Rect {
    fn area(&self) -> f64 {
        self.0 * self.1
    }
}`, rust`let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Square(2.0)), Box::new(Rect(3.0, 1.5))];
for shape in &shapes {
    println!("{}", shape.area());
}`),
    '`dyn` comes from "dynamic": which `area` is called is only decided while the program is running.',
    '`Box::new(x)` puts the value on the heap, and the box owns it. If the box goes, the value goes. So it is just as safe as everything else.',
    `Instead of a box, a reference is possible, too: \`&dyn Shape\`. That is good for parameters.`,
    '**Which one do I take?**',
    '| | When |\n| --- | --- |\n| `impl Trait`, `<T: Trait>` | One type at a time, very fast |\n| `Box<dyn Trait>` | Mixed in a list, or the type is chosen while running |\n| `enum` | You know all kinds, and there won\'t be new ones |',
    'You have seen it before: `Box<dyn Error>` was some kind of error. Now you know what it means.',
    'Not every trait can be used like that. Methods that give back `Self` or have placeholders of their own don\'t fit into a `dyn`.',
  ],
  sandboxCode: fnProgram(rust`trait Animal {
    fn name(&self) -> String;
    fn sound(&self) -> String;
}

struct Dog;

struct Parrot {
    words: Vec<String>,
}

impl Animal for Dog {
    fn name(&self) -> String {
        "dog".to_string()
    }
    fn sound(&self) -> String {
        "woof".to_string()
    }
}

impl Animal for Parrot {
    fn name(&self) -> String {
        "parrot".to_string()
    }
    fn sound(&self) -> String {
        self.words.join(" ")
    }
}`, rust`let mut zoo: Vec<Box<dyn Animal>> = Vec::new();
zoo.push(Box::new(Dog));
zoo.push(Box::new(Parrot { words: vec!["hello".to_string(), "cookie".to_string()] }));
for animal in &zoo {
    println!("The {} says {}", animal.name(), animal.sound());
}`),
  sandboxSnippets: [
    snippet('Without a box', fnProgram(rust`// Shows an error: a list can't hold two types.
struct Square(f64);
struct Circle(f64);`, 'let shapes = vec![Square(2.0), Circle(1.0)];')),
    snippet('Chosen while running', fnProgram(rust`trait Greet {
    fn greet(&self) -> &'static str;
}

struct English;
struct Spanish;

impl Greet for English {
    fn greet(&self) -> &'static str {
        "Hello"
    }
}

impl Greet for Spanish {
    fn greet(&self) -> &'static str {
        "Hola"
    }
}

fn choose(code: &str) -> Box<dyn Greet> {
    if code == "es" { Box::new(Spanish) } else { Box::new(English) }
}`, 'println!("{} {}", choose("es").greet(), choose("en").greet());')),
  ],
  readMore: BOOK('ch18-02-trait-objects', 'The Rust Book: Trait Objects'),
  challenges: [
    fnTask('easy', 'The whole zoo', {
      prompt: 'Write `concert(animals: &[Box<dyn Sound>]) -> String`, which puts the sounds of all animals into one text, with spaces in between.',
      above: 'trait Sound {\n    fn sound(&self) -> String;\n}\n\nstruct Cat;\n\nstruct Cow;\n\nimpl Sound for Cat {\n    fn sound(&self) -> String {\n        "meow".to_string()\n    }\n}\n\nimpl Sound for Cow {\n    fn sound(&self) -> String {\n        "moo".to_string()\n    }\n}',
      write: 'fn concert(animals: &[Box<dyn Sound>]) -> String {\n    let mut sounds = Vec::new();\n    for animal in animals {\n        sounds.push(animal.sound());\n    }\n    sounds.join(" ")\n}',
      main: 'println!("{}", concert(&[Box::new(Cat), Box::new(Cow), Box::new(Cat)]));',
      hint: 'You can call `animal.sound()`, no matter what is in the box.',
      shows: 'meow moo meow',
      calls: [['concert(&[])', '""'], ['concert(&[Box::new(Cow)])', '"moo"']],
    }),
    fnTask('easy', 'Into the box', {
      prompt: 'Fill the list `items` with a `Book` of 12 and a `Pen` of 3, so that the sum comes out right.',
      starter: rust`trait Price {
    fn price(&self) -> u32;
}

struct Book(u32);

struct Pen(u32);

impl Price for Book {
    fn price(&self) -> u32 {
        self.0
    }
}

impl Price for Pen {
    fn price(&self) -> u32 {
        self.0
    }
}

fn main() {
    let items: Vec<Box<dyn Price>> = vec![];
    let total: u32 = items.iter().map(|item| item.price()).sum();
    println!("{} items, {total}", items.len());
}`,
      answer: rust`trait Price {
    fn price(&self) -> u32;
}

struct Book(u32);

struct Pen(u32);

impl Price for Book {
    fn price(&self) -> u32 {
        self.0
    }
}

impl Price for Pen {
    fn price(&self) -> u32 {
        self.0
    }
}

fn main() {
    let items: Vec<Box<dyn Price>> = vec![Box::new(Book(12)), Box::new(Pen(3))];
    let total: u32 = items.iter().map(|item| item.price()).sum();
    println!("{} items, {total}", items.len());
}`,
      hint: '`vec![Box::new(Book(12)), …]`',
      shows: '2 items, 15',
      tests: [['Two boxes', matches('Box::new\\([\\s\\S]*Box::new\\(')]],
    }),
    fnTask('easy', 'Only a reference', {
      prompt: 'Write `describe(shape: &dyn Shape) -> String`, which gives `area 9`.',
      above: 'trait Shape {\n    fn area(&self) -> u32;\n}\n\nstruct Square(u32);\n\nstruct Dot;\n\nimpl Shape for Square {\n    fn area(&self) -> u32 {\n        self.0 * self.0\n    }\n}\n\nimpl Shape for Dot {\n    fn area(&self) -> u32 {\n        0\n    }\n}',
      write: 'fn describe(shape: &dyn Shape) -> String {\n    format!("area {}", shape.area())\n}',
      main: 'println!("{} {}", describe(&Square(3)), describe(&Dot));',
      hint: '`shape.area()` works as always.',
      shows: 'area 9 area 0',
      calls: [['describe(&Square(10))', '"area 100"'], ['describe(Box::new(Dot).as_ref())', '"area 0"']],
    }),
    fnTask('medium', 'The factory', {
      prompt: 'Write `make(kind: &str) -> Option<Box<dyn Vehicle>>`: `car` gives a `Car`, `bike` a `Bike`, and everything else `None`.',
      above: 'trait Vehicle {\n    fn wheels(&self) -> u32;\n}\n\nstruct Car;\n\nstruct Bike;\n\nimpl Vehicle for Car {\n    fn wheels(&self) -> u32 {\n        4\n    }\n}\n\nimpl Vehicle for Bike {\n    fn wheels(&self) -> u32 {\n        2\n    }\n}',
      write: 'fn make(kind: &str) -> Option<Box<dyn Vehicle>> {\n    match kind {\n        "car" => Some(Box::new(Car)),\n        "bike" => Some(Box::new(Bike)),\n        _ => None,\n    }\n}',
      main: 'for kind in ["car", "bike", "boat"] {\n    match make(kind) {\n        Some(v) => println!("{kind}: {} wheels", v.wheels()),\n        None => println!("{kind}: unknown"),\n    }\n}',
      hint: '`"car" => Some(Box::new(Car)),`',
      shows: 'car: 4 wheels\nbike: 2 wheels\nboat: unknown',
      calls: [['make("car").unwrap().wheels()', 4], ['make("").is_none()', true]],
    }),
    fnTask('medium', 'One after the other', {
      prompt: 'Write the trait `Step` with `apply(&self, n: i32) -> i32`, and the types `Add(i32)`, `Times(i32)` and `Negate`. Then `run(steps: &[Box<dyn Step>], start: i32) -> i32`, which does all steps one after the other.',
      write: 'trait Step {\n    fn apply(&self, n: i32) -> i32;\n}\n\nstruct Add(i32);\n\nstruct Times(i32);\n\nstruct Negate;\n\nimpl Step for Add {\n    fn apply(&self, n: i32) -> i32 {\n        n + self.0\n    }\n}\n\nimpl Step for Times {\n    fn apply(&self, n: i32) -> i32 {\n        n * self.0\n    }\n}\n\nimpl Step for Negate {\n    fn apply(&self, n: i32) -> i32 {\n        -n\n    }\n}\n\nfn run(steps: &[Box<dyn Step>], start: i32) -> i32 {\n    let mut n = start;\n    for step in steps {\n        n = step.apply(n);\n    }\n    n\n}',
      main: 'let steps: Vec<Box<dyn Step>> = vec![Box::new(Add(2)), Box::new(Times(10)), Box::new(Negate)];\nprintln!("{} {}", run(&steps, 1), run(&steps, -2));',
      hint: 'In `run`: `n = step.apply(n);` in a loop.',
      shows: '-30 0',
      calls: [['run(&[], 7)', 7], ['run(&[Box::new(Times(3)), Box::new(Add(1))], 2)', 7]],
    }),
    fnTask('medium', 'With a memory', {
      prompt: 'Write `tick_all(things: &mut [Box<dyn Tick>]) -> Vec<String>`, which calls `tick()` once for each thing and collects the texts. `tick` changes the things, so you need `iter_mut()`.',
      above: 'trait Tick {\n    fn tick(&mut self) -> String;\n}\n\nstruct Clock(u32);\n\nstruct Candle(u32);\n\nimpl Tick for Clock {\n    fn tick(&mut self) -> String {\n        self.0 += 1;\n        format!("{} o\'clock", self.0)\n    }\n}\n\nimpl Tick for Candle {\n    fn tick(&mut self) -> String {\n        self.0 = self.0.saturating_sub(1);\n        if self.0 == 0 { "dark".to_string() } else { "|".repeat(self.0 as usize) }\n    }\n}',
      write: 'fn tick_all(things: &mut [Box<dyn Tick>]) -> Vec<String> {\n    let mut texts = Vec::new();\n    for thing in things.iter_mut() {\n        texts.push(thing.tick());\n    }\n    texts\n}',
      main: 'let mut things: Vec<Box<dyn Tick>> = vec![Box::new(Clock(7)), Box::new(Candle(3))];\nfor _ in 0..3 {\n    println!("{:?}", tick_all(&mut things));\n}',
      hint: '`for thing in things.iter_mut() { … }`',
      shows: '["8 o\'clock", "||"]\n["9 o\'clock", "|"]\n["10 o\'clock", "dark"]',
      calls: [['tick_all(&mut []).len()', 0], ['tick_all(&mut [Box::new(Candle(0))])', 'vec!["dark".to_string()]']],
    }),
    fnTask('hard', 'Rules for a password', {
      prompt: 'Write the trait `Rule` with `check(&self, text: &str) -> Result<(), String>`, and three rules: `MinLength(usize)` (`at least 8 characters`), `NeedsDigit` (`a digit is missing`) and `Forbidden(Vec<String>)` (`crab is not allowed`, if the text contains one of the words; the first one counts). Then `problems(rules: &[Box<dyn Rule>], text: &str) -> Vec<String>`, which gives all problems in the order of the rules.',
      write: 'trait Rule {\n    fn check(&self, text: &str) -> Result<(), String>;\n}\n\nstruct MinLength(usize);\n\nstruct NeedsDigit;\n\nstruct Forbidden(Vec<String>);\n\nimpl Rule for MinLength {\n    fn check(&self, text: &str) -> Result<(), String> {\n        if text.chars().count() < self.0 {\n            return Err(format!("at least {} characters", self.0));\n        }\n        Ok(())\n    }\n}\n\nimpl Rule for NeedsDigit {\n    fn check(&self, text: &str) -> Result<(), String> {\n        if text.chars().any(|c| c.is_ascii_digit()) { Ok(()) } else { Err("a digit is missing".to_string()) }\n    }\n}\n\nimpl Rule for Forbidden {\n    fn check(&self, text: &str) -> Result<(), String> {\n        for word in &self.0 {\n            if text.contains(word.as_str()) {\n                return Err(format!("{word} is not allowed"));\n            }\n        }\n        Ok(())\n    }\n}\n\nfn problems(rules: &[Box<dyn Rule>], text: &str) -> Vec<String> {\n    let mut result = Vec::new();\n    for rule in rules {\n        if let Err(problem) = rule.check(text) {\n            result.push(problem);\n        }\n    }\n    result\n}',
      main: 'let rules: Vec<Box<dyn Rule>> = vec![\n    Box::new(MinLength(8)),\n    Box::new(NeedsDigit),\n    Box::new(Forbidden(vec!["crab".to_string(), "1234".to_string()])),\n];\nfor text in ["crab", "tidepool7", "crabcrab1234"] {\n    println!("{:?}", problems(&rules, text));\n}',
      hint: 'In `problems`: `if let Err(problem) = rule.check(text) { … }`. New rules can be added later without a change there.',
      shows: '["at least 8 characters", "a digit is missing", "crab is not allowed"]\n[]\n["crab is not allowed"]',
      calls: [['problems(&[], "x").len()', 0], ['problems(&[Box::new(MinLength(2))], "é")', 'vec!["at least 2 characters".to_string()]'], ['Forbidden(vec![]).check("x").is_ok()', true]],
    }),
    fnTask('hard', 'Shapes inside shapes', {
      prompt: 'Write the trait `Shape` with `area(&self) -> i32`, the types `Rect(i32, i32)` and `Group { parts: Vec<Box<dyn Shape>> }`, whose area is the sum of its parts, and `Hole { outer: Box<dyn Shape>, inner: Box<dyn Shape> }`, whose area is the difference. A group is a shape itself, so groups fit into groups.',
      write: 'trait Shape {\n    fn area(&self) -> i32;\n}\n\nstruct Rect(i32, i32);\n\nstruct Group {\n    parts: Vec<Box<dyn Shape>>,\n}\n\nstruct Hole {\n    outer: Box<dyn Shape>,\n    inner: Box<dyn Shape>,\n}\n\nimpl Shape for Rect {\n    fn area(&self) -> i32 {\n        self.0 * self.1\n    }\n}\n\nimpl Shape for Group {\n    fn area(&self) -> i32 {\n        self.parts.iter().map(|part| part.area()).sum()\n    }\n}\n\nimpl Shape for Hole {\n    fn area(&self) -> i32 {\n        self.outer.area() - self.inner.area()\n    }\n}',
      main: 'let frame = Hole { outer: Box::new(Rect(10, 10)), inner: Box::new(Rect(8, 8)) };\nlet group = Group { parts: vec![Box::new(frame), Box::new(Rect(1, 5))] };\nlet all = Group { parts: vec![Box::new(group), Box::new(Rect(2, 2))] };\nprintln!("{}", all.area());',
      hint: '`self.parts.iter().map(|part| part.area()).sum()`. Whether a part is a group itself, the outer one needn\'t know.',
      shows: '45',
      calls: [['Group { parts: vec![] }.area()', 0], ['Hole { outer: Box::new(Rect(2, 3)), inner: Box::new(Group { parts: vec![Box::new(Rect(1, 1)), Box::new(Rect(1, 2))] }) }.area()', 3]],
    }),
    fnTask('expert', 'Undo with commands', {
      prompt: 'Every change is a thing of its own that knows how it is taken back. Write the trait `Command` with `run(&mut self, text: &mut String)` and `undo(&mut self, text: &mut String)`, and the commands `Append(String)`, `Upper::new()` (all in capital letters, and `undo` brings the old text back) and `Cut::new()` (removes the last character, if there is one). And `Editor` with `new()`, `run(&mut self, command: Box<dyn Command>)`, `undo(&mut self) -> bool` and `text(&self) -> &str`.',
      write: 'trait Command {\n    fn run(&mut self, text: &mut String);\n    fn undo(&mut self, text: &mut String);\n}\n\nstruct Append(String);\n\nstruct Upper {\n    before: String,\n}\n\nstruct Cut {\n    removed: Option<char>,\n}\n\nimpl Upper {\n    fn new() -> Self {\n        Self { before: String::new() }\n    }\n}\n\nimpl Cut {\n    fn new() -> Self {\n        Self { removed: None }\n    }\n}\n\nimpl Command for Append {\n    fn run(&mut self, text: &mut String) {\n        text.push_str(&self.0);\n    }\n\n    fn undo(&mut self, text: &mut String) {\n        text.truncate(text.len() - self.0.len());\n    }\n}\n\nimpl Command for Upper {\n    fn run(&mut self, text: &mut String) {\n        let new = text.to_uppercase();\n        self.before = std::mem::replace(text, new);\n    }\n\n    fn undo(&mut self, text: &mut String) {\n        *text = std::mem::take(&mut self.before);\n    }\n}\n\nimpl Command for Cut {\n    fn run(&mut self, text: &mut String) {\n        self.removed = text.pop();\n    }\n\n    fn undo(&mut self, text: &mut String) {\n        text.extend(self.removed.take());\n    }\n}\n\nstruct Editor {\n    text: String,\n    done: Vec<Box<dyn Command>>,\n}\n\nimpl Editor {\n    fn new() -> Self {\n        Self { text: String::new(), done: Vec::new() }\n    }\n\n    fn run(&mut self, mut command: Box<dyn Command>) {\n        command.run(&mut self.text);\n        self.done.push(command);\n    }\n\n    fn undo(&mut self) -> bool {\n        match self.done.pop() {\n            Some(mut command) => {\n                command.undo(&mut self.text);\n                true\n            }\n            None => false,\n        }\n    }\n\n    fn text(&self) -> &str {\n        &self.text\n    }\n}',
      main: 'let mut e = Editor::new();\ne.run(Box::new(Append("Crab".to_string())));\ne.run(Box::new(Upper::new()));\ne.run(Box::new(Cut::new()));\nprintln!("{}", e.text());\nwhile e.undo() {\n    println!("{:?}", e.text());\n}',
      hint: 'Each command remembers what it needs for the way back. The editor keeps the finished commands in a `Vec<Box<dyn Command>>`, and `undo` takes out the last one.',
      shows: 'CRA\n"CRAB"\n"Crab"\n""',
      tests: [after('let mut e = Editor::new()', '{ e.run(Box::new(Cut::new())); e.run(Box::new(Append("né".to_string()))); e.run(Box::new(Cut::new())); e.undo(); e.undo(); e.undo() }', 'e.text() == "" && !e.undo()')],
    }),
    fnTask('expert', 'Formulas as boxes', {
      prompt: 'Write the trait `Formula` with `value(&self, x: f64) -> f64` and `text(&self) -> String`. Then `Number(f64)`, `X`, `Plus(…, …)` and `Times(…, …)`, each of the last two with two boxes. The text of a plus is `(a + b)`, and of a times `a * b`. And `twice(f: Box<dyn Formula>) -> Box<dyn Formula>`, which gives a new formula: 2 times the old one.',
      write: 'trait Formula {\n    fn value(&self, x: f64) -> f64;\n    fn text(&self) -> String;\n}\n\nstruct Number(f64);\n\nstruct X;\n\nstruct Plus(Box<dyn Formula>, Box<dyn Formula>);\n\nstruct Times(Box<dyn Formula>, Box<dyn Formula>);\n\nimpl Formula for Number {\n    fn value(&self, _x: f64) -> f64 {\n        self.0\n    }\n\n    fn text(&self) -> String {\n        self.0.to_string()\n    }\n}\n\nimpl Formula for X {\n    fn value(&self, x: f64) -> f64 {\n        x\n    }\n\n    fn text(&self) -> String {\n        "x".to_string()\n    }\n}\n\nimpl Formula for Plus {\n    fn value(&self, x: f64) -> f64 {\n        self.0.value(x) + self.1.value(x)\n    }\n\n    fn text(&self) -> String {\n        format!("({} + {})", self.0.text(), self.1.text())\n    }\n}\n\nimpl Formula for Times {\n    fn value(&self, x: f64) -> f64 {\n        self.0.value(x) * self.1.value(x)\n    }\n\n    fn text(&self) -> String {\n        format!("{} * {}", self.0.text(), self.1.text())\n    }\n}\n\nfn twice(f: Box<dyn Formula>) -> Box<dyn Formula> {\n    Box::new(Times(Box::new(Number(2.0)), f))\n}',
      main: 'let f = Plus(Box::new(X), Box::new(Number(1.5)));\nlet g = twice(Box::new(f));\nprintln!("{} = {}", g.text(), g.value(2.5));',
      hint: '`twice` owns the box, and simply puts it into a new `Times`.',
      shows: '2 * (x + 1.5) = 8',
      calls: [['twice(Box::new(X)).value(4.0)', '8.0'], ['twice(twice(Box::new(X))).text()', '"2 * 2 * x"'], ['Times(Box::new(X), Box::new(X)).value(3.0)', '9.0']],
    }),
  ],
  questions: [
    mc('Why can\'t a `Vec` hold a `Square` and a `Circle` directly?', ['All values in a Vec have the same type', 'They have an area', 'A Vec only takes numbers', 'It can'], 0, 'With `Box<dyn Shape>`, they get a common type.', fnFails('E0308', 'struct A;\nstruct B;', 'let v = vec![A, B];')),
    mc('What does `Box<dyn Shape>` mean?', ['A box with something in it that has the trait Shape', 'A square box', 'A list of shapes', 'A copy of a shape'], 0, 'What exactly is in it is only decided while running.'),
    mc('What does `dyn` stand for?', ['dynamic: it is decided while the program is running', 'dynamite', 'a double number', 'data in memory'], 0, 'With `impl Trait`, it is decided when compiling.'),
    mc('How do you put a `Square(2.0)` into such a box?', ['Box::new(Square(2.0))', 'Box(Square(2.0))', 'new Square(2.0)', 'dyn Square(2.0)'], 0, 'The box then owns the value.'),
    mc('You know all kinds, and there won\'t be new ones. What fits well?', ['An enum', 'Box<dyn Trait>', 'unsafe', 'A String'], 0, 'With `match`, Rust makes sure that you think about every kind.'),
    mc('The kind is only known when the user has typed something. What does the function give back?', ['Box<dyn Trait>', 'impl Trait', 'Trait', 'T'], 0, '`impl Trait` always stands for one single type.', fnFails('E0308', 'trait T {}\n\nstruct A;\nstruct B;\n\nimpl T for A {}\nimpl T for B {}\n\nfn f(x: bool) -> impl T {\n    if x { A } else { B }\n}', '')),
    mc('What happens to the value when the box goes away?', ['It goes away, too', 'It stays in memory for ever', 'It must be deleted by hand', 'It moves to main'], 0, 'The box is its owner. So nothing leaks and nothing is freed twice.'),
    mc('What is good for a parameter that only looks at some shape?', ['&dyn Shape', 'dyn Shape', 'Box', 'Shape'], 0, 'A reference is enough.'),
    qShort('Fill the gap: `let shapes: Vec<Box<… Shape>> = Vec::new();`', 'dyn', '`Box<dyn Shape>`'),
  ],
})
