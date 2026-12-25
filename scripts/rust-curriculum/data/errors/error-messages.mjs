// Handling errors: Errors that can speak. Lesson, Try-it snippets, challenges and quiz.
import { fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, rust, snippet, STD } from '../_builders.mjs'

export default makeTopic({
  id: 'error_messages',
  title: 'Errors that can speak',
  paragraphs: [
    '`{:?}` shows an error as programmers like it: `TooLittle { missing: 5 }`. People should get a sentence. So teach your type to work with `{}`.',
    'For that, there is a fixed recipe. It looks strange at first, but it is always the same:',
    fnExample(rust`use std::fmt;

#[derive(Debug)]
enum PayError {
    Blocked,
    TooLittle { missing: i32 },
}

impl fmt::Display for PayError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            PayError::Blocked => write!(f, "the card is blocked"),
            PayError::TooLittle { missing } => write!(f, "{missing} more is needed"),
        }
    }
}`, rust`let e = PayError::TooLittle { missing: 5 };
println!("{e}");
println!("{e:?}");
println!("{}", e.to_string().to_uppercase());`),
    '`Display` is a **trait**: an ability that a type can have. With `impl … for …`, you give it to your type. In the next quest, you will learn all about traits.',
    '`write!(f, …)` works like `println!`, but it writes into `f`, the place where the text should go. Don\'t put a semicolon behind it, because its result is given back.',
    'As a present, you get `to_string()`, and `{e}` works in every `format!`.',
    'This isn\'t only for errors. A date, a card or a price can have a `Display` as well.',
    `If you want your type to count as a real error for others, add one more line, with an empty body: \`impl std::error::Error for PayError {}\`. You will need that in the next lesson.`,
    'A good message begins with a small letter and has no point at the end. Then it can be put into a longer one: `can\'t pay: the card is blocked`.',
  ],
  sandboxCode: fnProgram(rust`use std::fmt;

struct Price {
    cents: u32,
}

impl fmt::Display for Price {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}.{:02}", self.cents / 100, self.cents % 100)
    }
}`, rust`let price = Price { cents: 1205 };
println!("That is {price}.");
let text = price.to_string();
println!("{}", text.len());`),
  sandboxSnippets: [
    snippet('Without Display', fnProgram(rust`// Shows an error: the type doesn't know how to be shown with {}.
struct Price {
    cents: u32,
}`, 'println!("{}", Price { cents: 5 });')),
    snippet('Both at once', fnProgram(rust`use std::fmt;

#[derive(Debug)]
struct Seat {
    row: char,
    number: u32,
}

impl fmt::Display for Seat {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}{}", self.row, self.number)
    }
}`, rust`let seat = Seat { row: 'B', number: 7 };
println!("{seat} for people, {seat:?} for programmers");`)),
  ],
  readMore: STD('fmt/trait.Display', 'Rust reference: Display'),
  challenges: [
    fnTask('easy', 'A seat', {
      prompt: 'Give `Seat` a `Display`, so that it is shown as `row 3, seat 12`.',
      headers: ['std::fmt'],
      above: 'struct Seat {\n    row: u32,\n    number: u32,\n}',
      write: 'impl fmt::Display for Seat {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        write!(f, "row {}, seat {}", self.row, self.number)\n    }\n}',
      main: 'println!("You have {}.", Seat { row: 3, number: 12 });',
      hint: 'Copy the recipe from the lesson, and change the name and the `write!`.',
      shows: 'You have row 3, seat 12.',
      calls: [['Seat { row: 1, number: 2 }.to_string()', '"row 1, seat 2"']],
    }),
    fnTask('easy', 'Two messages', {
      prompt: 'Give `LoginError` a `Display`: `wrong password`, and `no user called ana`, with the right name.',
      headers: ['std::fmt'],
      above: 'enum LoginError {\n    WrongPassword,\n    NoSuchUser(String),\n}',
      write: 'impl fmt::Display for LoginError {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        match self {\n            LoginError::WrongPassword => write!(f, "wrong password"),\n            LoginError::NoSuchUser(name) => write!(f, "no user called {name}"),\n        }\n    }\n}',
      main: 'println!("{}", LoginError::WrongPassword);\nprintln!("{}", LoginError::NoSuchUser("ana".to_string()));',
      hint: 'A `match self`, and one `write!(f, …)` in each arm.',
      shows: 'wrong password\nno user called ana',
      calls: [['LoginError::NoSuchUser("x".to_string()).to_string()', '"no user called x"']],
    }),
    fnTask('easy', 'Repair the recipe', {
      prompt: 'There is one sign too much in this recipe, so that it gives nothing back. Find it, so that the program shows `21.5 degrees`.',
      starter: fnProgram('use std::fmt;\n\nstruct Temperature(f64);\n\nimpl fmt::Display for Temperature {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        write!(f, "{:.1} degrees", self.0);\n    }\n}', 'println!("{}", Temperature(21.5));'),
      answer: fnProgram('use std::fmt;\n\nstruct Temperature(f64);\n\nimpl fmt::Display for Temperature {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        write!(f, "{:.1} degrees", self.0)\n    }\n}', 'println!("{}", Temperature(21.5));'),
      hint: 'What about the semicolon behind `write!`?',
      shows: '21.5 degrees',
      calls: [['Temperature(-3.0).to_string()', '"-3.0 degrees"']],
    }),
    fnTask('medium', 'A time on the clock', {
      prompt: 'Write a struct `Time` with `minutes: u32` since midnight, `Time::new(hour: u32, minute: u32) -> Self`, and a `Display` which shows it as `07:05`.',
      headers: ['std::fmt'],
      write: 'struct Time {\n    minutes: u32,\n}\n\nimpl Time {\n    fn new(hour: u32, minute: u32) -> Self {\n        Self { minutes: hour * 60 + minute }\n    }\n}\n\nimpl fmt::Display for Time {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        write!(f, "{:02}:{:02}", self.minutes / 60, self.minutes % 60)\n    }\n}',
      main: 'println!("{} {}", Time::new(7, 5), Time { minutes: 1439 });',
      hint: 'Two `impl` blocks: one for `new`, and one for `fmt::Display`. `{:02}` fills up with a 0.',
      shows: '07:05 23:59',
      calls: [['Time::new(0, 0).to_string()', '"00:00"'], ['Time::new(12, 30).minutes', 750]],
    }),
    fnTask('medium', 'The whole card', {
      prompt: 'Give both types a `Display`: `Suit` as `hearts` or `spades`, and `Card` as `queen of hearts`. Use the first one in the second: `{}` works for `self.suit` as soon as it has a `Display`.',
      headers: ['std::fmt'],
      above: 'enum Suit {\n    Hearts,\n    Spades,\n}\n\nstruct Card {\n    rank: String,\n    suit: Suit,\n}',
      write: 'impl fmt::Display for Suit {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        match self {\n            Suit::Hearts => write!(f, "hearts"),\n            Suit::Spades => write!(f, "spades"),\n        }\n    }\n}\n\nimpl fmt::Display for Card {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        write!(f, "{} of {}", self.rank, self.suit)\n    }\n}',
      main: 'println!("{}", Card { rank: "queen".to_string(), suit: Suit::Hearts });',
      hint: 'Two times the recipe. In the second one: `write!(f, "{} of {}", self.rank, self.suit)`.',
      shows: 'queen of hearts',
      calls: [['Card { rank: "7".to_string(), suit: Suit::Spades }.to_string()', '"7 of spades"'], ['Suit::Spades.to_string()', '"spades"']],
    }),
    fnTask('medium', 'Message in a message', {
      prompt: '`load` gives an error with a `Display`. Write `start(name: &str) -> Result<String, String>`: if it works, `game crab loaded`, and otherwise `can\'t start: ` with the message of the error behind it.',
      headers: ['std::fmt'],
      above: '#[derive(Debug)]\nenum LoadError {\n    Missing(String),\n    Damaged,\n}\n\nimpl fmt::Display for LoadError {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        match self {\n            LoadError::Missing(name) => write!(f, "there is no {name}"),\n            LoadError::Damaged => write!(f, "the file is damaged"),\n        }\n    }\n}\n\nfn load(name: &str) -> Result<String, LoadError> {\n    match name {\n        "crab" => Ok("game crab".to_string()),\n        "old" => Err(LoadError::Damaged),\n        _ => Err(LoadError::Missing(name.to_string())),\n    }\n}',
      write: 'fn start(name: &str) -> Result<String, String> {\n    let game = load(name).map_err(|e| format!("can\'t start: {e}"))?;\n    Ok(format!("{game} loaded"))\n}',
      main: 'for name in ["crab", "old", "chess"] {\n    println!("{:?}", start(name));\n}',
      hint: '`load(name).map_err(|e| format!("can\'t start: {e}"))?`',
      shows: 'Ok("game crab loaded")\nErr("can\'t start: the file is damaged")\nErr("can\'t start: there is no chess")',
      calls: [['start("x")', 'Err("can\'t start: there is no x".to_string())']],
    }),
    fnTask('hard', 'A formula', {
      prompt: 'A `Poly` keeps the numbers of a polynomial, beginning with the one without an x: `[3, 0, 2]` is `2x^2 + 3`. Give it a `Display`: from the highest power down, terms with 0 are left out, a 1 before an x isn\'t written, `x^1` is `x`, and an empty or all-zero one is `0`. The numbers are never negative.',
      headers: ['std::fmt'],
      above: 'struct Poly {\n    numbers: Vec<u32>,\n}\n\nfn poly(numbers: &[u32]) -> Poly {\n    Poly { numbers: numbers.to_vec() }\n}',
      write: 'impl fmt::Display for Poly {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        let mut terms = Vec::new();\n        for (power, &n) in self.numbers.iter().enumerate().rev() {\n            terms.push(match (n, power) {\n                (0, _) => continue,\n                (n, 0) => n.to_string(),\n                (1, 1) => "x".to_string(),\n                (n, 1) => format!("{n}x"),\n                (1, p) => format!("x^{p}"),\n                (n, p) => format!("{n}x^{p}"),\n            });\n        }\n        if terms.is_empty() {\n            write!(f, "0")\n        } else {\n            write!(f, "{}", terms.join(" + "))\n        }\n    }\n}',
      main: 'println!("{}", poly(&[3, 0, 2]));\nprintln!("{}", poly(&[1, 1, 0, 1]));\nprintln!("{}", poly(&[]));',
      hint: 'Collect the terms in a list, and `join(" + ")` at the end. A `match` on `(n, power)` keeps the special cases tidy.',
      shows: '2x^2 + 3\nx^3 + x + 1\n0',
      calls: [['poly(&[0, 0]).to_string()', '"0"'], ['poly(&[0, 5]).to_string()', '"5x"'], ['poly(&[7]).to_string()', '"7"'], ['poly(&[0, 0, 1]).to_string()', '"x^2"']],
    }),
    fnTask('hard', 'Several lines', {
      prompt: 'Give `Board` a `Display`, which draws it with lines in between:\n\n```text\nX|O|.\n-----\n.|X|.\n-----\nO|.|X\n```\n\nAt the end, there is no line break. In `fmt`, you may use `write!(f, …)?;` several times: the `?` hands on an error.',
      headers: ['std::fmt'],
      above: 'struct Board {\n    cells: [[char; 3]; 3],\n}',
      write: "impl fmt::Display for Board {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        for (i, row) in self.cells.iter().enumerate() {\n            if i > 0 {\n                write!(f, \"\\n-----\\n\")?;\n            }\n            write!(f, \"{}|{}|{}\", row[0], row[1], row[2])?;\n        }\n        Ok(())\n    }\n}",
      main: "let board = Board { cells: [['X', 'O', '.'], ['.', 'X', '.'], ['O', '.', 'X']] };\nprintln!(\"{board}\");",
      hint: 'Before every row except the first, write `\\n-----\\n`. At the end, give back `Ok(())`.',
      shows: 'X|O|.\n-----\n.|X|.\n-----\nO|.|X',
      calls: [["Board { cells: [['.'; 3]; 3] }.to_string().lines().count()", 5], ["Board { cells: [['a'; 3]; 3] }.to_string().ends_with('\\n')", false]],
    }),
    fnTask('expert', 'Both ways', {
      prompt: 'Write a type `Duration` that can be read and shown. `Duration::parse(text: &str) -> Result<Duration, DurationError>` understands `90m` and `2h`, and gives `Empty`, `BadUnit(\'x\')` for another last letter, or `BadNumber("a".to_string())`. Its `Display` shows `1h 30m`, `2h` or `5m`, and for nothing at all `0m`. The error has a `Display`, too: `nothing to read`, `x isn\'t a unit, use h or m`, `a isn\'t a number`.',
      headers: ['std::fmt'],
      write: "#[derive(Debug, PartialEq)]\nstruct Duration {\n    minutes: u32,\n}\n\n#[derive(Debug, PartialEq)]\nenum DurationError {\n    Empty,\n    BadUnit(char),\n    BadNumber(String),\n}\n\nimpl Duration {\n    fn parse(text: &str) -> Result<Duration, DurationError> {\n        let unit = text.chars().last().ok_or(DurationError::Empty)?;\n        let factor = match unit {\n            'h' => 60,\n            'm' => 1,\n            _ => return Err(DurationError::BadUnit(unit)),\n        };\n        let number = &text[..text.len() - 1];\n        let number: u32 = number.parse().map_err(|_| DurationError::BadNumber(number.to_string()))?;\n        Ok(Duration { minutes: number * factor })\n    }\n}\n\nimpl fmt::Display for Duration {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        match (self.minutes / 60, self.minutes % 60) {\n            (0, m) => write!(f, \"{m}m\"),\n            (h, 0) => write!(f, \"{h}h\"),\n            (h, m) => write!(f, \"{h}h {m}m\"),\n        }\n    }\n}\n\nimpl fmt::Display for DurationError {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        match self {\n            DurationError::Empty => write!(f, \"nothing to read\"),\n            DurationError::BadUnit(unit) => write!(f, \"{unit} isn't a unit, use h or m\"),\n            DurationError::BadNumber(text) => write!(f, \"{text} isn't a number\"),\n        }\n    }\n}",
      main: 'for text in ["90m", "2h", "0h", "5x", "am", ""] {\n    match Duration::parse(text) {\n        Ok(d) => println!("{d}"),\n        Err(e) => println!("{e}"),\n    }\n}',
      hint: 'The last letter: `text.chars().last().ok_or(DurationError::Empty)?`. Check the unit before you cut the text, because `h` and `m` are one byte long, and others may not be.',
      shows: "1h 30m\n2h\n0m\nx isn't a unit, use h or m\na isn't a number\nnothing to read",
      calls: [["Duration::parse(\"5é\")", "Err(DurationError::BadUnit('é'))"], ['Duration::parse("61m").unwrap().to_string()', '"1h 1m"'], ['Duration::parse("m")', 'Err(DurationError::BadNumber("".to_string()))']],
    }),
    fnTask('expert', 'The error points at it', {
      prompt: 'The best error messages show the place. Write `Pointer { text: String, place: usize, message: String }` with a `Display` in three lines:\n\n```text\n3 + x * 2\n    ^\nx isn\'t a number\n```\n\nAnd `check(text: &str) -> Result<(), Pointer>`, which goes through the words of a formula: words 1, 3, 5 … must be whole numbers (message: `x isn\'t a number`), and words 2, 4, 6 … one of `+ - * /` (message: `x isn\'t a sign`). `place` is the place of the word in the text, and the words are separated by exactly one space. The text has only simple characters.',
      headers: ['std::fmt'],
      write: 'struct Pointer {\n    text: String,\n    place: usize,\n    message: String,\n}\n\nimpl fmt::Display for Pointer {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        write!(f, "{}\\n{}^\\n{}", self.text, " ".repeat(self.place), self.message)\n    }\n}\n\nfn check(text: &str) -> Result<(), Pointer> {\n    let mut place = 0;\n    for (i, word) in text.split(\' \').enumerate() {\n        let message = if i % 2 == 0 {\n            word.parse::<i32>().is_err().then(|| format!("{word} isn\'t a number"))\n        } else {\n            (!matches!(word, "+" | "-" | "*" | "/")).then(|| format!("{word} isn\'t a sign"))\n        };\n        if let Some(message) = message {\n            return Err(Pointer { text: text.to_string(), place, message });\n        }\n        place += word.len() + 1;\n    }\n    Ok(())\n}',
      main: 'for text in ["3 + x * 2", "12 plus 5", "1 + 2"] {\n    match check(text) {\n        Ok(()) => println!("fine"),\n        Err(e) => println!("{e}"),\n    }\n}',
      hint: 'Count the place on: after each word, `place += word.len() + 1`. In the `Display`, `" ".repeat(self.place)` moves the `^` to the right spot.',
      shows: "3 + x * 2\n    ^\nx isn't a number\n12 plus 5\n   ^\nplus isn't a sign\nfine",
      tests: [['The first word', isTrue('check("a").unwrap_err().to_string() == "a\\n^\\na isn\'t a number"')], ['The place is a number', isTrue('check("10 + 20 ! 3").unwrap_err().place == 8')]],
    }),
  ],
  questions: [
    mc('Which trait makes `{}` work for your own type?', ['Display', 'Debug', 'Clone', 'Show'], 0, '`Debug` is for `{:?}`.', fnFails('E0277', 'struct S;', 'println!("{}", S);')),
    mc('What does `write!(f, "hi")` do in `fmt`?', ['It writes the text to where it should be shown', 'It writes a file', 'It shows hi at once', 'It gives back "hi"'], 0, 'That may be the screen, or a `String`.'),
    mc('Why is there no semicolon behind the last `write!`?', ['Its result must be given back', 'It is a macro', 'It would be shown', 'There should be one'], 0, 'The function gives back a `fmt::Result`.'),
    mc('What do you get as a present with `Display`?', ['to_string()', 'clone()', '==', 'new()'], 0, 'Every type with `Display` has it.', fnGives('hi', 'struct S;\n\nimpl std::fmt::Display for S {\n    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {\n        write!(f, "hi")\n    }\n}', 'let text: String = S.to_string();\nprintln!("{text}");')),
    mc('What is the difference between `{e}` and `{e:?}`?', ['{e} is for people, {e:?} for programmers', '{e:?} is shorter', '{e} is only for numbers', 'There is none'], 0, 'The first uses `Display`, the second `Debug`.'),
    mc('Can `Debug` be made with a `derive`? And `Display`?', ['Debug yes, Display no', 'Both yes', 'Both no', 'Display yes, Debug no'], 0, 'Rust can\'t guess what people should read.'),
    mc('Which message fits best behind `can\'t open the file: `?', ['the disk is full', 'The disk is full.', 'ERROR!!!', 'Can\'t open the file: disk full'], 0, 'A small letter, no point, and no repeating.'),
    mc('Is `Display` only for errors?', ['No, for every type that people should be able to read', 'Yes', 'Only for structs', 'Only for enums'], 0, 'Dates, prices, cards, boards …'),
    qShort('Which macro writes into `f` in the recipe? Write it with its `!`.', 'write!', '`write!(f, "…")`'),
  ],
})
