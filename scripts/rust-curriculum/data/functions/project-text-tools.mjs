// Functions side quest (medium): Text tools. Lesson, Try-it snippets, challenges and quiz.
import { fnFails, fnProgram, fnTask, gives, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('medium', {
  id: 'proj_text_tools',
  title: 'Text tools',
  paragraphs: [
    'Make a small box of tools for texts. Each tool is one function that takes a `&str` and gives back a `String` or a number.',
    'In the end, the program reads commands, one in each line, and shows the results:',
    '```text\nup good morning\nturn stressed\ncount the cat and the dog\ntitle the lord of the rings\n```',
    '```text\nGOOD MORNING\ndesserts\n6 words, 23 characters\nThe Lord Of The Rings\n```',
    'Build each tool by itself first, and try it at the edges: an empty text, a single letter, several spaces.',
    'In the last challenge, a `match` on the command picks the right tool.',
  ],
  sandboxCode: fnProgram(rust`fn loud(text: &str) -> String {
    text.to_uppercase()
}`, 'println!("{}", loud("good morning"));'),
  sandboxSnippets: [
    snippet('Command and text', program(rust`let line = "up good morning";
let (command, text) = line.split_once(' ').unwrap();
println!("[{command}] [{text}]");`)),
    snippet('Add in front', program(rust`let mut word = String::from("bc");
word.insert(0, 'a');
println!("{word}");`)),
  ],
  challenges: [
    fnTask('easy', 'One gap is enough', {
      prompt: 'Write `tidy(text: &str) -> String`, which leaves one space between the words, and none at the ends.',
      write: 'fn tidy(text: &str) -> String {\n    let mut result = String::new();\n    for word in text.split_whitespace() {\n        if !result.is_empty() {\n            result.push(\' \');\n        }\n        result.push_str(word);\n    }\n    result\n}',
      main: 'println!("[{}]", tidy("  to   be or  not "));',
      hint: '`split_whitespace()` gives the clean words. Put a space before each one, except for the first.',
      shows: '[to be or not]',
      calls: [['tidy("one")', '"one"'], ['tidy("   ")', '""']],
    }),
    fnTask('easy', 'Words and characters', {
      prompt: 'Write `measure(text: &str) -> String`, which gives `6 words, 23 characters`.',
      write: 'fn measure(text: &str) -> String {\n    format!("{} words, {} characters", text.split_whitespace().count(), text.chars().count())\n}',
      main: 'println!("{}", measure("the cat and the big dog"));',
      hint: 'Both `split_whitespace()` and `chars()` have a `count()`.',
      shows: '6 words, 23 characters',
      calls: [['measure("")', '"0 words, 0 characters"'], ['measure("é  é")', '"2 words, 4 characters"']],
    }),
    fnTask('medium', 'One capital letter', {
      prompt: 'Write `capital(word: &str) -> String`, which makes the first letter large and all others small: `rUST` becomes `Rust`. It must work for an empty word and for `élan`, too.',
      write: 'fn capital(word: &str) -> String {\n    let mut result = String::new();\n    for (i, letter) in word.chars().enumerate() {\n        if i == 0 {\n            result.push_str(&letter.to_uppercase().to_string());\n        } else {\n            result.push_str(&letter.to_lowercase().to_string());\n        }\n    }\n    result\n}',
      main: 'println!("{}", capital("rUST"));',
      hint: 'Go through the letters with `enumerate()`. `letter.to_uppercase().to_string()` is the large letter as a text, also for `é`.',
      shows: 'Rust',
      calls: [['capital("")', '""'], ['capital("élan")', '"Élan"'], ['capital("X")', '"X"']],
    }),
    fnTask('medium', 'Letters turned, words not', {
      prompt: 'Write `turn_words(text: &str) -> String`, which turns every word round, but keeps the order of the words: `hello world` becomes `olleh dlrow`. There is one space between the words.',
      write: 'fn turn_words(text: &str) -> String {\n    let mut result = String::new();\n    for word in text.split_whitespace() {\n        if !result.is_empty() {\n            result.push(\' \');\n        }\n        for letter in word.chars().rev() {\n            result.push(letter);\n        }\n    }\n    result\n}',
      main: 'println!("{}", turn_words("hello world"));',
      hint: 'A loop over the words, and inside it one over `word.chars().rev()`.',
      shows: 'olleh dlrow',
      calls: [['turn_words("a bc def")', '"a cb fed"'], ['turn_words("")', '""']],
    }),
    fnTask('hard', 'A title', {
      prompt: 'Write `title(text: &str) -> String`, which gives every word a capital letter, except for the small words `a`, `and`, `in`, `of` and `the`. The first word always gets one: `the lord of the rings` becomes `The Lord of the Rings`. All other letters become small.',
      write: 'fn capital(word: &str) -> String {\n    let mut result = String::new();\n    for (i, letter) in word.chars().enumerate() {\n        if i == 0 {\n            result.push(letter.to_ascii_uppercase());\n        } else {\n            result.push(letter);\n        }\n    }\n    result\n}\n\nfn title(text: &str) -> String {\n    let mut result = String::new();\n    for word in text.to_lowercase().split_whitespace() {\n        if result.is_empty() {\n            result = capital(word);\n            continue;\n        }\n        result.push(\' \');\n        match word {\n            "a" | "and" | "in" | "of" | "the" => result.push_str(word),\n            _ => result.push_str(&capital(word)),\n        }\n    }\n    result\n}',
      main: 'println!("{}", title("the lord of the rings"));',
      hint: 'Write a helper for one capital letter. For every word but the first, a `match` decides whether it is one of the small ones.',
      shows: 'The Lord of the Rings',
      calls: [['title("A TALE OF TWO CITIES")', '"A Tale of Two Cities"'], ['title("rust")', '"Rust"'], ['title("alice in wonderland")', '"Alice in Wonderland"']],
    }),
    fnTask('expert', 'The toolbox', {
      prompt: 'Each line of the input is a command and a text. `up` shows it in capital letters, `turn` backwards, `count` shows `6 words, 23 characters`, and `repeat` needs a number first: `repeat 3 ha` shows `hahaha`. For everything else, show `Unknown: jump`. `main` calls your function `run(command: &str, text: &str) -> String`.',
      headers: ['std::io'],
      write: 'fn turned(text: &str) -> String {\n    let mut result = String::new();\n    for letter in text.chars().rev() {\n        result.push(letter);\n    }\n    result\n}\n\nfn run(command: &str, text: &str) -> String {\n    match command {\n        "up" => text.to_uppercase(),\n        "turn" => turned(text),\n        "count" => format!("{} words, {} characters", text.split_whitespace().count(), text.chars().count()),\n        "repeat" => {\n            let (times, what) = text.split_once(\' \').unwrap();\n            what.repeat(times.parse().unwrap())\n        }\n        _ => format!("Unknown: {command}"),\n    }\n}',
      main: 'for line in io::stdin().lines() {\n    let line = line.unwrap();\n    let (command, text) = line.split_once(\' \').unwrap();\n    println!("{}", run(command, text));\n}',
      hint: 'A `match` on the command, whose arms each give a `String`. For `repeat`, cut the text once more at its first space.',
      input: 'up good morning\nturn stressed\nrepeat 3 ha\njump high\n',
      shows: 'GOOD MORNING\ndesserts\nhahaha\nUnknown: jump',
      again: { input: 'count the cat and the big dog\nrepeat 2 a b\n', shows: '6 words, 23 characters\na ba b' },
      calls: [['run("up", "é")', '"É"']],
    }),
  ],
  questions: [
    mc('Why do all tools take a `&str`?', ['They only look at the text, and it works for both kinds of text', 'It is shorter to write', 'A String can\'t be a parameter', 'So that they can change it'], 0, 'The caller keeps the text.'),
    mc('Why is there an `if !result.is_empty()` before the space is added?', ['So that no space stands at the beginning', 'So that the text isn\'t too long', 'Because push fails otherwise', 'To count the words'], 0, 'The first word gets no space in front.'),
    mc('What must all arms of a `match` have in common that gives back the result?', ['The same type', 'The same length', 'A format!', 'A semicolon'], 0, 'Here each one gives a `String`.', fnFails('E0308', 'fn f(n: i32) -> String {\n    match n {\n        1 => "one".to_string(),\n        _ => n,\n    }\n}', 'println!("{}", f(1));')),
    mc('What does `letter.to_uppercase().to_string()` give for `ß`?', ['SS', 'ß', 'B', 'An error'], 0, 'Some letters become two. That is why Rust doesn\'t simply give a `char`.', gives('SS', 'println!("{}", \'ß\'.to_uppercase().to_string());')),
    mc('What does `"ab".repeat(0)` give?', ['An empty text', 'ab', '0', 'An error'], 0, 'Nothing, zero times.', gives('[]', 'println!("[{}]", "ab".repeat(0));')),
    mc('Which text is a good edge for testing?', ['The empty one', 'hello', 'a long sentence', 'your name'], 0, 'Many functions stumble over it.'),
  ],
})
