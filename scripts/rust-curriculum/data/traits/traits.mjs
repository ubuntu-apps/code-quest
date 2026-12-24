// Traits and generics: Traits: abilities with a name. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'traits',
  title: 'Traits: abilities with a name',
  paragraphs: [
    'A duck, a robot and a doorbell are very different things. But all three can make a sound. In Rust, such a shared ability is called a **trait**.',
    fnExample(rust`trait Sound {
    fn sound(&self) -> String;
}

struct Duck;

struct Robot {
    number: u32,
}

impl Sound for Duck {
    fn sound(&self) -> String {
        "Quack!".to_string()
    }
}

impl Sound for Robot {
    fn sound(&self) -> String {
        format!("Beep, I am number {}", self.number)
    }
}`, rust`println!("{}", Duck.sound());
println!("{}", Robot { number: 7 }.sound());`),
    'There are two steps:',
    '1. `trait Sound { … }` says **what** the ability is: the names of the methods and their types. Instead of a body, there is a semicolon.\n2. `impl Sound for Duck { … }` says **how** this type does it.',
    'If a method is missing, or has another type, the program isn\'t compiled. A trait is a promise that must be kept completely.',
    'You have used traits all the time. `Debug`, `Clone`, `PartialEq` and `Display` are traits. With `derive`, Rust writes the `impl` for you.',
    'Other languages call something like this an interface. The special thing in Rust is that data (`struct`) and abilities (`trait`) are strictly separate, and that you can give a type an ability later, too.',
    'A type may have as many traits as you like, each in an `impl` block of its own.',
  ],
  sandboxCode: fnProgram(rust`trait Area {
    fn area(&self) -> f64;
}

struct Square(f64);

struct Circle(f64);

impl Area for Square {
    fn area(&self) -> f64 {
        self.0 * self.0
    }
}

impl Area for Circle {
    fn area(&self) -> f64 {
        3.14 * self.0 * self.0
    }
}`, rust`println!("{:.2}", Square(3.0).area());
println!("{:.2}", Circle(1.0).area());`),
  sandboxSnippets: [
    snippet('Promise not kept', fnProgram(rust`// Shows an error: the method name is missing.
trait Pet {
    fn name(&self) -> String;
    fn legs(&self) -> u32;
}

struct Crab;

impl Pet for Crab {
    fn legs(&self) -> u32 {
        10
    }
}`, 'println!("{}", Crab.legs());')),
    snippet('Without the ability', fnProgram(rust`// Shows an error: a Stone has no sound.
trait Sound {
    fn sound(&self) -> String;
}

struct Stone;`, 'println!("{}", Stone.sound());')),
  ],
  readMore: BOOK('ch10-02-traits', 'The Rust Book: Traits'),
  challenges: [
    fnTask('easy', 'Everybody says hello', {
      prompt: 'The trait `Greet` is there. Give it to `Person` (`Hi, I am Ana`) and to `Dog` (`Woof!`).',
      above: 'trait Greet {\n    fn greet(&self) -> String;\n}\n\nstruct Person {\n    name: String,\n}\n\nstruct Dog;',
      write: 'impl Greet for Person {\n    fn greet(&self) -> String {\n        format!("Hi, I am {}", self.name)\n    }\n}\n\nimpl Greet for Dog {\n    fn greet(&self) -> String {\n        "Woof!".to_string()\n    }\n}',
      main: 'println!("{}", Person { name: "Ana".to_string() }.greet());\nprintln!("{}", Dog.greet());',
      hint: '`impl Greet for Person { fn greet(&self) -> String { … } }`',
      shows: 'Hi, I am Ana\nWoof!',
      calls: [['Person { name: "Ben".to_string() }.greet()', '"Hi, I am Ben"'], ['Dog.greet()', '"Woof!"']],
    }),
    fnTask('easy', 'Your first trait', {
      prompt: 'Write the trait `Price` with one method `price(&self) -> u32`, so that the rest works.',
      write: 'trait Price {\n    fn price(&self) -> u32;\n}',
      main: 'struct Tea;\n\nimpl Price for Tea {\n    fn price(&self) -> u32 {\n        3\n    }\n}\n\nprintln!("{}", Tea.price());',
      hint: 'In a trait, there is a semicolon instead of a body.',
      shows: '3',
      tests: [['Works for another type', isTrue('{ struct X(u32); impl Price for X { fn price(&self) -> u32 { self.0 } } X(9).price() == 9 }')]],
    }),
    fnTask('easy', 'How many wheels?', {
      prompt: 'Write a trait `Vehicle` with `wheels(&self) -> u32`, and give it to `Bike` (2) and to `Truck`, which has 2 wheels for each axle.',
      above: 'struct Bike;\n\nstruct Truck {\n    axles: u32,\n}',
      write: 'trait Vehicle {\n    fn wheels(&self) -> u32;\n}\n\nimpl Vehicle for Bike {\n    fn wheels(&self) -> u32 {\n        2\n    }\n}\n\nimpl Vehicle for Truck {\n    fn wheels(&self) -> u32 {\n        self.axles * 2\n    }\n}',
      main: 'println!("{} {}", Bike.wheels(), Truck { axles: 3 }.wheels());',
      hint: 'First the trait, and then two `impl … for …`.',
      shows: '2 6',
      calls: [['Truck { axles: 5 }.wheels()', 10], ['Bike.wheels()', 2]],
      tests: [['Has a trait', matches('trait\\s+Vehicle')]],
    }),
    fnTask('medium', 'Two methods', {
      prompt: 'Write the trait `Shape` with `area(&self) -> i32` and `outline(&self) -> i32`, and give it to `Square` and `Rect`.',
      above: 'struct Square {\n    side: i32,\n}\n\nstruct Rect {\n    width: i32,\n    height: i32,\n}',
      write: 'trait Shape {\n    fn area(&self) -> i32;\n    fn outline(&self) -> i32;\n}\n\nimpl Shape for Square {\n    fn area(&self) -> i32 {\n        self.side * self.side\n    }\n\n    fn outline(&self) -> i32 {\n        4 * self.side\n    }\n}\n\nimpl Shape for Rect {\n    fn area(&self) -> i32 {\n        self.width * self.height\n    }\n\n    fn outline(&self) -> i32 {\n        2 * (self.width + self.height)\n    }\n}',
      main: 'let (s, r) = (Square { side: 5 }, Rect { width: 2, height: 7 });\nprintln!("{} {}", s.area(), s.outline());\nprintln!("{} {}", r.area(), r.outline());',
      hint: 'Both types must have both methods.',
      shows: '25 20\n14 18',
      calls: [['Square { side: 1 }.outline()', 4], ['Rect { width: 3, height: 3 }.area()', 9]],
      tests: [['Has a trait', matches('trait\\s+Shape')]],
    }),
    fnTask('medium', 'With a change', {
      prompt: 'Write the trait `Switch` with `flip(&mut self)` and `is_on(&self) -> bool`. A `Lamp` goes on and off. An `Alarm` goes on with the first `flip`, and only goes off again after three more.',
      above: '#[derive(Default)]\nstruct Lamp {\n    on: bool,\n}\n\n#[derive(Default)]\nstruct Alarm {\n    flips: u32,\n}',
      write: 'trait Switch {\n    fn flip(&mut self);\n    fn is_on(&self) -> bool;\n}\n\nimpl Switch for Lamp {\n    fn flip(&mut self) {\n        self.on = !self.on;\n    }\n\n    fn is_on(&self) -> bool {\n        self.on\n    }\n}\n\nimpl Switch for Alarm {\n    fn flip(&mut self) {\n        self.flips = (self.flips + 1) % 4;\n    }\n\n    fn is_on(&self) -> bool {\n        self.flips > 0\n    }\n}',
      main: 'let mut lamp = Lamp::default();\nlet mut alarm = Alarm::default();\nfor _ in 0..5 {\n    lamp.flip();\n    alarm.flip();\n    println!("{} {}", lamp.is_on(), alarm.is_on());\n}',
      hint: 'For the alarm, count the flips. After 4, it begins with 0 again: `(self.flips + 1) % 4`.',
      shows: 'true true\nfalse true\ntrue true\nfalse false\ntrue true',
      tests: [after('let mut a = Alarm::default()', 'a.flip()', 'a.is_on()'), ['Off at the beginning', isTrue('!Lamp::default().is_on() && !Alarm::default().is_on()')]],
    }),
    fnTask('medium', 'An enum can do it, too', {
      prompt: 'Give the trait `Cost` to the enum `Ticket`: a child pays 5, an adult 12, and a group 10 for each person, but never more than 100.',
      above: 'trait Cost {\n    fn cost(&self) -> u32;\n}\n\nenum Ticket {\n    Child,\n    Adult,\n    Group(u32),\n}',
      write: 'impl Cost for Ticket {\n    fn cost(&self) -> u32 {\n        match self {\n            Ticket::Child => 5,\n            Ticket::Adult => 12,\n            Ticket::Group(people) => (people * 10).min(100),\n        }\n    }\n}',
      main: 'println!("{} {} {}", Ticket::Child.cost(), Ticket::Group(4).cost(), Ticket::Group(30).cost());',
      hint: 'A `match self` in the method. `min(100)` keeps it at 100.',
      shows: '5 40 100',
      calls: [['Ticket::Adult.cost()', 12], ['Ticket::Group(10).cost()', 100], ['Ticket::Group(9).cost()', 90]],
    }),
    fnTask('hard', 'Something that makes itself', {
      prompt: 'A trait may have functions without `self`, too. Write the trait `Parse` with `parse(text: &str) -> Option<Self>` (behind it: `where Self: Sized`), and give it to `Point` (`3,4`) and `Color` (`red` or `blue`). `main` calls it with the name of the type: `Point::parse("3,4")`.',
      above: '#[derive(Debug, PartialEq)]\nstruct Point {\n    x: i32,\n    y: i32,\n}\n\n#[derive(Debug, PartialEq)]\nenum Color {\n    Red,\n    Blue,\n}',
      write: "trait Parse {\n    fn parse(text: &str) -> Option<Self>\n    where\n        Self: Sized;\n}\n\nimpl Parse for Point {\n    fn parse(text: &str) -> Option<Self> {\n        let (x, y) = text.split_once(',')?;\n        Some(Point { x: x.trim().parse().ok()?, y: y.trim().parse().ok()? })\n    }\n}\n\nimpl Parse for Color {\n    fn parse(text: &str) -> Option<Self> {\n        match text {\n            \"red\" => Some(Color::Red),\n            \"blue\" => Some(Color::Blue),\n            _ => None,\n        }\n    }\n}",
      main: 'println!("{:?} {:?}", Point::parse("3,4"), Point::parse("3;4"));\nprintln!("{:?} {:?}", Color::parse("blue"), Color::parse("green"));',
      hint: '`Self` is the type that gets the trait. In the trait: `fn parse(text: &str) -> Option<Self> where Self: Sized;`.',
      shows: 'Some(Point { x: 3, y: 4 }) None\nSome(Blue) None',
      calls: [['Point::parse("-1, 0")', 'Some(Point { x: -1, y: 0 })'], ['Point::parse("a,1")', 'None'], ['Color::parse("red")', 'Some(Color::Red)']],
      tests: [['Has a trait', matches('trait\\s+Parse')]],
    }),
    fnTask('hard', 'Three kinds of discount', {
      prompt: 'Write the trait `Discount` with `apply(&self, cents: u32) -> u32`, and the types `Percent(u32)`, `Off(u32)` (that many cents less, but not below 0) and `Best(Percent, Off)`, which takes the one that is better for the customer.',
      write: 'trait Discount {\n    fn apply(&self, cents: u32) -> u32;\n}\n\nstruct Percent(u32);\n\nstruct Off(u32);\n\nstruct Best(Percent, Off);\n\nimpl Discount for Percent {\n    fn apply(&self, cents: u32) -> u32 {\n        cents - cents * self.0 / 100\n    }\n}\n\nimpl Discount for Off {\n    fn apply(&self, cents: u32) -> u32 {\n        cents.saturating_sub(self.0)\n    }\n}\n\nimpl Discount for Best {\n    fn apply(&self, cents: u32) -> u32 {\n        self.0.apply(cents).min(self.1.apply(cents))\n    }\n}',
      main: 'println!("{} {}", Percent(10).apply(1000), Off(300).apply(200));\nlet best = Best(Percent(10), Off(300));\nprintln!("{} {}", best.apply(1000), best.apply(10_000));',
      hint: '`Best` asks its two parts, `self.0.apply(cents)` and `self.1.apply(cents)`, and takes the smaller result.',
      shows: '900 0\n700 9000',
      calls: [['Percent(0).apply(50)', 50], ['Percent(100).apply(50)', 0], ['Off(1).apply(1)', 0], ['Best(Percent(50), Off(1)).apply(10)', 5]],
      tests: [['Has a trait', matches('trait\\s+Discount')]],
    }),
    fnTask('expert', 'Filling the text', {
      prompt: 'Write the trait `Widget` with `width(&self) -> usize` and `draw(&self) -> String`, and three types. `Label(String)` draws its text. `Bar { value: usize, max: usize }` is always 12 wide, and draws `[#####-----]`: ten places in square brackets, filled in proportion and rounded down. `Framed<…>` isn\'t needed yet: write `FramedLabel(Label)`, which draws three lines, joined with `\\n`, with `+--+` above and below and `|hi|` in the middle.',
      write: "trait Widget {\n    fn width(&self) -> usize;\n    fn draw(&self) -> String;\n}\n\nstruct Label(String);\n\nstruct Bar {\n    value: usize,\n    max: usize,\n}\n\nstruct FramedLabel(Label);\n\nimpl Widget for Label {\n    fn width(&self) -> usize {\n        self.0.chars().count()\n    }\n\n    fn draw(&self) -> String {\n        self.0.clone()\n    }\n}\n\nimpl Widget for Bar {\n    fn width(&self) -> usize {\n        12\n    }\n\n    fn draw(&self) -> String {\n        let full = (self.value * 10).checked_div(self.max).unwrap_or(0).min(10);\n        format!(\"[{}{}]\", \"#\".repeat(full), \"-\".repeat(10 - full))\n    }\n}\n\nimpl Widget for FramedLabel {\n    fn width(&self) -> usize {\n        self.0.width() + 2\n    }\n\n    fn draw(&self) -> String {\n        let line = format!(\"+{}+\", \"-\".repeat(self.0.width()));\n        format!(\"{line}\\n|{}|\\n{line}\", self.0.draw())\n    }\n}",
      main: 'println!("{}", Bar { value: 5, max: 10 }.draw());\nlet framed = FramedLabel(Label("crab".to_string()));\nprintln!("{}\\n{}", framed.draw(), framed.width());',
      hint: 'The framed one asks the label inside: `self.0.width()` and `self.0.draw()`. Think of a `max` of 0 (then nothing is filled) and of a value above the maximum.',
      shows: '[#####-----]\n+----+\n|crab|\n+----+\n6',
      calls: [['Bar { value: 1, max: 3 }.draw()', '"[###-------]"'], ['Bar { value: 0, max: 0 }.draw()', '"[----------]"'], ['Bar { value: 99, max: 9 }.draw()', '"[##########]"'], ['Label("né".to_string()).width()', 2]],
    }),
    fnTask('expert', 'Two players', {
      prompt: 'In a guessing game, a player says a number, and hears whether it was too low or too high. Write the trait `Player` with `guess(&mut self) -> i32` and `hear(&mut self, too_low: bool)`. `Counter::new()` begins with 1 and always goes one up. `Halver::new(low, high)` always takes the middle of what is still possible, `(low + high) / 2`. Write `tries(player: &mut Halver, secret: i32) -> i32` and `tries_counter(player: &mut Counter, secret: i32) -> i32`, which say how many guesses are needed. (In two lessons, one function will be enough for both.)',
      write: 'trait Player {\n    fn guess(&mut self) -> i32;\n    fn hear(&mut self, too_low: bool);\n}\n\nstruct Counter {\n    next: i32,\n}\n\nimpl Counter {\n    fn new() -> Self {\n        Self { next: 1 }\n    }\n}\n\nimpl Player for Counter {\n    fn guess(&mut self) -> i32 {\n        self.next\n    }\n\n    fn hear(&mut self, _too_low: bool) {\n        self.next += 1;\n    }\n}\n\nstruct Halver {\n    low: i32,\n    high: i32,\n}\n\nimpl Halver {\n    fn new(low: i32, high: i32) -> Self {\n        Self { low, high }\n    }\n}\n\nimpl Player for Halver {\n    fn guess(&mut self) -> i32 {\n        (self.low + self.high) / 2\n    }\n\n    fn hear(&mut self, too_low: bool) {\n        let middle = self.guess();\n        if too_low {\n            self.low = middle + 1;\n        } else {\n            self.high = middle - 1;\n        }\n    }\n}\n\nfn tries(player: &mut Halver, secret: i32) -> i32 {\n    let mut count = 1;\n    loop {\n        let guess = player.guess();\n        if guess == secret {\n            return count;\n        }\n        player.hear(guess < secret);\n        count += 1;\n    }\n}\n\nfn tries_counter(player: &mut Counter, secret: i32) -> i32 {\n    let mut count = 1;\n    loop {\n        let guess = player.guess();\n        if guess == secret {\n            return count;\n        }\n        player.hear(guess < secret);\n        count += 1;\n    }\n}',
      main: 'println!("{}", tries_counter(&mut Counter::new(), 70));\nprintln!("{}", tries(&mut Halver::new(1, 100), 70));',
      hint: 'If the middle was too low, the smallest possible number is now one more than the middle.',
      shows: '70\n7',
      calls: [['tries(&mut Halver::new(1, 100), 50)', 1], ['tries(&mut Halver::new(1, 100), 100)', 7], ['tries(&mut Halver::new(1, 1000), 1) <= 10', true], ['tries_counter(&mut Counter::new(), 1)', 1]],
      tests: [['Has a trait', matches('trait\\s+Player')]],
    }),
  ],
  questions: [
    mc('What is a trait?', ['An ability that types can have', 'A type of number', 'A variable', 'A loop'], 0, 'It says which methods there must be.'),
    mc('What stands in a trait instead of the body of a method?', ['A semicolon', 'Nothing', 'todo!()', 'return'], 0, 'The body comes in the `impl`.'),
    mc('How do you give the trait `Sound` to the type `Duck`?', ['impl Sound for Duck { … }', 'impl Duck for Sound { … }', 'struct Duck: Sound', 'trait Duck { Sound }'], 0, 'First the ability, and then who gets it.'),
    mc('A trait has two methods, and your `impl` has only one. What happens?', ['The program isn\'t compiled', 'The other one does nothing', 'The program panics', 'The trait gets smaller'], 0, 'A promise must be kept completely.', fnFails('E0046', 'trait T {\n    fn a(&self);\n    fn b(&self);\n}\n\nstruct S;\n\nimpl T for S {\n    fn a(&self) {}\n}', '')),
    mc('Which of these is a trait that you know already?', ['Clone', 'String', 'i32', 'main'], 0, 'With `derive`, Rust writes the `impl` for you.'),
    mc('May a type have several traits?', ['Yes, as many as you like', 'No, only one', 'At most two', 'Only structs'], 0, 'Each in an `impl` block of its own.'),
    mc('What does `Self` mean in a trait?', ['The type that gets the trait', 'The trait itself', 'The first parameter', 'The program'], 0, 'In `impl Parse for Point`, it is `Point`.'),
    mc('May enums have traits?', ['Yes', 'No, only structs', 'Only without data', 'Only with derive'], 0, 'Every type can.', fnGives('5', 'trait T {\n    fn n(&self) -> i32;\n}\n\nenum E {\n    A,\n}\n\nimpl T for E {\n    fn n(&self) -> i32 {\n        5\n    }\n}', 'println!("{}", E::A.n());')),
    qShort('Which word begins the definition of a shared ability?', 'trait', 'Other languages say "interface".'),
  ],
})
