// Structs and enums: Structs: things that belong together. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'structs',
  title: 'Structs: things that belong together',
  paragraphs: [
    'A player has a name, points and lives. You could keep three variables, but they belong together. A **struct** makes one thing out of them, with a name for each part:',
    fnExample(rust`struct Player {
    name: String,
    points: i32,
    lives: i32,
}`, rust`let ana = Player {
    name: String::from("Ana"),
    points: 120,
    lives: 3,
};
println!("{} has {} points", ana.name, ana.points);`),
    'With `struct Player { … }`, you invent a new **type**. It stands outside of `main`, and its name begins with a capital letter. The parts are called **fields**, and each has a type.',
    'When you make a value, every field must get something. The order doesn\'t matter, because the names say what is what. You reach a field with a point: `ana.points`.',
    `To change a field, the whole variable must be \`mut\`:\n\n${fnExample(rust`struct Clock {
    hours: i32,
    minutes: i32,
}`, rust`let mut clock = Clock { hours: 9, minutes: 58 };
clock.minutes += 1;
println!("{:02}:{:02}", clock.hours, clock.minutes);`)}`,
    'Functions take structs like everything else: `&Player` to look, `&mut Player` to change, and `Player` to keep.',
    'If a variable already has the name of the field, once is enough: `Player { name, points: 0, lives: 3 }`. And `..other` takes all the fields that you don\'t mention from another value.',
  ],
  sandboxCode: fnProgram(rust`struct Book {
    title: String,
    pages: i32,
}

fn show(book: &Book) {
    println!("{} ({} pages)", book.title, book.pages);
}`, rust`let book = Book { title: String::from("The Crab"), pages: 212 };
show(&book);`),
  sandboxSnippets: [
    snippet('A field forgotten', fnProgram(rust`// Shows an error: every field needs a value.
struct Point {
    x: i32,
    y: i32,
}`, rust`let p = Point { x: 3 };
println!("{}", p.x);`)),
    snippet('The rest from another one', fnProgram(rust`struct Settings {
    volume: i32,
    dark: bool,
    size: i32,
}`, rust`let normal = Settings { volume: 5, dark: false, size: 12 };
let mine = Settings { dark: true, ..normal };
println!("{} {} {}", mine.volume, mine.dark, mine.size);`)),
    snippet('Unpack it', fnProgram(rust`struct Point {
    x: i32,
    y: i32,
}`, rust`let p = Point { x: 3, y: 8 };
let Point { x, y } = p;
println!("{x} {y}");`)),
  ],
  readMore: BOOK('ch05-01-defining-structs', 'The Rust Book: Defining Structs'),
  challenges: [
    fnTask('easy', 'Your first struct', {
      prompt: 'Write a struct `Cat` with the fields `name: String` and `age: i32`. `main` makes one and shows it.',
      write: 'struct Cat {\n    name: String,\n    age: i32,\n}',
      main: 'let cat = Cat { name: String::from("Mimi"), age: 4 };\nprintln!("{} is {}", cat.name, cat.age);',
      hint: '`struct Cat { … }`, with a comma after each field.',
      shows: 'Mimi is 4',
      again: { swap: [['"Mimi"', '"Tom"'], ['age: 4', 'age: 11']], shows: 'Tom is 11' },
    }),
    fnTask('easy', 'Fill it', {
      prompt: 'The struct is there. In `main`, make a `Drink` with the name `tea`, a price of `2.5`, and `true` for `hot`, and show `tea 2.50 true`.',
      starter: fnProgram('struct Drink {\n    name: String,\n    price: f64,\n    hot: bool,\n}', 'let name = "tea";\n'),
      answer: fnProgram('struct Drink {\n    name: String,\n    price: f64,\n    hot: bool,\n}', 'let name = "tea";\nlet drink = Drink { name: name.to_string(), price: 2.5, hot: true };\nprintln!("{} {:.2} {}", drink.name, drink.price, drink.hot);'),
      hint: '`Drink { name: name.to_string(), price: 2.5, hot: true }`, and then `drink.name` and so on.',
      shows: 'tea 2.50 true',
      again: { swap: [['"tea"', '"cocoa"']], shows: 'cocoa 2.50 true' },
      tests: [['Makes a Drink', matches('=\\s*Drink\\s*\\{')]],
    }),
    fnTask('easy', 'A birthday', {
      prompt: 'Make the dog one year older, and show `Rex is 6 now`.',
      starter: fnProgram('struct Dog {\n    name: String,\n    age: i32,\n}', 'let dog = Dog { name: String::from("Rex"), age: 5 };\n'),
      answer: fnProgram('struct Dog {\n    name: String,\n    age: i32,\n}', 'let mut dog = Dog { name: String::from("Rex"), age: 5 };\ndog.age += 1;\nprintln!("{} is {} now", dog.name, dog.age);'),
      hint: 'The variable needs `mut`. Then `dog.age += 1;`.',
      shows: 'Rex is 6 now',
      again: { swap: [['age: 5', 'age: 0'], ['"Rex"', '"Ona"']], shows: 'Ona is 1 now' },
      tests: [['Changes the field', matches('dog\\.age\\s*(\\+=|=[^=])')]],
    }),
    fnTask('medium', 'The area', {
      prompt: 'Write a struct `Room` with `width: f64` and `length: f64`, and a function `area(room: &Room) -> f64`.',
      write: 'struct Room {\n    width: f64,\n    length: f64,\n}\n\nfn area(room: &Room) -> f64 {\n    room.width * room.length\n}',
      main: 'let kitchen = Room { width: 3.0, length: 4.5 };\nprintln!("{} m2, {} m wide", area(&kitchen), kitchen.width);',
      hint: 'Inside the function: `room.width * room.length`.',
      shows: '13.5 m2, 3 m wide',
      calls: [['area(&Room { width: 2.5, length: 3.0 })', 7.5], ['area(&Room { width: 0.5, length: 0.5 })', 0.25]],
    }),
    fnTask('medium', 'A hit', {
      prompt: 'Write `hit(player: &mut Player)`, which takes one life away, and 10 points, too. Neither goes below 0.',
      above: 'struct Player {\n    points: i32,\n    lives: i32,\n}',
      write: 'fn hit(player: &mut Player) {\n    player.lives = (player.lives - 1).max(0);\n    player.points = (player.points - 10).max(0);\n}',
      main: 'let mut ana = Player { points: 25, lives: 3 };\nhit(&mut ana);\nhit(&mut ana);\nprintln!("{} points, {} lives", ana.points, ana.lives);',
      hint: 'For fields, you need no `*`: `player.lives = (player.lives - 1).max(0);`.',
      shows: '5 points, 1 lives',
      tests: [after('let mut p = Player { points: 3, lives: 0 }', 'hit(&mut p)', 'p.points == 0 && p.lives == 0'), after('let mut p = Player { points: 100, lives: 9 }', 'hit(&mut p)', 'p.points == 90 && p.lives == 8')],
    }),
    fnTask('medium', 'Made by a function', {
      prompt: 'Write `new_book(title: &str, pages: i32) -> Book`, which makes a book with `read: 0`. Use the short form for `pages`.',
      above: 'struct Book {\n    title: String,\n    pages: i32,\n    read: i32,\n}',
      write: 'fn new_book(title: &str, pages: i32) -> Book {\n    Book { title: title.to_string(), pages, read: 0 }\n}',
      main: 'let book = new_book("The Crab", 212);\nprintln!("{}: {} of {}", book.title, book.read, book.pages);',
      hint: 'The struct is the last line of the function: `Book { title: title.to_string(), pages, read: 0 }`.',
      shows: 'The Crab: 0 of 212',
      tests: [after('let b', 'b = new_book("x", 5)', 'b.title == "x" && b.pages == 5 && b.read == 0')],
    }),
    fnTask('hard', 'The clock goes on', {
      prompt: 'Write a struct `Clock` with `hours: i32` and `minutes: i32`, and `add(clock: &mut Clock, minutes: i32)`, which moves it forward. After 23:59 comes 00:00.',
      write: 'struct Clock {\n    hours: i32,\n    minutes: i32,\n}\n\nfn add(clock: &mut Clock, minutes: i32) {\n    let total = clock.hours * 60 + clock.minutes + minutes;\n    clock.hours = total / 60 % 24;\n    clock.minutes = total % 60;\n}',
      main: 'let mut clock = Clock { hours: 23, minutes: 45 };\nadd(&mut clock, 90);\nprintln!("{:02}:{:02}", clock.hours, clock.minutes);',
      hint: 'Turn everything into minutes, add, and split it again.',
      shows: '01:15',
      tests: [after('let mut c = Clock { hours: 0, minutes: 0 }', 'add(&mut c, 59)', 'c.hours == 0 && c.minutes == 59'), after('let mut c = Clock { hours: 1, minutes: 1 }', 'add(&mut c, 1440)', 'c.hours == 1 && c.minutes == 1')],
    }),
    fnTask('hard', 'The cheaper one', {
      prompt: 'Write `cheaper<\'a>(a: &\'a Offer, b: &\'a Offer) -> &\'a Offer`, which gives the offer with the lower price **per piece**. If both cost the same, it is `a`.',
      above: 'struct Offer {\n    shop: String,\n    price: f64,\n    pieces: i32,\n}',
      write: 'fn cheaper<\'a>(a: &\'a Offer, b: &\'a Offer) -> &\'a Offer {\n    if b.price / (b.pieces as f64) < a.price / (a.pieces as f64) { b } else { a }\n}',
      main: 'let one = Offer { shop: String::from("Corner shop"), price: 4.0, pieces: 5 };\nlet two = Offer { shop: String::from("Market"), price: 7.0, pieces: 10 };\nprintln!("{}", cheaper(&one, &two).shop);',
      hint: 'The price per piece is `a.price / (a.pieces as f64)`. The brackets matter before a `<`.',
      shows: 'Market',
      again: { swap: [['price: 7.0', 'price: 8.0']], shows: 'Corner shop' },
      tests: [['Gives the first one if it is cheaper', isTrue('{ let a = Offer { shop: String::from("a"), price: 1.0, pieces: 2 }; let b = Offer { shop: String::from("b"), price: 1.0, pieces: 1 }; cheaper(&a, &b).shop == "a" }')]],
    }),
    fnTask('expert', 'From a line of text', {
      prompt: 'Write `read(line: &str) -> Runner`, which makes a `Runner` out of a line such as `Ana,7,1:52`: name, number, and the time in **seconds**. `main` shows who was faster.',
      above: 'struct Runner {\n    name: String,\n    number: i32,\n    seconds: i32,\n}',
      write: 'fn read(line: &str) -> Runner {\n    let (name, rest) = line.split_once(\',\').unwrap();\n    let (number, time) = rest.split_once(\',\').unwrap();\n    let (minutes, seconds) = time.split_once(\':\').unwrap();\n    let minutes: i32 = minutes.parse().unwrap();\n    let seconds: i32 = seconds.parse().unwrap();\n    Runner {\n        name: name.to_string(),\n        number: number.parse().unwrap(),\n        seconds: minutes * 60 + seconds,\n    }\n}',
      main: 'let a = read("Ana,7,1:52");\nlet b = read("Ben,12,2:03");\nlet winner = if a.seconds < b.seconds { &a } else { &b };\nprintln!("{} (number {}) by {} seconds", winner.name, winner.number, (a.seconds - b.seconds).abs());',
      hint: 'Cut twice at a comma, and the time at the colon. In the struct, `parse()` knows the type from the field.',
      shows: 'Ana (number 7) by 11 seconds',
      again: { swap: [['Ben,12,2:03', 'Mia,3,0:59']], shows: 'Mia (number 3) by 53 seconds' },
    }),
    fnTask('expert', 'Overlapping', {
      prompt: 'Write `overlap(a: &Rect, b: &Rect) -> i32`, which gives the area that two rectangles share. `x` and `y` are the top left corner. If they don\'t touch, it is 0.',
      above: 'struct Rect {\n    x: i32,\n    y: i32,\n    width: i32,\n    height: i32,\n}',
      write: 'fn overlap(a: &Rect, b: &Rect) -> i32 {\n    let left = a.x.max(b.x);\n    let right = (a.x + a.width).min(b.x + b.width);\n    let top = a.y.max(b.y);\n    let bottom = (a.y + a.height).min(b.y + b.height);\n    (right - left).max(0) * (bottom - top).max(0)\n}',
      main: 'let a = Rect { x: 0, y: 0, width: 10, height: 10 };\nlet b = Rect { x: 6, y: 8, width: 10, height: 10 };\nprintln!("{}", overlap(&a, &b));',
      hint: 'The shared part begins at the larger left side, and ends at the smaller right side. If that is negative, there is none. The same goes for top and bottom.',
      shows: '8',
      calls: [['overlap(&Rect { x: 0, y: 0, width: 2, height: 2 }, &Rect { x: 5, y: 5, width: 2, height: 2 })', 0], ['overlap(&Rect { x: 0, y: 0, width: 9, height: 9 }, &Rect { x: 2, y: 3, width: 4, height: 5 })', 20], ['overlap(&Rect { x: 0, y: 0, width: 2, height: 2 }, &Rect { x: 2, y: 0, width: 2, height: 2 })', 0]],
    }),
  ],
  questions: [
    mc('What does `struct Player { … }` do?', ['It makes a new type', 'It makes a player', 'It calls a function', 'It shows a player'], 0, 'Values of this type are made later, for example with `Player { name, points: 0 }`.'),
    mc('How do you reach the field `points` of `ana`?', ['ana.points', 'ana[points]', 'points(ana)', 'ana->points'], 0, 'With a point.', fnGives('5', 'struct P {\n    points: i32,\n}', 'let ana = P { points: 5 };\nprintln!("{}", ana.points);')),
    mc('What happens if you leave out a field?', ['The program isn\'t compiled', 'The field becomes 0', 'The field is empty', 'The program stops when it runs'], 0, 'Rust names the missing field.', fnFails('E0063', 'struct P {\n    x: i32,\n    y: i32,\n}', 'let p = P { x: 1 };\nprintln!("{}", p.x);')),
    mc('What do you need to change `ana.points`?', ['let mut ana', 'mut points in the struct', 'a &', 'Nothing'], 0, 'The whole variable is changeable, or nothing of it.', fnFails('E0594', 'struct P {\n    x: i32,\n}', 'let p = P { x: 1 };\np.x = 2;')),
    mc('Which name fits a struct?', ['FruitBasket', 'fruit_basket', 'FRUIT_BASKET', 'fruit basket'], 0, 'Types begin with a capital letter, and so does every further word.'),
    mc('What does `..normal` do in `Settings { dark: true, ..normal }`?', ['It takes all other fields from normal', 'It makes a range', 'It leaves out all other fields', 'It compares with normal'], 0, 'Only `dark` is different.', fnGives('5 true', 'struct S {\n    volume: i32,\n    dark: bool,\n}', 'let normal = S { volume: 5, dark: false };\nlet s = S { dark: true, ..normal };\nprintln!("{} {}", s.volume, s.dark);')),
    mc('What is `Point { x, y }` short for?', ['Point { x: x, y: y }', 'Point { 0, 0 }', 'Point(x, y)', 'Point { x + y }'], 0, 'The variables have the same names as the fields.', fnGives('3 4', 'struct Point {\n    x: i32,\n    y: i32,\n}', 'let x = 3;\nlet y = 4;\nlet p = Point { x, y };\nprintln!("{} {}", p.x, p.y);')),
    mc('What happens to `ana` after `keep(ana);`, if `fn keep(p: Player)`?', ['It has moved', 'It is a copy', 'It is empty', 'Nothing'], 0, 'A struct has one owner, like a `String`.', fnFails('E0382', 'struct P {\n    x: i32,\n}\n\nfn keep(p: P) {}', 'let ana = P { x: 1 };\nkeep(ana);\nprintln!("{}", ana.x);')),
    qShort('What do you call the named parts of a struct? One word, plural.', 'fields', 'Each has a name and a type.'),
  ],
})
