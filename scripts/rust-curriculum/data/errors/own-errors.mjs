// Handling errors: Your own kinds of errors. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'own_errors',
  title: 'Your own kinds of errors',
  paragraphs: [
    'A text as a reason is good for people. But a program can\'t do much with it. Suppose that you want to ask again if there is too little money, but stop if the card is blocked. Would you compare texts? If somebody corrects a typing mistake in the message, your program breaks.',
    'Better: an **enum with all things that can go wrong**.',
    fnExample(rust`#[derive(Debug, PartialEq)]
enum PayError {
    Blocked,
    TooLittle { missing: i32 },
}

fn pay(balance: i32, blocked: bool, price: i32) -> Result<i32, PayError> {
    if blocked {
        return Err(PayError::Blocked);
    }
    if price > balance {
        return Err(PayError::TooLittle { missing: price - balance });
    }
    Ok(balance - price)
}`, rust`match pay(10, false, 25) {
    Ok(rest) => println!("Paid, {rest} left"),
    Err(PayError::TooLittle { missing }) => println!("Please pay in {missing} more"),
    Err(PayError::Blocked) => println!("Please call your bank"),
}`),
    'Now the type says exactly what can happen. And the `match` makes sure that you think about every case. If a new one is added, Rust shows you all the places.',
    'Each variant may carry what is needed to understand it: the missing amount, the wrong word, the number of the line.',
    'For names, take what went wrong: `Empty`, `TooLong`, `NotANumber(String)`. The word `Error` is already in the name of the enum.',
    'Is that worth it for a tiny program? No, there, a `String` is fine. For a part that others use, or that has to react to errors, it is.',
  ],
  sandboxCode: fnProgram(rust`#[derive(Debug, PartialEq)]
enum NameError {
    Empty,
    TooLong { max: usize },
    BadSign(char),
}

fn check(name: &str) -> Result<(), NameError> {
    if name.is_empty() {
        return Err(NameError::Empty);
    }
    if name.chars().count() > 8 {
        return Err(NameError::TooLong { max: 8 });
    }
    match name.chars().find(|c| !c.is_alphanumeric()) {
        Some(sign) => Err(NameError::BadSign(sign)),
        None => Ok(()),
    }
}`, rust`for name in ["crab", "", "crab!", "crabcrabcrab"] {
    println!("{name:?}: {:?}", check(name));
}`),
  sandboxSnippets: [
    snippet('One forgotten', fnProgram(rust`// Shows an error: what about Closed?
enum DoorError {
    Locked,
    Closed,
}

fn advice(e: DoorError) -> &'static str {
    match e {
        DoorError::Locked => "find the key",
    }
}`, 'println!("{}", advice(DoorError::Closed));')),
    snippet('Ask for one kind', fnProgram(rust`#[derive(Debug)]
enum E {
    Busy,
    Gone,
}

fn ask(n: i32) -> Result<i32, E> {
    if n < 3 { Err(E::Busy) } else { Err(E::Gone) }
}`, rust`let mut n = 0;
while matches!(ask(n), Err(E::Busy)) {
    println!("busy, once more");
    n += 1;
}
println!("{:?}", ask(n));`)),
  ],
  readMore: BOOK('ch09-02-recoverable-errors-with-result', 'The Rust Book: Result'),
  challenges: [
    fnTask('easy', 'Two things can happen', {
      prompt: 'Write an enum `AgeError` with `Negative` and `TooOld`, which can be shown and compared, and `check(age: i32) -> Result<i32, AgeError>`. More than 130 is too old.',
      write: '#[derive(Debug, PartialEq)]\nenum AgeError {\n    Negative,\n    TooOld,\n}\n\nfn check(age: i32) -> Result<i32, AgeError> {\n    if age < 0 {\n        Err(AgeError::Negative)\n    } else if age > 130 {\n        Err(AgeError::TooOld)\n    } else {\n        Ok(age)\n    }\n}',
      main: 'println!("{:?} {:?} {:?}", check(30), check(-1), check(200));',
      hint: 'The enum needs `#[derive(Debug, PartialEq)]`. Then `Err(AgeError::Negative)`.',
      shows: 'Ok(30) Err(Negative) Err(TooOld)',
      calls: [['check(130)', 'Ok(130)'], ['check(0)', 'Ok(0)'], ['check(131)', 'Err(AgeError::TooOld)']],
    }),
    fnTask('easy', 'What do we tell people?', {
      prompt: 'Write `advice(e: &DoorError) -> String`: for `Locked` it is `find the key`, for `Stuck` `push harder`, and for `WrongFloor(3)` `go to floor 3`.',
      above: 'enum DoorError {\n    Locked,\n    Stuck,\n    WrongFloor(i32),\n}',
      write: 'fn advice(e: &DoorError) -> String {\n    match e {\n        DoorError::Locked => "find the key".to_string(),\n        DoorError::Stuck => "push harder".to_string(),\n        DoorError::WrongFloor(floor) => format!("go to floor {floor}"),\n    }\n}',
      main: 'println!("{}", advice(&DoorError::Stuck));\nprintln!("{}", advice(&DoorError::WrongFloor(3)));',
      hint: 'A `match` with three arms. The number is unpacked in the pattern.',
      shows: 'push harder\ngo to floor 3',
      calls: [['advice(&DoorError::Locked)', '"find the key"'], ['advice(&DoorError::WrongFloor(-1))', '"go to floor -1"']],
    }),
    fnTask('easy', 'With what was typed', {
      prompt: 'Write an enum `NumberError` with `Empty` and `NotANumber(String)`, and `number(text: &str) -> Result<i32, NumberError>`. The second one carries the text that was typed.',
      write: '#[derive(Debug, PartialEq)]\nenum NumberError {\n    Empty,\n    NotANumber(String),\n}\n\nfn number(text: &str) -> Result<i32, NumberError> {\n    if text.is_empty() {\n        return Err(NumberError::Empty);\n    }\n    text.parse().map_err(|_| NumberError::NotANumber(text.to_string()))\n}',
      main: 'println!("{:?} {:?} {:?}", number("5"), number(""), number("5x"));',
      hint: '`text.parse().map_err(|_| NumberError::NotANumber(text.to_string()))`',
      shows: 'Ok(5) Err(Empty) Err(NotANumber("5x"))',
      calls: [['number("-2")', 'Ok(-2)'], ['number(" ")', 'Err(NumberError::NotANumber(" ".to_string()))']],
    }),
    fnTask('medium', 'At the cash machine', {
      prompt: 'Write `withdraw(balance: &mut i32, pin_ok: bool, amount: i32) -> Result<(), CashError>`. First the PIN is checked, then whether the amount can be divided by 10 (`NotTens`), and then whether there is enough money. `TooLittle` carries how much is missing. If something is wrong, the balance stays.',
      above: '#[derive(Debug, PartialEq)]\nenum CashError {\n    WrongPin,\n    NotTens,\n    TooLittle { missing: i32 },\n}',
      write: 'fn withdraw(balance: &mut i32, pin_ok: bool, amount: i32) -> Result<(), CashError> {\n    if !pin_ok {\n        return Err(CashError::WrongPin);\n    }\n    if amount % 10 != 0 {\n        return Err(CashError::NotTens);\n    }\n    if amount > *balance {\n        return Err(CashError::TooLittle { missing: amount - *balance });\n    }\n    *balance -= amount;\n    Ok(())\n}',
      main: 'let mut balance = 100;\nfor (pin_ok, amount) in [(false, 5), (true, 5), (true, 120), (true, 60)] {\n    let result = withdraw(&mut balance, pin_ok, amount);\n    println!("{result:?} {balance}");\n}',
      hint: 'Three checks in the order of the prompt, and only then `*balance -= amount;`.',
      shows: 'Err(WrongPin) 100\nErr(NotTens) 100\nErr(TooLittle { missing: 20 }) 100\nOk(()) 40',
      tests: [after('let mut b = 50', 'withdraw(&mut b, true, 50).unwrap()', 'b == 0')],
    }),
    fnTask('medium', 'React to the kind', {
      prompt: 'The function `send` is there. Write `deliver(tries_needed: u32) -> String`. It calls `send(tries_needed, attempt)` with the attempts 1, 2, 3 … As long as the error is `Busy`, it tries again. With `Ok`, the result is `sent after 3 tries`, with the right number, and with `Gone`, `address is gone`.',
      above: '#[derive(Debug)]\nenum SendError {\n    Busy,\n    Gone,\n}\n\nfn send(tries_needed: u32, attempt: u32) -> Result<(), SendError> {\n    if tries_needed > 5 && attempt == 4 {\n        Err(SendError::Gone)\n    } else if attempt < tries_needed {\n        Err(SendError::Busy)\n    } else {\n        Ok(())\n    }\n}',
      write: 'fn deliver(tries_needed: u32) -> String {\n    let mut attempt = 1;\n    loop {\n        match send(tries_needed, attempt) {\n            Ok(()) => return format!("sent after {attempt} tries"),\n            Err(SendError::Gone) => return "address is gone".to_string(),\n            Err(SendError::Busy) => attempt += 1,\n        }\n    }\n}',
      main: 'println!("{}", deliver(3));\nprintln!("{}", deliver(9));',
      hint: 'A `loop` with a `match`. Two arms leave with `return`, and one goes on to the next attempt.',
      shows: 'sent after 3 tries\naddress is gone',
      calls: [['deliver(1)', '"sent after 1 tries"'], ['deliver(5)', '"sent after 5 tries"'], ['deliver(6)', '"address is gone"']],
    }),
    fnTask('medium', 'Which line, which problem?', {
      prompt: 'Write `check(line: &str) -> Result<(String, u32), LineError>` for lines such as `Ana: 12`. Without a colon, it is `NoColon`, with nothing before it `NoName`, and if what comes after isn\'t a whole number from 0 on, `BadAge` with that text. Spaces around name and age don\'t matter.',
      above: '#[derive(Debug, PartialEq)]\nenum LineError {\n    NoColon,\n    NoName,\n    BadAge(String),\n}',
      write: "fn check(line: &str) -> Result<(String, u32), LineError> {\n    let (name, age) = line.split_once(':').ok_or(LineError::NoColon)?;\n    let (name, age) = (name.trim(), age.trim());\n    if name.is_empty() {\n        return Err(LineError::NoName);\n    }\n    let age = age.parse().map_err(|_| LineError::BadAge(age.to_string()))?;\n    Ok((name.to_string(), age))\n}",
      main: 'for line in ["Ana: 12", "Ana 12", ": 12", "Ana: old"] {\n    println!("{:?}", check(line));\n}',
      hint: '`.ok_or(LineError::NoColon)?` and `.map_err(|_| LineError::BadAge(age.to_string()))?`.',
      shows: 'Ok(("Ana", 12))\nErr(NoColon)\nErr(NoName)\nErr(BadAge("old"))',
      calls: [['check("")', 'Err(LineError::NoColon)'], ['check("a:")', 'Err(LineError::BadAge("".to_string()))'], ['check(" a : 7 ")', 'Ok(("a".to_string(), 7))']],
    }),
    fnTask('hard', 'A move in chess', {
      prompt: 'Write `rook(from: &str, to: &str) -> Result<u32, MoveError>`. A rook goes straight ahead, in a row or a column. Fields are written like `a1` to `h8`. Give the number of steps. For a wrong field, the error is `NoSuchField` with it (check `from` first), for the same field twice `SameField`, and if it isn\'t straight, `NotStraight`.',
      above: '#[derive(Debug, PartialEq)]\nenum MoveError {\n    NoSuchField(String),\n    SameField,\n    NotStraight,\n}',
      write: "fn field(text: &str) -> Result<(u32, u32), MoveError> {\n    let signs: Vec<char> = text.chars().collect();\n    match signs[..] {\n        [column @ 'a'..='h', row @ '1'..='8'] => Ok((column as u32, row as u32)),\n        _ => Err(MoveError::NoSuchField(text.to_string())),\n    }\n}\n\nfn rook(from: &str, to: &str) -> Result<u32, MoveError> {\n    let (c1, r1) = field(from)?;\n    let (c2, r2) = field(to)?;\n    match (c1.abs_diff(c2), r1.abs_diff(r2)) {\n        (0, 0) => Err(MoveError::SameField),\n        (0, steps) | (steps, 0) => Ok(steps),\n        _ => Err(MoveError::NotStraight),\n    }\n}",
      main: 'for (from, to) in [("a1", "a5"), ("a1", "b2"), ("c3", "c3"), ("a9", "z1")] {\n    println!("{:?}", rook(from, to));\n}',
      hint: 'A helper `field(text) -> Result<(u32, u32), MoveError>`, which you call twice with `?`. `a.abs_diff(b)` gives the distance of two numbers.',
      shows: 'Ok(4)\nErr(NotStraight)\nErr(SameField)\nErr(NoSuchField("a9"))',
      calls: [['rook("h8", "a8")', 'Ok(7)'], ['rook("a1", "")', 'Err(MoveError::NoSuchField("".to_string()))'], ['rook("a1", "a12")', 'Err(MoveError::NoSuchField("a12".to_string()))']],
    }),
    fnTask('hard', 'An order goes through', {
      prompt: 'Write `order(stock: &mut HashMap<String, i32>, item: &str, count: i32) -> Result<i32, OrderError>`, which takes the number out of the stock and gives back how many are left. The errors, in this order: `BadCount` for a number that isn\'t positive, `Unknown` with the name, and `NotEnough` with how many there are.',
      headers: ['std::collections::HashMap'],
      above: '#[derive(Debug, PartialEq)]\nenum OrderError {\n    BadCount(i32),\n    Unknown(String),\n    NotEnough { left: i32 },\n}',
      write: 'fn order(stock: &mut HashMap<String, i32>, item: &str, count: i32) -> Result<i32, OrderError> {\n    if count <= 0 {\n        return Err(OrderError::BadCount(count));\n    }\n    let left = stock.get_mut(item).ok_or_else(|| OrderError::Unknown(item.to_string()))?;\n    if *left < count {\n        return Err(OrderError::NotEnough { left: *left });\n    }\n    *left -= count;\n    Ok(*left)\n}',
      main: 'let mut stock = HashMap::from([("tea".to_string(), 5)]);\nfor (item, count) in [("tea", 3), ("tea", 3), ("milk", 1), ("milk", 0)] {\n    println!("{:?}", order(&mut stock, item, count));\n}',
      hint: '`stock.get_mut(item).ok_or_else(|| OrderError::Unknown(item.to_string()))?` gives a `&mut i32`.',
      shows: 'Ok(2)\nErr(NotEnough { left: 2 })\nErr(Unknown("milk"))\nErr(BadCount(0))',
      tests: [['Nothing changes when it fails', isTrue('{ let mut s = HashMap::from([("a".to_string(), 1)]); order(&mut s, "a", 2).is_err() && s["a"] == 1 && order(&mut s, "a", 1) == Ok(0) }')]],
    }),
    fnTask('expert', 'Count what went wrong', {
      prompt: 'Write `statistics(lines: &[&str]) -> BTreeMap<String, usize>`, which counts the kinds of problems in log lines. The function `check(line: &str) -> Result<(), Problem>`, which you write, too, finds the first problem: `Empty` for an empty line, `TooLong` for more than 20 characters, and `Tab` if a tab (`\\t`) is in it. The keys are the names as `{:?}` shows them, and lines without a problem count as `fine`.',
      headers: ['std::collections::BTreeMap'],
      above: '#[derive(Debug)]\nenum Problem {\n    Empty,\n    TooLong,\n    Tab,\n}',
      write: "fn check(line: &str) -> Result<(), Problem> {\n    if line.is_empty() {\n        Err(Problem::Empty)\n    } else if line.chars().count() > 20 {\n        Err(Problem::TooLong)\n    } else if line.contains('\\t') {\n        Err(Problem::Tab)\n    } else {\n        Ok(())\n    }\n}\n\nfn statistics(lines: &[&str]) -> BTreeMap<String, usize> {\n    let mut counts = BTreeMap::new();\n    for line in lines {\n        let kind = match check(line) {\n            Ok(()) => \"fine\".to_string(),\n            Err(problem) => format!(\"{problem:?}\"),\n        };\n        *counts.entry(kind).or_insert(0) += 1;\n    }\n    counts\n}",
      main: 'println!("{:?}", statistics(&["ok", "", "a\\tb", "", "a line that is far too long"]));',
      hint: '`format!("{problem:?}")` gives the name of the variant.',
      shows: '{"Empty": 2, "Tab": 1, "TooLong": 1, "fine": 1}',
      calls: [['statistics(&[]).len()', 0], ['statistics(&["a", "b"])["fine"]', 2]],
    }),
    fnTask('expert', 'A vending machine', {
      prompt: 'Write `Machine` with `new() -> Self`, `insert(&mut self, coin: i32) -> Result<(), MachineError>`, and `buy(&mut self, code: &str) -> Result<i32, MachineError>`, which gives back the change. Coins of 10, 20, 50, 100 and 200 are accepted, others give `BadCoin(3)`. `A1` costs 150 and there are 2, `B1` costs 80 and there is 1. The errors of `buy`, in this order: `NoSuchCode`, `SoldOut`, `PutIn(30)` with what is still missing. After buying, the inserted money is gone. After an error, it stays.',
      above: '#[derive(Debug, PartialEq)]\nenum MachineError {\n    BadCoin(i32),\n    NoSuchCode,\n    SoldOut,\n    PutIn(i32),\n}',
      write: 'struct Slot {\n    code: &\'static str,\n    price: i32,\n    count: i32,\n}\n\nstruct Machine {\n    slots: Vec<Slot>,\n    money: i32,\n}\n\nimpl Machine {\n    fn new() -> Self {\n        let slots = vec![Slot { code: "A1", price: 150, count: 2 }, Slot { code: "B1", price: 80, count: 1 }];\n        Self { slots, money: 0 }\n    }\n\n    fn insert(&mut self, coin: i32) -> Result<(), MachineError> {\n        if !matches!(coin, 10 | 20 | 50 | 100 | 200) {\n            return Err(MachineError::BadCoin(coin));\n        }\n        self.money += coin;\n        Ok(())\n    }\n\n    fn buy(&mut self, code: &str) -> Result<i32, MachineError> {\n        let slot = self.slots.iter_mut().find(|slot| slot.code == code).ok_or(MachineError::NoSuchCode)?;\n        if slot.count == 0 {\n            return Err(MachineError::SoldOut);\n        }\n        if self.money < slot.price {\n            return Err(MachineError::PutIn(slot.price - self.money));\n        }\n        slot.count -= 1;\n        let change = self.money - slot.price;\n        self.money = 0;\n        Ok(change)\n    }\n}',
      main: 'let mut m = Machine::new();\nprintln!("{:?} {:?}", m.insert(3), m.insert(100));\nprintln!("{:?} {:?}", m.buy("C1"), m.buy("A1"));\nprintln!("{:?} {:?} {:?}", m.insert(100), m.buy("A1"), m.buy("A1"));',
      hint: 'Keep the goods in a list of small structs, and find the right one with `iter_mut().find(…).ok_or(…)?`.',
      shows: 'Err(BadCoin(3)) Ok(())\nErr(NoSuchCode) Err(PutIn(50))\nOk(()) Ok(50) Err(PutIn(150))',
      tests: [['Sold out after the last one', isTrue('{ let mut m = Machine::new(); m.insert(100).unwrap(); m.buy("B1") == Ok(20) && m.buy("B1") == Err(MachineError::SoldOut) }')]],
    }),
  ],
  questions: [
    mc('Why is an enum better for errors than a text, if a program should react to them?', ['A match can tell the cases apart safely', 'Enums are shorter', 'Texts can\'t be in a Result', 'Errors must be numbers'], 0, 'If the wording of a text changes, every comparison breaks.'),
    mc('What can a variant such as `TooLittle { missing: i32 }` do?', ['Carry details about the problem', 'Repair the problem', 'Stop the program', 'Show itself'], 0, 'So the message can say how much is missing.'),
    mc('Somebody adds a new variant to the error enum. What happens?', ['Rust shows every match that doesn\'t handle it yet', 'Nothing', 'The program panics', 'The new one is ignored'], 0, 'That is why you should avoid `_` there.', fnFails('E0004', 'enum E {\n    A,\n    B,\n}', 'match E::A {\n    E::A => {}\n}')),
    mc('What does `.ok_or(MyError::Empty)?` do with `None`?', ['It leaves the function with Err(MyError::Empty)', 'It gives MyError::Empty as the value', 'It panics', 'It goes on'], 0, 'First the `Option` becomes a `Result`, and then the `?` hands it on.'),
    mc('What do you need so that two errors can be compared with `==`?', ['#[derive(PartialEq)]', '#[derive(Debug)]', 'Nothing', '#[derive(Clone)]'], 0, 'In tests, that is very handy.', fnFails('E0369', 'enum E {\n    A,\n}', 'println!("{}", E::A == E::A);')),
    mc('Which name is best for a variant of `NameError`?', ['TooLong', 'Error2', 'NameErrorTooLongError', 'Problem'], 0, 'Short, and it says what went wrong.'),
    mc('What does `matches!(result, Err(E::Busy))` give?', ['true if it is exactly this error', 'The error', 'true for every error', 'Nothing'], 0, 'A short question about the kind.', fnGives('true false', 'enum E {\n    Busy,\n    Gone,\n}', 'let a: Result<i32, E> = Err(E::Busy);\nlet b: Result<i32, E> = Err(E::Gone);\nprintln!("{} {}", matches!(a, Err(E::Busy)), matches!(b, Err(E::Busy)));')),
    mc('When is a `String` as an error good enough?', ['In small programs that only show it', 'Never', 'In every library', 'Only for numbers'], 0, 'As soon as somebody must react to it, take an enum.'),
    qShort('A function gives a `Result<i32, PayError>`. How do you return the error `Blocked`? Write the whole value, without `return`.', 'Err(PayError::Blocked)', 'The name of the enum belongs to it.'),
  ],
})
