// Structs and enums: Patterns: if let, let else and more. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fails, fnExample, fnProgram, fnTask, gives, makeTopic, matches, mc, program, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'patterns',
  title: 'Patterns: if let, let else and more',
  paragraphs: [
    'What stands on the left of a `match` arm is called a **pattern**. It describes what a value looks like, and gives names to its parts. Patterns can do more than you have seen so far.',
    `**if let** is a \`match\` with a single arm. Use it if only one case interests you:\n\n${fnExample(rust`enum Message {
    Text(String),
    Heart,
}`, rust`let m = Message::Text(String::from("Hi"));
if let Message::Text(words) = &m {
    println!("{words}");
} else {
    println!("no text");
}`)}`,
    `**let else** goes the other way round: if the pattern doesn't fit, you leave at once. After that, the rest can work with the value, without another pair of brackets:\n\n${fnExample(rust`fn first_part(line: &str) -> &str {
    let Some((first, _)) = line.split_once('-') else {
        return "nothing";
    };
    first
}`, 'println!("{} {}", first_part("a-b"), first_part("ab"));')}`,
    '**Ranges and choices**: `1..=5` and `\'a\' | \'e\'` are patterns, too. With `n @ 1..=5`, you check the range **and** keep the number under the name `n`.',
    '**Into each other**: `Some((x, 0))` fits if there is something, and it is a pair whose second part is 0. `[first, .., last]` fits a slice with at least two values.',
    '**while let** repeats as long as the pattern fits: `while let Some(letter) = text.pop() { … }`.',
    'And `matches!(value, pattern)` is a short question with `true` or `false` as its answer.',
  ],
  sandboxCode: fnProgram(rust`fn describe(numbers: &[i32]) -> String {
    match numbers {
        [] => "nothing".to_string(),
        [one] => format!("only {one}"),
        [first, .., last] => format!("from {first} to {last}"),
    }
}`, rust`println!("{}", describe(&[]));
println!("{}", describe(&[7]));
println!("{}", describe(&[1, 5, 9, 12]));`),
  sandboxSnippets: [
    snippet('Range and name', program(rust`for age in [3, 15, 40] {
    match age {
        n @ 0..=5 => println!("{n}: small child"),
        n @ 6..=17 => println!("{n}: child"),
        n => println!("{n}: adult"),
    }
}`)),
    snippet('As long as it fits', program(rust`let mut word = String::from("abc");
while let Some(letter) = word.pop() {
    print!("{letter} ");
}
println!();`)),
    snippet('let without else', program(rust`// Shows an error: what if there is no dash?
let Some((a, b)) = "x-y".split_once('-');
println!("{a} {b}");`)),
  ],
  readMore: BOOK('ch19-03-pattern-syntax', 'The Rust Book: Pattern Syntax'),
  challenges: [
    fnTask('easy', 'Only the texts', {
      prompt: 'Write `show(messages: &[Message])`, which shows only the texts, one in each line. Use `if let`.',
      above: 'enum Message {\n    Text(String),\n    Heart,\n}',
      write: 'fn show(messages: &[Message]) {\n    for message in messages {\n        if let Message::Text(words) = message {\n            println!("{words}");\n        }\n    }\n}',
      main: 'show(&[Message::Heart, Message::Text("Hi".to_string()), Message::Heart, Message::Text("Bye".to_string())]);',
      hint: '`if let Message::Text(words) = message { … }`, without an `else`.',
      shows: 'Hi\nBye',
      again: { swap: [['"Hi"', '"One"']], shows: 'One\nBye' },
      tests: [['Uses if let', matches('if\\s+let')]],
    }),
    fnTask('easy', 'How many hearts?', {
      prompt: 'Write `hearts(messages: &[Message]) -> i32`, which counts the hearts. `matches!` is made for it.',
      above: 'enum Message {\n    Text(String),\n    Heart,\n}',
      write: 'fn hearts(messages: &[Message]) -> i32 {\n    let mut count = 0;\n    for message in messages {\n        if matches!(message, Message::Heart) {\n            count += 1;\n        }\n    }\n    count\n}',
      main: 'println!("{}", hearts(&[Message::Heart, Message::Text("Hi".to_string()), Message::Heart]));',
      hint: '`if matches!(message, Message::Heart)`',
      shows: '2',
      calls: [['hearts(&[])', 0], ['hearts(&[Message::Text(String::new())])', 0]],
    }),
    fnTask('easy', 'Two at the ends', {
      prompt: 'Write `ends(numbers: &[i32]) -> i32`, which adds the first and the last number. For a single one, it is that number, and for an empty list 0. Use a `match` with the patterns `[]`, `[one]` and `[first, .., last]`.',
      write: 'fn ends(numbers: &[i32]) -> i32 {\n    match numbers {\n        [] => 0,\n        [one] => *one,\n        [first, .., last] => first + last,\n    }\n}',
      main: 'println!("{}", ends(&[4, 100, 100, 6]));',
      hint: '`one` is a reference, so give back `*one`. Adding two references gives a number.',
      shows: '10',
      calls: [['ends(&[])', 0], ['ends(&[7])', 7], ['ends(&[1, 2])', 3]],
    }),
    fnTask('medium', 'Leave early', {
      prompt: 'Write `domain(email: &str) -> &str`, which gives what comes after the `@`. If there is no `@`, it is `?`. Use `let … else`.',
      write: 'fn domain(email: &str) -> &str {\n    let Some((_, domain)) = email.split_once(\'@\') else {\n        return "?";\n    };\n    domain\n}',
      main: 'println!("{} {}", domain("ana@crab.org"), domain("ana"));',
      hint: '`let Some((_, domain)) = email.split_once(\'@\') else { return "?"; };`, with a semicolon at the end.',
      shows: 'crab.org ?',
      calls: [['domain("a@b")', '"b"'], ['domain("")', '"?"']],
      tests: [['Uses let else', matches('let\\s[^;]*else\\s*\\{')]],
    }),
    fnTask('medium', 'What kind of sign?', {
      prompt: 'Write `kind(sign: char) -> &\'static str` with one `match`: `vowel` for a, e, i, o, u, `consonant` for all other small letters from a to z, `digit` for 0 to 9, and `other`.',
      write: 'fn kind(sign: char) -> &\'static str {\n    match sign {\n        \'a\' | \'e\' | \'i\' | \'o\' | \'u\' => "vowel",\n        \'a\'..=\'z\' => "consonant",\n        \'0\'..=\'9\' => "digit",\n        _ => "other",\n    }\n}',
      main: 'for sign in "a7x!".chars() {\n    print!("{} ", kind(sign));\n}\nprintln!();',
      hint: 'The first arm that fits is taken. So the vowels must stand before `\'a\'..=\'z\'`.',
      shows: 'vowel digit consonant other',
      calls: [["kind('u')", '"vowel"'], ["kind('z')", '"consonant"'], ["kind('A')", '"other"'], ["kind('0')", '"digit"']],
      tests: [['Without if', matches('^(?![\\s\\S]*\\bif\\b)')]],
    }),
    fnTask('medium', 'Where is the point?', {
      prompt: 'Write `place(p: (i32, i32)) -> String` with one `match`: `center` for (0, 0), `on x at 5` for (5, 0), `on y at -2` for (0, -2), and otherwise `(3, 4)`.',
      write: 'fn place(p: (i32, i32)) -> String {\n    match p {\n        (0, 0) => "center".to_string(),\n        (x, 0) => format!("on x at {x}"),\n        (0, y) => format!("on y at {y}"),\n        (x, y) => format!("({x}, {y})"),\n    }\n}',
      main: 'for p in [(0, 0), (5, 0), (0, -2), (3, 4)] {\n    println!("{}", place(p));\n}',
      hint: 'A pattern can mix numbers and names: `(x, 0) => …`.',
      shows: 'center\non x at 5\non y at -2\n(3, 4)',
      calls: [['place((-1, 0))', '"on x at -1"'], ['place((-1, -1))', '"(-1, -1)"']],
    }),
    fnTask('hard', 'Keep the number', {
      prompt: 'Write `ticket(age: i32) -> String`: from 0 to 5, `free at 3`, from 6 to 17 `child at 12`, from 18 on `adult`. A negative age gives `not born yet`. Use `n @ 0..=5` for the first two.',
      write: 'fn ticket(age: i32) -> String {\n    match age {\n        n @ 0..=5 => format!("free at {n}"),\n        n @ 6..=17 => format!("child at {n}"),\n        18.. => "adult".to_string(),\n        _ => "not born yet".to_string(),\n    }\n}',
      main: 'for age in [3, 12, 40, -1] {\n    println!("{}", ticket(age));\n}',
      hint: '`n @ 0..=5 => …` checks the range and keeps the number. `18..` means "from 18 on".',
      shows: 'free at 3\nchild at 12\nadult\nnot born yet',
      calls: [['ticket(5)', '"free at 5"'], ['ticket(6)', '"child at 6"'], ['ticket(17)', '"child at 17"'], ['ticket(18)', '"adult"']],
      tests: [['Uses @', uses('@')]],
    }),
    fnTask('hard', 'Take it apart from the end', {
      prompt: 'Write `split_number(text: &str) -> (String, String)`, which cuts the digits off the end of a text: `room204` becomes `("room", "204")`. Use `while let` with `pop()`.',
      write: 'fn split_number(text: &str) -> (String, String) {\n    let mut word = text.to_string();\n    let mut number = String::new();\n    while let Some(sign) = word.pop() {\n        if !sign.is_ascii_digit() {\n            word.push(sign);\n            break;\n        }\n        number.insert(0, sign);\n    }\n    (word, number)\n}',
      main: 'let (word, number) = split_number("room204");\nprintln!("{word} {number}");',
      hint: 'If the sign isn\'t a digit, put it back with `push` and leave the loop. `number.insert(0, sign)` puts a digit in front.',
      shows: 'room 204',
      calls: [['split_number("a1b")', '("a1b".to_string(), "".to_string())'], ['split_number("42")', '("".to_string(), "42".to_string())'], ['split_number("")', '("".to_string(), "".to_string())']],
      tests: [['Uses while let', matches('while\\s+let')]],
    }),
    fnTask('expert', 'Read a date', {
      prompt: 'Write `read_date(text: &str) -> Date`, which gives `Date::Valid { day, month }` for texts such as `24.12`, and `Date::Wrong` for everything else: no point, no numbers, a month that isn\'t from 1 to 12, or a day that isn\'t from 1 to 31. `text.parse::<i32>()` gives `Ok(number)`, or `Err(…)`.',
      above: '#[derive(Debug, PartialEq)]\nenum Date {\n    Valid { day: i32, month: i32 },\n    Wrong,\n}',
      write: 'fn read_date(text: &str) -> Date {\n    let Some((day, month)) = text.split_once(\'.\') else {\n        return Date::Wrong;\n    };\n    match (day.parse::<i32>(), month.parse::<i32>()) {\n        (Ok(day @ 1..=31), Ok(month @ 1..=12)) => Date::Valid { day, month },\n        _ => Date::Wrong,\n    }\n}',
      main: 'for text in ["24.12", "31.13", "x.5", "7"] {\n    println!("{:?}", read_date(text));\n}',
      hint: 'First `let … else` for the point. Then one `match` on the pair of both results: `(Ok(day @ 1..=31), Ok(month @ 1..=12)) => …`.',
      shows: 'Valid { day: 24, month: 12 }\nWrong\nWrong\nWrong',
      calls: [['read_date("1.1")', 'Date::Valid { day: 1, month: 1 }'], ['read_date("0.5")', 'Date::Wrong'], ['read_date("32.1")', 'Date::Wrong'], ['read_date("5.0")', 'Date::Wrong'], ['read_date("1.2.3")', 'Date::Wrong']],
    }),
    fnTask('expert', 'The tidy list', {
      prompt: 'Write `text(names: &[&str]) -> String`, which joins names as in a sentence: `nobody`, `Ana`, `Ana and Ben`, `Ana, Ben and Mia`. Use slice patterns: `[rest @ .., last]` gives you everything before the last one as a slice.',
      write: 'fn text(names: &[&str]) -> String {\n    match names {\n        [] => "nobody".to_string(),\n        [one] => one.to_string(),\n        [rest @ .., last] => format!("{} and {last}", rest.join(", ")),\n    }\n}',
      main: 'println!("{}", text(&[]));\nprintln!("{}", text(&["Ana"]));\nprintln!("{}", text(&["Ana", "Ben", "Mia"]));',
      hint: '`rest.join(", ")` joins a slice of texts. For two names, `rest` has only one, so there is no comma.',
      shows: 'nobody\nAna\nAna, Ben and Mia',
      calls: [['text(&["Ana", "Ben"])', '"Ana and Ben"'], ['text(&["a", "b", "c", "d"])', '"a, b, c and d"']],
      tests: [['Uses a slice pattern', matches('\\[[^\\]]*\\.\\.[^\\]]*\\]\\s*=>')]],
    }),
  ],
  questions: [
    mc('What is `if let` good for?', ['When only one case of a match interests you', 'For two conditions at once', 'For comparing numbers', 'For loops'], 0, 'The other cases go to `else`, or nowhere.', gives('5', 'if let Some(n) = Some(5) {\n    println!("{n}");\n}')),
    mc('What must stand in the `else` of a `let … else`?', ['Something that leaves, such as return or break', 'Another let', 'A println!', 'Nothing'], 0, 'After it, the value must be there for certain.', fails('E0308', 'let Some(n) = Some(5) else {\n    println!("none");\n};\nprintln!("{n}");')),
    mc('What does `[first, .., last]` fit?', ['A slice with at least two values', 'A slice with exactly two values', 'Every slice', 'Only an empty slice'], 0, 'What is in between doesn\'t matter.', gives('1 4', 'if let [first, .., last] = [1, 2, 3, 4] {\n    println!("{first} {last}");\n}')),
    mc('What does `n @ 1..=5` do?', ['It checks the range and calls the number n', 'It makes a loop', 'It sets n to 5', 'It multiplies'], 0, 'Without `n @`, you would only know that it is in the range.', gives('3', 'match 3 {\n    n @ 1..=5 => println!("{n}"),\n    _ => println!("no"),\n}')),
    mc('When does `while let Some(c) = text.pop()` end?', ['When pop gives None', 'After the first round', 'Never', 'When c is a space'], 0, 'So when the text is empty.', gives('cba', 'let mut text = String::from("abc");\nwhile let Some(c) = text.pop() {\n    print!("{c}");\n}')),
    mc('Two arms fit a value. Which one is taken?', ['The first', 'The last', 'Both', 'The shorter one'], 0, 'So put the special cases first.', gives('first', 'match 5 {\n    1..=9 => println!("first"),\n    5 => println!("second"),\n    _ => println!("third"),\n}')),
    mc('Which value fits the pattern `Some((x, 0))`?', ['Some((7, 0))', 'Some((0, 7))', '(7, 0)', 'None'], 0, 'There must be something, and its second part must be 0.', gives('7', 'if let Some((x, 0)) = Some((7, 0)) {\n    println!("{x}");\n}')),
    mc('What does `matches!(\'b\', \'a\'..=\'c\')` give?', ['true', 'false', 'b', 'Some(b)'], 0, 'The `b` is in the range.', gives('true', 'println!("{}", matches!(\'b\', \'a\'..=\'c\'));')),
    qShort('Which sign ignores a value in a pattern, such as the first part in `(…, y)`?', '_', 'The underscore fits everything and keeps nothing.'),
  ],
})
