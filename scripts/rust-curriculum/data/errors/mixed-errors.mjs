// Handling errors: Different errors in one function. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'mixed_errors',
  title: 'Different errors in one function',
  paragraphs: [
    'A function reads a number (that may give a `ParseIntError`), and then a decimal (`ParseFloatError`), and then checks something itself. Which error type should it have? There are two good answers.',
    `**1. Anything that is an error.** \`Box<dyn Error>\` means: some kind of error, no matter which. The \`?\` packs each one in by itself, even a text:\n\n${fnExample(rust`use std::error::Error;

fn read(text: &str) -> Result<f64, Box<dyn Error>> {
    let (count, price) = text.split_once(' ').ok_or("two words are needed")?;
    let count: i32 = count.parse()?;
    let price: f64 = price.parse()?;
    Ok(count as f64 * price)
}`, rust`for text in ["3 2.5", "3", "x 2.5", "3 y"] {
    match read(text) {
        Ok(total) => println!("{total}"),
        Err(e) => println!("{e}"),
    }
}`)}`,
    'That is quick and comfortable, and right for programs that only show the error in the end.',
    `**2. An enum of your own, with \`From\`.** If you tell Rust how one error becomes another, \`?\` does it for you:\n\n${fnExample(rust`use std::num::ParseIntError;

#[derive(Debug)]
enum OrderError {
    NoSpace,
    BadNumber(ParseIntError),
}

impl From<ParseIntError> for OrderError {
    fn from(e: ParseIntError) -> Self {
        OrderError::BadNumber(e)
    }
}

fn read(text: &str) -> Result<i32, OrderError> {
    let (a, b) = text.split_once(' ').ok_or(OrderError::NoSpace)?;
    Ok(a.parse::<i32>()? * b.parse::<i32>()?)
}`, 'println!("{:?} {:?}", read("3 4"), read("34"));')}`,
    'That is more work, but whoever calls the function can tell the errors apart.',
    '`From` is useful for other things as well: `String::from("a")` is nothing else. If you write a `From`, you get `into()` as a present.',
    'As a rule of thumb: **an enum for parts that others use, `Box<dyn Error>` for the program around them.**',
  ],
  sandboxCode: fnProgram(rust`use std::error::Error;

fn average(text: &str) -> Result<f64, Box<dyn Error>> {
    let mut sum = 0.0;
    let mut count = 0;
    for word in text.split_whitespace() {
        sum += word.parse::<f64>()?;
        count += 1;
    }
    if count == 0 {
        return Err("no numbers".into());
    }
    Ok(sum / count as f64)
}`, rust`for text in ["1 2.5 4", "1 two", ""] {
    match average(text) {
        Ok(a) => println!("{a}"),
        Err(e) => println!("Problem: {e}"),
    }
}`),
  sandboxSnippets: [
    snippet('It doesn\'t fit', fnProgram(rust`// Shows an error: nobody has said how a ParseIntError becomes a MyError.
#[derive(Debug)]
struct MyError;

fn read(text: &str) -> Result<i32, MyError> {
    Ok(text.parse::<i32>()?)
}`, 'println!("{:?}", read("5"));')),
    snippet('From for your own types', fnProgram(rust`struct Meters(f64);
struct Feet(f64);

impl From<Feet> for Meters {
    fn from(feet: Feet) -> Self {
        Meters(feet.0 * 0.3048)
    }
}`, rust`let a = Meters::from(Feet(10.0));
let b: Meters = Feet(100.0).into();
println!("{:.2} {:.2}", a.0, b.0);`)),
  ],
  readMore: BOOK('ch09-02-recoverable-errors-with-result', 'The Rust Book: The ? Operator'),
  challenges: [
    fnTask('easy', 'Two kinds of numbers', {
      prompt: 'Write `total(count: &str, price: &str) -> Result<f64, Box<dyn Error>>`, which reads a whole number and a decimal and multiplies them. Use `?` twice.',
      headers: ['std::error::Error'],
      write: 'fn total(count: &str, price: &str) -> Result<f64, Box<dyn Error>> {\n    let count: i32 = count.parse()?;\n    let price: f64 = price.parse()?;\n    Ok(count as f64 * price)\n}',
      main: 'match total("3", "2.5") {\n    Ok(t) => println!("{t}"),\n    Err(e) => println!("{e}"),\n}\nprintln!("{} {}", total("x", "1").is_err(), total("1", "x").is_err());',
      hint: 'The type decides: `let count: i32 = count.parse()?;`.',
      shows: '7.5\ntrue true',
      calls: [['total("2", "0.5").unwrap()', '1.0'], ['total("2.5", "1").is_err()', true]],
    }),
    fnTask('easy', 'A text as an error', {
      prompt: 'Write `age(text: &str) -> Result<u32, Box<dyn Error>>`. A wrong number is handed on with `?`. More than 130 gives the error `too old`: `Err("too old".into())`.',
      headers: ['std::error::Error'],
      write: 'fn age(text: &str) -> Result<u32, Box<dyn Error>> {\n    let age = text.parse()?;\n    if age > 130 {\n        return Err("too old".into());\n    }\n    Ok(age)\n}',
      main: 'for text in ["30", "200", "x"] {\n    match age(text) {\n        Ok(n) => println!("{n}"),\n        Err(e) => println!("{e}"),\n    }\n}',
      hint: '`return Err("too old".into());`. The `into()` packs the text into a `Box<dyn Error>`.',
      shows: '30\ntoo old\ninvalid digit found in string',
      calls: [['age("130").unwrap()', 130], ['age("131").unwrap_err().to_string()', '"too old"']],
    }),
    fnTask('easy', 'From dogs to people', {
      prompt: 'Write the `From` that turns a `DogYears` into `HumanYears`: one dog year is 7 human years.',
      above: 'struct DogYears(u32);\n\n#[derive(Debug, PartialEq)]\nstruct HumanYears(u32);',
      write: 'impl From<DogYears> for HumanYears {\n    fn from(dog: DogYears) -> Self {\n        HumanYears(dog.0 * 7)\n    }\n}',
      main: 'println!("{:?}", HumanYears::from(DogYears(3)));\nlet h: HumanYears = DogYears(10).into();\nprintln!("{}", h.0);',
      hint: '`impl From<DogYears> for HumanYears { fn from(dog: DogYears) -> Self { … } }`',
      shows: 'HumanYears(21)\n70',
      calls: [['HumanYears::from(DogYears(0))', 'HumanYears(0)']],
    }),
    fnTask('medium', 'Let the ? do it', {
      prompt: 'Write the `From<ParseIntError>` for `BillError`, which gives `BillError::Number`, so that the function `split` works as it is.',
      starter: rust`use std::num::ParseIntError;

#[derive(Debug, PartialEq)]
enum BillError {
    Number,
    Nobody,
}

// Write the From here

fn split(total: &str, people: &str) -> Result<i32, BillError> {
    let total: i32 = total.parse()?;
    let people: i32 = people.parse()?;
    if people <= 0 {
        return Err(BillError::Nobody);
    }
    Ok(total / people)
}

fn main() {
    println!("{:?} {:?} {:?}", split("30", "5"), split("30", "x"), split("30", "0"));
}`,
      answer: rust`use std::num::ParseIntError;

#[derive(Debug, PartialEq)]
enum BillError {
    Number,
    Nobody,
}

impl From<ParseIntError> for BillError {
    fn from(_: ParseIntError) -> Self {
        BillError::Number
    }
}

fn split(total: &str, people: &str) -> Result<i32, BillError> {
    let total: i32 = total.parse()?;
    let people: i32 = people.parse()?;
    if people <= 0 {
        return Err(BillError::Nobody);
    }
    Ok(total / people)
}

fn main() {
    println!("{:?} {:?} {:?}", split("30", "5"), split("30", "x"), split("30", "0"));
}`,
      hint: 'You don\'t need the old error, so call the parameter `_`.',
      shows: 'Ok(6) Err(Number) Err(Nobody)',
      calls: [['split("y", "0")', 'Err(BillError::Number)'], ['split("9", "3")', 'Ok(3)']],
    }),
    fnTask('medium', 'Three steps, three errors', {
      prompt: 'Write `speed(text: &str) -> Result<f64, Box<dyn Error>>` for texts such as `120 1.5`: whole kilometres and hours. The errors: `two numbers are needed` without a space, whatever `parse` says, and `the time must be positive`.',
      headers: ['std::error::Error'],
      write: "fn speed(text: &str) -> Result<f64, Box<dyn Error>> {\n    let (way, time) = text.split_once(' ').ok_or(\"two numbers are needed\")?;\n    let way: u32 = way.parse()?;\n    let time: f64 = time.parse()?;\n    if time <= 0.0 {\n        return Err(\"the time must be positive\".into());\n    }\n    Ok(way as f64 / time)\n}",
      main: 'for text in ["120 1.5", "120", "far 2", "120 long", "120 0"] {\n    match speed(text) {\n        Ok(s) => println!("{s}"),\n        Err(e) => println!("{e}"),\n    }\n}',
      hint: 'All three kinds go through the `?`: `ok_or("…")?`, `parse()?`, and at the end `Err("…".into())`.',
      shows: '80\ntwo numbers are needed\ninvalid digit found in string\ninvalid float literal\nthe time must be positive',
      calls: [['speed("0 1").unwrap()', '0.0'], ['speed("1 -1").is_err()', true]],
    }),
    fnTask('medium', 'Your own error in the box', {
      prompt: 'So that `?` can pack your error into a `Box<dyn Error>`, it needs `Debug`, `Display` and one more line. Write the `Display` (`only 3 seats left`) and the empty `impl Error` for `SoldOut`, so that `book` works.',
      starter: rust`use std::error::Error;
use std::fmt;

#[derive(Debug)]
struct SoldOut {
    left: u32,
}

// Write both impl here

fn reserve(left: u32, wanted: u32) -> Result<(), SoldOut> {
    if wanted > left { Err(SoldOut { left }) } else { Ok(()) }
}

fn book(wanted: &str) -> Result<String, Box<dyn Error>> {
    let wanted = wanted.parse()?;
    reserve(3, wanted)?;
    Ok(format!("{wanted} seats booked"))
}

fn main() {
    for wanted in ["2", "5", "x"] {
        match book(wanted) {
            Ok(text) => println!("{text}"),
            Err(e) => println!("{e}"),
        }
    }
}`,
      answer: rust`use std::error::Error;
use std::fmt;

#[derive(Debug)]
struct SoldOut {
    left: u32,
}

impl fmt::Display for SoldOut {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "only {} seats left", self.left)
    }
}

impl Error for SoldOut {}

fn reserve(left: u32, wanted: u32) -> Result<(), SoldOut> {
    if wanted > left { Err(SoldOut { left }) } else { Ok(()) }
}

fn book(wanted: &str) -> Result<String, Box<dyn Error>> {
    let wanted = wanted.parse()?;
    reserve(3, wanted)?;
    Ok(format!("{wanted} seats booked"))
}

fn main() {
    for wanted in ["2", "5", "x"] {
        match book(wanted) {
            Ok(text) => println!("{text}"),
            Err(e) => println!("{e}"),
        }
    }
}`,
      hint: 'The recipe from the last lesson, and then `impl Error for SoldOut {}`.',
      shows: '2 seats booked\nonly 3 seats left\ninvalid digit found in string',
      calls: [['SoldOut { left: 9 }.to_string()', '"only 9 seats left"']],
    }),
    fnTask('hard', 'Everything with an enum', {
      prompt: 'Write the enum `ReadError` with `NoEquals`, `Name(String)` and `Number(ParseIntError)`, a `From<ParseIntError>`, and `setting(line: &str) -> Result<(String, i32), ReadError>` for lines such as `width=5`. Only `width` and `height` are allowed as names, and others give `Name` with the wrong name. Check the name before the number.',
      headers: ['std::num::ParseIntError'],
      write: "#[derive(Debug, PartialEq)]\nenum ReadError {\n    NoEquals,\n    Name(String),\n    Number(ParseIntError),\n}\n\nimpl From<ParseIntError> for ReadError {\n    fn from(e: ParseIntError) -> Self {\n        ReadError::Number(e)\n    }\n}\n\nfn setting(line: &str) -> Result<(String, i32), ReadError> {\n    let (name, value) = line.split_once('=').ok_or(ReadError::NoEquals)?;\n    if !matches!(name, \"width\" | \"height\") {\n        return Err(ReadError::Name(name.to_string()));\n    }\n    Ok((name.to_string(), value.parse()?))\n}",
      main: 'println!("{:?} {:?} {:?}", setting("width=5"), setting("width"), setting("depth=x"));\nprintln!("{}", matches!(setting("height=x"), Err(ReadError::Number(_))));',
      hint: 'With the `From`, `value.parse()?` is enough. `ParseIntError` can be compared and shown, so the `derive` works.',
      shows: 'Ok(("width", 5)) Err(NoEquals) Err(Name("depth"))\ntrue',
      calls: [['setting("height=-2")', 'Ok(("height".to_string(), -2))'], ['setting("=1")', 'Err(ReadError::Name("".to_string()))']],
      tests: [['Uses From', matches('impl\\s+From<ParseIntError>')]],
    }),
    fnTask('hard', 'Which error was it?', {
      prompt: '`load` gives a `Box<dyn Error>`. Write `advice(e: Box<dyn Error>) -> String`, which looks what is in the box: `e.downcast_ref::<ParseIntError>()` gives `Some`, if it is one. For it, the advice is `type a number`, for a `ParseFloatError` `use a point`, and for everything else `ask for help: ` with the message.',
      headers: ['std::error::Error', 'std::num::{ParseFloatError, ParseIntError}'],
      above: 'fn load(kind: &str, text: &str) -> Result<f64, Box<dyn Error>> {\n    match kind {\n        "whole" => Ok(text.parse::<i32>()? as f64),\n        "decimal" => Ok(text.parse::<f64>()?),\n        _ => Err(format!("unknown kind {kind}").into()),\n    }\n}',
      write: 'fn advice(e: Box<dyn Error>) -> String {\n    if e.downcast_ref::<ParseIntError>().is_some() {\n        "type a number".to_string()\n    } else if e.downcast_ref::<ParseFloatError>().is_some() {\n        "use a point".to_string()\n    } else {\n        format!("ask for help: {e}")\n    }\n}',
      main: 'for (kind, text) in [("whole", "x"), ("decimal", "1,5"), ("odd", "1")] {\n    if let Err(e) = load(kind, text) {\n        println!("{}", advice(e));\n    }\n}',
      hint: 'Two questions with `.is_some()`, and the rest in `else`. If you need this often, an enum is the better choice.',
      shows: 'type a number\nuse a point\nask for help: unknown kind odd',
      calls: [['advice("x".into())', '"ask for help: x"'], ['advice(load("whole", "1.5").unwrap_err())', '"type a number"']],
    }),
    fnTask('expert', 'From one layer to the next', {
      prompt: 'The lower part gives `StoreError`. Write an enum `AppError` with `Store(StoreError)` and `Input(String)`, a `From<StoreError>`, and a `Display`: `storage: disk full`, `storage: no entry 7`, `input: x`. Then write `save(text: &str, id: &str) -> Result<String, AppError>`: an id that isn\'t a number gives `Input` with the id. Then `store(id, text)?`, and the result is `saved as 3`.',
      headers: ['std::fmt'],
      above: '#[derive(Debug, PartialEq)]\nenum StoreError {\n    Full,\n    NoEntry(u32),\n}\n\nfn store(id: u32, text: &str) -> Result<(), StoreError> {\n    if text.len() > 10 {\n        Err(StoreError::Full)\n    } else if id > 5 {\n        Err(StoreError::NoEntry(id))\n    } else {\n        Ok(())\n    }\n}',
      write: '#[derive(Debug, PartialEq)]\nenum AppError {\n    Store(StoreError),\n    Input(String),\n}\n\nimpl From<StoreError> for AppError {\n    fn from(e: StoreError) -> Self {\n        AppError::Store(e)\n    }\n}\n\nimpl fmt::Display for AppError {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        match self {\n            AppError::Store(StoreError::Full) => write!(f, "storage: disk full"),\n            AppError::Store(StoreError::NoEntry(id)) => write!(f, "storage: no entry {id}"),\n            AppError::Input(text) => write!(f, "input: {text}"),\n        }\n    }\n}\n\nfn save(text: &str, id: &str) -> Result<String, AppError> {\n    let id = id.parse().map_err(|_| AppError::Input(id.to_string()))?;\n    store(id, text)?;\n    Ok(format!("saved as {id}"))\n}',
      main: 'for (text, id) in [("hi", "3"), ("hi", "x"), ("hi", "7"), ("a very long text", "1")] {\n    match save(text, id) {\n        Ok(text) => println!("{text}"),\n        Err(e) => println!("{e}"),\n    }\n}',
      hint: 'Patterns may go into each other: `AppError::Store(StoreError::NoEntry(id)) => …`.',
      shows: 'saved as 3\ninput: x\nstorage: no entry 7\nstorage: disk full',
      calls: [['save("", "0")', 'Ok("saved as 0".to_string())'], ['save("", "9")', 'Err(AppError::Store(StoreError::NoEntry(9)))']],
    }),
    fnTask('expert', 'Try to make one', {
      prompt: '`From` must always work. If a change may fail, there is `TryFrom`, with a `Result`. Write `impl TryFrom<i32> for Month`: 1 to 12 are fine, and everything else gives the error `BadMonth(n)`. And `next(self) -> Month`, where January follows December. After that, `Month::try_from(5)` works, and also `let m: Result<Month, _> = 5.try_into();`.',
      above: '#[derive(Debug, PartialEq, Clone, Copy)]\nstruct Month(i32);\n\n#[derive(Debug, PartialEq)]\nstruct BadMonth(i32);',
      write: 'impl TryFrom<i32> for Month {\n    type Error = BadMonth;\n\n    fn try_from(n: i32) -> Result<Self, BadMonth> {\n        if (1..=12).contains(&n) { Ok(Month(n)) } else { Err(BadMonth(n)) }\n    }\n}\n\nimpl Month {\n    fn next(self) -> Month {\n        Month(self.0 % 12 + 1)\n    }\n}',
      main: 'println!("{:?} {:?}", Month::try_from(5), Month::try_from(13));\nlet m: Result<Month, _> = 12.try_into();\nprintln!("{:?}", m.unwrap().next());',
      hint: 'In the `impl`, first say what the error is: `type Error = BadMonth;`. Then `fn try_from(n: i32) -> Result<Self, BadMonth>`.',
      shows: 'Ok(Month(5)) Err(BadMonth(13))\nMonth(1)',
      calls: [['Month::try_from(0)', 'Err(BadMonth(0))'], ['Month::try_from(1)', 'Ok(Month(1))'], ['Month::try_from(-4)', 'Err(BadMonth(-4))'], ['Month(11).next()', 'Month(12)']],
    }),
  ],
  questions: [
    mc('What does `Box<dyn Error>` mean?', ['Some kind of error, no matter which', 'A list of errors', 'An error that has been repaired', 'No error'], 0, 'So different ones fit into the same function.'),
    mc('What does `?` do besides handing on an error?', ['It turns it into the right type, if there is a From', 'It shows it', 'It counts it', 'Nothing'], 0, 'For `Box<dyn Error>`, that is always the case.'),
    mc('What do you write for a text as an error in a `Box<dyn Error>`?', ['Err("text".into())', 'Err("text")', 'Error("text")', '"text"?'], 0, '`into()` packs it in.', fnGives('oh', 'fn f() -> Result<i32, Box<dyn std::error::Error>> {\n    Err("oh".into())\n}', 'println!("{}", f().unwrap_err());')),
    mc('You have written `impl From<A> for B`. What works now?', ['B::from(a) and a.into()', 'Only B::from(a)', 'A::from(b)', 'a + b'], 0, '`into()` is the present.', fnGives('5 6', 'struct A(i32);\nstruct B(i32);\n\nimpl From<A> for B {\n    fn from(a: A) -> Self {\n        B(a.0)\n    }\n}', 'let x = B::from(A(5));\nlet y: B = A(6).into();\nprintln!("{} {}", x.0, y.0);')),
    mc('When is an enum better than `Box<dyn Error>`?', ['When the caller should be able to tell the errors apart', 'Always', 'When the program is tiny', 'Never'], 0, 'For a program that only shows the message, the box is fine.'),
    mc('What does this say?\n```\nthe trait `From<ParseIntError>` is not implemented for `MyError`\n```', ['The ? can\'t turn the one error into the other', 'The number is wrong', 'MyError doesn\'t exist', 'The function is missing'], 0, 'Write a `From`, or use `map_err`.', fnFails('E0277', '#[derive(Debug)]\nstruct MyError;\n\nfn f() -> Result<i32, MyError> {\n    Ok("5".parse::<i32>()?)\n}', 'println!("{:?}", f());')),
    mc('What is the difference between `From` and `TryFrom`?', ['TryFrom may fail and gives a Result', 'TryFrom is older', 'From is only for texts', 'There is none'], 0, 'An `i32` doesn\'t always fit into a `u8`, for example.', gives('true false', 'println!("{} {}", u8::try_from(200).is_ok(), u8::try_from(300).is_ok());')),
    mc('What is `String::from("a")`, exactly?', ['The From that turns a &str into a String', 'A special command', 'A macro', 'A clone of a String'], 0, 'So `"a".into()` works, too.', gives('a', 'let s: String = "a".into();\nprintln!("{s}");')),
    qShort('Which method is the present that comes with `From`? Write its name only.', 'into', '`let b: B = a.into();`'),
  ],
})
