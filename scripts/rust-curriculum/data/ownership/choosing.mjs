// Ownership and borrowing: Own, look or change?. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, BOOK, fnExample, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'choosing',
  title: 'Own, look or change?',
  paragraphs: [
    'For every parameter, you now have three possibilities. The question is always the same: what does the function want to do with the value?',
    '| The function wants to | Parameter | Call |\n| --- | --- | --- |\n| look at it | `&str`, `&[i32]`, `&T` | `f(&x)` |\n| change it | `&mut String`, `&mut T` | `f(&mut x)` |\n| keep it or use it up | `String`, `T` | `f(x)` |',
    'Begin with looking. That is right most of the time, and the caller keeps everything. For small things such as numbers, just hand over the value itself: `n: i32`.',
    `Take the value itself if the function keeps it, or builds the result from it:\n\n${fnExample(rust`fn signed(mut letter: String, name: &str) -> String {
    letter.push_str("\n    ");
    letter.push_str(name);
    letter
}`, rust`println!("{}", signed(String::from("See you soon!"), "Ana"));`)}`,
    'For the result, it is simple. If the function made something new, give back a `String`. If it is only a piece of what it got, a `&str` will do.',
    'What if Rust complains anyway? Read the message to the end. Very often, there is a line that begins with `help:`, and it tells you exactly which sign to add, and where.',
    'And don\'t be afraid of `clone()`. First make it work, and then look whether you can lend instead.',
  ],
  sandboxCode: fnProgram(rust`fn count(text: &str) -> usize {
    text.split_whitespace().count()
}

fn sign(text: &mut String, name: &str) {
    text.push_str(" - ");
    text.push_str(name);
}

fn send(text: String) {
    println!("Sent: {text}");
}`, rust`let mut letter = String::from("See you soon");
println!("{} words", count(&letter));
sign(&mut letter, "Ana");
send(letter);`),
  sandboxSnippets: [
    snippet('What the message says', fnProgram(rust`// Shows an error: look at the help line in the message.
fn count(text: &str) -> usize {
    text.len()
}`, rust`let word = String::from("tea");
println!("{}", count(word));`)),
    snippet('Numbers are simple', fnProgram(rust`fn half(n: i32) -> i32 {
    n / 2
}`, rust`let n = 10;
println!("{} {n}", half(n));`)),
  ],
  readMore: BOOK('ch04-02-references-and-borrowing', 'The Rust Book: References and Borrowing'),
  challenges: [
    fnTask('easy', 'Three kinds', {
      prompt: 'The three functions are right. Complete the calls in `main`, so that it shows `3`, and then `tea!`.',
      starter: fnProgram('fn size(text: &str) -> usize {\n    text.len()\n}\n\nfn louder(text: &mut String) {\n    text.push(\'!\');\n}\n\nfn finish(text: String) {\n    println!("{text}");\n}', 'let mut word = String::from("tea");\nprintln!("{}", size(word));\nlouder(word);\nfinish(word);'),
      answer: fnProgram('fn size(text: &str) -> usize {\n    text.len()\n}\n\nfn louder(text: &mut String) {\n    text.push(\'!\');\n}\n\nfn finish(text: String) {\n    println!("{text}");\n}', 'let mut word = String::from("tea");\nprintln!("{}", size(&word));\nlouder(&mut word);\nfinish(word);'),
      hint: 'The first one looks, the second one changes, and the third one takes the text for good.',
      shows: '3\ntea!',
      again: { swap: [['"tea"', '"milk"']], shows: '4\nmilk!' },
    }),
    fnTask('easy', 'It only wants to look', {
      prompt: '`words` takes more than it needs. Change its parameter and the calls, so that no `clone` is needed any more.',
      starter: fnProgram('fn words(text: String) -> usize {\n    text.split_whitespace().count()\n}', 'let text = String::from("one two three");\nprintln!("{}", words(text.clone()));\nprintln!("{} {}", words(text.clone()), text);'),
      answer: fnProgram('fn words(text: &str) -> usize {\n    text.split_whitespace().count()\n}', 'let text = String::from("one two three");\nprintln!("{}", words(&text));\nprintln!("{} {}", words(&text), text);'),
      hint: 'The function looks, so `text: &str` and `words(&text)`.',
      shows: '3\n3 one two three',
      again: { swap: [['"one two three"', '"tea"']], shows: '1\n1 tea' },
      tests: [['No clone is left', avoids('clone')]],
    }),
    fnTask('easy', 'Change, not copy', {
      prompt: 'This function changes only its own copy, and the caller sees nothing of it. Repair the function and the call, so that it shows `15`.',
      starter: fnProgram('fn heat(mut degrees: i32) {\n    degrees += 5;\n}', 'let mut degrees = 10;\nheat(degrees);\nprintln!("{degrees}");'),
      answer: fnProgram('fn heat(degrees: &mut i32) {\n    *degrees += 5;\n}', 'let mut degrees = 10;\nheat(&mut degrees);\nprintln!("{degrees}");'),
      hint: 'The type becomes `&mut i32`, the line `*degrees += 5;`, and the call `heat(&mut degrees);`.',
      shows: '15',
      again: { swap: [['degrees = 10', 'degrees = -5']], shows: '0' },
      tests: [after('let mut d = 0', 'heat(&mut d)', 'd == 5')],
    }),
    fnTask('medium', 'New or a piece?', {
      prompt: 'Write two functions with the right results: `start(text: &str) -> &str` gives the first three characters as a **piece** (all have at least three, from a to z), and `stars(text: &str) -> String` gives a **new** text with a `*` on both sides.',
      write: 'fn start(text: &str) -> &str {\n    &text[..3]\n}\n\nfn stars(text: &str) -> String {\n    format!("*{text}*")\n}',
      main: 'let word = String::from("sunshine");\nprintln!("{} {}", start(&word), stars(start(&word)));',
      hint: 'A piece: `&text[..3]`. Something new: `format!`.',
      shows: 'sun *sun*',
      calls: [['start("tea")', '"tea"'], ['stars("")', '"**"']],
    }),
    fnTask('medium', 'A shopping bag', {
      prompt: 'Write three functions for a bag, which is a `String`: `put(bag: &mut String, item: &str)` adds the item, with a comma and a space before it if there is already something in the bag. `is_in(bag: &str, item: &str) -> bool` asks, and `empty(bag: String) -> usize` takes the bag and gives the number of items.',
      write: 'fn put(bag: &mut String, item: &str) {\n    if !bag.is_empty() {\n        bag.push_str(", ");\n    }\n    bag.push_str(item);\n}\n\nfn is_in(bag: &str, item: &str) -> bool {\n    for thing in bag.split(", ") {\n        if thing == item {\n            return true;\n        }\n    }\n    false\n}\n\nfn empty(bag: String) -> usize {\n    if bag.is_empty() { 0 } else { bag.split(", ").count() }\n}',
      main: 'let mut bag = String::new();\nput(&mut bag, "tea");\nput(&mut bag, "rice");\nprintln!("{bag}: {} {}", is_in(&bag, "rice"), is_in(&bag, "ice"));\nprintln!("{}", empty(bag));',
      hint: 'For `is_in`, go through `bag.split(", ")` and compare whole items. `"rice"` contains `"ice"`, but there is no ice in the bag.',
      shows: 'tea, rice: true false\n2',
      calls: [['empty(String::new())', 0], ['is_in("a, b", "b")', true], ['is_in("", "b")', false]],
    }),
    fnTask('medium', 'Listen to the message', {
      prompt: 'Four signs are missing or too many here. Let the messages guide you, until it shows `Ana: 12 points`.',
      starter: fnProgram('fn add(points: &mut i32, more: i32) {\n    points += more;\n}\n\nfn line(name: &str, points: i32) -> &str {\n    format!("{name}: {points} points")\n}', 'let name = String::from("Ana");\nlet points = 5;\nadd(&mut points, 7);\nprintln!("{}", line(name, points));'),
      answer: fnProgram('fn add(points: &mut i32, more: i32) {\n    *points += more;\n}\n\nfn line(name: &str, points: i32) -> String {\n    format!("{name}: {points} points")\n}', 'let name = String::from("Ana");\nlet mut points = 5;\nadd(&mut points, 7);\nprintln!("{}", line(&name, points));'),
      hint: 'A `*` in `add`, another type for the result of `line`, a `mut` in `main`, and a `&` in the last call.',
      shows: 'Ana: 12 points',
      again: { swap: [['points = 5', 'points = 0'], ['"Ana"', '"Ben"']], shows: 'Ben: 7 points' },
    }),
    fnTask('hard', 'Remove without a copy', {
      prompt: 'Write `clean(text: &mut String)`, which removes every character that isn\'t a letter or a space, in the text itself. `text.remove(place)` takes out the character at a place and moves the rest together. Or find a method that does it all: look at `retain` in the Rust reference.',
      write: 'fn clean(text: &mut String) {\n    text.retain(|sign| sign.is_alphabetic() || sign == \' \');\n}',
      main: 'let mut text = String::from("H3ll0, w0rld!");\nclean(&mut text);\nprintln!("{text}");',
      hint: '`text.retain(|sign| sign.is_alphabetic() || sign == \' \');` keeps every character for which the condition is true. You can also build a new text and put it into the old place.',
      shows: 'Hll wrld',
      tests: [after('let mut t = String::from("é1é")', 'clean(&mut t)', 't == "éé"'), after('let mut t = String::from("123")', 'clean(&mut t)', 't.is_empty()')],
    }),
    fnTask('hard', 'Who plays next?', {
      prompt: 'Write `next_player<\'a>(names: &[&\'a str], turn: &mut usize) -> &\'a str`, which gives the name whose turn it is and moves `turn` on by one. After the last name, the first comes again.',
      write: 'fn next_player<\'a>(names: &[&\'a str], turn: &mut usize) -> &\'a str {\n    let name = names[*turn];\n    *turn = (*turn + 1) % names.len();\n    name\n}',
      main: 'let names = ["Ana", "Ben", "Mia"];\nlet mut turn = 1;\nfor _ in 0..4 {\n    print!("{} ", next_player(&names, &mut turn));\n}\nprintln!();',
      hint: 'Get the name first. Then `*turn = (*turn + 1) % names.len();`.',
      shows: 'Ben Mia Ana Ben',
      tests: [after('let mut t = 0; let w', 'w = next_player(&["x"], &mut t)', 'w == "x" && t == 0'), after('let mut t = 1; let w', 'w = next_player(&["x", "y"], &mut t)', 'w == "y" && t == 0')],
    }),
    fnTask('expert', 'A plan for three functions', {
      prompt: 'Decide yourself how the parameters are handed over, so that `main` works exactly as it is: `title` puts a text in capital letters in front of a page, with a line break. `lines` counts the lines. `print` uses up the page and shows it.',
      write: 'fn title(page: &mut String, text: &str) {\n    *page = format!("{}\\n{page}", text.to_uppercase());\n}\n\nfn lines(page: &str) -> usize {\n    page.lines().count()\n}\n\nfn print(page: String) {\n    println!("{page}");\n}',
      main: 'let mut page = String::from("Once upon a time\\nthere was a crab.");\ntitle(&mut page, "The crab");\nprintln!("{} lines", lines(&page));\nprint(page);',
      hint: 'Read the calls: `&mut page`, `&page` and `page`. They tell you the types. `insert_str(0, …)` or a new `format!` puts something in front.',
      shows: '3 lines\nTHE CRAB\nOnce upon a time\nthere was a crab.',
      tests: [after('let mut p = String::from("b")', 'title(&mut p, "a")', 'p == "A\\nb"'), ['lines(&String::from("a")) gives 1', isTrue('lines(&String::from("a")) == 1')]],
    }),
    fnTask('expert', 'The queue', {
      prompt: 'A queue is a text of names, such as `Ana,Ben,Mia`. Write `join(queue: &mut String, name: &str)`, which adds a name at the end, `first(queue: &str) -> &str`, which only looks who is first, and `serve(queue: &mut String) -> String`, which takes the first name out. For an empty queue, the last two give an empty text.',
      write: 'fn join(queue: &mut String, name: &str) {\n    if !queue.is_empty() {\n        queue.push(\',\');\n    }\n    queue.push_str(name);\n}\n\nfn first(queue: &str) -> &str {\n    match queue.split_once(\',\') {\n        Some((name, _)) => name,\n        None => queue,\n    }\n}\n\nfn serve(queue: &mut String) -> String {\n    let name = first(queue).to_string();\n    *queue = queue[name.len()..].trim_start_matches(\',\').to_string();\n    name\n}',
      main: 'let mut queue = String::new();\njoin(&mut queue, "Ana");\njoin(&mut queue, "Ben");\nprintln!("First: {}", first(&queue));\nprintln!("Served: {}", serve(&mut queue));\njoin(&mut queue, "Mia");\nprintln!("{queue}");',
      hint: '`serve` can use `first`. But make a text of its own from the name before you change the queue. Otherwise it still looks into it.',
      shows: 'First: Ana\nServed: Ana\nBen,Mia',
      calls: [['first("")', '""'], ['first("a,b,c")', '"a"']],
      tests: [after('let mut q = String::from("a"); let n', 'n = serve(&mut q)', 'n == "a" && q.is_empty()'), after('let mut q = String::new(); let n', 'n = serve(&mut q)', 'n.is_empty() && q.is_empty()')],
    }),
  ],
  questions: [
    mc('A function counts the words of a text. Which parameter fits?', ['text: &str', 'text: String', 'text: &mut String', 'text: char'], 0, 'It only wants to look.'),
    mc('A function adds a line to a text of the caller. Which parameter fits?', ['text: &mut String', 'text: &str', 'text: String', 'text: &String'], 0, 'The caller\'s own text should be changed.'),
    mc('A function stores a text for ever. Which parameter fits?', ['text: String', 'text: &str', 'text: &mut String', 'No parameter'], 0, 'Who keeps something must own it.'),
    mc('A function gets a number and calculates with it. Which parameter fits?', ['n: i32', 'n: &mut i32', 'n: &str', 'n: String'], 0, 'Copying a number costs nothing.'),
    mc('A function gives back a new text that it has built. Which result?', ['String', '&str', '&String', '&mut String'], 0, 'Its own variable is gone afterwards, so a reference isn\'t possible.'),
    mc('Which line of a message from Rust often shows the repair?', ['The one with help:', 'The first one', 'The one with the file name', 'None'], 0, 'It shows the missing sign in the right place.'),
    mc('You read the call `mix(&a, &mut b, c)`. What may be different afterwards?', ['b has changed, and c is gone', 'a has changed', 'Nothing', 'All three are gone'], 0, 'The call tells you everything.'),
    mc('What is a good plan if you can\'t get the lending to work?', ['Use clone first, and improve it later', 'Give up', 'Make everything mut', 'Write unsafe'], 0, 'A copy too many is no mistake. It only costs a little time.'),
    qShort('How do you call `fn f(text: &mut String)` with your variable `t`?', 'f(&mut t)', 'And `t` must have been made with `let mut`.', fnGives('ab', 'fn f(text: &mut String) {\n    text.push(\'b\');\n}', 'let mut t = String::from("a");\nf(&mut t);\nprintln!("{t}");')),
  ],
})
