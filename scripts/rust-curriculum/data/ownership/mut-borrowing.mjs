// Ownership and borrowing: Lending to change: &mut. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'mut_borrowing',
  title: 'Lending to change: &mut',
  paragraphs: [
    'Sometimes a function should change a value that belongs to somebody else. Then you lend it with `&mut`:',
    fnExample(rust`fn shout(text: &mut String) {
    text.push('!');
}`, rust`let mut word = String::from("Stop");
shout(&mut word);
shout(&mut word);
println!("{word}");`),
    'It has to be said in three places: the variable is `mut`, the parameter is a `&mut String`, and the call says `&mut word`. So whoever reads the call sees at once that `word` may be different afterwards.',
    `For a number, you need the \`*\`, because you want to change the number, not the reference:\n\n${fnExample(rust`fn add_bonus(points: &mut i32) {
    *points += 10;
}`, rust`let mut points = 5;
add_bonus(&mut points);
println!("{points}");`)}`,
    'With methods such as `push`, `push_str` or `clear`, you don\'t need it. Rust follows the reference by itself.',
    'You know this from the very first quest: `read_line(&mut line)` lends your text, and it is filled for you.',
    'When is it better to give back a result instead? If the function works something out, give it back. If something large or long-lived is to be changed a little, `&mut` is the right thing.',
  ],
  sandboxCode: fnProgram(rust`fn collect(coins: &mut i32, found: i32) {
    *coins += found;
    println!("You have {coins} coins");
}`, rust`let mut coins = 0;
collect(&mut coins, 3);
collect(&mut coins, 5);`),
  sandboxSnippets: [
    snippet('The star forgotten', fnProgram(rust`// Shows an error: the reference can't be added to, only the number.
fn add_one(n: &mut i32) {
    n += 1;
}`, rust`let mut n = 1;
add_one(&mut n);`)),
    snippet('Not mut', fnProgram(rust`// Shows an error: word itself isn't mut.
fn shout(text: &mut String) {
    text.push('!');
}`, rust`let word = String::from("Stop");
shout(&mut word);`)),
    snippet('Two at once', fnProgram(rust`fn swap(a: &mut i32, b: &mut i32) {
    (*a, *b) = (*b, *a);
}`, rust`let mut left = 1;
let mut right = 2;
swap(&mut left, &mut right);
println!("{left} {right}");`)),
  ],
  readMore: BOOK('ch04-02-references-and-borrowing', 'The Rust Book: References and Borrowing'),
  challenges: [
    fnTask('easy', 'Louder', {
      prompt: 'Write `louder(text: &mut String)`, which adds three `!` to a lent text.',
      write: 'fn louder(text: &mut String) {\n    text.push_str("!!!");\n}',
      main: 'let mut word = String::from("Goal");\nlouder(&mut word);\nprintln!("{word}");',
      hint: '`text.push_str("!!!");`',
      shows: 'Goal!!!',
      tests: [after('let mut t = String::new()', 'louder(&mut t)', 't == "!!!"'), after('let mut t = String::from("é")', 'louder(&mut t)', 't == "é!!!"')],
    }),
    fnTask('easy', 'One more', {
      prompt: 'Write `add_one(n: &mut i32)`, which makes a lent number greater by 1.',
      write: 'fn add_one(n: &mut i32) {\n    *n += 1;\n}',
      main: 'let mut visitors = 41;\nadd_one(&mut visitors);\nprintln!("{visitors}");',
      hint: 'You want to change the number behind the reference: `*n += 1;`.',
      shows: '42',
      tests: [after('let mut n = -1', 'add_one(&mut n)', 'n == 0'), after('let mut n = 5', '{ add_one(&mut n); add_one(&mut n) }', 'n == 7')],
    }),
    fnTask('easy', 'Three times mut', {
      prompt: '`mut` is missing in two places in `main`. Repair it, so that it shows `tea with milk`.',
      starter: fnProgram('fn add_milk(drink: &mut String) {\n    drink.push_str(" with milk");\n}', 'let drink = String::from("tea");\nadd_milk(&drink);\nprintln!("{drink}");'),
      answer: fnProgram('fn add_milk(drink: &mut String) {\n    drink.push_str(" with milk");\n}', 'let mut drink = String::from("tea");\nadd_milk(&mut drink);\nprintln!("{drink}");'),
      hint: 'Once after `let`, and once after the `&` of the call.',
      shows: 'tea with milk',
      again: { swap: [['"tea"', '"coffee"']], shows: 'coffee with milk' },
    }),
    fnTask('medium', 'Pay with it', {
      prompt: 'Write `pay(purse: &mut i32, price: i32) -> bool`. If there is enough money, take the price out and give back `true`. Otherwise nothing changes, and the answer is `false`.',
      write: 'fn pay(purse: &mut i32, price: i32) -> bool {\n    if *purse < price {\n        return false;\n    }\n    *purse -= price;\n    true\n}',
      main: 'let mut purse = 50;\nprintln!("{} {}", pay(&mut purse, 30), pay(&mut purse, 30));\nprintln!("Left: {purse}");',
      hint: 'Compare with `*purse < price`. The function can both change the purse and give back an answer.',
      shows: 'true false\nLeft: 20',
      tests: [after('let mut p = 10', 'pay(&mut p, 10)', 'p == 0'), after('let mut p = 9', 'pay(&mut p, 10)', 'p == 9')],
    }),
    fnTask('medium', 'Swap them', {
      prompt: 'Write `order(a: &mut i32, b: &mut i32)`, which swaps two numbers if the first is greater. Afterwards, `a` holds the smaller one.',
      write: 'fn order(a: &mut i32, b: &mut i32) {\n    if *a > *b {\n        (*a, *b) = (*b, *a);\n    }\n}',
      main: 'let mut x = 9;\nlet mut y = 4;\norder(&mut x, &mut y);\nprintln!("{x} {y}");',
      hint: '`(*a, *b) = (*b, *a);` swaps the numbers behind the references.',
      shows: '4 9',
      tests: [after('let (mut x, mut y) = (1, 2)', 'order(&mut x, &mut y)', '(x, y) == (1, 2)'), after('let (mut x, mut y) = (3, -3)', 'order(&mut x, &mut y)', '(x, y) == (-3, 3)')],
    }),
    fnTask('medium', 'In capital letters', {
      prompt: 'Write `make_loud(text: &mut String)`, which turns the lent text itself into capital letters. `to_uppercase()` gives you a new text, so put that into the place of the old one.',
      write: 'fn make_loud(text: &mut String) {\n    *text = text.to_uppercase();\n}',
      main: 'let mut sign = String::from("no entry");\nmake_loud(&mut sign);\nprintln!("{sign}");',
      hint: '`*text = …;` puts a whole new text into the place of the old one, which is cleaned up at once.',
      shows: 'NO ENTRY',
      tests: [after('let mut t = String::from("é1")', 'make_loud(&mut t)', 't == "É1"')],
    }),
    fnTask('hard', 'Read into it', {
      prompt: 'Write `next_line(line: &mut String) -> bool`, which reads the next line of the input into the lent text. It must empty the text first, and in the end remove the line break. If nothing more comes, it gives back `false`. (`read_line` gives the number of bytes it read, and 0 means the end.)',
      write: 'fn next_line(line: &mut String) -> bool {\n    line.clear();\n    let size = std::io::stdin().read_line(line).unwrap();\n    *line = line.trim_end().to_string();\n    size > 0\n}',
      main: 'let mut line = String::new();\nwhile next_line(&mut line) {\n    println!("[{line}]");\n}\nprintln!("The end");',
      hint: '`line.clear();` first. `line` is already a `&mut String`, so you can hand it on: `read_line(line)`. Keep the number of bytes for the answer.',
      input: 'one\n\ntwo\n',
      shows: '[one]\n[]\n[two]\nThe end',
      again: { input: 'x\n', shows: '[x]\nThe end' },
    }),
    fnTask('hard', 'A game with lives', {
      prompt: 'Write `play(event: &str, points: &mut i32, lives: &mut i32)`: `coin` gives 10 points, `heart` one life, but never more than 3, and `hit` takes one life, but never below 0. Everything else changes nothing.',
      write: 'fn play(event: &str, points: &mut i32, lives: &mut i32) {\n    match event {\n        "coin" => *points += 10,\n        "heart" => *lives = (*lives + 1).min(3),\n        "hit" => *lives = (*lives - 1).max(0),\n        _ => {}\n    }\n}',
      main: 'let mut points = 0;\nlet mut lives = 3;\nfor event in "coin hit coin wave heart heart".split(\' \') {\n    play(event, &mut points, &mut lives);\n}\nprintln!("{points} points, {lives} lives");',
      hint: 'A `match` whose arms change one of the two. `_ => {}` means "do nothing".',
      shows: '20 points, 3 lives',
      tests: [after('let (mut p, mut l) = (0, 0)', 'play("hit", &mut p, &mut l)', '(p, l) == (0, 0)'), after('let (mut p, mut l) = (5, 2)', 'play("heart", &mut p, &mut l)', '(p, l) == (5, 3)'), after('let (mut p, mut l) = (5, 2)', 'play("coin", &mut p, &mut l)', '(p, l) == (15, 2)')],
    }),
    fnTask('expert', 'Random numbers', {
      prompt: 'A generator of random numbers must remember where it is. Write `roll(seed: &mut u64) -> u64`: put a new seed into the place of the old one, namely the old one times 1103515245 plus 12345, and of that the rest by 2147483648. Then give back the seed divided by 65536, of that the rest by 6, plus 1.',
      write: 'fn roll(seed: &mut u64) -> u64 {\n    *seed = (*seed * 1103515245 + 12345) % 2147483648;\n    *seed / 65536 % 6 + 1\n}',
      main: 'let mut seed = 42;\nfor _ in 0..5 {\n    print!("{} ", roll(&mut seed));\n}\nprintln!();',
      hint: 'In quest 3, `main` had to keep the seed. Now `roll` changes it itself, through the reference.',
      shows: '2 6 6 4 3',
      tests: [after('let mut s = 0', 'roll(&mut s)', 's == 12345'), after('let mut s = 1', 'roll(&mut s)', 's == 1103527590')],
    }),
    fnTask('expert', 'Take the first word', {
      prompt: 'Write `take_word(text: &mut String) -> String`, which takes the first word out of the lent text and gives it back. The text loses the word, and the space after it. If there is only one word left, the text is empty afterwards.',
      write: 'fn take_word(text: &mut String) -> String {\n    let end = text.find(\' \').unwrap_or(text.len());\n    let word = text[..end].to_string();\n    *text = text[end..].trim_start().to_string();\n    word\n}',
      main: 'let mut text = String::from("walk 3 north");\nlet command = take_word(&mut text);\nprintln!("[{command}] [{text}]");\nwhile !text.is_empty() {\n    println!("{}", take_word(&mut text));\n}',
      hint: '`text.find(\' \').unwrap_or(text.len())` gives the place of the first space, or the end if there is none. Make both parts, and put the rest into the place of the old text.',
      shows: '[walk] [3 north]\n3\nnorth',
      tests: [after('let mut t = String::from("a b"); let w', 'w = take_word(&mut t)', 'w == "a" && t == "b"'), after('let mut t = String::from("é"); let w', 'w = take_word(&mut t)', 'w == "é" && t.is_empty()')],
    }),
  ],
  questions: [
    mc('What does `&mut word` mean?', ['The word is lent and may be changed', 'The word moves', 'A copy that may be changed', 'The word is only looked at'], 0, 'After that, it is still yours, but perhaps different.', fnGives('ab', 'fn f(t: &mut String) {\n    t.push(\'b\');\n}', 'let mut w = String::from("a");\nf(&mut w);\nprintln!("{w}");')),
    mc('`n` is a `&mut i32`. How do you add 1 to the number?', ['*n += 1;', 'n += 1;', '&n += 1;', 'mut n += 1;'], 0, 'The `*` goes from the reference to the number.', fnFails('E0368', 'fn f(n: &mut i32) {\n    n += 1;\n}', 'let mut x = 1;\nf(&mut x);')),
    mc('What is missing in `let w = String::new(); f(&mut w);`?', ['let must be let mut', 'The & is wrong', 'A clone', 'Nothing'], 0, 'Only what is `mut` may be lent with `&mut`.', fnFails('E0596', 'fn f(t: &mut String) {\n    t.push(\'b\');\n}', 'let w = String::new();\nf(&mut w);')),
    mc('What does this show?\n```\nfn f(n: &mut i32) {\n    *n *= 2;\n}\n\nfn main() {\n    let mut a = 3;\n    f(&mut a);\n    f(&mut a);\n    println!("{a}");\n}\n```', ['12', '3', '6', '9'], 0, 'It is doubled twice.', fnGives('12', 'fn f(n: &mut i32) {\n    *n *= 2;\n}', 'let mut a = 3;\nf(&mut a);\nf(&mut a);\nprintln!("{a}");')),
    mc('What does this show?\n```\nfn f(mut n: i32) {\n    n *= 2;\n}\n\nfn main() {\n    let a = 3;\n    f(a);\n    println!("{a}");\n}\n```', ['3', '6', '0', 'An error'], 0, 'Without a reference, the function changes only its own copy.', fnGives('3', 'fn f(mut n: i32) {\n    n *= 2;\n}', 'let a = 3;\nf(a);\nprintln!("{a}");')),
    mc('Why does `read_line` want a `&mut`?', ['Because it writes into your text', 'Because it deletes the input', 'Because it is slow', 'Because it makes a copy'], 0, 'It adds the line to the text that you lend it.'),
    mc('How can you see in a call that a value may be changed?', ['There is a &mut', 'You can\'t see it', 'There is a !', 'The name is written large'], 0, 'In many other languages, you would have to look into the function.'),
    mc('What does `*text = String::new();` do, if `text` is a `&mut String`?', ['It puts an empty text into the place of the old one', 'It only changes the reference', 'It adds nothing', 'It isn\'t allowed'], 0, 'The old text is cleaned up at once.', fnGives('[]', 'fn f(text: &mut String) {\n    *text = String::new();\n}', 'let mut w = String::from("old");\nf(&mut w);\nprintln!("[{w}]");')),
    qShort('A parameter for a `String` that the function may change: which type does it have?', '&mut String', 'And the call says `&mut word`.'),
  ],
})
