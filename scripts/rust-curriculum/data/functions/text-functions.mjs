// Functions: Functions with text. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'text_functions',
  title: 'Functions with text',
  paragraphs: [
    'Functions with text follow a simple rule: **take a `&str`, give back a `String`**.',
    fnExample(rust`fn polite(name: &str) -> String {
    format!("Dear {name},")
}`, rust`println!("{}", polite("Ana"));
let friend = String::from("Ben");
println!("{}", polite(&friend));`),
    'With `&str`, the function only looks at the text, and the caller keeps it. It works for text in quotes and, with a `&` in front, for a `String`.',
    'What the function builds is new, so it gives it away as a `String`. `format!` makes one, and so do `to_string()`, `to_uppercase()`, `replace(…)` and `repeat(…)`.',
    `If the last line is text in quotes, turn it into a \`String\` first:\n\n${fnExample(rust`fn size(n: i32) -> String {
    if n > 100 {
        "large".to_string()
    } else {
        format!("only {n}")
    }
}`, rust`println!("{}, {}", size(500), size(3));`)}`,
    'More tools for looking at a text: `starts_with("ab")`, `ends_with("ab")`, `contains("ab")`, `is_empty()`, and `trim()` for the spaces at both ends.',
    'A function that only gives back a piece of the text it got may give back a `&str`: `fn first_word(text: &str) -> &str`. Nothing is copied then.',
  ],
  sandboxCode: fnProgram(rust`fn badge(name: &str, team: &str) -> String {
    format!("[{}] {name}", team.to_uppercase())
}`, rust`println!("{}", badge("Ana", "red"));
println!("{}", badge("Ben", "blue"));`),
  sandboxSnippets: [
    snippet('A piece of the text', fnProgram(rust`fn without_ending(file: &str) -> &str {
    match file.split_once('.') {
        Some((name, _)) => name,
        None => file,
    }
}`, 'println!("{}", without_ending("photo.jpg"));')),
    snippet('Wrong type', fnProgram(rust`// Shows an error: "hello" is a &str, but a String is promised.
fn greeting() -> String {
    "hello"
}`, 'println!("{}", greeting());')),
    snippet('Questions to a text', program(rust`let file = "holiday.jpg";
println!("{}", file.ends_with(".jpg"));
println!("{}", file.starts_with("work"));
println!("{}", "".is_empty());`)),
  ],
  readMore: BOOK('ch08-02-strings', 'The Rust Book: Strings'),
  challenges: [
    fnTask('easy', 'A polite letter', {
      prompt: 'Write `opening(name: &str) -> String`, which gives back `Dear Ana,`.',
      write: 'fn opening(name: &str) -> String {\n    format!("Dear {name},")\n}',
      main: 'println!("{}", opening("Ana"));',
      hint: '`format!` as the last line, without a semicolon.',
      shows: 'Dear Ana,',
      calls: [['opening("Mr. Li")', '"Dear Mr. Li,"']],
    }),
    fnTask('easy', 'The wrong kind of text', {
      prompt: 'Rust says that the types don\'t match. Repair the function, so that it shows `odd`.',
      starter: fnProgram('fn kind(n: i32) -> String {\n    if n % 2 == 0 {\n        "even"\n    } else {\n        "odd"\n    }\n}', 'println!("{}", kind(7));'),
      answer: fnProgram('fn kind(n: i32) -> String {\n    if n % 2 == 0 {\n        "even".to_string()\n    } else {\n        "odd".to_string()\n    }\n}', 'println!("{}", kind(7));'),
      hint: 'Text in quotes becomes a `String` with `.to_string()`.',
      shows: 'odd',
      calls: [['kind(4)', '"even"']],
    }),
    fnTask('easy', 'A picture?', {
      prompt: 'Write `is_picture(file: &str) -> bool`: true if the name ends with `.jpg` or `.png`, in small or capital letters.',
      write: 'fn is_picture(file: &str) -> bool {\n    let file = file.to_lowercase();\n    file.ends_with(".jpg") || file.ends_with(".png")\n}',
      main: 'println!("{}", is_picture("Beach.JPG"));',
      hint: 'Turn the name into small letters first. Then ask twice with `ends_with`.',
      shows: 'true',
      calls: [['is_picture("a.png")', true], ['is_picture("letter.txt")', false], ['is_picture("jpg")', false]],
    }),
    fnTask('medium', 'Shorten', {
      prompt: 'Write `shorten(text: &str, most: usize) -> String`. If the text has more than `most` characters, keep only the first `most` and add `...`. Otherwise it stays as it is.',
      write: 'fn shorten(text: &str, most: usize) -> String {\n    if text.chars().count() <= most {\n        return text.to_string();\n    }\n    let mut result = String::new();\n    for letter in text.chars().take(most) {\n        result.push(letter);\n    }\n    result + "..."\n}',
      main: 'println!("{}", shorten("chocolate cake", 9));',
      hint: '`text.chars().take(most)` gives only the first ones. With `é` in the text, `&text[..most]` might stop the program.',
      shows: 'chocolate...',
      calls: [['shorten("tea", 3)', '"tea"'], ['shorten("éèê", 2)', '"éè..."'], ['shorten("", 5)', '""']],
    }),
    fnTask('medium', 'Backwards', {
      prompt: 'Write `turned(text: &str) -> String`, which gives back the text the other way round.',
      write: 'fn turned(text: &str) -> String {\n    let mut result = String::new();\n    for letter in text.chars().rev() {\n        result.push(letter);\n    }\n    result\n}',
      main: 'println!("{}", turned("stressed"));',
      hint: 'Build a new `String` from `text.chars().rev()`.',
      shows: 'desserts',
      calls: [['turned("é1")', '"1é"'], ['turned("")', '""']],
    }),
    fnTask('medium', 'How many times?', {
      prompt: 'Write `count_word(text: &str, wanted: &str) -> i32`, which counts how often the word is in the text. Small and capital letters are the same, and only whole words count.',
      write: 'fn count_word(text: &str, wanted: &str) -> i32 {\n    let mut count = 0;\n    for word in text.split_whitespace() {\n        if word.to_lowercase() == wanted.to_lowercase() {\n            count += 1;\n        }\n    }\n    count\n}',
      main: 'println!("{}", count_word("The cat and the caterpillar", "the"));',
      hint: 'Go through the words with `split_whitespace()`, and compare both in small letters.',
      shows: '2',
      calls: [['count_word("The cat and the caterpillar", "cat")', 1], ['count_word("", "a")', 0], ['count_word("no No NO", "no")', 3]],
    }),
    fnTask('hard', 'The first word', {
      prompt: 'Write `first_word(text: &str) -> &str`, which gives back the first word, as a piece of the text. Spaces in front don\'t count, and if there is no word, the result is empty.',
      write: 'fn first_word(text: &str) -> &str {\n    for word in text.split_whitespace() {\n        return word;\n    }\n    ""\n}',
      main: 'println!("{}", first_word("  hello big world"));',
      hint: 'A loop over `split_whitespace()` that returns in its first round. If it never runs, the answer is `""`.',
      shows: 'hello',
      calls: [['first_word("one")', '"one"'], ['first_word("   ")', '""']],
    }),
    fnTask('hard', 'Behind stars', {
      prompt: 'Write `masked(number: &str) -> String`, which replaces all digits by `*`, except for the last four. Spaces stay: `4539 1488 0343 6467` becomes `**** **** **** 6467`.',
      write: 'fn masked(number: &str) -> String {\n    let mut digits = 0;\n    for sign in number.chars() {\n        if sign.is_ascii_digit() {\n            digits += 1;\n        }\n    }\n    let mut result = String::new();\n    for sign in number.chars() {\n        if !sign.is_ascii_digit() {\n            result.push(sign);\n            continue;\n        }\n        result.push(if digits > 4 { \'*\' } else { sign });\n        digits -= 1;\n    }\n    result\n}',
      main: 'println!("{}", masked("4539 1488 0343 6467"));',
      hint: 'Count the digits first. In the second loop, count down: as long as more than 4 are left, a digit becomes a star.',
      shows: '**** **** **** 6467',
      calls: [['masked("12345")', '"*2345"'], ['masked("123")', '"123"'], ['masked("12-34-56")', '"**-34-56"']],
    }),
    fnTask('expert', 'A web address', {
      prompt: 'Write `address(title: &str) -> String`, which makes the end of a web address out of a title: small letters, and one `-` between the words. Letters and digits stay, everything else falls away. `"  Rust & I: Part 2! "` becomes `rust-i-part-2`.',
      write: 'fn address(title: &str) -> String {\n    let mut result = String::new();\n    let mut gap = false;\n    for sign in title.to_lowercase().chars() {\n        if sign.is_alphanumeric() {\n            if gap && !result.is_empty() {\n                result.push(\'-\');\n            }\n            result.push(sign);\n            gap = false;\n        } else {\n            gap = true;\n        }\n    }\n    result\n}',
      main: 'println!("{}", address("  Rust & I: Part 2! "));',
      hint: 'A `bool` remembers that there was a gap. The dash is only written when the next good character comes, and never at the very start.',
      shows: 'rust-i-part-2',
      calls: [['address("Hello")', '"hello"'], ['address("???")', '""'], ['address("a -- b")', '"a-b"']],
    }),
    fnTask('expert', 'Lines of the right length', {
      prompt: 'Write `wrap(text: &str, width: usize) -> String`, which breaks a text into lines of at most `width` characters, only between words. The lines are joined with `\\n`. No word is longer than `width`.',
      write: 'fn wrap(text: &str, width: usize) -> String {\n    let mut result = String::new();\n    let mut used = 0;\n    for word in text.split_whitespace() {\n        let length = word.chars().count();\n        if used > 0 && used + 1 + length > width {\n            result.push(\'\\n\');\n            used = 0;\n        } else if used > 0 {\n            result.push(\' \');\n            used += 1;\n        }\n        result.push_str(word);\n        used += length;\n    }\n    result\n}',
      main: 'println!("{}", wrap("the quick brown fox jumps over the lazy dog", 12));',
      hint: 'Keep count of how many characters the current line has. If the next word and its space don\'t fit, begin a new line.',
      shows: 'the quick\nbrown fox\njumps over\nthe lazy dog',
      calls: [['wrap("a b c", 3)', '"a b\\nc"'], ['wrap("one", 10)', '"one"'], ['wrap("", 5)', '""']],
    }),
  ],
  questions: [
    mc('Which type should a function take if it only looks at a text?', ['&str', 'String', 'char', '&char'], 0, 'It works for text in quotes and for a `String` with a `&`.'),
    mc('Which type should a function give back if it builds a new text?', ['String', '&str', 'char', 'text'], 0, 'The new text must belong to somebody: the caller.', fnGives('a!', 'fn f(t: &str) -> String {\n    format!("{t}!")\n}', 'println!("{}", f("a"));')),
    mc('What is wrong with `fn f() -> String { "hi" }`?', ['"hi" is a &str, not a String', 'The return is missing', 'hi has no semicolon', 'Nothing'], 0, 'Write `"hi".to_string()`.', fnFails('E0308', 'fn f() -> String {\n    "hi"\n}', 'println!("{}", f());')),
    mc('What does `"photo.jpg".ends_with(".jpg")` give?', ['true', 'false', '.jpg', 'photo'], 0, 'There is `starts_with` as well.', gives('true', 'println!("{}", "photo.jpg".ends_with(".jpg"));')),
    mc('What does `"chocolate".chars().take(4)` go through?', ['c, h, o, c', 'c, h, o', 'l, a, t, e', 'Every 4th letter'], 0, 'The first four characters.', gives('choc', 'for c in "chocolate".chars().take(4) {\n    print!("{c}");\n}')),
    mc('`word` is a `String`. How do you give it to `fn f(t: &str)`?', ['f(&word)', 'f(word)', 'f(str(word))', 'f("word")'], 0, 'With a `&` you lend it, and afterwards you still have it.', fnGives('hi hi', 'fn f(t: &str) {\n    print!("{t} ");\n}', 'let word = String::from("hi");\nf(&word);\nprintln!("{word}");')),
    mc('What does `"  a b ".trim()` give?', ['a b', 'ab', 'a', 'An empty text'], 0, 'Only the spaces at both ends go away.', gives('[a b]', 'println!("[{}]", "  a b ".trim());')),
    mc('What does `"".is_empty()` give?', ['true', 'false', '0', 'An error'], 0, 'There is nothing in it.', gives('true', 'println!("{}", "".is_empty());')),
    qShort('Which method turns the `&str` `"hi"` into a `String`? `"hi".…()`', 'to_string', '`String::from("hi")` does the same.', gives('hi', 'let s: String = "hi".to_string();\nprintln!("{s}");')),
  ],
})
