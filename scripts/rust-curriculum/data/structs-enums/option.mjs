// Structs and enums: Option: maybe a value. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, BOOK, code, fails, fnExample, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'option',
  title: 'Option: maybe a value',
  paragraphs: [
    'What does a search give back if it finds nothing? Other languages often use a special value called `null`. Whoever forgets to check for it gets a crash. The inventor of `null` later called it his "billion-dollar mistake".',
    'Rust has no `null`. It has an enum instead, and you have met it already:',
    'It is defined as `enum Option<T> { None, Some(T) }`. The `T` stands for any type: `Option<i32>` is maybe a number, `Option<String>` maybe a text.',
    fnExample(rust`fn find(names: &[&str], wanted: &str) -> Option<usize> {
    for (i, name) in names.iter().enumerate() {
        if *name == wanted {
            return Some(i);
        }
    }
    None
}`, rust`match find(&["Ana", "Ben"], "Ben") {
    Some(place) => println!("at place {place}"),
    None => println!("not there"),
}`),
    'You can\'t calculate with an `Option<i32>`. First you must say what happens when there is nothing. So Rust makes it impossible to forget.',
    '| Method | What it gives |\n| --- | --- |\n| `unwrap_or(0)` | the value, or 0 |\n| `is_some()`, `is_none()` | `true` or `false` |\n| `unwrap()` | the value, or the program stops |\n| `expect("why")` | the same, with your own message |\n| `map(\\|n\\| n * 2)` | changes the value, if there is one |\n| `take()` | takes the value out and leaves `None` |',
    'Use `unwrap` only if you are sure. In all other cases, `match`, `if let` or `unwrap_or` are better.',
    'A `?` behind an `Option` is short for: if it is `None`, leave the function at once with `None`. More about it in quest 7.',
  ],
  sandboxCode: fnProgram(rust`fn half(n: i32) -> Option<i32> {
    if n % 2 == 0 { Some(n / 2) } else { None }
}`, rust`println!("{:?} {:?}", half(10), half(7));
println!("{}", half(10).unwrap_or(0) + half(7).unwrap_or(0));
if let Some(n) = half(8) {
    println!("Half of 8 is {n}");
}`),
  sandboxSnippets: [
    snippet('Maybe a number isn\'t a number', program(rust`// Shows an error: an Option can't be added to a number.
let maybe: Option<i32> = Some(5);
println!("{}", maybe + 1);`)),
    snippet('A field that may be empty', fnProgram(rust`struct Person {
    name: String,
    phone: Option<String>,
}`, rust`let ana = Person { name: "Ana".to_string(), phone: None };
match &ana.phone {
    Some(number) => println!("Call {number}"),
    None => println!("{} has no phone", ana.name),
}`)),
    snippet('Careless', program(rust`// Shows an error when it runs: there is nothing to unwrap.
let numbers: [i32; 0] = [];
println!("{}", numbers.first().unwrap());`)),
  ],
  readMore: BOOK('ch06-01-defining-an-enum', 'The Rust Book: The Option Enum'),
  challenges: [
    fnTask('easy', 'Half of it, if possible', {
      prompt: 'Write `half(n: i32) -> Option<i32>`, which gives the half of an even number, and `None` for an odd one.',
      write: 'fn half(n: i32) -> Option<i32> {\n    if n % 2 == 0 { Some(n / 2) } else { None }\n}',
      main: 'println!("{:?} {:?}", half(10), half(7));',
      hint: 'Wrap the result: `Some(n / 2)`.',
      shows: 'Some(5) None',
      calls: [['half(0)', 'Some(0)'], ['half(-4)', 'Some(-2)'], ['half(1)', 'None']],
    }),
    inMain('easy', 'Or else', {
      prompt: 'If there is a nickname, show it, otherwise `no nickname`. Use `unwrap_or`.',
      given: 'let nickname: Option<&str> = Some("Speedy");',
      add: 'println!("{}", nickname.unwrap_or("no nickname"));',
      hint: '`nickname.unwrap_or("no nickname")`',
      shows: 'Speedy',
      again: { swap: [['Some("Speedy")', 'None']], shows: 'no nickname' },
    }),
    fnTask('easy', 'The first long word', {
      prompt: 'Write `long_word(text: &str) -> Option<&str>`, which gives the first word with more than 6 letters, or `None`.',
      write: 'fn long_word(text: &str) -> Option<&str> {\n    for word in text.split_whitespace() {\n        if word.chars().count() > 6 {\n            return Some(word);\n        }\n    }\n    None\n}',
      main: 'println!("{:?}", long_word("we ate an enormous sandwich"));',
      hint: '`return Some(word);` in the loop, and `None` after it.',
      shows: 'Some("enormous")',
      calls: [['long_word("a b c")', 'None'], ['long_word("sixsix sevenxx")', 'Some("sevenxx")'], ['long_word("")', 'None']],
    }),
    fnTask('medium', 'The largest, if there is one', {
      prompt: 'Write `largest(numbers: &[i32]) -> Option<i32>`. An empty list has no largest number. Write the loop yourself.',
      write: 'fn largest(numbers: &[i32]) -> Option<i32> {\n    let mut best = None;\n    for &n in numbers {\n        match best {\n            Some(b) if b >= n => {}\n            _ => best = Some(n),\n        }\n    }\n    best\n}',
      main: 'println!("{:?} {:?}", largest(&[3, 9, 4]), largest(&[]));',
      hint: 'Either settle the empty list first and begin with `numbers[0]`, or let `best` begin as `None`.',
      shows: 'Some(9) None',
      calls: [['largest(&[-5, -2, -9])', 'Some(-2)'], ['largest(&[7])', 'Some(7)']],
      tests: [['Has a loop of its own', matches('\\b(for|while|loop)\\b')]],
    }),
    fnTask('medium', 'Maybe a phone', {
      prompt: 'Write the method `contact(&self) -> String` for `Person`: `Ana: 555-1234`, or `Ben: no phone`.',
      above: 'struct Person {\n    name: String,\n    phone: Option<String>,\n}',
      write: 'impl Person {\n    fn contact(&self) -> String {\n        match &self.phone {\n            Some(number) => format!("{}: {number}", self.name),\n            None => format!("{}: no phone", self.name),\n        }\n    }\n}',
      main: 'let ana = Person { name: "Ana".to_string(), phone: Some("555-1234".to_string()) };\nlet ben = Person { name: "Ben".to_string(), phone: None };\nprintln!("{}\\n{}", ana.contact(), ben.contact());',
      hint: 'Match on `&self.phone`, with the `&`. Otherwise the number would move out of the person.',
      shows: 'Ana: 555-1234\nBen: no phone',
      calls: [['Person { name: "X".to_string(), phone: Some("1".to_string()) }.contact()', '"X: 1"']],
    }),
    fnTask('medium', 'Change what is inside', {
      prompt: 'Write `with_tax(price: Option<f64>) -> Option<f64>`, which makes a price 20 percent higher, if there is one. Use `map`: `price.map(|p| …)` changes the value inside and leaves `None` alone.',
      write: 'fn with_tax(price: Option<f64>) -> Option<f64> {\n    price.map(|p| p * 1.2)\n}',
      main: 'println!("{:?} {:?}", with_tax(Some(50.0)), with_tax(None));',
      hint: '`|p| p * 1.2` is a tiny function without a name. You will learn more about them in quest 9.',
      shows: 'Some(60.0) None',
      calls: [['with_tax(Some(0.0))', 'Some(0.0)'], ['with_tax(Some(100.0))', 'Some(120.0)']],
    }),
    fnTask('hard', 'One seat', {
      prompt: 'A seat holds one guest, or nobody. Write for `Seat`: `sit(&mut self, name: &str) -> bool`, which works only if it is free, and `leave(&mut self) -> Option<String>`, which gives back the guest and leaves the seat empty.',
      above: 'struct Seat {\n    guest: Option<String>,\n}',
      write: 'impl Seat {\n    fn sit(&mut self, name: &str) -> bool {\n        if self.guest.is_some() {\n            return false;\n        }\n        self.guest = Some(name.to_string());\n        true\n    }\n\n    fn leave(&mut self) -> Option<String> {\n        self.guest.take()\n    }\n}',
      main: 'let mut seat = Seat { guest: None };\nprintln!("{} {}", seat.sit("Ana"), seat.sit("Ben"));\nprintln!("{:?} {:?}", seat.leave(), seat.leave());',
      hint: '`self.guest.take()` takes the value out and puts `None` in its place.',
      shows: 'true false\nSome("Ana") None',
      tests: [after('let mut s = Seat { guest: Some("x".to_string()) }', 's.leave()', 's.guest.is_none() && s.sit("y") && s.guest.as_deref() == Some("y")')],
    }),
    fnTask('hard', 'Add only if both are there', {
      prompt: 'Write `add(a: Option<i32>, b: Option<i32>) -> Option<i32>`: the sum if both are there, otherwise `None`. And `total(values: &[Option<i32>]) -> i32`, which adds all that are there.',
      write: 'fn add(a: Option<i32>, b: Option<i32>) -> Option<i32> {\n    match (a, b) {\n        (Some(a), Some(b)) => Some(a + b),\n        _ => None,\n    }\n}\n\nfn total(values: &[Option<i32>]) -> i32 {\n    let mut sum = 0;\n    for value in values {\n        sum += value.unwrap_or(0);\n    }\n    sum\n}',
      main: 'println!("{:?} {:?}", add(Some(2), Some(3)), add(Some(2), None));\nprintln!("{}", total(&[Some(5), None, Some(7)]));',
      hint: 'Match on the pair: `(Some(a), Some(b)) => …`. For the total, `unwrap_or(0)` is enough.',
      shows: 'Some(5) None\n12',
      calls: [['add(None, None)', 'None'], ['total(&[])', 0], ['total(&[None, None])', 0], ['add(None, Some(1))', 'None']],
    }),
    fnTask('expert', 'The second largest', {
      prompt: 'Write `second(numbers: &[i32]) -> Option<i32>`, which gives the second largest **different** number: for 7, 9, 9 that is 7. If there are fewer than two different ones, it is `None`. Use no special numbers such as `i32::MIN`.',
      write: 'fn second(numbers: &[i32]) -> Option<i32> {\n    let mut first: Option<i32> = None;\n    let mut second: Option<i32> = None;\n    for &n in numbers {\n        if first == Some(n) {\n            continue;\n        }\n        if first.is_none() || Some(n) > first {\n            second = first;\n            first = Some(n);\n        } else if Some(n) > second {\n            second = Some(n);\n        }\n    }\n    second\n}',
      main: 'println!("{:?} {:?}", second(&[7, 9, 9]), second(&[5, 5]));',
      hint: 'Two `Option<i32>` that begin as `None`. Options can be compared: `None` is smaller than every `Some`.',
      shows: 'Some(7) None',
      calls: [['second(&[])', 'None'], ['second(&[1, 2])', 'Some(1)'], ['second(&[2, 1])', 'Some(1)'], ['second(&[i32::MIN, 0])', 'Some(i32::MIN)'], ['second(&[3, 1, 2])', 'Some(2)']],
      tests: [['Without i32::MIN', avoids('i32::MIN')]],
    }),
    fnTask('expert', 'One step after the other', {
      prompt: 'Write `code(text: &str) -> Option<i32>`, which finds the number in the first pair of square brackets: `order [42] today` gives `Some(42)`. Without brackets, or if there is no number in them, it is `None`. It must never stop the program. With `?`, each step leaves by itself if there is nothing. `parse::<i32>().ok()` makes an `Option` out of the result.',
      write: 'fn code(text: &str) -> Option<i32> {\n    let (_, rest) = text.split_once(\'[\')?;\n    let (inside, _) = rest.split_once(\']\')?;\n    inside.trim().parse::<i32>().ok()\n}',
      main: 'println!("{:?} {:?}", code("order [42] today"), code("nothing here"));',
      hint: 'Three steps: `let (_, rest) = text.split_once(\'[\')?;`, then the same for `]`, and at the end `parse`.',
      shows: 'Some(42) None',
      calls: [['code("[x]")', 'None'], ['code("[7")', 'None'], ['code("] [ -3 ]")', 'Some(-3)'], ['code("[1][2]")', 'Some(1)'], ['code("")', 'None']],
    }),
  ],
  questions: [
    mc('Which two variants does `Option` have?', ['Some and None', 'Yes and No', 'Ok and Err', 'True and False'], 0, '`Some` carries the value.'),
    mc('Why can\'t you add 1 to an `Option<i32>`?', ['There might be no number in it', 'It is always too large', 'It is a text', 'You can'], 0, 'First say what should happen if it is `None`.', fails('E0369', 'let m: Option<i32> = Some(5);\nprintln!("{}", m + 1);')),
    mc('What does `None.unwrap_or(7)` give?', ['7', 'None', '0', 'The program stops'], 0, 'It is the value to fall back on.', gives('7', 'let m: Option<i32> = None;\nprintln!("{}", m.unwrap_or(7));')),
    mc('What does `unwrap()` do with `None`?', ['It stops the program', 'It gives 0', 'It gives None', 'It waits'], 0, 'So use it only if you are sure.', fails('called `Option::unwrap()` on a `None` value', 'let m: Option<i32> = None;\nprintln!("{}", m.unwrap());')),
    mc('What is better about `Option` than `null` in other languages?', ['You can\'t forget to check it', 'It is shorter', 'It is always a number', 'It never happens'], 0, 'An `Option<i32>` is another type than an `i32`.'),
    mc('What does `Some(4).map(|n| n * 2)` give?', ['Some(8)', '8', 'Some(4)', 'None'], 0, 'The value inside is changed, and the wrapping stays.', gives('Some(8)', 'println!("{:?}", Some(4).map(|n| n * 2));')),
    mc('What does `let guest = seat.take();` leave in `seat`, an `Option`?', ['None', 'The guest', 'An empty text', '0'], 0, 'The value has moved out.', gives('Some(1) None', 'let mut seat = Some(1);\nlet g = seat.take();\nprintln!("{g:?} {seat:?}");')),
    mc('A person may have an e-mail address, or not. Which type fits the field?', ['Option<String>', 'String, empty if there is none', 'bool', 'char'], 0, 'With an empty text, somebody will send a mail to nowhere one day.'),
    qShort('A function should give back `Option<i32>`, and it found the number 5. What does it return?', 'Some(5)', 'The number must be wrapped.'),
  ],
})
