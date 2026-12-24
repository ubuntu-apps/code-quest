// Ownership and borrowing: What happens in memory. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, example, fails, fnTask, gives, inMain, isTrue, makeTopic, matches, mc, program, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'memory',
  title: 'What happens in memory',
  paragraphs: [
    'You don\'t have to look after memory in Rust. But it helps to know what happens. There are two places for values.',
    '**The stack** is a pile. Each function call puts its variables on top, and takes them off again when it ends. That is extremely fast, but the size of everything must be known beforehand. Numbers, `bool`, `char`, arrays and references live here.',
    '**The heap** is a large store. Here you can ask for as much room as you need, and also for more later. The letters of a `String` live here. On the stack, there are only three numbers for it: **where** the letters are, **how many** there are, and **how much room** was reserved.',
    example(rust`let mut text = String::with_capacity(10);
text.push_str("tea");
println!("{} used, {} reserved", text.len(), text.capacity());`),
    'If the text outgrows its room, Rust asks for a larger place, moves the letters, and gives back the old one. That is why no reference may look at the text while it grows.',
    'Moving a `String` copies only the three numbers on the stack. So it is fast even if the text has a million letters. `clone()` copies all the letters.',
    'At the end of a block, Rust cleans up its values, the last one first. This is called **drop**. You can also do it earlier, with `drop(text);`. That is nothing but a function that takes the value and does nothing with it.',
    'In C, all of this is your job: ask for memory, check whether you got it, never use it too long, give it back exactly once. In Rust, the compiler does the thinking, and you can\'t forget it.',
  ],
  sandboxCode: program(rust`let mut text = String::new();
let mut room = text.capacity();
for _ in 0..40 {
    text.push('x');
    if text.capacity() != room {
        room = text.capacity();
        println!("{} letters, now room for {room}", text.len());
    }
}`),
  sandboxSnippets: [
    snippet('Cleaned up in which order?', rust`struct Toy(&'static str);

// This part shows when a value is cleaned up.
impl Drop for Toy {
    fn drop(&mut self) {
        println!("{} is cleaned up", self.0);
    }
}

fn main() {
    let first = Toy("first");
    let second = Toy("second");
    let third = Toy("third");
    drop(second);
    println!("End of main");
}`),
    snippet('Sizes in bytes', program(rust`println!("i32: {}", size_of::<i32>());
println!("f64: {}", size_of::<f64>());
println!("char: {}", size_of::<char>());
println!("[i32; 100]: {}", size_of::<[i32; 100]>());`)),
    snippet('Used after the drop', program(rust`// Shows an error: the text was given back already.
let text = String::from("tea");
drop(text);
println!("{text}");`)),
  ],
  readMore: BOOK('ch04-01-what-is-ownership', 'The Rust Book: What Is Ownership?'),
  challenges: [
    inMain('easy', 'Used and reserved', {
      prompt: 'Reserve room for `room` letters, put `hello` in, and show how much is used and how much is reserved: `5 of 20`.',
      given: 'let room = 20;',
      add: 'let mut text = String::with_capacity(room);\ntext.push_str("hello");\nprintln!("{} of {}", text.len(), text.capacity());',
      hint: '`String::with_capacity(room)`, and later `text.len()` and `text.capacity()`.',
      shows: '5 of 20',
      again: { swap: [['room = 20', 'room = 64']], shows: '5 of 64' },
    }),
    inMain('easy', 'Dropped too early', {
      prompt: 'The text is given back before it is shown. Put the lines in the right order, so that it shows `tea`, and then `cleaned up`.',
      starter: 'let text = String::from("tea");\ndrop(text);\nprintln!("{text}");\nprintln!("cleaned up");',
      answer: 'let text = String::from("tea");\nprintln!("{text}");\ndrop(text);\nprintln!("cleaned up");',
      hint: '`drop` takes the text for good. So it must come after the last use.',
      shows: 'tea\ncleaned up',
      again: { swap: [['"tea"', '"milk"']], shows: 'milk\ncleaned up' },
      tests: [['The text is still dropped', uses('drop(text);')]],
    }),
    inMain('easy', 'How many bytes?', {
      prompt: 'Letters of our alphabet take one byte, others two to four. Show the letters and the bytes of the word: `4 letters, 5 bytes`.',
      given: 'let word = "café";',
      add: 'println!("{} letters, {} bytes", word.chars().count(), word.len());',
      hint: '`chars().count()` counts letters, and `len()` counts bytes.',
      shows: '4 letters, 5 bytes',
      again: { swap: [['"café"', '"🦀🦀"']], shows: '2 letters, 8 bytes' },
    }),
    fnTask('medium', 'Room for all of it', {
      prompt: 'Write `row(sign: char, times: usize) -> String`, which builds the text with a loop, but reserves exactly the right room beforehand. So it never has to move. `main` shows whether nothing was wasted.',
      write: 'fn row(sign: char, times: usize) -> String {\n    let mut text = String::with_capacity(sign.len_utf8() * times);\n    for _ in 0..times {\n        text.push(sign);\n    }\n    text\n}',
      main: 'let text = row(\'é\', 5);\nprintln!("{text} {}", text.capacity() == text.len());',
      hint: '`sign.len_utf8()` says how many bytes the sign needs. Take it times `times`.',
      shows: 'ééééé true',
      calls: [["row('x', 3)", '"xxx"'], ["row('x', 0)", '""'], ["row('🦀', 7).capacity()", 28]],
    }),
    fnTask('medium', 'Three numbers, or all letters?', {
      prompt: 'Write `same_place(a: &str, b: &str) -> bool`, which says whether two texts are at the same place in memory. You get the place with `a.as_ptr()`, and two of them can be compared. `main` shows that a move keeps the letters where they are, and a clone doesn\'t.',
      write: 'fn same_place(a: &str, b: &str) -> bool {\n    a.as_ptr() == b.as_ptr()\n}',
      main: 'let text = String::from("a long story");\nlet copy = text.clone();\nprintln!("{}", same_place(&text, &copy));\nprintln!("{}", same_place(&text, &text));\nprintln!("{}", same_place(&text, &text[..3]));',
      hint: '`a.as_ptr() == b.as_ptr()`. Looking at an address is harmless. Only following it by hand would be dangerous, and that isn\'t allowed here.',
      shows: 'false\ntrue\ntrue',
      tests: [['The end of a text is at another place', isTrue('{ let t = String::from("abc"); !same_place(&t, &t[1..]) }')], ['The same letters in two texts are two places', isTrue('!same_place(&String::from("ab"), &String::from("ab"))')]],
    }),
    fnTask('medium', 'Empty it, keep the room', {
      prompt: 'Write `reuse(buffer: &mut String, name: &str)`, which empties the lent text and fills it with `Hello, Ana`, without giving back its memory. `clear()` does that.',
      write: 'fn reuse(buffer: &mut String, name: &str) {\n    buffer.clear();\n    buffer.push_str("Hello, ");\n    buffer.push_str(name);\n}',
      main: 'let mut buffer = String::with_capacity(100);\nfor name in ["Ana", "Ben"] {\n    reuse(&mut buffer, name);\n    println!("{buffer} ({} reserved)", buffer.capacity());\n}',
      hint: '`clear()` first, and then `push_str` twice. With `*buffer = format!(…)`, there would be new memory each time.',
      shows: 'Hello, Ana (100 reserved)\nHello, Ben (100 reserved)',
      tests: [after('let mut b = String::with_capacity(50)', '{ b.push_str("old"); reuse(&mut b, "x") }', 'b == "Hello, x" && b.capacity() == 50')],
    }),
    fnTask('hard', 'Count the moves', {
      prompt: 'Write `growths(letters: usize) -> i32`, which pushes that many `x` into a new `String` and counts how often its room (`capacity`) changes. The first time, from 0, counts as well. For 40 letters, that is 4.',
      write: 'fn growths(letters: usize) -> i32 {\n    let mut text = String::new();\n    let mut room = text.capacity();\n    let mut count = 0;\n    for _ in 0..letters {\n        text.push(\'x\');\n        if text.capacity() != room {\n            room = text.capacity();\n            count += 1;\n        }\n    }\n    count\n}',
      main: 'println!("{} {}", growths(40), growths(1000));',
      hint: 'Keep the last room in a variable, and compare it after every `push`. The room doubles each time, so even a long text moves only a few times.',
      shows: '4 8',
      calls: [['growths(0)', 0], ['growths(1)', 1], ['growths(8)', 1], ['growths(9)', 2]],
    }),
    fnTask('hard', 'Only in the block', {
      prompt: 'The first line of the input is a number, and then come that many lines. Write `longest_line(count: usize) -> usize`, which reads them **one at a time** into the same text and gives the length of the longest one in characters. So the program never holds more than one line in memory.',
      write: 'fn longest_line(count: usize) -> usize {\n    let mut line = String::new();\n    let mut best = 0;\n    for _ in 0..count {\n        line.clear();\n        std::io::stdin().read_line(&mut line).unwrap();\n        best = best.max(line.trim_end().chars().count());\n    }\n    best\n}',
      main: 'let mut first = String::new();\nstd::io::stdin().read_line(&mut first).unwrap();\nprintln!("{}", longest_line(first.trim().parse().unwrap()));',
      hint: 'One `String` before the loop. `clear()` it in every round, because `read_line` only adds.',
      input: '3\ntea\nchocolate\nmilk\n',
      shows: '9',
      again: [{ input: '2\n\né\n', shows: '1' }, { input: '1\nabcd\nnot counted\n', shows: '4' }],
    }),
    fnTask('expert', 'Which one is cleaned up first?', {
      prompt: 'Each `Toy` shows its name when it is cleaned up. Change **only** `main`, by adding `drop` or a block, so that the order is `kite`, `ball`, `end`, `robot`. All three toys are made at the beginning, in the same order as now.',
      starter: rust`struct Toy(&'static str);

impl Drop for Toy {
    fn drop(&mut self) {
        println!("{}", self.0);
    }
}

fn main() {
    let ball = Toy("ball");
    let kite = Toy("kite");
    let robot = Toy("robot");
    println!("end");
}`,
      answer: rust`struct Toy(&'static str);

impl Drop for Toy {
    fn drop(&mut self) {
        println!("{}", self.0);
    }
}

fn main() {
    let ball = Toy("ball");
    let kite = Toy("kite");
    let robot = Toy("robot");
    drop(kite);
    drop(ball);
    println!("end");
}`,
      hint: 'Without your help, all three would be cleaned up after `end`, the last one first. `drop(kite);` does it at once.',
      shows: 'kite\nball\nend\nrobot',
      again: { swap: [['Toy("robot")', 'Toy("train")']], shows: 'kite\nball\nend\ntrain' },
      tests: [['All three are made first', matches('Toy\\("ball"\\)[\\s\\S]*Toy\\("kite"\\)[\\s\\S]*let robot')], ['Only main shows end', matches('println!\\("end"\\)')]],
    }),
    fnTask('expert', 'A ring that never grows', {
      prompt: 'Write `remember(store: &mut [i32], next: &mut usize, value: i32)`, which puts the value at place `next` and moves `next` on. After the last place comes the first again, so the oldest value is replaced. Nothing ever has to be reserved. Many devices keep their last measurements like this.',
      write: 'fn remember(store: &mut [i32], next: &mut usize, value: i32) {\n    store[*next] = value;\n    *next = (*next + 1) % store.len();\n}',
      main: 'let mut store = [0; 4];\nlet mut next = 0;\nfor value in 1..=6 {\n    remember(&mut store, &mut next, value * 10);\n}\nprintln!("{store:?}, next: {next}");',
      hint: '`store[*next] = value;`, and then the next place with `% store.len()`. `[0; 4]` is an array with four zeros.',
      shows: '[50, 60, 30, 40], next: 2',
      tests: [after('let mut s = [0; 2]; let mut n = 1', 'remember(&mut s, &mut n, 7)', 's == [0, 7] && n == 0')],
    }),
  ],
  questions: [
    mc('Where do the letters of a `String` live?', ['On the heap', 'On the stack', 'In the file', 'In the processor'], 0, 'There is room for a text whose size isn\'t known beforehand.'),
    mc('What is copied when a `String` moves?', ['Three numbers', 'All letters', 'Nothing at all', 'Half of the letters'], 0, 'The place, the length, and the reserved room.'),
    mc('When is the memory of a `String` given back?', ['When its owner ends', 'Never', 'When you write free', 'Once a minute'], 0, 'Rust writes this into your program for you.'),
    mc('What does `capacity()` say?', ['How much room is reserved', 'How many letters there are', 'How large the computer is', 'How many texts there are'], 0, '`len()` says how much of it is used.', gives('10', 'println!("{}", String::with_capacity(10).capacity());')),
    mc('What does `drop(text);` do?', ['It cleans up the text at once', 'It empties the text, which can still be used', 'It shows the text', 'It copies the text'], 0, 'After that, the text can\'t be used any more.', fails('E0382', 'let t = String::from("a");\ndrop(t);\nprintln!("{t}");')),
    mc('In which order are the variables of a block cleaned up?', ['The last one first', 'The first one first', 'In any order', 'All at the end of the program'], 0, 'Like a pile, from top to bottom.', { code: 'struct T(char);\nimpl Drop for T {\n    fn drop(&mut self) {\n        print!("{}", self.0);\n    }\n}\n\nfn main() {\n    let _a = T(\'a\');\n    let _b = T(\'b\');\n}', output: 'ba' }),
    mc('Why does Rust reserve twice the room when a text outgrows its place?', ['So that it has to move only a few times', 'So that the text looks nicer', 'Because letters need two bytes', 'By mistake'], 0, 'Otherwise it would have to move with nearly every letter.'),
    mc('What does `clone()` cost for a text with a million letters?', ['Copying a million letters', 'Nothing', 'Copying three numbers', 'It isn\'t possible'], 0, 'Lending costs nearly nothing.'),
    qShort('Where do numbers and references of a function live: on the … ? One word.', 'stack', 'It is a pile: what comes last goes first.'),
  ],
})
