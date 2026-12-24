// Ownership and borrowing: The rules of lending. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, BOOK, example, fails, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'borrow_rules',
  title: 'The rules of lending',
  paragraphs: [
    'Now both kinds of lending meet, and there is one rule for them. At any time, a value may have **either** any number of `&`, **or** a single `&mut`. Never both.',
    'Think of a page on a notice board. Many people may read it at the same time. But while somebody is rewriting it, nobody else should be reading, let alone writing.',
    example(rust`// Shows an error: first still looks at the text while it is changed.
let mut text = String::from("tea");
let first = &text;
text.push('!');
println!("{first}");`),
    'Why does it matter? When a text grows, it may have to move to another place in memory. Then `first` would look at memory that is no longer in use. In C, that goes unnoticed, and shows wrong values, or worse. Rust finds it before the program runs.',
    `The rule only counts as long as a reference is still **used**. After its last use, it is over:\n\n${example(rust`let mut text = String::from("tea");
let first = &text;
println!("{first}");
text.push('!');
println!("{text}");`)}`,
    'So the usual repair is to change the order: finish looking first, then change. The second way is to take only what you need, such as a number or a clone, instead of a reference.',
    'The message says it in three lines: where the first reference was made, where the second one collides with it, and where the first one is used later. Read all three.',
    'Giving a value away while it is lent isn\'t allowed, either: nobody should be left looking at something that has moved.',
  ],
  sandboxCode: program(rust`let mut score = 10;
let look = &score;
println!("Before: {look}");
let change = &mut score;
*change += 5;
println!("After: {score}");`),
  sandboxSnippets: [
    snippet('Two &mut', program(rust`// Shows an error: only one &mut at a time.
let mut n = 1;
let a = &mut n;
let b = &mut n;
*a += 1;
*b += 1;`)),
    snippet('One after the other', program(rust`let mut n = 1;
let a = &mut n;
*a += 1;
let b = &mut n;
*b += 1;
println!("{n}");`)),
    snippet('Moved while lent', program(rust`// Shows an error: the text moves while look still needs it.
let text = String::from("tea");
let look = &text;
let other = text;
println!("{look} {other}");`)),
  ],
  readMore: BOOK('ch04-02-references-and-borrowing', 'The Rust Book: References and Borrowing'),
  challenges: [
    inMain('easy', 'Look first, then change', {
      prompt: 'Rust refuses this, because `look` is still used after the change. Change the **order**, so that it shows `Before: 10`, and then `After: 15`.',
      starter: 'let mut score = 10;\nlet look = &score;\nscore += 5;\nprintln!("Before: {look}");\nprintln!("After: {score}");',
      answer: 'let mut score = 10;\nlet look = &score;\nprintln!("Before: {look}");\nscore += 5;\nprintln!("After: {score}");',
      hint: 'Show `look` before anything is added.',
      shows: 'Before: 10\nAfter: 15',
      again: { swap: [['score = 10', 'score = 1']], shows: 'Before: 1\nAfter: 6' },
      tests: [['Still looks through a reference', matches('let\\s+look\\s*=\\s*&\\s*score')]],
    }),
    inMain('easy', 'Only one at a time', {
      prompt: 'Two `&mut` at the same time aren\'t allowed. Change the order, so that `a` is finished before `b` begins. It should show `tea with milk and sugar`.',
      starter: 'let mut drink = String::from("tea");\nlet a = &mut drink;\nlet b = &mut drink;\na.push_str(" with milk");\nb.push_str(" and sugar");\nprintln!("{drink}");',
      answer: 'let mut drink = String::from("tea");\nlet a = &mut drink;\na.push_str(" with milk");\nlet b = &mut drink;\nb.push_str(" and sugar");\nprintln!("{drink}");',
      hint: 'Move the line that makes `b` below the line that uses `a`.',
      shows: 'tea with milk and sugar',
      again: { swap: [['"tea"', '"coffee"']], shows: 'coffee with milk and sugar' },
    }),
    inMain('easy', 'Keep only the number', {
      prompt: 'You want to know the length **before** the change, and show it at the end. Make `before` a number instead of a reference, so that it shows `3 -> 5`.',
      starter: 'let mut word = String::from("sun");\nlet before = &word;\nword.push_str("ny");\nprintln!("{} -> {}", before.len(), word.len());',
      answer: 'let mut word = String::from("sun");\nlet before = word.len();\nword.push_str("ny");\nprintln!("{} -> {}", before, word.len());',
      hint: '`let before = word.len();` keeps a number, which doesn\'t look at the text any more.',
      shows: '3 -> 5',
      again: { swap: [['"sun"', '"r"']], shows: '1 -> 3' },
      tests: [['Without a copy of the text', avoids('clone')]],
    }),
    fnTask('medium', 'Twice the same', {
      prompt: '`add` wants a `&mut` and a `&`. Both can\'t be the same variable. Change the **call**, so that the text is added to itself, and it shows `haha`.',
      starter: fnProgram('fn add(target: &mut String, more: &str) {\n    target.push_str(more);\n}', 'let mut laugh = String::from("ha");\nadd(&mut laugh, &laugh);\nprintln!("{laugh}");'),
      answer: fnProgram('fn add(target: &mut String, more: &str) {\n    target.push_str(more);\n}', 'let mut laugh = String::from("ha");\nlet copy = laugh.clone();\nadd(&mut laugh, &copy);\nprintln!("{laugh}");'),
      hint: 'Here a copy is really needed. Make it before the call, and lend the copy.',
      shows: 'haha',
      again: { swap: [['"ha"', '"ho"']], shows: 'hoho' },
      tests: [['Leaves the function as it is', uses('target.push_str(more);')]],
    }),
    inMain('medium', 'Changed while looping', {
      prompt: 'The loop looks at `text`, and at the same time the text should grow. Collect the new letters in a second text, and add them after the loop, so that it shows `abcABC`.',
      starter: 'let mut text = String::from("abc");\nfor letter in text.chars() {\n    text.push(letter.to_ascii_uppercase());\n}\nprintln!("{text}");',
      answer: 'let mut text = String::from("abc");\nlet mut more = String::new();\nfor letter in text.chars() {\n    more.push(letter.to_ascii_uppercase());\n}\ntext.push_str(&more);\nprintln!("{text}");',
      hint: 'The loop would never end if the text grew with each round. So push into `more`, and after the loop `text.push_str(&more);`.',
      shows: 'abcABC',
      again: { swap: [['"abc"', '"x"']], shows: 'xX' },
    }),
    fnTask('medium', 'Longest so far', {
      prompt: 'Write `keep_longer(best: &mut String, word: &str)`, which puts `word` into the place of `best` if it has more characters.',
      write: 'fn keep_longer(best: &mut String, word: &str) {\n    if word.chars().count() > best.chars().count() {\n        *best = word.to_string();\n    }\n}',
      main: 'let mut best = String::new();\nfor word in "we all love chocolate ice cream".split(\' \') {\n    keep_longer(&mut best, word);\n}\nprintln!("{best}");',
      hint: 'Looking at `best` is over when the comparison is done. Then you can replace it: `*best = word.to_string();`.',
      shows: 'chocolate',
      tests: [after('let mut b = String::from("abc")', 'keep_longer(&mut b, "xyz")', 'b == "abc"'), after('let mut b = String::from("é")', 'keep_longer(&mut b, "ab")', 'b == "ab"')],
    }),
    inMain('hard', 'The first word is in the way', {
      prompt: '`first` looks into `text`, so the text can\'t be emptied yet. `first` is needed after that, though. Repair it, so that it shows `First word: good, rest: 0 characters`.',
      starter: 'let mut text = String::from("good morning");\nlet first = &text[..4];\ntext.clear();\nprintln!("First word: {first}, rest: {} characters", text.len());',
      answer: 'let mut text = String::from("good morning");\nlet first = text[..4].to_string();\ntext.clear();\nprintln!("First word: {first}, rest: {} characters", text.len());',
      hint: 'Make a text of its own out of the piece: `text[..4].to_string()`. A piece that only looks would look at nothing after `clear()`.',
      shows: 'First word: good, rest: 0 characters',
      again: { swap: [['"good morning"', '"nice evening"']], shows: 'First word: nice, rest: 0 characters' },
      tests: [['The text is still emptied', uses('text.clear();')]],
    }),
    fnTask('hard', 'From one to the other', {
      prompt: 'Write `pour(from: &mut i32, to: &mut i32, room: i32)`. As much as possible goes from one glass into the other, but `to` must not hold more than `room`.',
      write: 'fn pour(from: &mut i32, to: &mut i32, room: i32) {\n    let amount = (*from).min(room - *to);\n    *from -= amount;\n    *to += amount;\n}',
      main: 'let mut jug = 80;\nlet mut glass = 5;\npour(&mut jug, &mut glass, 30);\nprintln!("{jug} {glass}");',
      hint: 'Work out the amount first: the smaller one of what is there and of what still fits. Two `&mut` are fine here, because they lend two **different** variables.',
      shows: '55 30',
      tests: [after('let (mut a, mut b) = (10, 0)', 'pour(&mut a, &mut b, 30)', '(a, b) == (0, 10)'), after('let (mut a, mut b) = (10, 30)', 'pour(&mut a, &mut b, 30)', '(a, b) == (10, 30)')],
    }),
    fnTask('expert', 'Undo', {
      prompt: 'Write `type_text(text: &mut String, undo: &mut String, more: &str)`, which keeps the old text in `undo` and then adds `more`. And `take_back(text: &mut String, undo: &mut String)`, which swaps the two, so that a second call brings everything back.',
      write: 'fn type_text(text: &mut String, undo: &mut String, more: &str) {\n    *undo = text.clone();\n    text.push_str(more);\n}\n\nfn take_back(text: &mut String, undo: &mut String) {\n    std::mem::swap(text, undo);\n}',
      main: 'let mut text = String::from("I like tea");\nlet mut undo = String::new();\ntype_text(&mut text, &mut undo, " and cake");\nprintln!("{text}");\ntake_back(&mut text, &mut undo);\nprintln!("{text}");\ntake_back(&mut text, &mut undo);\nprintln!("{text}");',
      hint: '`std::mem::swap(text, undo);` swaps what stands behind two `&mut`, without copying any letters.',
      shows: 'I like tea and cake\nI like tea\nI like tea and cake',
      tests: [after('let (mut t, mut u) = (String::from("a"), String::from("zzz"))', 'type_text(&mut t, &mut u, "b")', 't == "ab" && u == "a"'), after('let (mut t, mut u) = (String::from("a"), String::from("b"))', 'take_back(&mut t, &mut u)', 't == "b" && u == "a"')],
    }),
    fnTask('expert', 'What the borrow checker sees', {
      prompt: 'There are three mistakes in `main`, and all break the rules of lending. Repair them by changing the order or the kind of lending, **without** any `clone` or `to_string`. It should show `Ana!`, `4` and `Ana! Li`.',
      starter: fnProgram('fn size(text: &str) -> usize {\n    text.len()\n}', 'let mut name = String::from("Ana");\nlet look = &name;\nname.push(\'!\');\nprintln!("{look}");\nlet change = &mut name;\nprintln!("{}", size(&name));\nchange.push_str(" Li");\nlet owner = name;\nprintln!("{name}");'),
      answer: fnProgram('fn size(text: &str) -> usize {\n    text.len()\n}', 'let mut name = String::from("Ana");\nname.push(\'!\');\nlet look = &name;\nprintln!("{look}");\nprintln!("{}", size(&name));\nlet change = &mut name;\nchange.push_str(" Li");\nlet owner = name;\nprintln!("{owner}");'),
      hint: 'Repair one after the other: `look` begins after the `!` is added, `change` begins after the size is shown, and in the end, ask the new owner.',
      shows: 'Ana!\n4\nAna! Li',
      again: { swap: [['"Ana"', '"Bo"']], shows: 'Bo!\n3\nBo! Li' },
      tests: [['Without clone or to_string', matches('^(?![\\s\\S]*(clone|to_string|to_owned)\\()')]],
    }),
  ],
  questions: [
    mc('What may exist for a value at the same time?', ['Many & or a single &mut', 'Many & and many &mut', 'One & and one &mut', 'Only a single &'], 0, 'Many may read, or one may write.'),
    mc('What is wrong here?\n```\nlet mut t = String::from("a");\nlet r = &t;\nt.push(\'b\');\nprintln!("{r}");\n```', ['t is changed while r is still needed', 'push needs two values', 'r must be mut', 'Nothing'], 0, 'After the change, `r` might look at memory that is no longer in use.', fails('E0502', 'let mut t = String::from("a");\nlet r = &t;\nt.push(\'b\');\nprintln!("{r}");')),
    mc('And here?\n```\nlet mut t = String::from("a");\nlet r = &t;\nprintln!("{r}");\nt.push(\'b\');\n```', ['Nothing, r is no longer needed', 't is changed while r exists', 'println! takes t away', 'r must be mut'], 0, 'A reference is over after its last use.', gives('a', 'let mut t = String::from("a");\nlet r = &t;\nprintln!("{r}");\nt.push(\'b\');')),
    mc('Which mistake from C does this rule prevent?', ['Using memory that has already been given back', 'Forgetting a semicolon', 'Too many functions', 'Wrong results in sums'], 0, 'That is one of the most frequent causes of security holes.'),
    mc('How many `&mut` to the same number may be in use at once?', ['One', 'Two', 'Any number', 'None'], 0, 'So nobody is surprised by a change.', fails('E0499', 'let mut n = 1;\nlet a = &mut n;\nlet b = &mut n;\n*a += 1;\n*b += 1;')),
    mc('What often helps against the message "already borrowed"?', ['Changing the order of the lines', 'Restarting the program', 'Making every variable mut', 'Renaming the variables'], 0, 'First finish looking, then change.'),
    mc('Is this allowed: `swap(&mut a, &mut b)`, with two different variables?', ['Yes', 'No, there may be only one &mut in the program', 'Only for numbers', 'Only if a and b are the same'], 0, 'The rule counts for each value by itself.', fnGives('2 1', 'fn swap(a: &mut i32, b: &mut i32) {\n    (*a, *b) = (*b, *a);\n}', 'let mut a = 1;\nlet mut b = 2;\nswap(&mut a, &mut b);\nprintln!("{a} {b}");')),
    mc('`let n = t.len();`, and after that `t.push(\'x\');`. Is that a problem, if `n` is used later?', ['No, n is only a number', 'Yes, n still looks at t', 'Yes, n becomes wrong and Rust stops', 'Only for long texts'], 0, 'The number was copied, and has nothing to do with the text any more.', gives('1 2', 'let mut t = String::from("a");\nlet n = t.len();\nt.push(\'x\');\nprintln!("{n} {}", t.len());')),
    qShort('How many `&mut` to one value may there be at the same time? Write the number.', '1', 'And while it is in use, no `&` either.'),
  ],
})
