// Ownership and borrowing: A piece of a text: &str. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, fnProgram, fnTask, gives, inMain, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'text_slices',
  title: 'A piece of a text: &str',
  paragraphs: [
    'Now you can understand what a `&str` really is: a reference to a **piece of a text**. It knows two things: where the piece begins, and how long it is. It copies nothing.',
    example(rust`let text = String::from("good morning");
let first = &text[..4];
let second = &text[5..];
println!("[{first}] [{second}]");`),
    'Such a piece is called a **slice**. It can be the whole text, too: that is what happens when you hand `&word` to a function that wants a `&str`.',
    'Text in quotes is also a `&str`. Its letters are part of the finished program, so nobody has to clean them up.',
    'The numbers count bytes, not letters. In `"café"`, the `é` takes two. If you cut in the middle of it, the program stops. `find` always gives you a safe place, and `char_indices()` goes through the letters together with their places.',
    `Many methods give you slices: \`trim()\`, \`split(',')\`, \`split_whitespace()\`, \`lines()\`, \`strip_prefix("ab")\`. All of them only look at the old text, so they are very fast, no matter how long it is:\n\n${example(rust`let list = "tea, milk, sugar";
for item in list.split(',') {
    println!("[{}]", item.trim());
}`)}`,
    'As long as a slice is in use, the text it belongs to must not change. That is the rule from the last lesson.',
  ],
  sandboxCode: program(rust`let line = String::from("name = Ana");
let place = line.find('=').unwrap();
let key = line[..place].trim();
let value = line[place + 1..].trim();
println!("[{key}] [{value}]");`),
  sandboxSnippets: [
    snippet('Places of the letters', program(rust`for (place, letter) in "café!".char_indices() {
    println!("{place}: {letter}");
}`)),
    snippet('Cut in the middle', program(rust`// Shows an error: the é takes the places 3 and 4.
let word = String::from("café");
println!("{}", &word[..4]);`)),
    snippet('A slice looks at the text', program(rust`// Shows an error: the text is emptied while first looks at it.
let mut text = String::from("good morning");
let first = &text[..4];
text.clear();
println!("{first}");`)),
  ],
  readMore: BOOK('ch04-03-slices', 'The Rust Book: The Slice Type'),
  challenges: [
    inMain('easy', 'Two pieces', {
      prompt: 'Make two slices of the date, and show the year and the month: `Year 2026, month 12`.',
      given: 'let date = String::from("2026-12-24");',
      add: 'let year = &date[..4];\nlet month = &date[5..7];\nprintln!("Year {year}, month {month}");',
      hint: '`&date[..4]` is the year, and `&date[5..7]` the month.',
      shows: 'Year 2026, month 12',
      again: { swap: [['2026-12-24', '1999-01-05']], shows: 'Year 1999, month 01' },
    }),
    fnTask('easy', 'Without the brackets', {
      prompt: 'Write `inside(text: &str) -> &str`, which gives the text without its first and its last sign: `[tea]` becomes `tea`. Both are always simple brackets.',
      write: 'fn inside(text: &str) -> &str {\n    &text[1..text.len() - 1]\n}',
      main: 'println!("{}", inside("[tea]"));',
      hint: 'From place 1 up to `text.len() - 1`.',
      shows: 'tea',
      calls: [['inside("(é)")', '"é"'], ['inside("[]")', '""']],
    }),
    inMain('easy', 'A list with commas', {
      prompt: 'Show each thing on the list in its own line, with `- ` in front and without spaces around it.',
      given: 'let list = "tea,  milk , sugar";',
      add: 'for item in list.split(\',\') {\n    println!("- {}", item.trim());\n}',
      hint: '`list.split(\',\')` gives the pieces, and `trim()` removes the spaces.',
      shows: '- tea\n- milk\n- sugar',
      again: { swap: [['"tea,  milk , sugar"', '"one"']], shows: '- one' },
    }),
    fnTask('medium', 'The name of the file', {
      prompt: 'Write `file_name(path: &str) -> &str`, which gives what comes after the last `/`: `photos/2026/cat.jpg` becomes `cat.jpg`. Without a `/`, it is the whole text.',
      write: 'fn file_name(path: &str) -> &str {\n    match path.rfind(\'/\') {\n        Some(place) => &path[place + 1..],\n        None => path,\n    }\n}',
      main: 'println!("{}", file_name("photos/2026/cat.jpg"));',
      hint: '`path.rfind(\'/\')` looks from the end. It gives `Some(place)`, or `None` if there is none. A `match` with these two arms does it.',
      shows: 'cat.jpg',
      calls: [['file_name("cat.jpg")', '"cat.jpg"'], ['file_name("photos/")', '""'], ['file_name("/é")', '"é"']],
    }),
    fnTask('medium', 'Key and value', {
      prompt: 'Write `setting(line: &str) -> (&str, &str)`, which cuts a line such as `volume = 7` at the `=`, and gives both parts without spaces. If there is no `=`, the second part is empty.',
      write: 'fn setting(line: &str) -> (&str, &str) {\n    match line.split_once(\'=\') {\n        Some((key, value)) => (key.trim(), value.trim()),\n        None => (line.trim(), ""),\n    }\n}',
      main: 'let (key, value) = setting("volume = 7");\nprintln!("[{key}] [{value}]");',
      hint: '`split_once(\'=\')` gives `Some((key, value))` or `None`.',
      shows: '[volume] [7]',
      calls: [['setting("  dark ")', '("dark", "")'], ['setting("a=b=c")', '("a", "b=c")']],
    }),
    inMain('medium', 'Cut safely', {
      prompt: 'This stops, because it cuts through the middle of a letter. Show the first **four letters** instead: `café`. It must work for every word with at least five letters.',
      starter: 'let word = "cafés";\nprintln!("{}", &word[..4]);',
      answer: 'let word = "cafés";\nlet (end, _) = word.char_indices().nth(4).unwrap();\nprintln!("{}", &word[..end]);',
      hint: '`word.char_indices().nth(4).unwrap()` gives the place of the fifth letter, and the letter. That is where the piece ends. Or use `chars().take(4)`.',
      shows: 'café',
      again: { swap: [['"cafés"', '"éèêëe"']], shows: 'éèêë' },
    }),
    fnTask('hard', 'Without a comment', {
      prompt: 'Write `code_part(line: &str) -> &str`, which gives the part of a line before `//`, without spaces at its end. The spaces at the beginning stay. If there is no `//`, only the spaces at the end go away.',
      write: 'fn code_part(line: &str) -> &str {\n    let end = line.find("//").unwrap_or(line.len());\n    line[..end].trim_end()\n}',
      main: 'println!("[{}]", code_part("  let a = 5; // five"));',
      hint: '`line.find("//").unwrap_or(line.len())` gives the place, or the end of the line. `trim_end()` removes only the spaces at the end.',
      shows: '[  let a = 5;]',
      calls: [['code_part("// all of it")', '""'], ['code_part("a / b  ")', '"a / b"'], ['code_part("x//y//z")', '"x"']],
    }),
    fnTask('hard', 'The longest word', {
      prompt: 'Write `longest(text: &str) -> &str`, which gives the longest word, as a piece of the text. If two are the same length, it is the first, and without a word it is `""`.',
      write: 'fn longest(text: &str) -> &str {\n    let mut best = "";\n    for word in text.split_whitespace() {\n        if word.chars().count() > best.chars().count() {\n            best = word;\n        }\n    }\n    best\n}',
      main: 'let text = String::from("the elephant ate it all");\nlet word = longest(&text);\nprintln!("{word}");',
      hint: '`best` is a `&str`, too. It simply points to another piece of the text.',
      shows: 'elephant',
      calls: [['longest("aa bb")', '"aa"'], ['longest("  ")', '""'], ['longest("abc ééé éééé")', '"éééé"']],
    }),
    fnTask('expert', 'What both have in common', {
      prompt: 'Write `common_start<\'a>(a: &\'a str, b: &str) -> &\'a str`, which gives the beginning that both words share: `sunshine` and `sunday` share `sun`. (The `\'a` says that the result is a piece of `a`. You will learn about it in the lesson after the next.)',
      starter: fnProgram('fn common_start<\'a>(a: &\'a str, b: &str) -> &\'a str {\n    // Write your code here\n    ""\n}', 'println!("{}", common_start("sunshine", "sunday"));'),
      answer: fnProgram('fn common_start<\'a>(a: &\'a str, b: &str) -> &\'a str {\n    let mut end = 0;\n    for (x, y) in a.chars().zip(b.chars()) {\n        if x != y {\n            break;\n        }\n        end += x.len_utf8();\n    }\n    &a[..end]\n}', 'println!("{}", common_start("sunshine", "sunday"));'),
      hint: 'Go through both with `zip`, and add up the bytes of the letters that are the same: `end += x.len_utf8();`. Then cut: `&a[..end]`.',
      shows: 'sun',
      calls: [['common_start("éa", "éb")', '"é"'], ['common_start("tea", "tea")', '"tea"'], ['common_start("a", "b")', '""'], ['common_start("te", "team")', '"te"']],
    }),
    fnTask('expert', 'Between two signs', {
      prompt: 'Write `between(text: &str, open: char, close: char) -> &str`, which gives what stands between the first `open` and the next `close` **after** it. If one of them is missing, the result is `""`. For `a) say (hello) now` with round brackets, it is `hello`.',
      write: 'fn between(text: &str, open: char, close: char) -> &str {\n    let start = match text.find(open) {\n        Some(place) => place + open.len_utf8(),\n        None => return "",\n    };\n    let rest = &text[start..];\n    match rest.find(close) {\n        Some(end) => &rest[..end],\n        None => "",\n    }\n}',
      main: 'println!("{}", between("a) say (hello) now", \'(\', \')\'));',
      hint: 'First find `open`, and take the rest of the text after it. Then look for `close` in that rest only.',
      shows: 'hello',
      calls: [["between(\"<b>\", '<', '>')", '"b"'], ["between(\"no\", '<', '>')", '""'], ["between(\"a|b|c\", '|', '|')", '"b"'], ["between(\"(open\", '(', ')')", '""']],
    }),
  ],
  questions: [
    mc('What is a `&str`?', ['A reference to a piece of text', 'A copy of a text', 'A single letter', 'A text that can grow'], 0, 'It knows where the piece begins and how long it is.'),
    mc('What does this show?\n```\nlet t = "sunflower";\nprintln!("{}", &t[3..]);\n```', ['flower', 'sun', 'lower', 'nflower'], 0, 'From place 3 to the end.', gives('flower', 'let t = "sunflower";\nprintln!("{}", &t[3..]);')),
    mc('How much is copied by `&text[..4]`, if the text has a million letters?', ['Nothing', '4 letters', 'A million letters', 'Half of it'], 0, 'A slice only points to the letters.'),
    mc('What happens with `&"café"[..4]`?', ['The program stops', 'It gives caf', 'It gives café', 'It gives an empty text'], 0, 'The cut would go right through the `é`.', fails('char boundary', 'let word = String::from("café");\nprintln!("{}", &word[..4]);')),
    mc('What does `"a/b/c".rfind(\'/\')` give?', ['Some(3)', 'Some(1)', '3', 'None'], 0, '`rfind` begins to look at the end.', gives('Some(3)', 'println!("{:?}", "a/b/c".rfind(\'/\'));')),
    mc('How many pieces does `"a,b,,c".split(\',\')` give?', ['4', '3', '5', '2'], 0, 'Between the two commas, there is an empty piece.', gives('4', 'println!("{}", "a,b,,c".split(\',\').count());')),
    mc('Why can\'t you change the text while a slice of it is in use?', ['The slice might look at memory that is no longer valid', 'Slices are always mut', 'The text is too short', 'You can'], 0, 'It is the same rule as for every `&`.', fails('E0502', 'let mut t = String::from("good");\nlet s = &t[..2];\nt.clear();\nprintln!("{s}");')),
    mc('What does `char_indices()` give?', ['The place and the letter, one pair after the other', 'Only the places', 'Only the letters', 'The number of letters'], 0, 'The places count bytes, so they are safe for cutting.', gives('(1, \'b\')', 'println!("{:?}", "ab".char_indices().nth(1).unwrap());')),
    qShort('What do you call a reference to a piece of a text or a list? One word.', 'slice', 'Like a slice of bread: it is part of something larger.'),
  ],
})
