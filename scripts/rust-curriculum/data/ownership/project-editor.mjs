// Ownership and borrowing side quest (medium): A text editor with undo. Lesson, Try-it snippets, challenges and quiz.
import { after, fnTask, gives, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('medium', {
  id: 'proj_editor',
  title: 'A text editor with undo',
  paragraphs: [
    'Build the heart of a text editor. The text belongs to `main`, and your functions change it through a `&mut String`.',
    'It understands these commands: `add` puts words at the end, `back 3` deletes the last three characters, `replace tea coffee` replaces a word everywhere, `undo` takes the last change back, and `show` shows the text.',
    '```text\nadd I like tea\nreplace tea coffee\nshow\nundo\nshow\n```',
    '```text\n[I like coffee]\n[I like tea]\n```',
    'For the undo, keep the text as it was before each change. Is that a move or a copy? Think about it.',
    'Deleting from the end is done with `pop()`, which takes away one character. It is safe for letters such as `é`, too.',
  ],
  sandboxCode: program(rust`let mut text = String::from("café");
text.pop();
println!("{text}");
text.pop();
println!("{text}");`),
  sandboxSnippets: [
    snippet('Swap two texts', program(rust`let mut now = String::from("new");
let mut before = String::from("old");
std::mem::swap(&mut now, &mut before);
println!("{now} {before}");`)),
    snippet('Replace gives a new text', program(rust`let text = String::from("tea and tea");
let other = text.replace("tea", "milk");
println!("{text} -> {other}");`)),
  ],
  challenges: [
    fnTask('easy', 'The back key', {
      prompt: 'Write `back(text: &mut String, times: usize)`, which deletes the last `times` characters. If there are fewer, the text is empty afterwards.',
      write: 'fn back(text: &mut String, times: usize) {\n    for _ in 0..times {\n        text.pop();\n    }\n}',
      main: 'let mut text = String::from("café!!");\nback(&mut text, 3);\nprintln!("{text}");',
      hint: '`text.pop();` takes one character away, and does nothing if the text is empty.',
      shows: 'caf',
      tests: [after('let mut t = String::from("ab")', 'back(&mut t, 9)', 't.is_empty()'), after('let mut t = String::from("ab")', 'back(&mut t, 0)', 't == "ab"')],
    }),
    fnTask('easy', 'Add words', {
      prompt: 'Write `add(text: &mut String, words: &str)`, which adds the words at the end. If there is already something in the text, a space comes before them.',
      write: 'fn add(text: &mut String, words: &str) {\n    if !text.is_empty() {\n        text.push(\' \');\n    }\n    text.push_str(words);\n}',
      main: 'let mut text = String::new();\nadd(&mut text, "I like");\nadd(&mut text, "tea");\nprintln!("[{text}]");',
      hint: 'Ask with `text.is_empty()`.',
      shows: '[I like tea]',
      tests: [after('let mut t = String::from("a")', 'add(&mut t, "b c")', 't == "a b c"')],
    }),
    fnTask('medium', 'Replace whole words', {
      prompt: 'Write `replace_word(text: &mut String, old: &str, new: &str) -> i32`, which replaces every **whole** word `old`, and gives back how many there were. `teapot` must stay when `tea` is replaced. Between the words, there is one space.',
      write: 'fn replace_word(text: &mut String, old: &str, new: &str) -> i32 {\n    let mut result = String::new();\n    let mut count = 0;\n    for word in text.split_whitespace() {\n        if !result.is_empty() {\n            result.push(\' \');\n        }\n        if word == old {\n            result.push_str(new);\n            count += 1;\n        } else {\n            result.push_str(word);\n        }\n    }\n    *text = result;\n    count\n}',
      main: 'let mut text = String::from("tea in a teapot is tea");\nprintln!("{}", replace_word(&mut text, "tea", "milk"));\nprintln!("{text}");',
      hint: 'Build a new text word by word, and put it into the old place at the end.',
      shows: '2\nmilk in a teapot is milk',
      tests: [after('let mut t = String::from("a b")', 'replace_word(&mut t, "x", "y")', 't == "a b"'), after('let mut t = String::from("a a")', 'replace_word(&mut t, "a", "bb")', 't == "bb bb"')],
    }),
    fnTask('medium', 'One step back', {
      prompt: 'Write `save(text: &str, before: &mut String)`, which keeps a copy of the text in `before`, and `undo(text: &mut String, before: &mut String)`, which swaps the two. So a second undo brings the change back.',
      write: 'fn save(text: &str, before: &mut String) {\n    before.clear();\n    before.push_str(text);\n}\n\nfn undo(text: &mut String, before: &mut String) {\n    std::mem::swap(text, before);\n}',
      main: 'let mut text = String::from("tea");\nlet mut before = String::new();\nsave(&text, &mut before);\ntext.push_str(" and cake");\nundo(&mut text, &mut before);\nprintln!("{text}");\nundo(&mut text, &mut before);\nprintln!("{text}");',
      hint: 'Saving needs a real copy, because the text goes on living and changing. `std::mem::swap(text, before);` swaps the two without copying letters.',
      shows: 'tea\ntea and cake',
      tests: [after('let mut b = String::from("old stuff")', 'save("new", &mut b)', 'b == "new"'), after('let (mut t, mut b) = (String::from("1"), String::from("2"))', 'undo(&mut t, &mut b)', 't == "2" && b == "1"')],
    }),
    fnTask('hard', 'The last word', {
      prompt: 'Many editors delete a whole word at once. Write `delete_word(text: &mut String) -> String`, which takes the last word and the spaces around it out of the text, and gives the word back. For a text without words, both are empty.',
      write: 'fn delete_word(text: &mut String) -> String {\n    let kept = text.trim_end();\n    let start = match kept.rfind(\' \') {\n        Some(place) => place + 1,\n        None => 0,\n    };\n    let word = kept[start..].to_string();\n    let rest = kept[..start].trim_end().to_string();\n    *text = rest;\n    word\n}',
      main: 'let mut text = String::from("I like green tea  ");\nprintln!("[{}] [{}]", delete_word(&mut text), delete_word(&mut text));\nprintln!("[{text}]");',
      hint: 'Look for the last space with `rfind(\' \')`, after the spaces at the end are gone. Make both parts into texts of their own **before** you change the old one.',
      shows: '[tea] [green]\n[I like]',
      tests: [after('let mut t = String::from("one"); let w', 'w = delete_word(&mut t)', 'w == "one" && t.is_empty()'), after('let mut t = String::from("  "); let w', 'w = delete_word(&mut t)', 'w.is_empty() && t.is_empty()')],
    }),
    fnTask('expert', 'The whole editor', {
      prompt: 'Now put it together. The commands are `add WORDS`, `back NUMBER`, `replace OLD NEW` (whole words or not doesn\'t matter here), `undo` and `show`, which shows the text in square brackets. `undo` takes back the last change, and a second `undo` brings it back. Write `run(text: &mut String, before: &mut String, line: &str)`.',
      headers: ['std::io'],
      write: 'fn run(text: &mut String, before: &mut String, line: &str) {\n    let (command, rest) = line.split_once(\' \').unwrap_or((line, ""));\n    match command {\n        "show" => {\n            println!("[{text}]");\n            return;\n        }\n        "undo" => {\n            std::mem::swap(text, before);\n            return;\n        }\n        _ => *before = text.clone(),\n    }\n    match command {\n        "add" => {\n            if !text.is_empty() {\n                text.push(\' \');\n            }\n            text.push_str(rest);\n        }\n        "back" => {\n            let times: usize = rest.parse().unwrap();\n            for _ in 0..times {\n                text.pop();\n            }\n        }\n        "replace" => {\n            let (old, new) = rest.split_once(\' \').unwrap();\n            *text = text.replace(old, new);\n        }\n        _ => println!("Unknown: {command}"),\n    }\n}',
      main: 'let mut text = String::new();\nlet mut before = String::new();\nfor line in io::stdin().lines() {\n    run(&mut text, &mut before, &line.unwrap());\n}',
      hint: '`show` and `undo` change nothing that must be saved. Before every other command, keep a copy in `before`. `line.split_once(\' \').unwrap_or((line, ""))` also works for a command without anything behind it.',
      input: 'add I like tea\nreplace tea coffee\nshow\nundo\nshow\nadd too\nback 4\nshow\n',
      shows: '[I like coffee]\n[I like tea]\n[I like tea]',
      again: { input: 'show\nadd café\nback 1\nshow\nundo\nshow\nundo\nshow\n', shows: '[]\n[caf]\n[café]\n[caf]' },
    }),
  ],
  questions: [
    mc('Why does saving for the undo need a copy?', ['Both the old and the new text are needed', 'Moving is forbidden', 'Copies are faster', 'It doesn\'t need one'], 0, 'After a move, there would be nothing left to go on with.'),
    mc('What does `std::mem::swap(&mut a, &mut b)` do?', ['It swaps the two values, without copying letters', 'It copies a into b', 'It deletes both', 'It compares them'], 0, 'Only the few numbers on the stack are swapped.', gives('2 1', 'let mut a = 1;\nlet mut b = 2;\nstd::mem::swap(&mut a, &mut b);\nprintln!("{a} {b}");')),
    mc('What does `pop()` do with an empty `String`?', ['Nothing, it gives None', 'It stops the program', 'It adds a space', 'It deletes the variable'], 0, 'So the back key can\'t break anything.', gives('None', 'let mut t = String::new();\nprintln!("{:?}", t.pop());')),
    mc('What does `text.replace("a", "b")` change in `text`?', ['Nothing, it gives a new text', 'Every a', 'Only the first a', 'It deletes the text'], 0, 'You must put the result somewhere.', gives('aa bb', 'let text = String::from("aa");\nlet new = text.replace("a", "b");\nprintln!("{text} {new}");')),
    mc('Why is `pop()` better here than cutting with `[..len - 1]`?', ['It takes a whole letter, also an é', 'It is shorter', 'It gives the text back', 'It isn\'t better'], 0, 'Cutting through the middle of an `é` would stop the program.'),
    mc('`run` gets `text: &mut String`. How does it hand it to `std::mem::swap`?', ['Simply as text', 'As &mut &mut text', 'As *text', 'As text.clone()'], 0, 'It is already a `&mut String`.'),
  ],
})
