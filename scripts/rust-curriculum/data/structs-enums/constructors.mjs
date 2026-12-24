// Structs and enums: new: making values. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, panics, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'constructors',
  title: 'new: making values',
  paragraphs: [
    'In an `impl` block, there can also be functions **without** `self`. They belong to the type, not to a value, and you call them with `::`. You know one already: `String::new()`.',
    fnExample(rust`struct Player {
    name: String,
    points: i32,
    lives: i32,
}

impl Player {
    fn new(name: &str) -> Self {
        Self { name: name.to_string(), points: 0, lives: 3 }
    }
}`, rust`let ana = Player::new("Ana");
println!("{} {} {}", ana.name, ana.points, ana.lives);`),
    '`Self`, with a capital letter, is short for the type itself, here `Player`. And `self`, with a small one, is the value.',
    '`new` isn\'t a special word in Rust. It is just the usual name for the function that makes a fresh value. Whoever reads `Player::new("Ana")` needn\'t know that a player begins with three lives.',
    'That has a second advantage: `new` can check what it gets, and refuse nonsense, or repair it. Then every `Player` in the program is in order.',
    'There can be several such functions, with names that explain themselves: `Rect::square(5)`, `Color::from_text("#ff0000")`.',
    'A constant can belong to a type, too. It stands in the `impl` block, and is called with `Self::MAX` inside, and `Player::MAX` outside.',
  ],
  sandboxCode: fnProgram(rust`struct Rect {
    width: i32,
    height: i32,
}

impl Rect {
    fn new(width: i32, height: i32) -> Self {
        Self { width, height }
    }

    fn square(side: i32) -> Self {
        Self::new(side, side)
    }

    fn area(&self) -> i32 {
        self.width * self.height
    }
}`, rust`println!("{}", Rect::new(2, 5).area());
println!("{}", Rect::square(6).area());`),
  sandboxSnippets: [
    snippet('With a point?', fnProgram(rust`// Shows an error: new belongs to the type, so it needs :: and not a point.
struct Dice {
    sides: i32,
}

impl Dice {
    fn new() -> Self {
        Self { sides: 6 }
    }
}`, 'let d = Dice.new();\nprintln!("{}", d.sides);')),
    snippet('A constant of the type', fnProgram(rust`struct Bag {
    items: i32,
}

impl Bag {
    const MAX: i32 = 5;

    fn is_full(&self) -> bool {
        self.items >= Self::MAX
    }
}`, 'println!("{} {}", Bag::MAX, Bag { items: 5 }.is_full());')),
  ],
  readMore: BOOK('ch05-03-method-syntax', 'The Rust Book: Associated Functions'),
  challenges: [
    fnTask('easy', 'A new player', {
      prompt: 'Write `Player::new(name: &str) -> Self`: everybody begins with 0 points and 3 lives.',
      above: 'struct Player {\n    name: String,\n    points: i32,\n    lives: i32,\n}',
      write: 'impl Player {\n    fn new(name: &str) -> Self {\n        Self { name: name.to_string(), points: 0, lives: 3 }\n    }\n}',
      main: 'let ana = Player::new("Ana");\nprintln!("{}: {} points, {} lives", ana.name, ana.points, ana.lives);',
      hint: 'In an `impl Player` block, without `self`. The last line is `Self { … }`.',
      shows: 'Ana: 0 points, 3 lives',
      again: { swap: [['Player::new("Ana")', 'Player::new("Ben")']], shows: 'Ben: 0 points, 3 lives' },
    }),
    fnTask('easy', 'Two colons', {
      prompt: 'The call is wrong, because `new` belongs to the type and not to a value. Repair `main`, so that it shows `6`.',
      starter: fnProgram('struct Dice {\n    sides: i32,\n}\n\nimpl Dice {\n    fn new(sides: i32) -> Self {\n        Self { sides }\n    }\n}', 'let dice = Dice.new(6);\nprintln!("{}", dice.sides);'),
      answer: fnProgram('struct Dice {\n    sides: i32,\n}\n\nimpl Dice {\n    fn new(sides: i32) -> Self {\n        Self { sides }\n    }\n}', 'let dice = Dice::new(6);\nprintln!("{}", dice.sides);'),
      hint: '`Dice::new(6)`, just like `String::new()`.',
      shows: '6',
      again: { swap: [['new(6)', 'new(20)']], shows: '20' },
    }),
    fnTask('easy', 'A square is a rectangle', {
      prompt: 'Write two functions for the type: `new(width: i32, height: i32) -> Self`, and `square(side: i32) -> Self`, which uses `new`.',
      above: 'struct Rect {\n    width: i32,\n    height: i32,\n}',
      write: 'impl Rect {\n    fn new(width: i32, height: i32) -> Self {\n        Self { width, height }\n    }\n\n    fn square(side: i32) -> Self {\n        Self::new(side, side)\n    }\n}',
      main: 'let a = Rect::new(2, 5);\nlet b = Rect::square(4);\nprintln!("{}x{} {}x{}", a.width, a.height, b.width, b.height);',
      hint: '`Self::new(side, side)` calls the other function.',
      shows: '2x5 4x4',
      tests: [after('let r', 'r = Rect::square(9)', 'r.width == 9 && r.height == 9'), after('let r', 'r = Rect::new(1, 2)', 'r.width == 1 && r.height == 2')],
    }),
    fnTask('medium', 'Only good values', {
      prompt: 'Write `Percent::new(value: i32) -> Self`, which keeps the value between 0 and 100, and the method `bar(&self) -> String`, which gives a `#` for every full 10 percent.',
      above: 'struct Percent {\n    value: i32,\n}',
      write: 'impl Percent {\n    fn new(value: i32) -> Self {\n        Self { value: value.clamp(0, 100) }\n    }\n\n    fn bar(&self) -> String {\n        "#".repeat(self.value as usize / 10)\n    }\n}',
      main: 'println!("{} {}", Percent::new(74).bar(), Percent::new(130).value);',
      hint: '`value.clamp(0, 100)` keeps a number between two limits. `repeat` wants a `usize`.',
      shows: '####### 100',
      calls: [['Percent::new(-5).value', 0], ['Percent::new(9).bar()', '""'], ['Percent::new(100).bar()', '"##########"']],
    }),
    fnTask('medium', 'From a text', {
      prompt: 'Write `Time::parse(text: &str) -> Self`, which makes a `Time` out of `9:05`, and the method `minutes(&self) -> i32`, which gives the minutes since midnight.',
      above: 'struct Time {\n    hour: i32,\n    minute: i32,\n}',
      write: 'impl Time {\n    fn parse(text: &str) -> Self {\n        let (hour, minute) = text.split_once(\':\').unwrap();\n        Self { hour: hour.parse().unwrap(), minute: minute.parse().unwrap() }\n    }\n\n    fn minutes(&self) -> i32 {\n        self.hour * 60 + self.minute\n    }\n}',
      main: 'let start = Time::parse("9:05");\nlet end = Time::parse("11:00");\nprintln!("{} minutes", end.minutes() - start.minutes());',
      hint: 'Cut at the colon. In the struct, `parse()` knows from the field that it should give an `i32`.',
      shows: '115 minutes',
      calls: [['Time::parse("00:00").minutes()', 0], ['Time::parse("23:59").minutes()', 1439], ['Time::parse("7:30").hour', 7]],
    }),
    fnTask('medium', 'Room in the bag', {
      prompt: 'Give `Bag` a constant `MAX: i32 = 4`, the function `new() -> Self` for an empty bag, and `put(&mut self) -> bool`, which puts one thing in, but only as long as there is room.',
      above: 'struct Bag {\n    items: i32,\n}',
      write: 'impl Bag {\n    const MAX: i32 = 4;\n\n    fn new() -> Self {\n        Self { items: 0 }\n    }\n\n    fn put(&mut self) -> bool {\n        if self.items >= Self::MAX {\n            return false;\n        }\n        self.items += 1;\n        true\n    }\n}',
      main: 'let mut bag = Bag::new();\nlet mut refused = 0;\nfor _ in 0..6 {\n    if !bag.put() {\n        refused += 1;\n    }\n}\nprintln!("{} of {}, {refused} refused", bag.items, Bag::MAX);',
      hint: '`const MAX: i32 = 4;` stands in the `impl` block. Inside, you write `Self::MAX`.',
      shows: '4 of 4, 2 refused',
      calls: [['Bag::MAX', 4], ['Bag::new().items', 0], ['Bag { items: 4 }.put()', false]],
    }),
    fnTask('hard', 'Euros and cents', {
      prompt: 'Write for `Money`, which counts in cents: `new(euros: i64, cents: i64) -> Self`, `plus(&self, other: &Money) -> Money`, `times(&self, n: i64) -> Money`, and `text(&self) -> String`, which gives `12.05`. None of the amounts is negative.',
      above: 'struct Money {\n    cents: i64,\n}',
      write: 'impl Money {\n    fn new(euros: i64, cents: i64) -> Self {\n        Self { cents: euros * 100 + cents }\n    }\n\n    fn plus(&self, other: &Money) -> Money {\n        Money { cents: self.cents + other.cents }\n    }\n\n    fn times(&self, n: i64) -> Money {\n        Money { cents: self.cents * n }\n    }\n\n    fn text(&self) -> String {\n        format!("{}.{:02}", self.cents / 100, self.cents % 100)\n    }\n}',
      main: 'let tea = Money::new(2, 35);\nlet cake = Money::new(3, 80);\nprintln!("{}", tea.times(3).plus(&cake).text());',
      hint: '`plus` and `times` change nothing, but give back new money. So calls can follow each other.',
      shows: '10.85',
      calls: [['Money::new(0, 5).text()', '"0.05"'], ['Money::new(0, 5).times(21).text()', '"1.05"'], ['Money::new(1, 250).cents', 350]],
    }),
    fnTask('hard', 'Built step by step', {
      prompt: 'A pizza has many settings. Write `Pizza::new() -> Self` (30 cm, no cheese on top, 0 toppings), and the three methods `size(self, cm: i32) -> Self`, `cheese(self) -> Self` and `topping(self) -> Self`, which each take the pizza, change one thing and give it back.',
      above: 'struct Pizza {\n    cm: i32,\n    extra_cheese: bool,\n    toppings: i32,\n}',
      write: 'impl Pizza {\n    fn new() -> Self {\n        Self { cm: 30, extra_cheese: false, toppings: 0 }\n    }\n\n    fn size(self, cm: i32) -> Self {\n        Self { cm, ..self }\n    }\n\n    fn cheese(self) -> Self {\n        Self { extra_cheese: true, ..self }\n    }\n\n    fn topping(mut self) -> Self {\n        self.toppings += 1;\n        self\n    }\n}',
      main: 'let pizza = Pizza::new().size(40).topping().cheese().topping();\nprintln!("{} cm, cheese: {}, toppings: {}", pizza.cm, pizza.extra_cheese, pizza.toppings);',
      hint: 'Either `Self { cm, ..self }`, or write `mut self`, change the field and give back `self`. This way of building is called the builder pattern.',
      shows: '40 cm, cheese: true, toppings: 2',
      tests: [after('let p', 'p = Pizza::new()', 'p.cm == 30 && !p.extra_cheese && p.toppings == 0'), after('let p', 'p = Pizza::new().topping().size(20)', 'p.cm == 20 && p.toppings == 1')],
    }),
    fnTask('expert', 'Real fractions', {
      prompt: 'Write `Fraction::new(top: i64, bottom: i64) -> Self`, which always makes the fraction as small as possible, and moves a minus to the top. If `bottom` is 0, it must panic. And write `plus(&self, other: &Fraction) -> Fraction`.',
      above: 'struct Fraction {\n    top: i64,\n    bottom: i64,\n}',
      write: 'impl Fraction {\n    fn new(top: i64, bottom: i64) -> Self {\n        if bottom == 0 {\n            panic!("the bottom of a fraction can\'t be 0");\n        }\n        let (mut a, mut b) = (top.abs(), bottom.abs());\n        while b != 0 {\n            (a, b) = (b, a % b);\n        }\n        let d = a * bottom.signum();\n        Self { top: top / d, bottom: bottom / d }\n    }\n\n    fn plus(&self, other: &Fraction) -> Fraction {\n        Fraction::new(self.top * other.bottom + other.top * self.bottom, self.bottom * other.bottom)\n    }\n}',
      main: 'let sum = Fraction::new(1, 2).plus(&Fraction::new(1, 6));\nprintln!("{}/{}", sum.top, sum.bottom);',
      hint: 'Euclid\'s trick gives the largest common divisor. If `plus` uses `new`, its result is shortened by itself. `bottom.signum()` is 1 or -1.',
      shows: '2/3',
      tests: [panics('Fraction::new(1, 0)'), after('let f', 'f = Fraction::new(4, -8)', 'f.top == -1 && f.bottom == 2'), after('let f', 'f = Fraction::new(0, 5)', 'f.top == 0 && f.bottom == 1'), after('let f', 'f = Fraction::new(1, 2).plus(&Fraction::new(-1, 2))', 'f.top == 0 && f.bottom == 1')],
    }),
    fnTask('expert', 'A dice that remembers', {
      prompt: 'Write `Dice::new(seed: u64) -> Self` and `roll(&mut self) -> u64`. For each roll, the seed becomes itself times 1103515245 plus 12345, and of that the rest by 2147483648. The result is the seed divided by 65536, the rest by `sides`, plus 1. A dice from `new` has 6 sides. `with_sides(self, sides: u64) -> Self` changes that.',
      above: 'struct Dice {\n    seed: u64,\n    sides: u64,\n}',
      write: 'impl Dice {\n    fn new(seed: u64) -> Self {\n        Self { seed, sides: 6 }\n    }\n\n    fn with_sides(self, sides: u64) -> Self {\n        Self { sides, ..self }\n    }\n\n    fn roll(&mut self) -> u64 {\n        self.seed = (self.seed * 1103515245 + 12345) % 2147483648;\n        self.seed / 65536 % self.sides + 1\n    }\n}',
      main: 'let mut dice = Dice::new(42);\nfor _ in 0..5 {\n    print!("{} ", dice.roll());\n}\nprintln!();',
      hint: 'Now the seed lives inside the struct, and nobody outside has to think about it.',
      shows: '2 6 6 4 3',
      tests: [after('let mut d = Dice::new(1)', 'd.roll()', 'd.seed == 1103527590 && d.sides == 6'), after('let d', 'd = Dice::new(5).with_sides(20)', 'd.seed == 5 && d.sides == 20'), ['With one side, it is always 1', isTrue('Dice::new(7).with_sides(1).roll() == 1')]],
    }),
  ],
  questions: [
    mc('How do you call `new`, which belongs to the type `Player`?', ['Player::new("Ana")', 'Player.new("Ana")', 'new Player("Ana")', 'player.new("Ana")'], 0, 'Like `String::new()`.', fnGives('3', 'struct P {\n    lives: i32,\n}\n\nimpl P {\n    fn new() -> Self {\n        Self { lives: 3 }\n    }\n}', 'println!("{}", P::new().lives);')),
    mc('What is `Self`, with a capital letter?', ['The type of the impl block', 'The value before the point', 'A copy', 'A variable'], 0, 'In `impl Player`, it is `Player`.'),
    mc('How can you tell a method from a function of the type?', ['A method has self as its first parameter', 'A method has a capital letter', 'A method stands in main', 'A method gives back nothing'], 0, 'Without `self`, there is no value it works on.'),
    mc('Is `new` a special word in Rust?', ['No, it is just the usual name', 'Yes, like fn', 'Yes, it asks for memory', 'It is forbidden'], 0, 'You could call it `start`, but everybody looks for `new`.'),
    mc('Why should `new` check its values?', ['So that no wrong value can come into being', 'So that it takes longer', 'Because Rust demands it', 'So that it can\'t be called'], 0, 'After that, all methods can rely on them.'),
    mc('What does `Self { cm: 40, ..self }` give?', ['A new value with 40 for cm, and the rest from self', 'Only a cm', 'An error, always', 'A range'], 0, 'So you needn\'t write all fields.', fnGives('40 2', 'struct P {\n    cm: i32,\n    n: i32,\n}\n\nimpl P {\n    fn size(self, cm: i32) -> Self {\n        Self { cm, ..self }\n    }\n}', 'let p = P { cm: 30, n: 2 }.size(40);\nprintln!("{} {}", p.cm, p.n);')),
    mc('How do you call the constant `MAX` of `Bag` from `main`?', ['Bag::MAX', 'MAX', 'bag.MAX', 'Self::MAX'], 0, 'It belongs to the type.', fnGives('5', 'struct Bag;\n\nimpl Bag {\n    const MAX: i32 = 5;\n}', 'println!("{}", Bag::MAX);')),
    mc('May a type have several functions that make a value?', ['Yes, with different names', 'No, only new', 'Yes, all called new', 'Only two'], 0, 'For example `Rect::new(2, 5)` and `Rect::square(4)`.', fnFails('E0592', 'struct R;\n\nimpl R {\n    fn new() -> Self {\n        R\n    }\n}\n\nimpl R {\n    fn new(n: i32) -> Self {\n        R\n    }\n}', 'R::new();')),
    qShort('Which two signs stand between a type and its function, as in `String…new()`?', '::', 'A point is for values.'),
  ],
})
