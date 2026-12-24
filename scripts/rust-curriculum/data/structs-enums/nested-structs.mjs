// Structs and enums: Structs inside structs. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'nested_structs',
  title: 'Structs inside structs',
  paragraphs: [
    'A field can have any type, also another struct. So large things are built out of small ones:',
    fnExample(rust`struct Point {
    x: i32,
    y: i32,
}

struct Robot {
    name: String,
    place: Point,
}`, rust`let mut robot = Robot {
    name: String::from("Robi"),
    place: Point { x: 0, y: 0 },
};
robot.place.x += 5;
println!("{} is at {}, {}", robot.name, robot.place.x, robot.place.y);`),
    'With each point, you go one step further in: `robot.place.x`.',
    'The robot **owns** its place and its name. If the robot moves to another variable, everything moves with it, and when it ends, everything is cleaned up. You don\'t have to do anything for that.',
    'Methods should stay where they belong. `Point` knows how to calculate a distance, and `Robot` uses it: `self.place.distance(&goal)`. Then `Robot` needn\'t know how it works.',
    `Arrays of structs work, too. In a loop, go through them with \`&\`, so that nothing moves out:\n\n${fnExample(rust`struct Item {
    name: &'static str,
    price: i32,
}`, rust`let items = [Item { name: "tea", price: 3 }, Item { name: "cake", price: 4 }];
let mut total = 0;
for item in &items {
    total += item.price;
}
println!("{} things for {total}, first {}", items.len(), items[0].name);`)}`,
    `A struct without names for its fields is called a **tuple struct**. That is handy for giving a number a meaning: \`struct Metres(f64);\`. Its value is \`.0\`. So nobody can mix up metres and seconds by accident.`,
  ],
  sandboxCode: fnProgram(rust`#[derive(Debug)]
struct Engine {
    power: i32,
}

#[derive(Debug)]
struct Car {
    name: String,
    engine: Engine,
}`, rust`let mut car = Car { name: String::from("Beetle"), engine: Engine { power: 50 } };
car.engine.power += 10;
println!("{car:#?}");`),
  sandboxSnippets: [
    snippet('A number with a meaning', fnProgram(rust`// Shows an error: seconds aren't metres.
struct Metres(f64);
struct Seconds(f64);

fn speed(way: Metres, time: Seconds) -> f64 {
    way.0 / time.0
}`, 'println!("{}", speed(Seconds(9.8), Metres(100.0)));')),
    snippet('Two owners?', fnProgram(rust`// Shows an error: the address has moved into the first person.
struct Person {
    address: String,
}`, rust`let address = String::from("1 Main Street");
let ana = Person { address };
let ben = Person { address };
println!("{} {}", ana.address, ben.address);`)),
  ],
  readMore: BOOK('ch05-01-defining-structs', 'The Rust Book: Defining Structs'),
  challenges: [
    fnTask('easy', 'One step further in', {
      prompt: 'Show where the robot is: `Robi: 3, 7`.',
      starter: fnProgram('struct Point {\n    x: i32,\n    y: i32,\n}\n\nstruct Robot {\n    name: String,\n    place: Point,\n}', 'let robot = Robot { name: String::from("Robi"), place: Point { x: 3, y: 7 } };\n'),
      answer: fnProgram('struct Point {\n    x: i32,\n    y: i32,\n}\n\nstruct Robot {\n    name: String,\n    place: Point,\n}', 'let robot = Robot { name: String::from("Robi"), place: Point { x: 3, y: 7 } };\nprintln!("{}: {}, {}", robot.name, robot.place.x, robot.place.y);'),
      hint: '`robot.place.x`',
      shows: 'Robi: 3, 7',
      again: { swap: [['x: 3', 'x: 0'], ['"Robi"', '"R2"']], shows: 'R2: 0, 7' },
    }),
    fnTask('easy', 'An address for a person', {
      prompt: 'Write `Address` with `street: String` and `town: String`, and `Person` with `name: String` and `home: Address`.',
      write: 'struct Address {\n    street: String,\n    town: String,\n}\n\nstruct Person {\n    name: String,\n    home: Address,\n}',
      main: 'let ana = Person {\n    name: "Ana".to_string(),\n    home: Address { street: "Main Street 1".to_string(), town: "Rome".to_string() },\n};\nprintln!("{}, {}, {}", ana.name, ana.home.street, ana.home.town);',
      hint: 'The type of the field `home` is `Address`.',
      shows: 'Ana, Main Street 1, Rome',
      again: { swap: [['"Rome"', '"Oslo"']], shows: 'Ana, Main Street 1, Oslo' },
    }),
    fnTask('easy', 'What does it cost?', {
      prompt: 'Write `total(items: &[Item]) -> i32`, which adds up all prices.',
      above: 'struct Item {\n    name: &\'static str,\n    price: i32,\n}',
      write: 'fn total(items: &[Item]) -> i32 {\n    let mut sum = 0;\n    for item in items {\n        sum += item.price;\n    }\n    sum\n}',
      main: 'let items = [Item { name: "tea", price: 3 }, Item { name: "cake", price: 4 }];\nprintln!("{} euros for {} and {}", total(&items), items[0].name, items[1].name);',
      hint: 'In the loop, `item.price` is the price of each one.',
      shows: '7 euros for tea and cake',
      calls: [['total(&[])', 0], ['total(&[Item { name: "x", price: 9 }])', 9]],
    }),
    fnTask('medium', 'Every part knows its job', {
      prompt: 'Write the method `steps(&self, other: &Point) -> i32` for `Point`: how many steps it is, if you can only go up, down, left and right. And `way_home(&self) -> i32` for `Robot`, which uses it for the way back to `home`.',
      above: 'struct Point {\n    x: i32,\n    y: i32,\n}\n\nstruct Robot {\n    place: Point,\n    home: Point,\n}',
      write: 'impl Point {\n    fn steps(&self, other: &Point) -> i32 {\n        (self.x - other.x).abs() + (self.y - other.y).abs()\n    }\n}\n\nimpl Robot {\n    fn way_home(&self) -> i32 {\n        self.place.steps(&self.home)\n    }\n}',
      main: 'let robot = Robot { place: Point { x: 4, y: -2 }, home: Point { x: 1, y: 2 } };\nprintln!("{}", robot.way_home());',
      hint: 'Two `impl` blocks. The one for `Robot` has only one line: `self.place.steps(&self.home)`.',
      shows: '7',
      calls: [['Point { x: 0, y: 0 }.steps(&Point { x: 0, y: 0 })', 0], ['Point { x: -3, y: 1 }.steps(&Point { x: 3, y: 1 })', 6]],
      tests: [['Robot uses steps', matches('way_home[\\s\\S]*\\.steps\\(')]],
    }),
    fnTask('medium', 'Change something inside', {
      prompt: 'Write the method `drive(&mut self, km: i32) -> bool` for `Car`. For every 10 km, it needs 1 litre (the distance can always be divided by 10). If the tank doesn\'t hold enough, nothing changes, and the answer is `false`.',
      above: 'struct Tank {\n    litres: i32,\n}\n\nstruct Car {\n    km: i32,\n    tank: Tank,\n}',
      write: 'impl Car {\n    fn drive(&mut self, km: i32) -> bool {\n        let needed = km / 10;\n        if needed > self.tank.litres {\n            return false;\n        }\n        self.tank.litres -= needed;\n        self.km += km;\n        true\n    }\n}',
      main: 'let mut car = Car { km: 1000, tank: Tank { litres: 30 } };\nprintln!("{} {}", car.drive(250), car.drive(100));\nprintln!("{} km, {} litres", car.km, car.tank.litres);',
      hint: '`self.tank.litres` is two steps further in. Change both fields only when there is enough.',
      shows: 'true false\n1250 km, 5 litres',
      tests: [after('let mut c = Car { km: 0, tank: Tank { litres: 2 } }', 'c.drive(20)', 'c.km == 20 && c.tank.litres == 0'), after('let mut c = Car { km: 0, tank: Tank { litres: 2 } }', 'c.drive(30)', 'c.km == 0 && c.tank.litres == 2')],
    }),
    fnTask('medium', 'Metres are not feet', {
      prompt: 'Make two tuple structs, `Metres(f64)` and `Feet(f64)`, and the method `to_metres(&self) -> Metres` for `Feet`. One foot is 0.3048 metres.',
      write: 'struct Metres(f64);\nstruct Feet(f64);\n\nimpl Feet {\n    fn to_metres(&self) -> Metres {\n        Metres(self.0 * 0.3048)\n    }\n}',
      main: 'let height = Feet(30.0);\nlet Metres(value) = height.to_metres();\nprintln!("{:.3} m, before: {} ft", value, height.0);',
      hint: '`struct Feet(f64);`, with a semicolon. The number inside is `self.0`.',
      shows: '9.144 m, before: 30 ft',
      tests: [['10 feet are 3.048 metres', isTrue('(Feet(10.0).to_metres().0 - 3.048).abs() < 0.000001')]],
    }),
    fnTask('hard', 'The best player', {
      prompt: 'Write `best(players: &[Player]) -> &Player`, which gives a reference to the player with the most points. The list isn\'t empty, and if two are the same, it is the first one.',
      above: 'struct Player {\n    name: &\'static str,\n    points: i32,\n}',
      write: 'fn best(players: &[Player]) -> &Player {\n    let mut best = &players[0];\n    for player in players {\n        if player.points > best.points {\n            best = player;\n        }\n    }\n    best\n}',
      main: 'let players = [\n    Player { name: "Ana", points: 72 },\n    Player { name: "Ben", points: 90 },\n    Player { name: "Mia", points: 90 },\n];\nprintln!("{}", best(&players).name);',
      hint: 'Begin with `let mut best = &players[0];`. Nothing is copied. `best` only points to another player.',
      shows: 'Ben',
      calls: [['best(&[Player { name: "x", points: -5 }]).name', '"x"'], ['best(&[Player { name: "x", points: -5 }, Player { name: "y", points: -4 }]).name', '"y"']],
    }),
    fnTask('hard', 'A shelf with a limit', {
      prompt: 'Write for `Shelf`: `new(limit: i32) -> Self`, `put(&mut self, thing: Box3) -> bool`, which stacks a box if it isn\'t too heavy, and `height(&self) -> i32`. The shelf keeps a `Load` with the sum of all weights and heights.',
      above: 'struct Box3 {\n    weight: i32,\n    height: i32,\n}\n\nstruct Load {\n    weight: i32,\n    height: i32,\n}\n\nstruct Shelf {\n    limit: i32,\n    load: Load,\n}',
      write: 'impl Shelf {\n    fn new(limit: i32) -> Self {\n        Self { limit, load: Load { weight: 0, height: 0 } }\n    }\n\n    fn put(&mut self, thing: Box3) -> bool {\n        if self.load.weight + thing.weight > self.limit {\n            return false;\n        }\n        self.load.weight += thing.weight;\n        self.load.height += thing.height;\n        true\n    }\n\n    fn height(&self) -> i32 {\n        self.load.height\n    }\n}',
      main: 'let mut shelf = Shelf::new(20);\nfor weight in [8, 9, 5, 3] {\n    println!("{weight}: {}", shelf.put(Box3 { weight, height: 10 }));\n}\nprintln!("{} cm", shelf.height());',
      hint: '`new` makes the inner struct, too: `load: Load { weight: 0, height: 0 }`.',
      shows: '8: true\n9: true\n5: false\n3: true\n30 cm',
      tests: [after('let mut s = Shelf::new(5)', 's.put(Box3 { weight: 5, height: 7 })', 's.height() == 7 && s.load.weight == 5'), after('let mut s = Shelf::new(5)', 's.put(Box3 { weight: 6, height: 7 })', 's.height() == 0')],
    }),
    fnTask('expert', 'Inside or outside?', {
      prompt: 'Write `contains(&self, p: &Point) -> bool` for `Rect` (the edges belong to it), and `union(&self, other: &Rect) -> Rect`, which gives the smallest rectangle that contains both. A `Rect` has the corners `low` (the smaller values) and `high`.',
      above: '#[derive(Debug, PartialEq)]\nstruct Point {\n    x: i32,\n    y: i32,\n}\n\n#[derive(Debug, PartialEq)]\nstruct Rect {\n    low: Point,\n    high: Point,\n}',
      write: 'impl Rect {\n    fn contains(&self, p: &Point) -> bool {\n        p.x >= self.low.x && p.x <= self.high.x && p.y >= self.low.y && p.y <= self.high.y\n    }\n\n    fn union(&self, other: &Rect) -> Rect {\n        Rect {\n            low: Point { x: self.low.x.min(other.low.x), y: self.low.y.min(other.low.y) },\n            high: Point { x: self.high.x.max(other.high.x), y: self.high.y.max(other.high.y) },\n        }\n    }\n}',
      main: 'let a = Rect { low: Point { x: 0, y: 0 }, high: Point { x: 4, y: 4 } };\nlet b = Rect { low: Point { x: 3, y: -2 }, high: Point { x: 9, y: 1 } };\nlet both = a.union(&b);\nprintln!("{} {}", a.contains(&Point { x: 4, y: 0 }), a.contains(&Point { x: 5, y: 0 }));\nprintln!("{} {} {} {}", both.low.x, both.low.y, both.high.x, both.high.y);',
      hint: 'For the union, take the smaller values for `low` and the larger ones for `high`.',
      shows: 'true false\n0 -2 9 4',
      tests: [['A rectangle joined with itself stays the same', isTrue('{ let r = Rect { low: Point { x: 1, y: 2 }, high: Point { x: 3, y: 4 } }; r.union(&r) == r && r.contains(&r.low) && r.contains(&r.high) && !r.contains(&Point { x: 2, y: 5 }) }')]],
    }),
    fnTask('expert', 'A small bank', {
      prompt: 'Write `transfer(&mut self, from: usize, to: usize, amount: i32) -> bool` for `Bank`. It moves money from one account to another, and answers `false` if one of the places doesn\'t exist, both are the same, or there isn\'t enough money. Then nothing changes.',
      above: 'struct Account {\n    owner: &\'static str,\n    balance: i32,\n}\n\nstruct Bank {\n    accounts: [Account; 3],\n}',
      write: 'impl Bank {\n    fn transfer(&mut self, from: usize, to: usize, amount: i32) -> bool {\n        let count = self.accounts.len();\n        if from >= count || to >= count || from == to || self.accounts[from].balance < amount {\n            return false;\n        }\n        self.accounts[from].balance -= amount;\n        self.accounts[to].balance += amount;\n        true\n    }\n}',
      main: 'let mut bank = Bank {\n    accounts: [\n        Account { owner: "Ana", balance: 100 },\n        Account { owner: "Ben", balance: 0 },\n        Account { owner: "Mia", balance: 50 },\n    ],\n};\nprintln!("{} {} {}", bank.transfer(0, 1, 70), bank.transfer(0, 1, 70), bank.transfer(0, 9, 1));\nfor a in &bank.accounts {\n    println!("{} {}", a.owner, a.balance);\n}',
      hint: 'Check the places first. In `a || b`, the second part is only looked at if the first is false, so `self.accounts[from]` is safe at the end.',
      shows: 'true false false\nAna 30\nBen 70\nMia 50',
      tests: [['The same account is refused', isTrue('{ let mut b = Bank { accounts: [Account { owner: "a", balance: 5 }, Account { owner: "b", balance: 5 }, Account { owner: "c", balance: 5 }] }; !b.transfer(1, 1, 1) && !b.transfer(7, 0, 1) && b.transfer(2, 0, 5) && b.accounts[0].balance == 10 && b.accounts[2].balance == 0 }')]],
    }),
  ],
  questions: [
    mc('How do you reach `x` if `robot` has a field `place` of the type `Point`?', ['robot.place.x', 'robot.x', 'place.robot.x', 'robot[place][x]'], 0, 'One point for each step inwards.', fnGives('3', 'struct P {\n    x: i32,\n}\n\nstruct R {\n    place: P,\n}', 'let robot = R { place: P { x: 3 } };\nprintln!("{}", robot.place.x);')),
    mc('What happens to the inner struct when the outer one ends?', ['It is cleaned up with it', 'It stays in memory', 'You must clean it up', 'It moves to main'], 0, 'The outer one is its owner.'),
    mc('Why `for item in &items` and not `for item in items`?', ['Then nothing moves out, and items can still be used', 'It is faster to type', 'Otherwise the loop doesn\'t run', 'So that items can be changed'], 0, 'The loop only lends the items.', fnFails('E0382', 'struct I {\n    p: String,\n}', 'let items = [I { p: String::new() }];\nfor i in items {}\nprintln!("{}", items.len());')),
    mc('What is `struct Metres(f64);`?', ['A tuple struct: a number with a meaning', 'A function', 'A call', 'A constant'], 0, 'The number inside is `.0`.', fnGives('2.5', 'struct Metres(f64);', 'println!("{}", Metres(2.5).0);')),
    mc('What is the use of `Metres(f64)` and `Seconds(f64)`?', ['Rust notices if they are mixed up', 'They take less memory', 'They are more exact', 'They can be shown with {}'], 0, 'A space probe was once lost because of mixed-up units.', fnFails('E0308', 'struct M(f64);\nstruct S(f64);\n\nfn f(m: M) {}', 'f(S(1.0));')),
    mc('Where does a method for the distance between two points belong?', ['To Point', 'To Robot', 'To main', 'To every struct that has a place'], 0, 'Then everything with a `Point` can use it.'),
    mc('`Person { address }` is made twice with the same `String`. What does Rust say?', ['The address has moved already', 'Nothing', 'Two people can\'t live together', 'The address is too long'], 0, 'One text has one owner. The second person needs a clone.', fnFails('E0382', 'struct P {\n    a: String,\n}', 'let a = String::new();\nlet x = P { a };\nlet y = P { a };')),
    mc('What does `items[0].name` give?', ['The name of the first item', 'The first letter of a name', 'All names', 'An error'], 0, 'First the place in the list, then the field.', fnGives('tea', 'struct I {\n    name: &\'static str,\n}', 'let items = [I { name: "tea" }, I { name: "cake" }];\nprintln!("{}", items[0].name);')),
    qShort('`struct Feet(f64);` and `let h = Feet(30.0);`. How do you reach the number?', 'h.0', 'Like the first part of a tuple.', fnGives('30', 'struct Feet(f64);', 'let h = Feet(30.0);\nprintln!("{}", h.0);')),
  ],
})
