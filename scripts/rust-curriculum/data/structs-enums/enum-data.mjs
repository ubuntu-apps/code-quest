// Structs and enums: Variants with something inside. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'enum_data',
  title: 'Variants with something inside',
  paragraphs: [
    'A variant can carry data, and each a different kind. That makes Rust\'s enums much stronger than those of most languages:',
    fnExample(rust`enum Shape {
    Circle(f64),
    Rect { width: f64, height: f64 },
    Nothing,
}

fn area(shape: &Shape) -> f64 {
    match shape {
        Shape::Circle(radius) => 3.14 * radius * radius,
        Shape::Rect { width, height } => width * height,
        Shape::Nothing => 0.0,
    }
}`, rust`let shapes = [Shape::Circle(1.0), Shape::Rect { width: 2.0, height: 3.0 }, Shape::Nothing];
for shape in &shapes {
    println!("{:.2}", area(shape));
}`),
    'Round brackets hold values without names, and curly ones hold fields with names, as in a struct.',
    'The `match` looks which variant it is, and at the same time **unpacks** it. So the radius can only be used where there really is one. You can\'t ask a rectangle for its radius by mistake.',
    'That is a good way to think about data: write down exactly what is possible. A payment is `Cash`, or `Card(number)`, or `Transfer { name, bank }`. A struct with five fields, of which three are always empty, says much less.',
    `Commands for a program are a typical case. First, a text becomes an enum, and after that, the program no longer has to deal with text:\n\n${fnExample(rust`#[derive(Debug)]
enum Command {
    Move(i32),
    Say(String),
    Stop,
}`, rust`let commands = [Command::Move(3), Command::Say(String::from("Hi")), Command::Stop];
for c in &commands {
    println!("{c:?}");
}`)}`,
    'If you match on a reference, the parts are references as well. For a number, write `*n` when you need the number itself.',
  ],
  sandboxCode: fnProgram(rust`enum Payment {
    Cash,
    Card(String),
    Voucher { code: String, value: i32 },
}

fn text(p: &Payment) -> String {
    match p {
        Payment::Cash => "in cash".to_string(),
        Payment::Card(number) => format!("with card {number}"),
        Payment::Voucher { code, value } => format!("with voucher {code} for {value}"),
    }
}`, rust`println!("{}", text(&Payment::Cash));
println!("{}", text(&Payment::Card("4711".to_string())));
println!("{}", text(&Payment::Voucher { code: "XMAS".to_string(), value: 20 }));`),
  sandboxSnippets: [
    snippet('Nothing inside?', fnProgram(rust`// Shows an error: Circle needs a radius.
enum Shape {
    Circle(f64),
}`, 'let s = Shape::Circle;\nlet t: Shape = s;')),
    snippet('Only one part interests you', fnProgram(rust`enum Shape {
    Rect { width: i32, height: i32 },
    Dot,
}`, rust`let s = Shape::Rect { width: 4, height: 9 };
match s {
    Shape::Rect { height, .. } => println!("{height} high"),
    Shape::Dot => println!("flat"),
}`)),
  ],
  readMore: BOOK('ch06-01-defining-an-enum', 'The Rust Book: Defining an Enum'),
  challenges: [
    fnTask('easy', 'Two shapes', {
      prompt: 'Write `area(shape: &Shape) -> i32`: side times side, or width times height.',
      above: 'enum Shape {\n    Square(i32),\n    Rect(i32, i32),\n}',
      write: 'fn area(shape: &Shape) -> i32 {\n    match shape {\n        Shape::Square(side) => side * side,\n        Shape::Rect(width, height) => width * height,\n    }\n}',
      main: 'println!("{} {}", area(&Shape::Square(5)), area(&Shape::Rect(2, 7)));',
      hint: '`Shape::Square(side) => side * side`',
      shows: '25 14',
      calls: [['area(&Shape::Square(1))', 1], ['area(&Shape::Rect(0, 9))', 0]],
    }),
    fnTask('easy', 'A message', {
      prompt: 'Write an enum `Message` with `Text(String)`, `Photo { width: i32, height: i32 }` and `Heart`, so that `main` works.',
      write: 'enum Message {\n    Text(String),\n    Photo { width: i32, height: i32 },\n    Heart,\n}',
      main: 'for message in [Message::Text("Hi".to_string()), Message::Photo { width: 40, height: 30 }, Message::Heart] {\n    match message {\n        Message::Text(words) => println!("Text: {words}"),\n        Message::Photo { width, height } => println!("Photo: {width}x{height}"),\n        Message::Heart => println!("<3"),\n    }\n}',
      hint: 'Round brackets for the text, curly ones with names for the photo, and nothing for the heart.',
      shows: 'Text: Hi\nPhoto: 40x30\n<3',
      again: { swap: [['"Hi"', '"Bye"'], ['width: 40', 'width: 4']], shows: 'Text: Bye\nPhoto: 4x30\n<3' },
    }),
    fnTask('easy', 'How did you pay?', {
      prompt: 'Write `fee(payment: &Payment) -> i32`: cash costs nothing, a card costs 2, and a transfer costs what is written inside.',
      above: 'enum Payment {\n    Cash,\n    Card(String),\n    Transfer { bank: String, fee: i32 },\n}',
      write: 'fn fee(payment: &Payment) -> i32 {\n    match payment {\n        Payment::Cash => 0,\n        Payment::Card(_) => 2,\n        Payment::Transfer { fee, .. } => *fee,\n    }\n}',
      main: 'let p = Payment::Transfer { bank: "Crab Bank".to_string(), fee: 5 };\nprintln!("{} {} {}", fee(&p), fee(&Payment::Cash), fee(&Payment::Card("4711".to_string())));',
      hint: 'What you don\'t need becomes `_`, or `..` in curly brackets. `fee` is a reference there, so give back `*fee`.',
      shows: '5 0 2',
      calls: [['fee(&Payment::Transfer { bank: String::new(), fee: 0 })', 0]],
    }),
    fnTask('medium', 'Do what I say', {
      prompt: 'Write `run(commands: &[Command]) -> i32`, which begins with 0 and gives the final number. `Add(n)` adds, `Times(n)` multiplies, and `Clear` goes back to 0.',
      above: 'enum Command {\n    Add(i32),\n    Times(i32),\n    Clear,\n}',
      write: 'fn run(commands: &[Command]) -> i32 {\n    let mut value = 0;\n    for command in commands {\n        match command {\n            Command::Add(n) => value += n,\n            Command::Times(n) => value *= n,\n            Command::Clear => value = 0,\n        }\n    }\n    value\n}',
      main: 'println!("{}", run(&[Command::Add(5), Command::Times(3), Command::Add(-1)]));',
      hint: 'A loop with a `match` inside. `value += n` also works with a reference to a number.',
      shows: '14',
      calls: [['run(&[])', 0], ['run(&[Command::Add(9), Command::Clear, Command::Add(1)])', 1]],
    }),
    fnTask('medium', 'From text to command', {
      prompt: 'Write `parse(line: &str) -> Command`: `go 5` is `Go(5)`, `say hello you` is `Say("hello you")`, `stop` is `Stop`, and everything else is `Unknown`. The number after `go` is always correct.',
      above: '#[derive(Debug, PartialEq)]\nenum Command {\n    Go(i32),\n    Say(String),\n    Stop,\n    Unknown,\n}',
      write: 'fn parse(line: &str) -> Command {\n    match line.split_once(\' \').unwrap_or((line, "")) {\n        ("go", steps) => Command::Go(steps.parse().unwrap()),\n        ("say", words) => Command::Say(words.to_string()),\n        ("stop", _) => Command::Stop,\n        _ => Command::Unknown,\n    }\n}',
      main: 'for line in ["go 5", "say hello you", "stop", "jump"] {\n    println!("{:?}", parse(line));\n}',
      hint: '`line.split_once(\' \').unwrap_or((line, ""))` always gives a pair. Match on it: `("go", steps) => …`.',
      shows: 'Go(5)\nSay("hello you")\nStop\nUnknown',
      calls: [['parse("go -3")', 'Command::Go(-3)'], ['parse("")', 'Command::Unknown'], ['parse("say x")', 'Command::Say("x".to_string())']],
    }),
    fnTask('medium', 'Change it inside', {
      prompt: 'Write `grow(shape: &mut Shape, factor: i32)`, which makes a shape larger by a factor. A dot stays a dot.',
      above: '#[derive(Debug, PartialEq)]\nenum Shape {\n    Dot,\n    Circle(i32),\n    Rect { width: i32, height: i32 },\n}',
      write: 'fn grow(shape: &mut Shape, factor: i32) {\n    match shape {\n        Shape::Dot => {}\n        Shape::Circle(radius) => *radius *= factor,\n        Shape::Rect { width, height } => {\n            *width *= factor;\n            *height *= factor;\n        }\n    }\n}',
      main: 'let mut shape = Shape::Rect { width: 2, height: 3 };\ngrow(&mut shape, 10);\nprintln!("{shape:?}");',
      hint: 'If you match on a `&mut`, the parts are `&mut` as well: `*radius *= factor`. And `{}` means "do nothing".',
      shows: 'Rect { width: 20, height: 30 }',
      tests: [after('let mut s = Shape::Circle(4)', 'grow(&mut s, 2)', 's == Shape::Circle(8)'), after('let mut s = Shape::Dot', 'grow(&mut s, 2)', 's == Shape::Dot')],
    }),
    fnTask('hard', 'The answer or the reason', {
      prompt: 'Write an enum `Answer` with `Number(i32)` and `Problem(String)`, which can be shown and compared, and `divide(a: i32, b: i32) -> Answer`. For a division by 0, the problem is `division by 0`, and if something is left over, `7 / 2 leaves 1`.',
      write: '#[derive(Debug, PartialEq)]\nenum Answer {\n    Number(i32),\n    Problem(String),\n}\n\nfn divide(a: i32, b: i32) -> Answer {\n    if b == 0 {\n        Answer::Problem("division by 0".to_string())\n    } else if a % b != 0 {\n        Answer::Problem(format!("{a} / {b} leaves {}", a % b))\n    } else {\n        Answer::Number(a / b)\n    }\n}',
      main: 'println!("{:?}", divide(12, 4));\nprintln!("{:?}", divide(7, 2));\nprintln!("{:?}", divide(1, 0));',
      hint: 'Ask about `b == 0` before you calculate `a % b`. Rust has a type like this one built in. You will meet it in quest 7.',
      shows: 'Number(3)\nProblem("7 / 2 leaves 1")\nProblem("division by 0")',
      calls: [['divide(0, 5)', 'Answer::Number(0)'], ['divide(9, 9)', 'Answer::Number(1)']],
    }),
    fnTask('hard', 'A parcel on its way', {
      prompt: 'Write `next(self) -> Self` for `Parcel`: a packed parcel is sent with 3 days to go. Each step takes one day away. When a parcel with 1 day left moves on, it is delivered. A delivered one stays delivered.',
      above: '#[derive(Debug, PartialEq)]\nenum Parcel {\n    Packed,\n    OnTheWay { days_left: i32 },\n    Delivered,\n}',
      write: 'impl Parcel {\n    fn next(self) -> Self {\n        match self {\n            Parcel::Packed => Parcel::OnTheWay { days_left: 3 },\n            Parcel::OnTheWay { days_left } if days_left > 1 => Parcel::OnTheWay { days_left: days_left - 1 },\n            Parcel::OnTheWay { .. } | Parcel::Delivered => Parcel::Delivered,\n        }\n    }\n}',
      main: 'let mut parcel = Parcel::Packed;\nfor _ in 0..5 {\n    parcel = parcel.next();\n    println!("{parcel:?}");\n}',
      hint: 'An arm may have a guard: `Parcel::OnTheWay { days_left } if days_left > 1 => …`.',
      shows: 'OnTheWay { days_left: 3 }\nOnTheWay { days_left: 2 }\nOnTheWay { days_left: 1 }\nDelivered\nDelivered',
      calls: [['Parcel::OnTheWay { days_left: 9 }.next()', 'Parcel::OnTheWay { days_left: 8 }'], ['Parcel::OnTheWay { days_left: 1 }.next()', 'Parcel::Delivered']],
    }),
    fnTask('expert', 'A formula inside a formula', {
      prompt: 'An enum may contain itself, but then the inner one must be in a `Box`, which puts it on the heap. Write `value(e: &Expr) -> i32`, which calculates such a formula, and `text(e: &Expr) -> String`, which writes it with brackets: `(2 + (3 * 4))`.',
      above: 'enum Expr {\n    Number(i32),\n    Add(Box<Expr>, Box<Expr>),\n    Times(Box<Expr>, Box<Expr>),\n}\n\nfn num(n: i32) -> Box<Expr> {\n    Box::new(Expr::Number(n))\n}',
      write: 'fn value(e: &Expr) -> i32 {\n    match e {\n        Expr::Number(n) => *n,\n        Expr::Add(a, b) => value(a) + value(b),\n        Expr::Times(a, b) => value(a) * value(b),\n    }\n}\n\nfn text(e: &Expr) -> String {\n    match e {\n        Expr::Number(n) => n.to_string(),\n        Expr::Add(a, b) => format!("({} + {})", text(a), text(b)),\n        Expr::Times(a, b) => format!("({} * {})", text(a), text(b)),\n    }\n}',
      main: 'let e = Expr::Add(num(2), Box::new(Expr::Times(num(3), num(4))));\nprintln!("{} = {}", text(&e), value(&e));',
      hint: 'Both functions call themselves for the two parts: `Expr::Add(a, b) => value(a) + value(b)`. Rust turns the `&Box<Expr>` into a `&Expr` by itself.',
      shows: '(2 + (3 * 4)) = 14',
      calls: [['value(&Expr::Number(7))', 7], ['text(&Expr::Times(num(1), num(-2)))', '"(1 * -2)"'], ['value(&Expr::Times(Box::new(Expr::Add(num(1), num(2))), num(5)))', 15]],
    }),
    fnTask('expert', 'A drawing robot', {
      prompt: 'Write an enum `Step` with `Right(usize)`, `Down(usize)` and `Color(char)`, and `draw(steps: &[Step]) -> String`, which draws in a text: `Right(3)` writes the current colour three times, `Down(1)` begins a new line, `Down(2)` two, and `Color(c)` changes the colour. It begins with `#`.',
      write: 'enum Step {\n    Right(usize),\n    Down(usize),\n    Color(char),\n}\n\nfn draw(steps: &[Step]) -> String {\n    let mut picture = String::new();\n    let mut color = \'#\';\n    for step in steps {\n        match step {\n            Step::Right(n) => picture.push_str(&color.to_string().repeat(*n)),\n            Step::Down(n) => picture.push_str(&"\\n".repeat(*n)),\n            Step::Color(c) => color = *c,\n        }\n    }\n    picture\n}',
      main: 'println!("{}", draw(&[Step::Right(3), Step::Down(1), Step::Color(\'o\'), Step::Right(5), Step::Color(\'.\'), Step::Right(1)]));',
      hint: 'Two variables beside the loop: the picture and the colour. The values inside are references, so `*n` and `*c`.',
      shows: '###\nooooo.',
      calls: [['draw(&[])', '""'], ["draw(&[Step::Color('a'), Step::Down(2), Step::Right(2)])", '"\\n\\naa"']],
    }),
  ],
  questions: [
    mc('What does `Circle(f64)` in an enum mean?', ['This variant carries a number', 'A function called Circle', 'A circle with 64 parts', 'All variants have a number'], 0, 'Other variants may carry something else, or nothing.'),
    mc('How do you get the radius out of `Shape::Circle(2.0)`?', ['With a match arm Shape::Circle(r) => …', 'With shape.0', 'With shape.radius', 'With shape[0]'], 0, 'Only the `match` knows for sure that it is a circle.', fnGives('2', 'enum S {\n    Circle(f64),\n    Dot,\n}', 'match S::Circle(2.0) {\n    S::Circle(r) => println!("{r}"),\n    S::Dot => {}\n}')),
    mc('May each variant carry a different kind of data?', ['Yes', 'No, all must carry the same', 'Only numbers', 'Only one of them may carry something'], 0, 'That is what makes them so useful.'),
    mc('What does `..` do in `Shape::Rect { height, .. }`?', ['It ignores the other fields', 'It makes a range', 'It copies everything', 'It is an error'], 0, 'You only name what you need.', fnGives('9', 'enum S {\n    Rect { w: i32, h: i32 },\n}', 'let S::Rect { h, .. } = (S::Rect { w: 4, h: 9 });\nprintln!("{h}");')),
    mc('In `match shape`, `shape` is a `&Shape`. What is `r` in `Shape::Circle(r)`?', ['A reference to the number', 'The number itself, always', 'A copy of the shape', 'A text'], 0, 'If you need the number itself, write `*r`.', fnFails('E0308', 'enum S {\n    C(i32),\n}\n\nfn f(s: &S) -> i32 {\n    match s {\n        S::C(r) => r,\n    }\n}', 'f(&S::C(1));')),
    mc('An enum contains itself. What is needed?', ['A Box around the inner one', 'Nothing', 'A clone', 'A lifetime'], 0, 'Otherwise its size would be endless.', fnFails('E0072', 'enum E {\n    N(i32),\n    Neg(E),\n}', '')),
    mc('Which type describes "cash, or a card with a number" best?', ['An enum with Cash and Card(String)', 'A struct with cash: bool and number: String', 'A String', 'Two variables'], 0, 'With the struct, "cash with a card number" would be possible, and that makes no sense.'),
    mc('Why turn a typed text into an enum as early as possible?', ['After that, only valid commands exist in the program', 'Texts are forbidden in match', 'Enums can be printed better', 'So that the text is deleted'], 0, 'All checks stand in one place.'),
    qShort('`enum Message { Text(String), Heart }`. How do you write a heart?', 'Message::Heart', 'It carries nothing, so it needs no brackets.'),
  ],
})
