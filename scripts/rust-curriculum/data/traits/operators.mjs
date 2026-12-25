// Traits and generics: Plus and minus for your own types. Lesson, Try-it snippets, challenges and quiz.
import { after, fnExample, fnFails, fnProgram, fnTask, makeTopic, matches, mc, panics, qShort, rust, snippet, STD } from '../_builders.mjs'

export default makeTopic({
  id: 'operators',
  title: 'Plus and minus for your own types',
  paragraphs: [
    'What does `a + b` really do? It calls a method: `a.add(b)`. And this method comes from a trait, `Add`. So you can teach your own types to add:',
    fnExample(rust`use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Point {
    x: i32,
    y: i32,
}

impl Add for Point {
    type Output = Point;

    fn add(self, other: Point) -> Point {
        Point { x: self.x + other.x, y: self.y + other.y }
    }
}`, rust`let a = Point { x: 1, y: 2 };
let b = Point { x: 10, y: 20 };
println!("{:?}", a + b);`),
    '`type Output = Point;` says what comes out. It needn\'t be the same type: a time minus a time is a duration.',
    '| Sign | Trait | Method |\n| --- | --- | --- |\n| `a + b` | `Add` | `add` |\n| `a - b` | `Sub` | `sub` |\n| `a * b` | `Mul` | `mul` |\n| `-a` | `Neg` | `neg` |\n| `a += b` | `AddAssign` | `add_assign(&mut self, …)` |\n| `a[i]` | `Index` | `index(&self, i) -> &…` |\n| `a == b` | `PartialEq` | `eq(&self, &other)` |',
    `The other side may be of another type. Then you write it in angle brackets:\n\n${fnExample(rust`use std::ops::Mul;

#[derive(Debug)]
struct Point {
    x: i32,
    y: i32,
}

impl Mul<i32> for Point {
    type Output = Point;

    fn mul(self, n: i32) -> Point {
        Point { x: self.x * n, y: self.y * n }
    }
}`, 'println!("{:?}", Point { x: 1, y: 2 } * 3);')}`,
    '`add` takes `self`, so both values move into it. For small types, a `derive(Clone, Copy)` helps. Then you can go on using them.',
    'Only do it if everybody understands at once what the sign means. A point plus a point: yes. A customer plus a customer: no. There, a method with a name is better.',
  ],
  sandboxCode: fnProgram(rust`use std::ops::{Add, Neg, Sub};

#[derive(Debug, Clone, Copy, PartialEq)]
struct Money(i32);

impl Add for Money {
    type Output = Money;
    fn add(self, other: Money) -> Money {
        Money(self.0 + other.0)
    }
}

impl Sub for Money {
    type Output = Money;
    fn sub(self, other: Money) -> Money {
        Money(self.0 - other.0)
    }
}

impl Neg for Money {
    type Output = Money;
    fn neg(self) -> Money {
        Money(-self.0)
    }
}`, rust`let a = Money(500);
let b = Money(120);
println!("{:?} {:?} {:?}", a + b, a - b, -b);`),
  sandboxSnippets: [
    snippet('Not taught yet', fnProgram(rust`// Shows an error: nobody has said what + means for a Cat.
struct Cat;`, 'let two = Cat + Cat;')),
    snippet('Square brackets', fnProgram(rust`use std::ops::Index;

struct Week([i32; 7]);

impl Index<&str> for Week {
    type Output = i32;

    fn index(&self, day: &str) -> &i32 {
        match day {
            "Sat" => &self.0[5],
            "Sun" => &self.0[6],
            _ => &self.0[0],
        }
    }
}`, 'let week = Week([1, 2, 3, 4, 5, 6, 7]);\nprintln!("{} {}", week["Sat"], week["Sun"]);')),
  ],
  readMore: STD('ops/index', 'Rust reference: Operators'),
  challenges: [
    fnTask('easy', 'Add up the time', {
      prompt: 'Give `Minutes` a `+`.',
      headers: ['std::ops::Add'],
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nstruct Minutes(u32);',
      write: 'impl Add for Minutes {\n    type Output = Minutes;\n\n    fn add(self, other: Minutes) -> Minutes {\n        Minutes(self.0 + other.0)\n    }\n}',
      main: 'let (a, b) = (Minutes(20), Minutes(45));\nprintln!("{:?}", a + b);',
      hint: '`impl Add for Minutes`, with `type Output = Minutes;` and `fn add(self, other: Minutes) -> Minutes`.',
      shows: 'Minutes(65)',
      calls: [['Minutes(1) + Minutes(2) + Minutes(3)', 'Minutes(6)']],
    }),
    fnTask('easy', 'The other direction', {
      prompt: 'Give `Step` a minus in front: `-Step { x: 1, y: -2 }` is `Step { x: -1, y: 2 }`.',
      headers: ['std::ops::Neg'],
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nstruct Step {\n    x: i32,\n    y: i32,\n}',
      write: 'impl Neg for Step {\n    type Output = Step;\n\n    fn neg(self) -> Step {\n        Step { x: -self.x, y: -self.y }\n    }\n}',
      main: 'println!("{:?}", -Step { x: 1, y: -2 });',
      hint: 'The trait is `Neg`, and the method `neg(self)`.',
      shows: 'Step { x: -1, y: 2 }',
      calls: [['-Step { x: 0, y: 5 }', 'Step { x: 0, y: -5 }'], ['-(-Step { x: 3, y: 4 })', 'Step { x: 3, y: 4 }']],
    }),
    fnTask('easy', 'Three times as much', {
      prompt: 'Give `Recipe` a `* u32`, so that all amounts are multiplied: `Recipe { eggs: 2, flour: 100 } * 3`.',
      headers: ['std::ops::Mul'],
      above: '#[derive(Debug, PartialEq)]\nstruct Recipe {\n    eggs: u32,\n    flour: u32,\n}',
      write: 'impl Mul<u32> for Recipe {\n    type Output = Recipe;\n\n    fn mul(self, n: u32) -> Recipe {\n        Recipe { eggs: self.eggs * n, flour: self.flour * n }\n    }\n}',
      main: 'println!("{:?}", Recipe { eggs: 2, flour: 100 } * 3);',
      hint: '`impl Mul<u32> for Recipe`, and `fn mul(self, n: u32) -> Recipe`.',
      shows: 'Recipe { eggs: 6, flour: 300 }',
      calls: [['Recipe { eggs: 1, flour: 5 } * 0', 'Recipe { eggs: 0, flour: 0 }']],
    }),
    fnTask('medium', 'From one place to the next', {
      prompt: 'Two different types: a `Place` minus a `Place` gives a `Way`. A `Place` plus a `Way` gives a `Place`. Write both.',
      headers: ['std::ops::{Add, Sub}'],
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nstruct Place(i32);\n\n#[derive(Debug, Clone, Copy, PartialEq)]\nstruct Way(i32);',
      write: 'impl Sub for Place {\n    type Output = Way;\n\n    fn sub(self, other: Place) -> Way {\n        Way(self.0 - other.0)\n    }\n}\n\nimpl Add<Way> for Place {\n    type Output = Place;\n\n    fn add(self, way: Way) -> Place {\n        Place(self.0 + way.0)\n    }\n}',
      main: 'let (home, school) = (Place(10), Place(35));\nlet way = school - home;\nprintln!("{way:?} {:?}", school + way);',
      hint: 'For the minus, `type Output = Way;`. For the plus, `impl Add<Way> for Place`.',
      shows: 'Way(25) Place(60)',
      calls: [['Place(1) - Place(5)', 'Way(-4)'], ['Place(1) + Way(-1)', 'Place(0)']],
    }),
    fnTask('medium', 'Into the basket', {
      prompt: 'Give `Basket` two kinds of `+=`: `basket += 5` adds a price, and `basket += other` takes over everything from another basket.',
      headers: ['std::ops::AddAssign'],
      above: '#[derive(Debug, Default)]\nstruct Basket {\n    count: u32,\n    total: u32,\n}',
      write: 'impl AddAssign<u32> for Basket {\n    fn add_assign(&mut self, price: u32) {\n        self.count += 1;\n        self.total += price;\n    }\n}\n\nimpl AddAssign for Basket {\n    fn add_assign(&mut self, other: Basket) {\n        self.count += other.count;\n        self.total += other.total;\n    }\n}',
      main: 'let mut a = Basket::default();\na += 5;\na += 3;\na += Basket { count: 2, total: 10 };\nprintln!("{a:?}");',
      hint: 'Two `impl`: `AddAssign<u32>` and `AddAssign`. The method `add_assign(&mut self, …)` gives nothing back.',
      shows: 'Basket { count: 4, total: 18 }',
      tests: [after('let mut b = Basket::default()', '{ b += 0; }', 'b.count == 1 && b.total == 0')],
    }),
    fnTask('medium', 'What is equal?', {
      prompt: 'Two `Word` should count as equal if they only differ in capital letters. So don\'t use a `derive`, but write `PartialEq` yourself. Its method is `eq(&self, other: &Self) -> bool`.',
      above: '#[derive(Debug)]\nstruct Word(String);\n\nfn word(text: &str) -> Word {\n    Word(text.to_string())\n}',
      write: 'impl PartialEq for Word {\n    fn eq(&self, other: &Self) -> bool {\n        self.0.to_lowercase() == other.0.to_lowercase()\n    }\n}',
      main: 'println!("{} {}", word("Crab") == word("cRAB"), word("Crab") == word("Crap"));\nprintln!("{}", [word("a"), word("B")].contains(&word("b")));',
      hint: 'Compare both texts in small letters. `!=` and `contains` work by themselves then.',
      shows: 'true false\ntrue',
      calls: [['word("É") == word("é")', true], ['word("a") != word("b")', true]],
    }),
    fnTask('hard', 'Fractions', {
      prompt: 'Write `Fraction` with `new(top: i32, bottom: i32) -> Self`, which always reduces it (2/4 becomes 1/2) and keeps the lower number positive. Then `+`, `*` and a `Display`: `1/2`, and `3` for 3/1. The lower number is never 0.',
      headers: ['std::fmt', 'std::ops::{Add, Mul}'],
      write: '#[derive(Debug, Clone, Copy, PartialEq)]\nstruct Fraction {\n    top: i32,\n    bottom: i32,\n}\n\nfn common(a: i32, b: i32) -> i32 {\n    if b == 0 { a.abs() } else { common(b, a % b) }\n}\n\nimpl Fraction {\n    fn new(top: i32, bottom: i32) -> Self {\n        let mut d = common(top, bottom);\n        if bottom < 0 {\n            d = -d;\n        }\n        Self { top: top / d, bottom: bottom / d }\n    }\n}\n\nimpl Add for Fraction {\n    type Output = Fraction;\n\n    fn add(self, other: Fraction) -> Fraction {\n        Fraction::new(self.top * other.bottom + other.top * self.bottom, self.bottom * other.bottom)\n    }\n}\n\nimpl Mul for Fraction {\n    type Output = Fraction;\n\n    fn mul(self, other: Fraction) -> Fraction {\n        Fraction::new(self.top * other.top, self.bottom * other.bottom)\n    }\n}\n\nimpl fmt::Display for Fraction {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        if self.bottom == 1 { write!(f, "{}", self.top) } else { write!(f, "{}/{}", self.top, self.bottom) }\n    }\n}',
      main: 'let (half, third) = (Fraction::new(2, 4), Fraction::new(1, 3));\nprintln!("{} {} {}", half, half + third, half * third);\nprintln!("{} {}", half + half, Fraction::new(3, -6));',
      hint: 'For reducing, you need the greatest common divisor: `common(a, b)` is `a` if `b` is 0, and otherwise `common(b, a % b)`. Add and Mul simply end with `Fraction::new(…)`.',
      shows: '1/2 5/6 1/6\n1 -1/2',
      calls: [['Fraction::new(0, 5).to_string()', '"0"'], ['Fraction::new(-4, -6).to_string()', '"2/3"'], ['(Fraction::new(1, 2) + Fraction::new(-1, 2)).to_string()', '"0"']],
    }),
    fnTask('hard', 'Sum of a whole list', {
      prompt: 'If your type has `Sum`, `iter().sum()` works with it. Give `Money(i64)` a `+` and `impl Sum for Money`: `fn sum<I: Iterator<Item = Money>>(iter: I) -> Money`. Then write `total(prices: &[Money]) -> Money`, which uses `.sum()`.',
      headers: ['std::iter::Sum', 'std::ops::Add'],
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nstruct Money(i64);',
      write: 'impl Add for Money {\n    type Output = Money;\n\n    fn add(self, other: Money) -> Money {\n        Money(self.0 + other.0)\n    }\n}\n\nimpl Sum for Money {\n    fn sum<I: Iterator<Item = Money>>(iter: I) -> Money {\n        let mut total = Money(0);\n        for money in iter {\n            total = total + money;\n        }\n        total\n    }\n}\n\nfn total(prices: &[Money]) -> Money {\n    prices.iter().copied().sum()\n}',
      main: 'println!("{:?}", total(&[Money(150), Money(50)]));\nprintln!("{:?}", total(&[]));',
      hint: 'In `sum`, a loop over `iter`, beginning with `Money(0)`. In `total`, `iter()` gives references, so put a `.copied()` before `.sum()`.',
      shows: 'Money(200)\nMoney(0)',
      calls: [['vec![Money(1), Money(-3)].into_iter().sum::<Money>()', 'Money(-2)']],
      tests: [['Uses sum()', matches('\\.sum(::<\\w+>)?\\(\\)')]],
    }),
    fnTask('expert', 'A board with brackets', {
      prompt: 'Write `Board` with 3 times 3 characters, at the beginning all `.`: `Board::new()`. With `Index` and `IndexMut`, `board[(row, column)]` should work, for reading and for writing. A place that doesn\'t exist may panic, as with a list, but `board[(0, 3)]` must not be the first cell of the next row. And `Display`: three lines, without a line break at the end.',
      headers: ['std::fmt', 'std::ops::{Index, IndexMut}'],
      write: "struct Board {\n    cells: [[char; 3]; 3],\n}\n\nimpl Board {\n    fn new() -> Self {\n        Self { cells: [['.'; 3]; 3] }\n    }\n}\n\nimpl Index<(usize, usize)> for Board {\n    type Output = char;\n\n    fn index(&self, (row, column): (usize, usize)) -> &char {\n        &self.cells[row][column]\n    }\n}\n\nimpl IndexMut<(usize, usize)> for Board {\n    fn index_mut(&mut self, (row, column): (usize, usize)) -> &mut char {\n        &mut self.cells[row][column]\n    }\n}\n\nimpl fmt::Display for Board {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        let rows: Vec<String> = self.cells.iter().map(|row| row.iter().collect()).collect();\n        write!(f, \"{}\", rows.join(\"\\n\"))\n    }\n}",
      main: "let mut board = Board::new();\nboard[(1, 2)] = 'X';\nboard[(0, 0)] = 'O';\nprintln!(\"{board}\");\nprintln!(\"{} {}\", board[(1, 2)], board[(2, 2)]);",
      hint: '`impl Index<(usize, usize)> for Board` with `type Output = char;` and `fn index(&self, place: (usize, usize)) -> &char`. `IndexMut` has only `index_mut`, which gives a `&mut char`.',
      shows: 'O..\n..X\n...\nX .',
      tests: [after('let mut b = Board::new()', "b[(2, 1)] = 'Z'", "b[(2, 1)] == 'Z' && b.to_string() == \"...\\n...\\n.Z.\""), panics('Board::new()[(0, 3)]')],
    }),
    fnTask('expert', 'Vectors in space', {
      prompt: 'Write `Vec3 { x, y, z }` with `f64` and `Copy`, and with it `+`, `-`, `* f64`, and also `2.0 * v`, with the number in front. And the methods `dot(self, other: Vec3) -> f64` and `length(self) -> f64`. Then `middle(points: &[Vec3]) -> Option<Vec3>`, the average of all points.',
      headers: ['std::ops::{Add, Mul, Sub}'],
      write: '#[derive(Debug, Clone, Copy, PartialEq)]\nstruct Vec3 {\n    x: f64,\n    y: f64,\n    z: f64,\n}\n\nimpl Add for Vec3 {\n    type Output = Vec3;\n\n    fn add(self, o: Vec3) -> Vec3 {\n        Vec3 { x: self.x + o.x, y: self.y + o.y, z: self.z + o.z }\n    }\n}\n\nimpl Mul<f64> for Vec3 {\n    type Output = Vec3;\n\n    fn mul(self, n: f64) -> Vec3 {\n        Vec3 { x: self.x * n, y: self.y * n, z: self.z * n }\n    }\n}\n\nimpl Mul<Vec3> for f64 {\n    type Output = Vec3;\n\n    fn mul(self, v: Vec3) -> Vec3 {\n        v * self\n    }\n}\n\nimpl Sub for Vec3 {\n    type Output = Vec3;\n\n    fn sub(self, o: Vec3) -> Vec3 {\n        self + o * -1.0\n    }\n}\n\nimpl Vec3 {\n    fn dot(self, o: Vec3) -> f64 {\n        self.x * o.x + self.y * o.y + self.z * o.z\n    }\n\n    fn length(self) -> f64 {\n        self.dot(self).sqrt()\n    }\n}\n\nfn middle(points: &[Vec3]) -> Option<Vec3> {\n    let mut sum = *points.first()?;\n    for &point in &points[1..] {\n        sum = sum + point;\n    }\n    Some(sum * (1.0 / points.len() as f64))\n}',
      main: 'let a = Vec3 { x: 1.0, y: 2.0, z: 2.0 };\nlet b = Vec3 { x: 3.0, y: 0.0, z: 0.0 };\nprintln!("{:?}", a + 2.0 * b);\nprintln!("{} {}", a.length(), a.dot(b));\nprintln!("{:?} {:?}", middle(&[a, b]), a - a);',
      hint: 'For the number in front: `impl Mul<Vec3> for f64`. That is allowed, because `Vec3` is yours. The length is the root of `self.dot(self)`.',
      shows: 'Vec3 { x: 7.0, y: 2.0, z: 2.0 }\n3 3\nSome(Vec3 { x: 2.0, y: 1.0, z: 1.0 }) Vec3 { x: 0.0, y: 0.0, z: 0.0 }',
      calls: [['middle(&[])', 'None'], ['Vec3 { x: 0.0, y: 3.0, z: 4.0 }.length()', '5.0'], ['Vec3 { x: 1.0, y: 1.0, z: 1.0 } * 2.0 == 2.0 * Vec3 { x: 1.0, y: 1.0, z: 1.0 }', true]],
    }),
  ],
  questions: [
    mc('What does `a + b` call?', ['The method add of the trait Add', 'A special command of the processor only', 'The function plus', 'Nothing'], 0, 'So you can teach it to your own types.'),
    mc('What does `type Output = Way;` say?', ['The result of the calculation is a Way', 'Way is shown', 'The other side must be a Way', 'Way is a new type'], 0, 'It may be another type than the two sides.'),
    mc('Which trait belongs to `a += b`?', ['AddAssign', 'Add', 'Sum', 'PlusEqual'], 0, 'Its method gets a `&mut self`.', fnFails('E0368', 'use std::ops::Add;\n\n#[derive(Clone, Copy)]\nstruct M(i32);\n\nimpl Add for M {\n    type Output = M;\n    fn add(self, o: M) -> M {\n        M(self.0 + o.0)\n    }\n}', 'let mut a = M(1);\na += M(2);')),
    mc('After `let c = a + b;`, you can\'t use `a` any more. What helps for a small type?', ['derive(Clone, Copy)', 'let mut a', 'pub', 'Another sign'], 0, '`add` takes `self`, so the value moves in.', fnFails('E0382', 'use std::ops::Add;\n\nstruct M(i32);\n\nimpl Add for M {\n    type Output = M;\n    fn add(self, o: M) -> M {\n        M(self.0 + o.0)\n    }\n}', 'let (a, b) = (M(1), M(2));\nlet c = a + b;\nprintln!("{}", a.0);')),
    mc('How do you allow `point * 3`?', ['impl Mul<i32> for Point', 'impl Mul for Point', 'impl Point for Mul<i32>', 'impl i32 for Point'], 0, 'The type of the right side stands in angle brackets.'),
    mc('And `2.0 * point`?', ['impl Mul<Point> for f64', 'It works with the same impl', 'It isn\'t possible', 'impl Mul<f64> for Point'], 0, 'Now `f64` is on the left. You may do that, because `Point` is yours.'),
    mc('For which type is a `+` a good idea?', ['Money', 'Customer', 'Door', 'Password'], 0, 'Everybody knows at once what is meant.'),
    mc('You write `PartialEq` yourself. Which method must you write?', ['eq', 'equal', '==', 'cmp'], 0, '`fn eq(&self, other: &Self) -> bool`. You get `!=` as a present.'),
    qShort('Which trait makes `-a` possible? Write its name.', 'Neg', 'Its method is `neg(self)`.'),
  ],
})
