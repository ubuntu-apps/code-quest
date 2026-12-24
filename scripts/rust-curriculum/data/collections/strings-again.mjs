// Collections: Texts in depth. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, fnTask, gives, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'strings_again',
  title: 'Texts in depth',
  paragraphs: [
    'A `String` is really a vector of bytes that always make a valid text. The way of writing is called UTF-8. An `a` takes one byte, an `é` two, a `€` three, and a 🦀 four.',
    'That is why `text[0]` isn\'t allowed. What should it give: a byte, or a letter? Rust wants you to say it: `chars()` for letters, `bytes()` for bytes.',
    `If you need places, or want to change single letters, make a list of characters. \`collect\` gathers everything that an iterator gives:\n\n${example(rust`let mut letters: Vec<char> = "crab".chars().collect();
letters[0] = 'g';
letters.push('s');
let word: String = letters.iter().collect();
println!("{word} {}", letters.len());`)}`,
    `The same goes for words: \`split_whitespace().collect::<Vec<&str>>()\` makes a list, and \`join(" ")\` makes a text of it again:\n\n${example(rust`let mut words: Vec<&str> = "one two three".split_whitespace().collect();
words.reverse();
println!("{}", words.join(" "));`)}`,
    '`char` can do some arithmetic: `(b\'a\' + 2) as char` is `c`, and `\'7\'.to_digit(10)` is `Some(7)`.',
    'Other useful methods: `strip_prefix("ab")` and `strip_suffix("ab")` give an `Option` with the rest. `replace`, `find`, `lines` and `trim` you know already. And `+` joins a `String` with a `&str`.',
    'If you build a long text, use one `String` and `push_str`. With `text = text + …` in a loop, it is easy to copy everything again and again.',
  ],
  sandboxCode: program(rust`let text = "né 🦀";
println!("{} letters, {} bytes", text.chars().count(), text.len());
for letter in text.chars() {
    println!("{letter:?} takes {}", letter.len_utf8());
}`),
  sandboxSnippets: [
    snippet('Not with a place', program(rust`// Shows an error: a text has no simple places.
let word = String::from("crab");
println!("{}", word[0]);`)),
    snippet('Without the start', program(rust`for file in ["img_12.png", "notes.txt"] {
    match file.strip_prefix("img_") {
        Some(rest) => println!("image {rest}"),
        None => println!("no image"),
    }
}`)),
    snippet('Digits', program(rust`let mut sum = 0;
for sign in "a1b22".chars() {
    if let Some(d) = sign.to_digit(10) {
        sum += d;
    }
}
println!("{sum}");`)),
  ],
  readMore: BOOK('ch08-02-strings', 'The Rust Book: Strings'),
  challenges: [
    fnTask('easy', 'Change one letter', {
      prompt: 'Write `set_letter(word: &str, place: usize, letter: char) -> String`, which replaces the letter at a place. The place always exists.',
      write: 'fn set_letter(word: &str, place: usize, letter: char) -> String {\n    let mut letters: Vec<char> = word.chars().collect();\n    letters[place] = letter;\n    letters.iter().collect()\n}',
      main: 'println!("{}", set_letter("crab", 0, \'g\'));',
      hint: 'Collect into a `Vec<char>`, change it, and `letters.iter().collect()` makes a text again.',
      shows: 'grab',
      calls: [["set_letter(\"éa\", 1, 'ü')", '"éü"'], ["set_letter(\"x\", 0, 'x')", '"x"']],
    }),
    fnTask('easy', 'Last word first', {
      prompt: 'Write `turn_words(text: &str) -> String`, which turns the order of the words round: `one two three` becomes `three two one`.',
      write: 'fn turn_words(text: &str) -> String {\n    let mut words: Vec<&str> = text.split_whitespace().collect();\n    words.reverse();\n    words.join(" ")\n}',
      main: 'println!("{}", turn_words("one two three"));',
      hint: 'Collect into a `Vec<&str>`, `reverse()`, and `join(" ")`.',
      shows: 'three two one',
      calls: [['turn_words("a")', '"a"'], ['turn_words("  a   b ")', '"b a"'], ['turn_words("")', '""']],
    }),
    fnTask('easy', 'All digits together', {
      prompt: 'Write `digits(text: &str) -> u32`, which adds up all digits in a text: `a1b22` gives 5.',
      write: 'fn digits(text: &str) -> u32 {\n    let mut sum = 0;\n    for sign in text.chars() {\n        if let Some(digit) = sign.to_digit(10) {\n            sum += digit;\n        }\n    }\n    sum\n}',
      main: 'println!("{}", digits("a1b22"));',
      hint: '`sign.to_digit(10)` gives `Some(digit)` or `None`. `if let` fits well.',
      shows: '5',
      calls: [['digits("abc")', 0], ['digits("2026-12-24")', 19]],
    }),
    fnTask('medium', 'First letters', {
      prompt: 'Write `initials(name: &str) -> String`, which gives the first letter of each word, as a capital letter with a point: `ana maria li` becomes `A.M.L.`.',
      write: 'fn initials(name: &str) -> String {\n    let mut result = String::new();\n    for word in name.split_whitespace() {\n        if let Some(letter) = word.chars().next() {\n            result.push_str(&letter.to_uppercase().to_string());\n            result.push(\'.\');\n        }\n    }\n    result\n}',
      main: 'println!("{}", initials("ana maria li"));',
      hint: '`word.chars().next()` gives the first letter as an `Option`.',
      shows: 'A.M.L.',
      calls: [['initials("")', '""'], ['initials("élan Vital")', '"É.V."']],
    }),
    fnTask('medium', 'Without start and end', {
      prompt: 'Write `heading(line: &str) -> Option<&str>`, which gives the text of a line such as `## Hello ##`, without the signs and the spaces around it. If the line doesn\'t begin with `## `, it is `None`. The ` ##` at the end may be missing.',
      write: 'fn heading(line: &str) -> Option<&str> {\n    let rest = line.strip_prefix("## ")?;\n    Some(rest.strip_suffix(" ##").unwrap_or(rest).trim())\n}',
      main: 'println!("{:?} {:?} {:?}", heading("## Hello ##"), heading("## Bye"), heading("text"));',
      hint: '`line.strip_prefix("## ")?` leaves with `None` if it doesn\'t fit. For the end: `strip_suffix(" ##").unwrap_or(rest)`.',
      shows: 'Some("Hello") Some("Bye") None',
      calls: [['heading("## a ## b ##")', 'Some("a ## b")'], ['heading("##x")', 'None']],
    }),
    fnTask('medium', 'Read in groups', {
      prompt: 'Write `grouped(digits: &str, size: usize) -> String`, which puts a space after every `size` characters, but not at the end: `49301234567` with 4 gives `4930 1234 567`.',
      write: 'fn grouped(digits: &str, size: usize) -> String {\n    let letters: Vec<char> = digits.chars().collect();\n    let mut result = String::new();\n    for group in letters.chunks(size) {\n        if !result.is_empty() {\n            result.push(\' \');\n        }\n        result.extend(group);\n    }\n    result\n}',
      main: 'println!("{}", grouped("49301234567", 4));',
      hint: 'Collect the characters into a `Vec<char>`. Then `chunks(size)` gives the groups, and `result.extend(group)` adds all characters of one.',
      shows: '4930 1234 567',
      calls: [['grouped("", 3)', '""'], ['grouped("abcdef", 3)', '"abc def"'], ['grouped("éé", 1)', '"é é"']],
    }),
    fnTask('hard', 'With dots in the thousands', {
      prompt: 'Write `thousands(n: u64) -> String`, which writes a large number so that it can be read: `1,234,567`.',
      write: 'fn thousands(n: u64) -> String {\n    let digits = n.to_string();\n    let mut result = String::new();\n    for (i, digit) in digits.chars().enumerate() {\n        if i > 0 && (digits.len() - i) % 3 == 0 {\n            result.push(\',\');\n        }\n        result.push(digit);\n    }\n    result\n}',
      main: 'println!("{}", thousands(1234567));',
      hint: 'Go through the digits. If the number of digits that are still to come can be divided by 3, there is a comma before this one, but not at the very start.',
      shows: '1,234,567',
      calls: [['thousands(0)', '"0"'], ['thousands(999)', '"999"'], ['thousands(1000)', '"1,000"'], ['thousands(100000)', '"100,000"']],
    }),
    fnTask('hard', 'Under each other', {
      prompt: 'Write `table(rows: &[(&str, &str)]) -> String`, which writes a table with two columns. The first is as wide as its longest word, and two spaces separate the columns. The lines are joined with `\\n`.',
      write: 'fn table(rows: &[(&str, &str)]) -> String {\n    let mut width = 0;\n    for (left, _) in rows {\n        width = width.max(left.chars().count());\n    }\n    let mut lines = Vec::new();\n    for (left, right) in rows {\n        lines.push(format!("{left:<width$}  {right}"));\n    }\n    lines.join("\\n")\n}',
      main: 'println!("{}", table(&[("tea", "2.50"), ("chocolate", "3.10"), ("café", "2.00")]));',
      hint: 'First find the width. Then `format!("{left:<width$}  {right}")`, where `width$` takes the width from the variable.',
      shows: 'tea        2.50\nchocolate  3.10\ncafé       2.00',
      calls: [['table(&[])', '""'], ['table(&[("a", "b")])', '"a  b"']],
    }),
    fnTask('expert', 'A secret with a word', {
      prompt: 'The Vigenère cipher moves every letter by another number of places. The letters of a key word say how far: `a` is 0, `b` is 1, and so on. The key is repeated. Write `encrypt(text: &str, key: &str) -> String`. Only small letters are changed, and only they use up a letter of the key.',
      write: 'fn encrypt(text: &str, key: &str) -> String {\n    let key: Vec<u8> = key.bytes().map(|b| b - b\'a\').collect();\n    let mut used = 0;\n    let mut result = String::new();\n    for letter in text.chars() {\n        if letter.is_ascii_lowercase() {\n            let place = (letter as u8 - b\'a\' + key[used % key.len()]) % 26;\n            result.push((b\'a\' + place) as char);\n            used += 1;\n        } else {\n            result.push(letter);\n        }\n    }\n    result\n}',
      main: 'println!("{}", encrypt("attack at dawn!", "lemon"));',
      hint: 'Turn the key into a list of numbers first. Count how many letters you have changed, and take `key[used % key.len()]`.',
      shows: 'lxfopv ef rnhr!',
      calls: [['encrypt("abc", "a")', '"abc"'], ['encrypt("xyz", "bc")', '"yaa"'], ['encrypt("É 1", "z")', '"É 1"']],
    }),
    fnTask('expert', 'How different are they?', {
      prompt: 'Write `distance(a: &str, b: &str) -> usize`: the smallest number of changes that make one word into the other, where a change adds, removes or replaces one letter. `kitten` and `sitting` have 3. Spelling checkers work like this.',
      write: 'fn distance(a: &str, b: &str) -> usize {\n    let b: Vec<char> = b.chars().collect();\n    let mut row: Vec<usize> = (0..=b.len()).collect();\n    for (i, x) in a.chars().enumerate() {\n        let mut next = vec![i + 1];\n        for (j, y) in b.iter().enumerate() {\n            let replace = row[j] + if x == *y { 0 } else { 1 };\n            next.push(replace.min(row[j + 1] + 1).min(next[j] + 1));\n        }\n        row = next;\n    }\n    row[b.len()]\n}',
      main: 'println!("{}", distance("kitten", "sitting"));',
      hint: 'Keep one row of numbers: how far the beginning of `a` is from every beginning of `b`. It starts as 0, 1, 2 … Each new letter of `a` gives a new row. A field is the smallest of: diagonal (plus 1 if the letters are different), above plus 1, left plus 1.',
      shows: '3',
      calls: [['distance("", "abc")', 3], ['distance("abc", "")', 3], ['distance("tea", "tea")', 0], ['distance("été", "ete")', 2], ['distance("crab", "carb")', 2]],
    }),
  ],
  questions: [
    mc('How many bytes does `"é"` take?', ['2', '1', '4', '8'], 0, 'Letters outside of the English alphabet take more than one.', gives('2', 'println!("{}", "é".len());')),
    mc('Why isn\'t `text[0]` allowed?', ['It isn\'t clear whether you want a byte or a letter', 'Texts begin at 1', 'It is too slow', 'It is allowed'], 0, 'Use `chars()` or `bytes()`.', fails('E0277', 'let t = String::from("ab");\nprintln!("{}", t[0]);')),
    mc('What does `"ab".chars().collect::<Vec<char>>()` give?', ['A list with a and b', 'The text ab', 'The number 2', 'A list with one text'], 0, '`collect` gathers everything into the type you name.', gives("['a', 'b']", 'println!("{:?}", "ab".chars().collect::<Vec<char>>());')),
    mc('What does `vec!["a", "b"].join("-")` give?', ['a-b', '-a-b', 'a-b-', 'ab-'], 0, 'The dash stands only between them.', gives('a-b', 'println!("{}", vec!["a", "b"].join("-"));')),
    mc('What does `"img_7".strip_prefix("img_")` give?', ['Some("7")', '"7"', 'None', 'Some("img_")'], 0, 'The rest, wrapped in an `Option`.', gives('Some("7")', 'println!("{:?}", "img_7".strip_prefix("img_"));')),
    mc('What does `\'7\'.to_digit(10)` give?', ['Some(7)', '7', 'None', '55'], 0, 'For `\'x\'`, it would be `None`.', gives('Some(7)', 'println!("{:?}", \'7\'.to_digit(10));')),
    mc('What is `(b\'a\' + 3) as char`?', ['d', 'a3', '100', 'c'], 0, 'Three places after `a`.', gives('d', 'println!("{}", (b\'a\' + 3) as char);')),
    mc('What does `format!("{x:<w$}|")` do with `w = 5`?', ['It fills up x to 5 places on the right', 'It shows 5 times x', 'It cuts x after 5', 'It is an error'], 0, 'The `$` says that the width comes from a variable.', gives('ab   |', 'let x = "ab";\nlet w = 5;\nprintln!("{x:<w$}|");')),
    qShort('Which method gathers everything an iterator gives into a list? Write its name only.', 'collect', 'You must say into what, for example `Vec<char>`.'),
  ],
})
