// Structs and enums: Modules and private parts. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'modules',
  title: 'Modules and private parts',
  paragraphs: [
    'A larger program needs order. A **module** is a room with a name for things that belong together. It begins with `mod`:',
    fnExample(rust`mod bank {
    pub struct Account {
        balance: i32,
    }

    impl Account {
        pub fn new() -> Self {
            Self { balance: 0 }
        }

        pub fn pay_in(&mut self, amount: i32) {
            if amount > 0 {
                self.balance += amount;
            }
        }

        pub fn balance(&self) -> i32 {
            self.balance
        }
    }
}`, rust`let mut a = bank::Account::new();
a.pay_in(50);
a.pay_in(-1000);
println!("{}", a.balance());`),
    'Everything in a module is **private** at first: only the module itself may use it. With `pub`, it becomes public, so that others may use it as well.',
    'Look at the field `balance`. It isn\'t `pub`. So nobody outside can write `a.balance = 1000000;`. The only way is through `pay_in`, and that checks the amount. This way, a value can **never** be wrong, no matter who uses it.',
    'From outside, you write the whole path: `bank::Account::new()`. With `use bank::Account;`, the last name is enough. That is exactly what `use std::io;` does.',
    'Inside a module, `super::` goes one level up, to what stands outside of it. In a module, you need your own `use` lines.',
    'In a real project, each module is usually a file of its own: `mod bank;` looks for `bank.rs`. The rules stay the same.',
  ],
  sandboxCode: fnProgram(rust`mod shapes {
    pub fn area(width: i32, height: i32) -> i32 {
        check(width);
        check(height);
        width * height
    }

    fn check(side: i32) {
        assert!(side >= 0, "a side can't be negative");
    }
}

use shapes::area;`, rust`println!("{}", area(4, 5));
println!("{}", shapes::area(1, 1));`),
  sandboxSnippets: [
    snippet('Keep out', fnProgram(rust`// Shows an error: the field is private.
mod bank {
    pub struct Account {
        balance: i32,
    }

    impl Account {
        pub fn new() -> Self {
            Self { balance: 0 }
        }
    }
}`, rust`let mut a = bank::Account::new();
a.balance = 1000000;`)),
    snippet('pub forgotten', fnProgram(rust`// Shows an error: secret can only be called inside the module.
mod tools {
    fn secret() -> i32 {
        42
    }
}`, 'println!("{}", tools::secret());')),
    snippet('One level up', fnProgram(rust`const TAX: f64 = 0.2;

mod shop {
    pub fn with_tax(price: f64) -> f64 {
        price * (1.0 + super::TAX)
    }
}`, 'println!("{}", shop::with_tax(10.0));')),
  ],
  readMore: BOOK('ch07-02-defining-modules-to-control-scope-and-privacy', 'The Rust Book: Modules'),
  challenges: [
    fnTask('easy', 'Your first module', {
      prompt: 'Write a module `greetings` with a public function `hello(name: &str) -> String`, which gives `Hello, Ana!`.',
      write: 'mod greetings {\n    pub fn hello(name: &str) -> String {\n        format!("Hello, {name}!")\n    }\n}',
      main: 'println!("{}", greetings::hello("Ana"));',
      hint: '`mod greetings { pub fn hello(…) … }`',
      shows: 'Hello, Ana!',
      calls: [['greetings::hello("Ben")', '"Hello, Ben!"']],
    }),
    fnTask('easy', 'Open the door', {
      prompt: '`main` may not call `double`. Add the one missing word, so that it shows `42`. `helper` should stay private.',
      starter: fnProgram('mod tools {\n    fn double(n: i32) -> i32 {\n        helper(n, 2)\n    }\n\n    fn helper(n: i32, times: i32) -> i32 {\n        n * times\n    }\n}', 'println!("{}", tools::double(21));'),
      answer: fnProgram('mod tools {\n    pub fn double(n: i32) -> i32 {\n        helper(n, 2)\n    }\n\n    fn helper(n: i32, times: i32) -> i32 {\n        n * times\n    }\n}', 'println!("{}", tools::double(21));'),
      hint: '`pub` before `fn double`.',
      shows: '42',
      calls: [['tools::double(-1)', -2]],
      tests: [['helper stays private', matches('^(?![\\s\\S]*pub\\s+fn\\s+helper)')]],
    }),
    fnTask('easy', 'A shorter way', {
      prompt: 'Add a `use` line, so that `main` works as it is and shows `12`.',
      starter: fnProgram('mod shapes {\n    pub struct Rect {\n        pub width: i32,\n        pub height: i32,\n    }\n\n    pub fn area(r: &Rect) -> i32 {\n        r.width * r.height\n    }\n}\n\n// Write your use line here', 'println!("{}", area(&Rect { width: 3, height: 4 }));'),
      answer: fnProgram('mod shapes {\n    pub struct Rect {\n        pub width: i32,\n        pub height: i32,\n    }\n\n    pub fn area(r: &Rect) -> i32 {\n        r.width * r.height\n    }\n}\n\nuse shapes::{area, Rect};', 'println!("{}", area(&Rect { width: 3, height: 4 }));'),
      hint: 'Two names from the same module: `use shapes::{area, Rect};`.',
      shows: '12',
      again: { swap: [['width: 3, height: 4', 'width: 5, height: 5']], shows: '25' },
    }),
    fnTask('medium', 'A temperature that is never wrong', {
      prompt: 'Nothing can be colder than -273.15 degrees. Write a module `physics` with a public struct `Temperature`, whose field `celsius: f64` is private, with `new(celsius: f64) -> Self`, which raises colder values to -273.15, and with `celsius(&self) -> f64`.',
      write: 'mod physics {\n    pub struct Temperature {\n        celsius: f64,\n    }\n\n    impl Temperature {\n        pub fn new(celsius: f64) -> Self {\n            Self { celsius: celsius.max(-273.15) }\n        }\n\n        pub fn celsius(&self) -> f64 {\n            self.celsius\n        }\n    }\n}',
      main: 'use physics::Temperature;\nprintln!("{} {}", Temperature::new(21.5).celsius(), Temperature::new(-500.0).celsius());',
      hint: '`pub` before the struct and both functions, but not before the field.',
      shows: '21.5 -273.15',
      calls: [['physics::Temperature::new(0.5).celsius()', 0.5]],
      tests: [['The field is private', matches('^(?![\\s\\S]*pub\\s+celsius\\s*:)')]],
    }),
    fnTask('medium', 'A counter that only goes up', {
      prompt: 'Write a module `turnstile` with a public struct `Counter`. From outside, one can only make one with `new()`, let somebody in with `enter()`, and read the number with `count()`. Nobody can set it.',
      write: 'mod turnstile {\n    pub struct Counter {\n        count: u32,\n    }\n\n    impl Counter {\n        pub fn new() -> Self {\n            Self { count: 0 }\n        }\n\n        pub fn enter(&mut self) {\n            self.count += 1;\n        }\n\n        pub fn count(&self) -> u32 {\n            self.count\n        }\n    }\n}',
      main: 'let mut c = turnstile::Counter::new();\nfor _ in 0..3 {\n    c.enter();\n}\nprintln!("{}", c.count());',
      hint: 'A field and a method may have the same name: `self.count` is the field, and `c.count()` the method.',
      shows: '3',
      tests: [after('let mut c = turnstile::Counter::new()', 'c.enter()', 'c.count() == 1'), ['The field is private', matches('^(?![\\s\\S]*pub\\s+\\w+\\s*:)')]],
    }),
    fnTask('medium', 'Everything at its place', {
      prompt: 'Two functions have the same name, and Rust refuses that. Put each into a module, `metric` and `imperial`, so that `main` works.',
      starter: rust`fn height(value: f64) -> String {
    format!("{value:.1} m")
}

fn height(value: f64) -> String {
    format!("{:.1} ft", value / 0.3048)
}

fn main() {
    println!("{} or {}", metric::height(1.8), imperial::height(1.8));
}`,
      answer: rust`mod metric {
    pub fn height(value: f64) -> String {
        format!("{value:.1} m")
    }
}

mod imperial {
    pub fn height(value: f64) -> String {
        format!("{:.1} ft", value / 0.3048)
    }
}

fn main() {
    println!("{} or {}", metric::height(1.8), imperial::height(1.8));
}`,
      hint: 'Put `mod metric { … }` around the first one and `mod imperial { … }` around the second, and make both `pub`.',
      shows: '1.8 m or 5.9 ft',
      calls: [['metric::height(2.0)', '"2.0 m"'], ['imperial::height(0.3048)', '"1.0 ft"']],
    }),
    fnTask('hard', 'A lock with a code', {
      prompt: 'Write a module `safe` with a public struct `Safe`: `new(code: u32, content: &str) -> Self`, and `open(&mut self, code: u32) -> Option<&str>`, which gives the content for the right code. After three wrong ones in all, it stays locked for ever, even for the right code. A right code before that starts the count again. Both fields and the counter are private.',
      write: 'mod safe {\n    pub struct Safe {\n        code: u32,\n        content: String,\n        wrong: u32,\n    }\n\n    impl Safe {\n        pub fn new(code: u32, content: &str) -> Self {\n            Self { code, content: content.to_string(), wrong: 0 }\n        }\n\n        pub fn open(&mut self, code: u32) -> Option<&str> {\n            if self.wrong >= 3 {\n                return None;\n            }\n            if code != self.code {\n                self.wrong += 1;\n                return None;\n            }\n            self.wrong = 0;\n            Some(&self.content)\n        }\n    }\n}',
      main: 'let mut safe = safe::Safe::new(4711, "gold");\nprintln!("{:?} {:?}", safe.open(1).is_some(), safe.open(4711));\nfor code in [1, 2, 3, 4711] {\n    println!("{:?}", safe.open(code));\n}',
      hint: 'Ask in this order: is it locked for ever, is the code wrong, and otherwise it is open.',
      shows: 'false Some("gold")\nNone\nNone\nNone\nNone',
      tests: [['Two wrong ones are forgiven', isTrue('{ let mut s = safe::Safe::new(5, "x"); s.open(1); s.open(2); s.open(5) == Some("x") && { s.open(1); s.open(1); s.open(5) == Some("x") } }')], ['Nothing inside is public', matches('^(?![\\s\\S]*pub\\s+\\w+\\s*:)')]],
    }),
    fnTask('hard', 'One module uses another', {
      prompt: 'The module `prices` is there. Write a module `shop` with the public function `bill(teas: i32, cakes: i32) -> String`, which uses its functions and gives `Total: 17`. From a total of 20 on, there is a discount of 2. The function for the discount stays private.',
      above: 'mod prices {\n    pub fn tea() -> i32 {\n        3\n    }\n\n    pub fn cake() -> i32 {\n        4\n    }\n}',
      write: 'mod shop {\n    use super::prices;\n\n    fn discount(total: i32) -> i32 {\n        if total >= 20 { 2 } else { 0 }\n    }\n\n    pub fn bill(teas: i32, cakes: i32) -> String {\n        let total = teas * prices::tea() + cakes * prices::cake();\n        format!("Total: {}", total - discount(total))\n    }\n}',
      main: 'println!("{}", shop::bill(3, 2));\nprintln!("{}", shop::bill(4, 2));',
      hint: 'Inside the module, `use super::prices;` fetches the other one from outside. Or write `super::prices::tea()`.',
      shows: 'Total: 17\nTotal: 18',
      calls: [['shop::bill(0, 0)', '"Total: 0"'], ['shop::bill(0, 5)', '"Total: 18"']],
    }),
    fnTask('expert', 'A date that always exists', {
      prompt: 'Write a module `calendar` with a public struct `Date` (private fields), so that no wrong date can ever exist: `new(day: u32, month: u32, year: u32) -> Option<Self>` gives `None` for a 30 February. `next(&self) -> Self` gives the following day, and `text(&self) -> String` gives `2026-03-01`.',
      write: 'mod calendar {\n    pub struct Date {\n        day: u32,\n        month: u32,\n        year: u32,\n    }\n\n    fn days_in(month: u32, year: u32) -> u32 {\n        let leap = year % 4 == 0 && year % 100 != 0 || year % 400 == 0;\n        match month {\n            2 if leap => 29,\n            2 => 28,\n            4 | 6 | 9 | 11 => 30,\n            1..=12 => 31,\n            _ => 0,\n        }\n    }\n\n    impl Date {\n        pub fn new(day: u32, month: u32, year: u32) -> Option<Self> {\n            if day < 1 || day > days_in(month, year) {\n                return None;\n            }\n            Some(Self { day, month, year })\n        }\n\n        pub fn next(&self) -> Self {\n            let (day, month, year) = (self.day, self.month, self.year);\n            if day < days_in(month, year) {\n                Self { day: day + 1, month, year }\n            } else if month < 12 {\n                Self { day: 1, month: month + 1, year }\n            } else {\n                Self { day: 1, month: 1, year: year + 1 }\n            }\n        }\n\n        pub fn text(&self) -> String {\n            format!("{}-{:02}-{:02}", self.year, self.month, self.day)\n        }\n    }\n}',
      main: 'use calendar::Date;\nprintln!("{}", Date::new(30, 2, 2026).is_none());\nlet date = Date::new(28, 2, 2026).unwrap();\nprintln!("{} {}", date.text(), date.next().text());',
      hint: 'A private helper `days_in(month, year)` that gives 0 for months that don\'t exist. Then one comparison in `new` is enough.',
      shows: 'true\n2026-02-28 2026-03-01',
      tests: [['Month 13 and day 0 are refused', isTrue('calendar::Date::new(1, 13, 2026).is_none() && calendar::Date::new(0, 1, 2026).is_none() && calendar::Date::new(1, 0, 2026).is_none()')], ['After New Year\'s Eve comes a new year', isTrue('calendar::Date::new(31, 12, 2026).unwrap().next().text() == "2027-01-01"')], ['Leap years', isTrue('calendar::Date::new(28, 2, 2024).unwrap().next().text() == "2024-02-29"')], ['The fields are private', matches('^(?![\\s\\S]*pub\\s+\\w+\\s*:)')]],
    }),
    fnTask('expert', 'Tickets with a number', {
      prompt: 'Write a module `cinema` with two public structs. `Cinema::new(seats: u32) -> Self`, and `sell(&mut self) -> Option<Ticket>`, which gives tickets with the numbers 1, 2, 3 … until all seats are sold. `Ticket` has only `number(&self) -> u32`. Nobody outside may be able to make a `Ticket` by hand.',
      write: 'mod cinema {\n    pub struct Ticket {\n        number: u32,\n    }\n\n    impl Ticket {\n        pub fn number(&self) -> u32 {\n            self.number\n        }\n    }\n\n    pub struct Cinema {\n        seats: u32,\n        sold: u32,\n    }\n\n    impl Cinema {\n        pub fn new(seats: u32) -> Self {\n            Self { seats, sold: 0 }\n        }\n\n        pub fn sell(&mut self) -> Option<Ticket> {\n            if self.sold == self.seats {\n                return None;\n            }\n            self.sold += 1;\n            Some(Ticket { number: self.sold })\n        }\n    }\n}',
      main: 'let mut c = cinema::Cinema::new(2);\nwhile let Some(ticket) = c.sell() {\n    println!("Ticket {}", ticket.number());\n}\nprintln!("Sold out");',
      hint: 'Because the field of `Ticket` is private, only the module can make one. `Cinema` keeps `seats` and `sold`.',
      shows: 'Ticket 1\nTicket 2\nSold out',
      tests: [['Without seats, there is no ticket', isTrue('cinema::Cinema::new(0).sell().is_none()')], ['The fields are private', matches('^(?![\\s\\S]*pub\\s+\\w+\\s*:)')], ['No public function makes a ticket', matches('^(?![\\s\\S]*impl\\s+Ticket[^}]*pub\\s+fn\\s+new)')]],
    }),
  ],
  questions: [
    mc('Which word begins a module?', ['mod', 'module', 'pub', 'use'], 0, '`mod bank { … }`'),
    mc('What does `pub` do?', ['It lets others use something from outside of the module', 'It publishes the program', 'It makes something faster', 'It starts a function'], 0, 'Without it, things are private.', fnFails('E0603', 'mod m {\n    fn f() {}\n}', 'm::f();')),
    mc('A struct is `pub`. Are its fields public, too?', ['No, each field needs its own pub', 'Yes, always', 'Only the first one', 'Only numbers'], 0, 'So you decide for each field.', fnFails('E0616', 'mod m {\n    pub struct S {\n        x: i32,\n    }\n\n    impl S {\n        pub fn new() -> S {\n            S { x: 1 }\n        }\n    }\n}', 'println!("{}", m::S::new().x);')),
    mc('Why should a field such as `balance` be private?', ['So that it can only be changed through checked methods', 'So that it takes less memory', 'Because numbers must be private', 'So that nobody knows it exists'], 0, 'Then it can never have a wrong value.'),
    mc('What does `use bank::Account;` do?', ['You can write Account instead of bank::Account', 'It makes an account', 'It makes the module public', 'It copies the module'], 0, 'It only makes the path shorter.', fnGives('1', 'mod bank {\n    pub fn one() -> i32 {\n        1\n    }\n}\n\nuse bank::one;', 'println!("{}", one());')),
    mc('What does `super::` mean?', ['One level up', 'The best one', 'The main function', 'The first module'], 0, 'Inside a module, it leads to what stands outside.', fnGives('5', 'const N: i32 = 5;\n\nmod m {\n    pub fn n() -> i32 {\n        super::N\n    }\n}', 'println!("{}", m::n());')),
    mc('In a project, `mod bank;` stands in `main.rs`. Where is the code?', ['In bank.rs', 'On the internet', 'In main.rs, further down', 'Nowhere'], 0, 'One file for each module keeps things clear.'),
    mc('May functions of the same module call each other without `pub`?', ['Yes', 'No', 'Only with use', 'Only with super'], 0, 'Private means private for others.', fnGives('2', 'mod m {\n    pub fn a() -> i32 {\n        b() + 1\n    }\n\n    fn b() -> i32 {\n        1\n    }\n}', 'println!("{}", m::a());')),
    qShort('Which word makes something in a module usable from outside?', 'pub', 'Short for "public".'),
  ],
})
