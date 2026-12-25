// Structs and enums: Show, compare and copy: derive. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'derive',
  title: 'Show, compare and copy: derive',
  paragraphs: [
    'Your own type can do nothing at first: not be shown, not compared, not copied. With one line above it, Rust writes that for you:',
    fnExample(rust`#[derive(Debug, Clone, PartialEq)]
struct Point {
    x: i32,
    y: i32,
}`, rust`let a = Point { x: 3, y: 8 };
let b = a.clone();
println!("{a:?}");
println!("{}", a == b);`),
    '| Name | What you can do then |\n| --- | --- |\n| `Debug` | show it with `{:?}`, and use it in `assert_eq!` |\n| `Clone` | make a second one with `.clone()` |\n| `Copy` | it is copied by itself, like a number |\n| `PartialEq` | compare with `==` and `!=` |\n| `PartialOrd` | compare with `<` and `>` |\n| `Default` | make one with zeros and empty texts: `Point::default()` |',
    '`{:?}` is meant for programmers, not for users. `{:#?}` spreads it over several lines, which helps with large structs.',
    '`Copy` works only if all fields can be copied, so not with a `String` inside. And it always needs `Clone` as well.',
    'With `PartialOrd`, the first field is compared first. Only if it is the same does the second one count. So the order of the fields matters.',
    `With \`..Default::default()\`, you set only what is special:\n\n${fnExample(rust`#[derive(Debug, Default)]
struct Settings {
    volume: i32,
    dark: bool,
    name: String,
}`, rust`let s = Settings { volume: 7, ..Default::default() };
println!("{s:?}");`)}`,
  ],
  sandboxCode: fnProgram(rust`#[derive(Debug, Clone, PartialEq)]
struct Card {
    name: String,
    value: i32,
}`, rust`let a = Card { name: String::from("Queen"), value: 12 };
let mut b = a.clone();
println!("{}", a == b);
b.value = 11;
println!("{}", a == b);
println!("{b:#?}");`),
  sandboxSnippets: [
    snippet('Without Debug', fnProgram(rust`// Shows an error: Rust doesn't know how to show a Point.
struct Point {
    x: i32,
}`, rust`let p = Point { x: 3 };
println!("{p:?}");`)),
    snippet('Copied like a number', fnProgram(rust`#[derive(Debug, Clone, Copy)]
struct Point {
    x: i32,
    y: i32,
}`, rust`let a = Point { x: 1, y: 2 };
let mut b = a;
b.x = 9;
println!("{a:?} {b:?}");`)),
    snippet('Greater and smaller', fnProgram(rust`#[derive(PartialEq, PartialOrd)]
struct Version {
    major: i32,
    minor: i32,
}`, rust`let old = Version { major: 1, minor: 9 };
let new = Version { major: 2, minor: 0 };
println!("{}", new > old);`)),
  ],
  readMore: BOOK('appendix-03-derivable-traits', 'The Rust Book: Derivable Traits'),
  challenges: [
    fnTask('easy', 'Show it', {
      prompt: 'Rust can\'t show a `Point` yet. Add the line above the struct, so that it shows `Point { x: 3, y: 8 }`.',
      starter: fnProgram('struct Point {\n    x: i32,\n    y: i32,\n}', 'let p = Point { x: 3, y: 8 };\nprintln!("{p:?}");'),
      answer: fnProgram('#[derive(Debug)]\nstruct Point {\n    x: i32,\n    y: i32,\n}', 'let p = Point { x: 3, y: 8 };\nprintln!("{p:?}");'),
      hint: '`#[derive(Debug)]`',
      shows: 'Point { x: 3, y: 8 }',
      again: { swap: [['x: 3', 'x: -1']], shows: 'Point { x: -1, y: 8 }' },
      tests: [['Rust writes it for you', matches('derive\\([^)]*Debug')]],
    }),
    fnTask('easy', 'The same?', {
      prompt: 'Make `Color` comparable, and show whether `a` and `b` are the same: `true`.',
      starter: fnProgram('struct Color {\n    red: u8,\n    green: u8,\n    blue: u8,\n}', 'let a = Color { red: 255, green: 0, blue: 10 };\nlet b = Color { red: 255, green: 0, blue: 10 };\n'),
      answer: fnProgram('#[derive(PartialEq)]\nstruct Color {\n    red: u8,\n    green: u8,\n    blue: u8,\n}', 'let a = Color { red: 255, green: 0, blue: 10 };\nlet b = Color { red: 255, green: 0, blue: 10 };\nprintln!("{}", a == b);'),
      hint: '`#[derive(PartialEq)]`, and then `a == b`.',
      shows: 'true',
      again: { swap: [['blue: 10 };\n    let b', 'blue: 11 };\n    let b']], shows: 'false' },
    }),
    fnTask('easy', 'All zeros', {
      prompt: 'Let Rust make a `Score` in which everything is 0, with `Score::default()`, and show `Score { wins: 0, losses: 0 }`.',
      starter: fnProgram('struct Score {\n    wins: i32,\n    losses: i32,\n}', 'let score = Score::default();\nprintln!("{score:?}");'),
      answer: fnProgram('#[derive(Debug, Default)]\nstruct Score {\n    wins: i32,\n    losses: i32,\n}', 'let score = Score::default();\nprintln!("{score:?}");'),
      hint: 'You need two names in the `derive`: `Debug` and `Default`.',
      shows: 'Score { wins: 0, losses: 0 }',
      tests: [after('let s: Score', 's = Default::default()', 's.wins == 0 && s.losses == 0')],
    }),
    fnTask('medium', 'Copied by itself', {
      prompt: 'The point moves into the function, so it can\'t be used after that. Make it copyable, like a number, so that it shows `(4, 2) from (3, 2)`. Change only the line above the struct.',
      starter: fnProgram('#[derive(Clone)]\nstruct Point {\n    x: i32,\n    y: i32,\n}\n\nfn right(p: Point) -> Point {\n    Point { x: p.x + 1, y: p.y }\n}', 'let a = Point { x: 3, y: 2 };\nlet b = right(a);\nprintln!("({}, {}) from ({}, {})", b.x, b.y, a.x, a.y);'),
      answer: fnProgram('#[derive(Clone, Copy)]\nstruct Point {\n    x: i32,\n    y: i32,\n}\n\nfn right(p: Point) -> Point {\n    Point { x: p.x + 1, y: p.y }\n}', 'let a = Point { x: 3, y: 2 };\nlet b = right(a);\nprintln!("({}, {}) from ({}, {})", b.x, b.y, a.x, a.y);'),
      hint: '`Copy` always comes together with `Clone`.',
      shows: '(4, 2) from (3, 2)',
      again: { swap: [['x: 3', 'x: 9']], shows: '(10, 2) from (9, 2)' },
      tests: [['Only the derive has changed', matches('derive\\([^)]*Copy[\\s\\S]*let b = right\\(a\\);')]],
    }),
    fnTask('medium', 'Is it newer?', {
      prompt: 'Write a struct `Version` with `major`, `minor` and `patch` (all `i32`) that can be shown and compared, and `is_newer(a: &Version, b: &Version) -> bool`, which says whether `a` is newer than `b`.',
      write: '#[derive(Debug, PartialEq, PartialOrd)]\nstruct Version {\n    major: i32,\n    minor: i32,\n    patch: i32,\n}\n\nfn is_newer(a: &Version, b: &Version) -> bool {\n    a > b\n}',
      main: 'let old = Version { major: 1, minor: 9, patch: 3 };\nlet new = Version { major: 1, minor: 10, patch: 0 };\nprintln!("{} {}", is_newer(&new, &old), is_newer(&old, &new));',
      hint: 'With `PartialEq` and `PartialOrd`, `a > b` works at once, because the fields are in the right order.',
      shows: 'true false',
      calls: [['is_newer(&Version { major: 2, minor: 0, patch: 0 }, &Version { major: 1, minor: 99, patch: 99 })', true], ['is_newer(&Version { major: 1, minor: 1, patch: 1 }, &Version { major: 1, minor: 1, patch: 1 })', false]],
      tests: [['It can be shown', isTrue('format!("{:?}", Version { major: 1, minor: 2, patch: 3 }).contains("major: 1")')]],
    }),
    fnTask('medium', 'Only what is special', {
      prompt: '`Window` can already make a default. Write `titled(title: &str) -> Window`, which sets only the title and makes `visible` true. All the rest is the default.',
      above: '#[derive(Debug, Default)]\nstruct Window {\n    title: String,\n    x: i32,\n    y: i32,\n    visible: bool,\n    zoom: f64,\n}',
      write: 'fn titled(title: &str) -> Window {\n    Window { title: title.to_string(), visible: true, ..Default::default() }\n}',
      main: 'println!("{:?}", titled("Help"));',
      hint: '`..Default::default()` comes last and fills in everything that you don\'t mention.',
      shows: 'Window { title: "Help", x: 0, y: 0, visible: true, zoom: 0.0 }',
      again: { swap: [['titled("Help")', 'titled("")']], shows: 'Window { title: "", x: 0, y: 0, visible: true, zoom: 0.0 }' },
    }),
    fnTask('hard', 'Did anything change?', {
      prompt: 'Write `save_if_changed(now: &Note, saved: &mut Note) -> bool`. If both are the same, nothing happens and the answer is `false`. Otherwise `saved` becomes a copy of `now`, and the answer is `true`. Add what `Note` needs for it.',
      starter: fnProgram('struct Note {\n    text: String,\n    pinned: bool,\n}\n\n// Write your function here', 'let mut note = Note { text: String::from("milk"), pinned: false };\nlet mut saved = note.clone();\nprintln!("{}", save_if_changed(&note, &mut saved));\nnote.text.push_str(", eggs");\nprintln!("{} {}", save_if_changed(&note, &mut saved), save_if_changed(&note, &mut saved));\nprintln!("{}", saved.text);'),
      answer: fnProgram('#[derive(Clone, PartialEq)]\nstruct Note {\n    text: String,\n    pinned: bool,\n}\n\nfn save_if_changed(now: &Note, saved: &mut Note) -> bool {\n    if now == saved {\n        return false;\n    }\n    *saved = now.clone();\n    true\n}', 'let mut note = Note { text: String::from("milk"), pinned: false };\nlet mut saved = note.clone();\nprintln!("{}", save_if_changed(&note, &mut saved));\nnote.text.push_str(", eggs");\nprintln!("{} {}", save_if_changed(&note, &mut saved), save_if_changed(&note, &mut saved));\nprintln!("{}", saved.text);'),
      hint: 'The struct needs `Clone` and `PartialEq`. In the function: `*saved = now.clone();`.',
      shows: 'false\ntrue false\nmilk, eggs',
      tests: [after('let (a, mut b) = (Note { text: String::new(), pinned: true }, Note { text: String::new(), pinned: false })', 'save_if_changed(&a, &mut b)', 'b.pinned')],
    }),
    fnTask('hard', 'Sorted medals', {
      prompt: 'Write a struct `Medals` with the fields `gold`, `silver` and `bronze` (all `i32`), such that a comparison with `<` and `>` follows the rules of the Olympic Games: first gold, then silver, then bronze. Write `leader<\'a>(a: &\'a Medals, b: &\'a Medals) -> &\'a Medals`, which gives the better one, or `a` if both are the same.',
      write: '#[derive(Debug, PartialEq, PartialOrd)]\nstruct Medals {\n    gold: i32,\n    silver: i32,\n    bronze: i32,\n}\n\nfn leader<\'a>(a: &\'a Medals, b: &\'a Medals) -> &\'a Medals {\n    if b > a { b } else { a }\n}',
      main: 'let red = Medals { bronze: 9, gold: 2, silver: 1 };\nlet blue = Medals { bronze: 0, gold: 2, silver: 3 };\nprintln!("{:?}", leader(&red, &blue));',
      hint: 'The order of the fields in the struct decides. The order in which you fill them doesn\'t matter.',
      shows: 'Medals { gold: 2, silver: 3, bronze: 0 }',
      tests: [['Gold counts most', isTrue('Medals { gold: 1, silver: 0, bronze: 0 } > Medals { gold: 0, silver: 9, bronze: 9 }')], ['Bronze decides at the end', isTrue('Medals { gold: 1, silver: 1, bronze: 0 } < Medals { gold: 1, silver: 1, bronze: 1 }')]],
    }),
    fnTask('expert', 'Checked with assert_eq', {
      prompt: 'Write `Point` with `x` and `y` (`i32`), and the methods `plus(self, other: Point) -> Point` and `times(self, n: i32) -> Point`. `main` checks them and uses the same points several times. Which four names does the `derive` need?',
      write: '#[derive(Debug, Clone, Copy, PartialEq)]\nstruct Point {\n    x: i32,\n    y: i32,\n}\n\nimpl Point {\n    fn plus(self, other: Point) -> Point {\n        Point { x: self.x + other.x, y: self.y + other.y }\n    }\n\n    fn times(self, n: i32) -> Point {\n        Point { x: self.x * n, y: self.y * n }\n    }\n}',
      main: 'let a = Point { x: 1, y: 2 };\nassert_eq!(a.plus(a), a.times(2));\nassert_eq!(a.times(0).plus(a), a);\nprintln!("{:?}", a.times(3));',
      hint: '`assert_eq!` compares and shows: `PartialEq` and `Debug`. Using `a` again after it was handed over needs `Copy`, which wants `Clone`.',
      shows: 'Point { x: 3, y: 6 }',
      calls: [['Point { x: 1, y: -1 }.plus(Point { x: 2, y: 5 })', 'Point { x: 3, y: 4 }']],
    }),
    fnTask('expert', 'What has changed?', {
      prompt: 'Write `changes(old: &Profile, new: &Profile) -> String`, which names the fields that are different, with `, ` between them: `name, level`. If nothing is different, it is `nothing`. Compare the whole structs first.',
      above: '#[derive(Debug, Clone, PartialEq)]\nstruct Profile {\n    name: String,\n    email: String,\n    level: i32,\n}',
      write: 'fn changes(old: &Profile, new: &Profile) -> String {\n    if old == new {\n        return "nothing".to_string();\n    }\n    let mut result = String::new();\n    for (field, same) in [("name", old.name == new.name), ("email", old.email == new.email), ("level", old.level == new.level)] {\n        if !same {\n            if !result.is_empty() {\n                result.push_str(", ");\n            }\n            result.push_str(field);\n        }\n    }\n    result\n}',
      main: 'let old = Profile { name: "Ana".to_string(), email: "a@b.c".to_string(), level: 3 };\nlet mut new = old.clone();\nprintln!("{}", changes(&old, &new));\nnew.level = 4;\nnew.name.push(\'!\');\nprintln!("{}", changes(&old, &new));',
      hint: 'A loop over an array of pairs saves writing: `[("name", old.name == new.name), …]`.',
      shows: 'nothing\nname, level',
      tests: [['Only the email', isTrue('{ let a = Profile { name: "x".to_string(), email: "1".to_string(), level: 1 }; let mut b = a.clone(); b.email.push(\'2\'); changes(&a, &b) == "email" }')]],
    }),
  ],
  questions: [
    mc('What does `#[derive(Debug)]` make possible?', ['Showing a value with {:?}', 'Finding mistakes automatically', 'Comparing two values', 'Making the program faster'], 0, 'And `assert_eq!` needs it as well.', fnGives('P { x: 1 }', '#[derive(Debug)]\nstruct P {\n    x: i32,\n}', 'println!("{:?}", P { x: 1 });')),
    mc('Which one do you need for `a == b`?', ['PartialEq', 'Debug', 'Clone', 'Default'], 0, 'All fields must be the same.', fnFails('E0369', 'struct P {\n    x: i32,\n}', 'println!("{}", P { x: 1 } == P { x: 1 });')),
    mc('Why can\'t a struct with a `String` be `Copy`?', ['The String has only one owner', 'It is too short', 'Strings can\'t be compared', 'It can'], 0, 'With `Clone`, a copy is possible, but you must ask for it.', fnFails('E0204', '#[derive(Clone, Copy)]\nstruct P {\n    name: String,\n}', '')),
    mc('What does `Settings::default()` give for an `i32`, a `bool` and a `String`?', ['0, false and an empty text', '1, true and "default"', 'Random values', 'An error'], 0, 'The simplest value for each type.', fnGives('S { a: 0, b: false, c: "" }', '#[derive(Debug, Default)]\nstruct S {\n    a: i32,\n    b: bool,\n    c: String,\n}', 'println!("{:?}", S::default());')),
    mc('`#[derive(PartialEq, PartialOrd)] struct V { major: i32, minor: i32 }`. Which one is greater?', ['2 and 0 is greater than 1 and 9', '1 and 9 is greater than 2 and 0', 'Both are the same', 'They can\'t be compared'], 0, 'The first field decides first.', fnGives('true', '#[derive(PartialEq, PartialOrd)]\nstruct V {\n    major: i32,\n    minor: i32,\n}', 'println!("{}", V { major: 2, minor: 0 } > V { major: 1, minor: 9 });')),
    mc('What does `{:#?}` do?', ['It shows the value over several lines', 'It hides the value', 'It shows the type', 'It shows a number with #'], 0, 'That is easier to read for large structs.'),
    mc('What does `Copy` need as well?', ['Clone', 'Debug', 'Default', 'PartialEq'], 0, 'Whatever can be copied by itself can also be cloned.', fnFails('E0277', '#[derive(Copy)]\nstruct P {\n    x: i32,\n}', '')),
    mc('Should a user of your program see `Point { x: 3, y: 8 }`?', ['Rather not, {:?} is for programmers', 'Yes, always', 'Only in capital letters', 'It can\'t be shown'], 0, 'In quest 8, you will learn how your type gets a `{}` of its own.'),
    qShort('Which word stands in `#[…(Debug, Clone)]`, so that Rust writes the code for you?', 'derive', '`#[derive(Debug, Clone)]`'),
  ],
})
