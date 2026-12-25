// Ownership and borrowing: Lending with &. Lesson, Try-it snippets, challenges and quiz.
import { avoids, BOOK, example, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'borrowing',
  title: 'Lending with &',
  paragraphs: [
    'Most functions only want to look at a value. They needn\'t own it. So you **lend** it, with a `&`:',
    fnExample(rust`fn length(text: &String) -> usize {
    text.chars().count()
}`, rust`let word = String::from("chocolate");
let n = length(&word);
println!("{word} has {n} letters");`),
    'The `&` stands in two places: before the type (`&String` means "a lent `String`"), and at the call (`&word` means "I lend it to you"). After the call, `word` is still yours.',
    'Such a lent value is called a **reference**. It says where the value is, but it doesn\'t own it. When the reference ends, nothing is cleaned up.',
    'For text, `&str` is the better type for a parameter. `&word` fits there as well, and so does text in quotes. That is why you have written `&str` all along.',
    `You may lend a value as often as you like at the same time, as long as everybody only looks:\n\n${example(rust`let word = String::from("tea");
let a = &word;
let b = &word;
println!("{a} {b} {word}");`)}`,
    'Through a `&`, nothing can be changed. Rust refuses that. So whoever lends something can be sure that it comes back as it was.',
    'If you need the value itself, write a `*` before the reference: `*n + 1`. Often you needn\'t, because Rust does it for you, for example in `println!`.',
  ],
  sandboxCode: fnProgram(rust`fn describe(name: &str, age: &i32) {
    println!("{name} is {age} years old");
}`, rust`let name = String::from("Ana");
let age = 12;
describe(&name, &age);
println!("{name} is still here");`),
  sandboxSnippets: [
    snippet('Look, but don\'t touch', fnProgram(rust`// Shows an error: a lent text can't be changed this way.
fn shout(text: &String) {
    text.push('!');
}`, rust`let word = String::from("Stop");
shout(&word);`)),
    snippet('Two look at once', program(rust`let price = 40;
let a = &price;
let b = &price;
println!("{}", *a + *b);`)),
    snippet('The & forgotten', fnProgram(rust`// Shows an error: the function wants to borrow the text.
fn show(text: &str) {
    println!("{text}");
}`, rust`let word = String::from("tea");
show(word);`)),
  ],
  readMore: BOOK('ch04-02-references-and-borrowing', 'The Rust Book: References and Borrowing'),
  challenges: [
    fnTask('easy', 'Only lend it', {
      prompt: '`show` takes the text away, so the last line fails. Lend it instead: change the function **and** the call.',
      starter: fnProgram('fn show(text: String) {\n    println!("[{text}]");\n}', 'let word = String::from("tea");\nshow(word);\nprintln!("{word} is still here");'),
      answer: fnProgram('fn show(text: &str) {\n    println!("[{text}]");\n}', 'let word = String::from("tea");\nshow(&word);\nprintln!("{word} is still here");'),
      hint: 'The type becomes `&str` or `&String`, and the call `show(&word);`.',
      shows: '[tea]\ntea is still here',
      again: { swap: [['"tea"', '"milk"']], shows: '[milk]\nmilk is still here' },
      tests: [['Without a copy', avoids('clone')]],
    }),
    fnTask('easy', 'Count the letters', {
      prompt: 'Write `letters(word: &String) -> usize`, which counts the characters of a lent text.',
      write: 'fn letters(word: &String) -> usize {\n    word.chars().count()\n}',
      main: 'let word = String::from("café");\nprintln!("{word}: {}", letters(&word));',
      hint: '`word.chars().count()` works through the reference just the same.',
      shows: 'café: 4',
      calls: [['letters(&String::from("hello"))', 5], ['letters(&String::new())', 0]],
    }),
    inMain('easy', 'Two references', {
      prompt: 'Make two references to `word`, `a` and `b`, and show all three: `sun sun sun`.',
      given: 'let word = String::from("sun");',
      add: 'let a = &word;\nlet b = &word;\nprintln!("{a} {b} {word}");',
      hint: '`let a = &word;`, and the same for `b`.',
      shows: 'sun sun sun',
      again: { swap: [['"sun"', '"sea"']], shows: 'sea sea sea' },
      tests: [['Lends the text twice', matches('&\\s*word[\\s\\S]*&\\s*word')], ['Without a copy', avoids('clone')]],
    }),
    fnTask('medium', 'The larger price', {
      prompt: 'Write `larger(a: &i32, b: &i32) -> i32`, which looks at two lent numbers and gives back the larger one as a number of its own.',
      write: 'fn larger(a: &i32, b: &i32) -> i32 {\n    if a > b { *a } else { *b }\n}',
      main: 'let tea = 25;\nlet cake = 32;\nprintln!("{}", larger(&tea, &cake));',
      hint: 'You can compare the references directly. But the result is an `i32`, not a `&i32`, so write `*a` or `*b`.',
      shows: '32',
      calls: [['larger(&9, &3)', 9], ['larger(&-5, &-5)', -5]],
    }),
    fnTask('medium', 'Ends with the same letter', {
      prompt: 'Write `rhymes(a: &str, b: &str) -> bool`: true if the last two characters of both words are the same. All words have at least two characters, from a to z only.',
      write: 'fn rhymes(a: &str, b: &str) -> bool {\n    a[a.len() - 2..] == b[b.len() - 2..]\n}',
      main: 'let first = String::from("house");\nlet second = String::from("mouse");\nprintln!("{}", rhymes(&first, &second));\nprintln!("{first}, {second}");',
      hint: '`a[a.len() - 2..]` is the end of the text.',
      shows: 'true\nhouse, mouse',
      calls: [['rhymes("tea", "sea")', true], ['rhymes("tea", "tee")', false], ['rhymes("at", "cat")', true]],
    }),
    fnTask('medium', 'Too many copies', {
      prompt: 'This works, but makes a copy for every call. Lend the text instead, and remove every `clone`.',
      starter: fnProgram('fn first(text: String) -> char {\n    text.chars().nth(0).unwrap()\n}\n\nfn size(text: String) -> usize {\n    text.len()\n}', 'let word = String::from("Rust");\nprintln!("{} {} {}", first(word.clone()), size(word.clone()), word);'),
      answer: fnProgram('fn first(text: &str) -> char {\n    text.chars().nth(0).unwrap()\n}\n\nfn size(text: &str) -> usize {\n    text.len()\n}', 'let word = String::from("Rust");\nprintln!("{} {} {}", first(&word), size(&word), word);'),
      hint: 'Both functions take a `&str`, and both calls get `&word`.',
      shows: 'R 4 Rust',
      again: { swap: [['"Rust"', '"Tea"']], shows: 'T 3 Tea' },
      tests: [['No clone is left', avoids('clone')]],
    }),
    fnTask('hard', 'How many are the same?', {
      prompt: 'Write `same_places(a: &str, b: &str) -> i32`, which counts at how many places both words have the same letter: `house` and `mouse` have 4. The words may have different lengths.',
      write: 'fn same_places(a: &str, b: &str) -> i32 {\n    let mut count = 0;\n    for (x, y) in a.chars().zip(b.chars()) {\n        if x == y {\n            count += 1;\n        }\n    }\n    count\n}',
      main: 'let a = String::from("house");\nlet b = String::from("mouse");\nprintln!("{a} and {b}: {}", same_places(&a, &b));',
      hint: '`a.chars().zip(b.chars())` goes through both at once, and stops with the shorter one: `for (x, y) in …`.',
      shows: 'house and mouse: 4',
      calls: [['same_places("tea", "team")', 3], ['same_places("ab", "ba")', 0], ['same_places("", "x")', 0]],
    }),
    fnTask('hard', 'The same letters?', {
      prompt: 'Write `is_anagram(a: &str, b: &str) -> bool`: true if both words have the same letters, each the same number of times, such as `listen` and `silent`. Both have only small letters.',
      write: 'fn is_anagram(a: &str, b: &str) -> bool {\n    for letter in \'a\'..=\'z\' {\n        if a.matches(letter).count() != b.matches(letter).count() {\n            return false;\n        }\n    }\n    true\n}',
      main: 'let a = String::from("listen");\nlet b = String::from("silent");\nprintln!("{}", is_anagram(&a, &b));',
      hint: 'You can loop over letters: `for letter in \'a\'..=\'z\'`. `a.matches(letter).count()` says how often it is in the text.',
      shows: 'true',
      calls: [['is_anagram("aab", "abb")', false], ['is_anagram("tea", "eat")', true], ['is_anagram("tea", "team")', false], ['is_anagram("", "")', true]],
    }),
    fnTask('expert', 'Is it in there?', {
      prompt: 'Write `position(text: &str, wanted: &str) -> i32`, which gives the place where `wanted` begins in the text, counted from 0, or -1 if it isn\'t there. Don\'t use `find` or `contains`. Both have only letters from a to z, and `wanted` isn\'t empty.',
      write: 'fn position(text: &str, wanted: &str) -> i32 {\n    for start in 0..text.len() {\n        if text[start..].starts_with(wanted) {\n            return start as i32;\n        }\n    }\n    -1\n}',
      main: 'let text = String::from("chocolate");\nprintln!("{} {}", position(&text, "late"), position(&text, "tea"));',
      hint: 'Try every start: does the rest of the text, `text[start..]`, begin with `wanted`? There is `starts_with` for that.',
      shows: '5 -1',
      calls: [['position("banana", "an")', 1], ['position("abc", "abcd")', -1], ['position("abc", "c")', 2], ['position("", "a")', -1]],
      tests: [['Works without find and contains', matches('^(?![\\s\\S]*\\.(find|contains)\\()')]],
    }),
    fnTask('expert', 'A summary of a text', {
      prompt: 'Write `summary(text: &str) -> (usize, usize, char)`: the number of words, the length of the longest word, and the most common letter. The text has small letters and spaces, and at least one letter. If two letters are equally common, take the one that comes first in the alphabet.',
      write: 'fn summary(text: &str) -> (usize, usize, char) {\n    let mut words = 0;\n    let mut longest = 0;\n    for word in text.split_whitespace() {\n        words += 1;\n        longest = longest.max(word.len());\n    }\n    let mut best = \'a\';\n    let mut most = 0;\n    for letter in \'a\'..=\'z\' {\n        let count = text.matches(letter).count();\n        if count > most {\n            most = count;\n            best = letter;\n        }\n    }\n    (words, longest, best)\n}',
      main: 'let text = String::from("she sells sea shells");\nprintln!("{:?}", summary(&text));\nprintln!("{text}");',
      hint: 'One loop over the words, and one over the letters from `\'a\'` to `\'z\'`. The same reference can be used for both.',
      shows: '(4, 6, \'s\')\nshe sells sea shells',
      calls: [['summary("b a")', "(2, 1, 'a')"], ['summary("  zoo  ")', "(1, 3, 'o')"]],
    }),
  ],
  questions: [
    mc('What does `&word` mean in a call?', ['The word is only lent', 'A copy is made', 'The word moves', 'The word is deleted'], 0, 'Afterwards, it is still yours.', fnGives('3 tea', 'fn length(text: &str) -> usize {\n    text.len()\n}', 'let word = String::from("tea");\nprintln!("{} {word}", length(&word));')),
    mc('What is a reference?', ['Something that says where a value is, without owning it', 'A copy of a value', 'A new name for a function', 'A comment'], 0, 'When it ends, the value stays.'),
    mc('Can a function change a `String` that it gets as `&String`?', ['No', 'Yes', 'Only by adding to it', 'Only if it is short'], 0, 'With `&`, you may only look.', fnFails('E0596', 'fn f(t: &String) {\n    t.push(\'x\');\n}', 'let w = String::from("a");\nf(&w);')),
    mc('How many `&` references to the same value may there be at once?', ['Any number', 'One', 'Two', 'None'], 0, 'Looking disturbs nobody.', gives('1 1 1', 'let n = 1;\nlet a = &n;\nlet b = &n;\nprintln!("{a} {b} {n}");')),
    mc('Why is `&str` better than `&String` for a parameter?', ['It also takes text in quotes', 'It is faster to type', 'It can be changed', 'It owns the text'], 0, 'A `&String` fits there as well.', fnFails('E0308', 'fn f(t: &String) {\n    println!("{t}");\n}', 'f("tea");')),
    mc('`n` is a `&i32`. What is `*n`?', ['The number itself', 'The number doubled', 'Another reference', 'An error'], 0, 'The `*` follows the reference to the value.', gives('6', 'let x = 5;\nlet n = &x;\nprintln!("{}", *n + 1);')),
    mc('What is cleaned up when a reference ends?', ['Nothing', 'The value it points to', 'All references', 'The function'], 0, 'Only the owner cleans up.'),
    mc('`fn f(t: &str)` is called with `f(word)`, and `word` is a `String`. What does Rust say?', ['The types don\'t match, consider borrowing', 'Nothing', 'The word is too long', 'word isn\'t mut'], 0, 'It even shows you where the `&` belongs.', fnFails('E0308', 'fn f(t: &str) {\n    println!("{t}");\n}', 'let word = String::from("x");\nf(word);')),
    qShort('Which sign lends a value?', '&', '`show(&word);`'),
  ],
})
