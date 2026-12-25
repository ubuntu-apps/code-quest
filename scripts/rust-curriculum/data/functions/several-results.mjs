// Functions: Several results: tuples. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, fnExample, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'several_results',
  title: 'Several results: tuples',
  paragraphs: [
    'A function gives back **one** value. But this value may be a small packet with several things in it: a **tuple**. It stands in round brackets, with commas.',
    fnExample(rust`fn hours_and_minutes(minutes: i32) -> (i32, i32) {
    (minutes / 60, minutes % 60)
}`, rust`let (hours, rest) = hours_and_minutes(135);
println!("{hours} h {rest} min");`),
    'With `let (hours, rest) = …`, you unpack the tuple into two variables at once. You have done that already with `split_once`, which gives back such a pair.',
    `If you don't unpack it, you reach the parts with a point and their number, beginning with 0:\n\n${example(rust`let player = ("Ana", 120, true);
println!("{} has {} points", player.0, player.1);`)}`,
    'The parts may have different types. The type of the tuple lists them all: `(&str, i32, bool)`.',
    'If you don\'t need a part, write `_` for it: `let (_, minutes) = hours_and_minutes(135);`.',
    `Two values can also be swapped this way, in a single line:\n\n${example(rust`let mut a = 1;
let mut b = 2;
(a, b) = (b, a);
println!("{a} {b}");`)}`,
    'With more than three parts, it gets hard to remember which is which. For that, there are structs, in quest 5.',
  ],
  sandboxCode: fnProgram(rust`fn smallest_and_largest(a: i32, b: i32) -> (i32, i32) {
    if a < b { (a, b) } else { (b, a) }
}`, rust`let (small, large) = smallest_and_largest(9, 4);
println!("from {small} to {large}");`),
  sandboxSnippets: [
    snippet('With points', program(rust`let place = (3, 7);
println!("column {}, row {}", place.0, place.1);`)),
    snippet('Show it all at once', program(rust`// {:?} shows a value the way a programmer wants to see it.
let place = (3, "north", 2.5);
println!("{:?}", place);`)),
    snippet('Too few names', program(rust`// Shows an error: the tuple has three parts.
let (a, b) = (1, 2, 3);
println!("{a} {b}");`)),
  ],
  readMore: BOOK('ch03-02-data-types', 'The Rust Book: Data Types'),
  challenges: [
    fnTask('easy', 'Hours and minutes', {
      prompt: 'Write `split_time(minutes: i32) -> (i32, i32)`, which gives back the hours and the minutes.',
      write: 'fn split_time(minutes: i32) -> (i32, i32) {\n    (minutes / 60, minutes % 60)\n}',
      main: 'let (h, m) = split_time(200);\nprintln!("{h}:{m}");',
      hint: 'Two calculations in round brackets, with a comma between them.',
      shows: '3:20',
      calls: [['split_time(59)', '(0, 59)'], ['split_time(120)', '(2, 0)']],
    }),
    inMain('easy', 'Unpack it', {
      prompt: 'Unpack the tuple into three variables, and show `Ana (12) from Rome`.',
      given: 'let person = ("Ana", 12, "Rome");',
      add: 'let (name, age, town) = person;\nprintln!("{name} ({age}) from {town}");',
      hint: '`let (name, age, town) = person;`',
      shows: 'Ana (12) from Rome',
      again: { swap: [['("Ana", 12, "Rome")', '("Joe", 7, "Oslo")']], shows: 'Joe (7) from Oslo' },
    }),
    inMain('easy', 'Swap in one line', {
      prompt: 'Swap `left` and `right` with a tuple, in a single line, and show them: `right hand, left hand`.',
      given: 'let mut left = "left hand";\nlet mut right = "right hand";',
      add: '(left, right) = (right, left);\nprintln!("{left}, {right}");',
      hint: '`(left, right) = (right, left);`',
      shows: 'right hand, left hand',
      again: { swap: [['"left hand"', '"A"'], ['"right hand"', '"B"']], shows: 'B, A' },
    }),
    fnTask('medium', 'Smallest and largest', {
      prompt: 'Write `span(a: i32, b: i32, c: i32) -> (i32, i32)`, which gives back the smallest and the largest number.',
      write: 'fn span(a: i32, b: i32, c: i32) -> (i32, i32) {\n    (a.min(b).min(c), a.max(b).max(c))\n}',
      main: 'let (small, large) = span(5, 12, 9);\nprintln!("{small} to {large}");',
      hint: 'You know `min` and `max` already.',
      shows: '5 to 12',
      calls: [['span(3, 2, 1)', '(1, 3)'], ['span(4, 4, 4)', '(4, 4)'], ['span(-1, 0, -9)', '(-9, 0)']],
    }),
    fnTask('medium', 'First and last name', {
      prompt: 'Write `split_name(full: &str) -> (String, String)`, which cuts at the first space. If there is none, the second part is empty: `split_name("Cher")` is `("Cher", "")`.',
      write: 'fn split_name(full: &str) -> (String, String) {\n    let mut first = String::new();\n    let mut last = String::new();\n    let mut space = false;\n    for letter in full.chars() {\n        if space {\n            last.push(letter);\n        } else if letter == \' \' {\n            space = true;\n        } else {\n            first.push(letter);\n        }\n    }\n    (first, last)\n}',
      main: 'let (first, last) = split_name("Ana van Dam");\nprintln!("[{first}] [{last}]");',
      hint: 'Go through the letters with a `bool` that says whether the space has come. Until then, add to the first text, and after that to the second.',
      shows: '[Ana] [van Dam]',
      calls: [['split_name("Cher")', '("Cher".to_string(), "".to_string())'], ['split_name("Bo Li")', '("Bo".to_string(), "Li".to_string())']],
    }),
    fnTask('medium', 'Price and discount', {
      prompt: 'Write `reduce(price: f64, percent: f64) -> (f64, f64)`, which gives back the new price and what you save. For 80 and 25, that is 60 and 20.',
      write: 'fn reduce(price: f64, percent: f64) -> (f64, f64) {\n    let saved = price * percent / 100.0;\n    (price - saved, saved)\n}',
      main: 'let (new, saved) = reduce(80.0, 25.0);\nprintln!("{new:.2}, saved {saved:.2}");',
      hint: 'Work out what is saved first.',
      shows: '60.00, saved 20.00',
      calls: [['reduce(50.0, 0.0)', '(50.0, 0.0)'], ['reduce(10.0, 100.0)', '(0.0, 10.0)'], ['reduce(200.0, 50.0)', '(100.0, 100.0)']],
    }),
    fnTask('hard', 'Count two things', {
      prompt: 'Write `count(text: &str) -> (i32, i32)`, which gives back the number of letters and the number of digits.',
      write: 'fn count(text: &str) -> (i32, i32) {\n    let mut letters = 0;\n    let mut digits = 0;\n    for sign in text.chars() {\n        if sign.is_alphabetic() {\n            letters += 1;\n        } else if sign.is_ascii_digit() {\n            digits += 1;\n        }\n    }\n    (letters, digits)\n}',
      main: 'let (letters, digits) = count("Room 204");\nprintln!("{letters} letters, {digits} digits");',
      hint: 'Two counts in one loop, and both in the tuple at the end.',
      shows: '4 letters, 3 digits',
      calls: [['count("")', '(0, 0)'], ['count("é1!")', '(1, 1)']],
    }),
    fnTask('hard', 'One step', {
      prompt: 'Write `step(x: i32, y: i32, direction: char) -> (i32, i32)`, which moves one place: `\'N\'` makes `y` larger, `\'S\'` smaller, `\'E\'` makes `x` larger and `\'W\'` smaller. Any other letter changes nothing. `main` walks a whole path.',
      write: 'fn step(x: i32, y: i32, direction: char) -> (i32, i32) {\n    match direction {\n        \'N\' => (x, y + 1),\n        \'S\' => (x, y - 1),\n        \'E\' => (x + 1, y),\n        \'W\' => (x - 1, y),\n        _ => (x, y),\n    }\n}',
      main: 'let (mut x, mut y) = (0, 0);\nfor direction in "NNEESE".chars() {\n    (x, y) = step(x, y, direction);\n}\nprintln!("{x}, {y}");',
      hint: 'A `match` whose arms are tuples.',
      shows: '3, 1',
      calls: [["step(5, 5, 'W')", '(4, 5)'], ["step(5, 5, 'S')", '(5, 4)'], ["step(5, 5, '?')", '(5, 5)']],
    }),
    fnTask('expert', 'Shorten a fraction', {
      prompt: 'Write `shorten(top: i32, bottom: i32) -> (i32, i32)`, which makes a fraction as small as possible: 18/24 becomes 3/4. Both numbers are greater than 0.',
      write: 'fn shorten(top: i32, bottom: i32) -> (i32, i32) {\n    let (mut a, mut b) = (top, bottom);\n    while b != 0 {\n        (a, b) = (b, a % b);\n    }\n    (top / a, bottom / a)\n}',
      main: 'let (top, bottom) = shorten(18, 24);\nprintln!("{top}/{bottom}");',
      hint: 'Euclid\'s trick for the largest common divisor becomes very short with a tuple: `(a, b) = (b, a % b);`.',
      shows: '3/4',
      calls: [['shorten(5, 7)', '(5, 7)'], ['shorten(100, 10)', '(10, 1)'], ['shorten(9, 9)', '(1, 1)']],
    }),
    fnTask('expert', 'The next day', {
      prompt: 'Write `next_day(day: i32, month: i32, year: i32) -> (i32, i32, i32)`. Think of the end of the month, the end of the year, and leap years.',
      write: 'fn next_day(day: i32, month: i32, year: i32) -> (i32, i32, i32) {\n    let leap = year % 4 == 0 && year % 100 != 0 || year % 400 == 0;\n    let last = match month {\n        2 if leap => 29,\n        2 => 28,\n        4 | 6 | 9 | 11 => 30,\n        _ => 31,\n    };\n    if day < last {\n        (day + 1, month, year)\n    } else if month < 12 {\n        (1, month + 1, year)\n    } else {\n        (1, 1, year + 1)\n    }\n}',
      main: 'let (d, m, y) = next_day(28, 2, 2024);\nprintln!("{d}.{m}.{y}");',
      hint: 'Find the last day of the month first. Then there are three cases: the same month, the next month, the next year.',
      shows: '29.2.2024',
      calls: [['next_day(28, 2, 2026)', '(1, 3, 2026)'], ['next_day(31, 12, 2026)', '(1, 1, 2027)'], ['next_day(30, 4, 2026)', '(1, 5, 2026)'], ['next_day(1, 1, 2026)', '(2, 1, 2026)']],
    }),
  ],
  questions: [
    mc('How do you get the second part of the tuple `t`?', ['t.1', 't.2', 't[2]', 't(2)'], 0, 'The parts are counted from 0.', gives('b', 'let t = ("a", "b");\nprintln!("{}", t.1);')),
    mc('What does this show?\n```\nlet (a, b) = (3, 8);\nprintln!("{}", b - a);\n```', ['5', '-5', '11', '38'], 0, '`a` becomes 3 and `b` 8.', gives('5', 'let (a, b) = (3, 8);\nprintln!("{}", b - a);')),
    mc('What is the type of `("Ana", 12)`?', ['(&str, i32)', '(String)', '[&str, i32]', '&str, i32'], 0, 'The type lists the types of the parts.', gives('Ana', 'let p: (&str, i32) = ("Ana", 12);\nprintln!("{}", p.0);')),
    mc('What does `(a, b) = (b, a);` do?', ['It swaps the two values', 'It makes both the same', 'It compares them', 'It is an error'], 0, 'The right side is worked out first, and then unpacked.', gives('2 1', 'let mut a = 1;\nlet mut b = 2;\n(a, b) = (b, a);\nprintln!("{a} {b}");')),
    mc('You need only the second part. What do you write?', ['let (_, b) = f();', 'let b = f();', 'let (b) = f();', 'let (, b) = f();'], 0, 'The `_` leaves a part out.', fnGives('9', 'fn f() -> (i32, i32) {\n    (4, 9)\n}', 'let (_, b) = f();\nprintln!("{b}");')),
    mc('What happens with `let (a, b) = (1, 2, 3);`?', ['It isn\'t compiled', 'b becomes 2, and 3 is lost', 'b becomes (2, 3)', 'The program stops'], 0, 'There must be a name, or a `_`, for each part.', fails('E0308', 'let (a, b) = (1, 2, 3);')),
    mc('What does `{:?}` do in `println!`?', ['It shows values such as tuples', 'It asks a question', 'It shows the type', 'It hides the value'], 0, 'A tuple can\'t be shown with `{}`.', gives('(1, "a")', 'println!("{:?}", (1, "a"));')),
    mc('May the parts of a tuple have different types?', ['Yes', 'No, all must be the same', 'Only numbers', 'Only two of them'], 0, 'That is the difference to an array.', gives('1 x true', 'let t = (1, \'x\', true);\nprintln!("{} {} {}", t.0, t.1, t.2);')),
    qShort('What do you call several values in round brackets, such as `(3, "a")`?', 'tuple', 'A function can give back several results that way.'),
  ],
})
