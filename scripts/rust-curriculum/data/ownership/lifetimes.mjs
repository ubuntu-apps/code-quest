// Ownership and borrowing: References that live long enough. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, example, fails, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'lifetimes',
  title: 'References that live long enough',
  paragraphs: [
    'A reference must never live longer than the value it points to. Otherwise it would point to nothing. In C, this mistake is easy to make and hard to find. Rust simply refuses such a program:',
    example(rust`// Shows an error: word ends before look does.
let look;
{
    let word = String::from("short life");
    look = &word;
}
println!("{look}");`),
    `The same happens if a function wants to give back a reference to its own variable. The variable is cleaned up when the function ends:\n\n${fnExample(rust`// Shows an error: there is nothing left to point to.
fn make() -> &String {
    let text = String::from("hello");
    &text
}`, 'println!("{}", make());')}\n\nThe repair is simple: give back the \`String\` itself. Then it moves out to the caller.`,
    'A function may give back a reference to something it **got**. With a single reference going in, Rust knows that the result belongs to it: `fn first_word(text: &str) -> &str`.',
    `With two of them, Rust asks: which one does the result belong to? You answer with a **lifetime**, a name that begins with a \`'\`:\n\n${fnExample(rust`fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if b.len() > a.len() { b } else { a }
}`, 'println!("{}", longer("tea", "coffee"));')}`,
    'Read it like this: "the result lives as long as `a` and `b` do." The `\'a` doesn\'t change how long anything lives. It only says how things belong together, so that Rust can check it.',
    '`&\'static str` is a text that lives as long as the program, such as every text in quotes.',
  ],
  sandboxCode: fnProgram(rust`fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if b.len() > a.len() { b } else { a }
}`, rust`let first = String::from("chocolate");
let second = String::from("tea");
println!("{}", longer(&first, &second));`),
  sandboxSnippets: [
    snippet('Which of the two?', fnProgram(rust`// Shows an error: Rust can't know which one the result belongs to.
fn longer(a: &str, b: &str) -> &str {
    if b.len() > a.len() { b } else { a }
}`, 'println!("{}", longer("tea", "coffee"));')),
    snippet('Only one matters', fnProgram(rust`// The result always belongs to text, so only text needs the 'a.
fn or_else<'a>(text: &'a str, word: &str) -> &'a str {
    if text == word { "" } else { text }
}`, 'println!("[{}] [{}]", or_else("a", "b"), or_else("a", "a"));')),
    snippet('Give it away', fnProgram(rust`fn make() -> String {
    let text = String::from("hello");
    text
}`, 'println!("{}", make());')),
  ],
  readMore: BOOK('ch10-03-lifetime-syntax', 'The Rust Book: Validating References with Lifetimes'),
  challenges: [
    inMain('easy', 'Ended too early', {
      prompt: '`word` ends before `look` is used. Move the variable out of the inner block, so that it shows `sunshine`.',
      starter: 'let look;\n{\n    let word = String::from("sunshine");\n    look = &word;\n}\nprintln!("{look}");',
      answer: 'let look;\nlet word = String::from("sunshine");\n{\n    look = &word;\n}\nprintln!("{look}");',
      hint: 'If `word` is made outside of the block, it lives until the end of `main`.',
      shows: 'sunshine',
      again: { swap: [['"sunshine"', '"rain"']], shows: 'rain' },
      tests: [['look is still a reference', matches('look\\s*=\\s*&\\s*word')]],
    }),
    fnTask('easy', 'Nothing left to point to', {
      prompt: 'This function gives back a reference to its own variable. Let it give back the text itself, so that it shows `Dear Ana`.',
      starter: fnProgram('fn opening(name: &str) -> &String {\n    let text = format!("Dear {name}");\n    &text\n}', 'println!("{}", opening("Ana"));'),
      answer: fnProgram('fn opening(name: &str) -> String {\n    let text = format!("Dear {name}");\n    text\n}', 'println!("{}", opening("Ana"));'),
      hint: 'Remove both `&`: the one in the type of the result, and the one in the last line.',
      shows: 'Dear Ana',
      calls: [['opening("Ben")', '"Dear Ben"']],
    }),
    fnTask('easy', 'Whose text is it?', {
      prompt: 'Rust doesn\'t know which parameter the result belongs to. Add the lifetime `\'a` in the right places, so that it shows `coffee`.',
      starter: fnProgram('fn longer(a: &str, b: &str) -> &str {\n    if b.len() > a.len() { b } else { a }\n}', 'println!("{}", longer("tea", "coffee"));'),
      answer: fnProgram('fn longer<\'a>(a: &\'a str, b: &\'a str) -> &\'a str {\n    if b.len() > a.len() { b } else { a }\n}', 'println!("{}", longer("tea", "coffee"));'),
      hint: 'Four places: `<\'a>` after the name, and `&\'a str` for both parameters and the result.',
      shows: 'coffee',
      calls: [['longer("ab", "cd")', '"ab"'], ['longer("", "x")', '"x"']],
    }),
    fnTask('medium', 'First or second', {
      prompt: 'Write `choose<\'a>(first: bool, a: &\'a str, b: &\'a str) -> &\'a str`, which gives `a` if `first` is true, and otherwise `b`.',
      write: 'fn choose<\'a>(first: bool, a: &\'a str, b: &\'a str) -> &\'a str {\n    if first { a } else { b }\n}',
      main: 'let day = String::from("sun");\nlet night = String::from("moon");\nprintln!("{} {}", choose(true, &day, &night), choose(false, &day, &night));',
      hint: 'Copy the first line from the task. Inside, it is a simple `if`.',
      shows: 'sun moon',
      calls: [['choose(true, "x", "y")', '"x"'], ['choose(false, "x", "y")', '"y"']],
    }),
    fnTask('medium', 'The largest one, lent', {
      prompt: 'Write `largest(numbers: &[i32]) -> &i32`, which gives a **reference** to the largest number of the list. The list is never empty. As only one reference goes in, you need no `\'a`.',
      write: 'fn largest(numbers: &[i32]) -> &i32 {\n    let mut best = &numbers[0];\n    for n in numbers {\n        if n > best {\n            best = n;\n        }\n    }\n    best\n}',
      main: 'let numbers = [4, 19, 7];\nprintln!("{}", largest(&numbers));',
      hint: 'Begin with `let mut best = &numbers[0];`. In the loop, each `n` is a reference, too, so `best = n;` fits.',
      shows: '19',
      calls: [['*largest(&[-3, -9])', -3], ['*largest(&[5])', 5]],
    }),
    fnTask('medium', 'With a value to fall back on', {
      prompt: 'Write `or_default<\'a>(name: &\'a str, other: &\'a str) -> &\'a str`, which gives `name` without the spaces around it. If nothing is left, it gives `other`.',
      write: 'fn or_default<\'a>(name: &\'a str, other: &\'a str) -> &\'a str {\n    let name = name.trim();\n    if name.is_empty() { other } else { name }\n}',
      main: 'println!("[{}]", or_default("  Ana ", "guest"));\nprintln!("[{}]", or_default("   ", "guest"));',
      hint: '`name.trim()` is still a piece of the text you got, so it may be given back.',
      shows: '[Ana]\n[guest]',
      calls: [['or_default("", "x")', '"x"'], ['or_default("a b", "x")', '"a b"']],
    }),
    fnTask('hard', 'The result outlives', {
      prompt: '`best` is used after `second` has ended. The function is right. Repair `main` without `clone` or `to_string`, so that it shows `The longer one: elephant`.',
      starter: fnProgram('fn longer<\'a>(a: &\'a str, b: &\'a str) -> &\'a str {\n    if b.len() > a.len() { b } else { a }\n}', 'let first = String::from("cat");\nlet best;\n{\n    let second = String::from("elephant");\n    best = longer(&first, &second);\n}\nprintln!("The longer one: {best}");'),
      answer: fnProgram('fn longer<\'a>(a: &\'a str, b: &\'a str) -> &\'a str {\n    if b.len() > a.len() { b } else { a }\n}', 'let first = String::from("cat");\nlet best;\n{\n    let second = String::from("elephant");\n    best = longer(&first, &second);\n    println!("The longer one: {best}");\n}'),
      hint: 'Either `second` lives longer, or `best` is used earlier. Both work.',
      shows: 'The longer one: elephant',
      again: { swap: [['"elephant"', '"ox"']], shows: 'The longer one: cat' },
      tests: [['Without clone or to_string', matches('^(?![\\s\\S]*(clone|to_string|to_owned)\\()')]],
    }),
    fnTask('hard', 'Only one of them', {
      prompt: 'Write `after<\'a>(text: &\'a str, word: &str) -> &\'a str`, which gives what comes after `word` in the text, without spaces at the beginning. If `word` isn\'t there, it is `""`. Only `text` needs the `\'a`: so `word` may be gone long before the result.',
      write: 'fn after<\'a>(text: &\'a str, word: &str) -> &\'a str {\n    match text.find(word) {\n        Some(place) => text[place + word.len()..].trim_start(),\n        None => "",\n    }\n}',
      main: 'let text = String::from("price: 40 euros");\nlet result;\n{\n    let word = String::from("price:");\n    result = after(&text, &word);\n}\nprintln!("{result}");',
      hint: 'Find the place, and cut behind the word: `place + word.len()`.',
      shows: '40 euros',
      calls: [['after("a-b-c", "-")', '"b-c"'], ['after("abc", "x")', '""'], ['after("abc", "c")', '""']],
    }),
    fnTask('expert', 'Which word comes first?', {
      prompt: 'Write `earliest<\'a>(text: &\'a str, a: &str, b: &str) -> &\'a str`, which gives the part of the text that begins where the first one of the two words stands. If neither is in the text, it is `""`.',
      write: 'fn earliest<\'a>(text: &\'a str, a: &str, b: &str) -> &\'a str {\n    let end = text.len();\n    let place = text.find(a).unwrap_or(end).min(text.find(b).unwrap_or(end));\n    &text[place..]\n}',
      main: 'println!("{}", earliest("we drink milk and tea", "tea", "milk"));',
      hint: '`find(…).unwrap_or(text.len())` gives the end of the text if there is nothing. Take the smaller one of both places. From the end on, there is only an empty piece.',
      shows: 'milk and tea',
      calls: [['earliest("tea, milk", "tea", "milk")', '"tea, milk"'], ['earliest("water", "tea", "milk")', '""'], ['earliest("hot tea", "tea", "milk")', '"tea"']],
    }),
    fnTask('expert', 'Two results from one text', {
      prompt: 'Write `ends<\'a>(text: &\'a str) -> (&\'a str, &\'a str)`, which gives the first and the last word of the text. With a single word, both are the same, and without one, both are `""`. Nothing may be copied.',
      write: 'fn ends<\'a>(text: &\'a str) -> (&\'a str, &\'a str) {\n    let mut first = "";\n    let mut last = "";\n    for word in text.split_whitespace() {\n        if first.is_empty() {\n            first = word;\n        }\n        last = word;\n    }\n    (first, last)\n}',
      main: 'let text = String::from("the best day ever");\nlet (first, last) = ends(&text);\nprintln!("{first} {last}");',
      hint: 'Both begin as `""`. The first word is only set once, and the last one in every round.',
      shows: 'the ever',
      calls: [['ends(" one ")', '("one", "one")'], ['ends("")', '("", "")']],
      tests: [['Nothing is copied', matches('^(?![\\s\\S]*(clone|to_string|to_owned|format!)\\()')]],
    }),
  ],
  questions: [
    mc('What must a reference never do?', ['Live longer than its value', 'Be shown', 'Point to a number', 'Be given to a function'], 0, 'Otherwise it would point to memory that is no longer in use.'),
    mc('Why may a function not give back a reference to its own variable?', ['The variable is cleaned up when the function ends', 'References can\'t be results', 'It would be too slow', 'It may'], 0, 'Give back the value itself. Then it moves to the caller.', fnFails('E0515', 'fn f<\'a>() -> &\'a str {\n    let t = String::from("x");\n    &t[..]\n}', 'println!("{}", f());')),
    mc('What does the `\'a` in `&\'a str` do?', ['It says how references belong together', 'It makes a value live longer', 'It marks a single letter', 'It copies the text'], 0, 'With it, Rust can check the calls.'),
    mc('When does Rust need your help with a lifetime?', ['When two references go in and one comes out', 'For every &', 'For numbers', 'Never'], 0, 'With a single one, it is clear where the result comes from.', fnFails('E0106', 'fn f(a: &str, b: &str) -> &str {\n    a\n}', 'println!("{}", f("x", "y"));')),
    mc('What does `&\'static str` mean?', ['A text that lives as long as the program', 'A text that can\'t be read', 'A text in capital letters', 'A text with an a'], 0, 'Every text in quotes is one.', gives('hi', 'let t: &\'static str = "hi";\nprintln!("{t}");')),
    mc('Does `fn trim_it(text: &str) -> &str { text.trim() }` need an `\'a`?', ['No, there is only one reference', 'Yes, two of them', 'Yes, but only at the result', 'It isn\'t allowed at all'], 0, 'Rust fills it in by itself.', fnGives('[a]', 'fn trim_it(text: &str) -> &str {\n    text.trim()\n}', 'println!("[{}]", trim_it(" a "));')),
    mc('What is wrong here?\n```\nlet r;\n{\n    let n = 5;\n    r = &n;\n}\nprintln!("{r}");\n```', ['n ends before r is used', 'r has no type', 'n must be mut', 'Nothing'], 0, 'Rust says "`n` does not live long enough".', fails('E0597', 'let r;\n{\n    let n = 5;\n    r = &n;\n}\nprintln!("{r}");')),
    mc('What does such a mistake cost in Rust?', ['Nothing, the program isn\'t even compiled', 'A crash at the customer\'s', 'A security hole', 'A slow program'], 0, 'You find it while writing, and not years later.'),
    qShort('With which sign does the name of a lifetime begin?', "'", 'For example `\'a`. You say "tick a".'),
  ],
})
