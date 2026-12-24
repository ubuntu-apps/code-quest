// Ownership (quest 4, not in the course yet): One owner for each value. From the trial.
import { after, BOOK, example, fnExample, fnFails, fnGives, fnTask, inMain, makeTopic, mc, qShort, rust, fails, gives, snippet, fnProgram, program } from '../_builders.mjs'

export default makeTopic({
  id: 'ownership',
  title: 'One owner for each value',
  paragraphs: [
    'This is the idea that makes Rust special. In languages such as C, the program must give memory back itself, and a mistake with it can crash the program or open the door to attackers. Other languages clean up now and then, which takes time. Rust does neither. It has a simple rule: **every value has exactly one owner**. When the owner ends, the value goes with it.',
    `If you give a \`String\` to another variable, it **moves** there. The old name can't be used any more:\n\n${example('// Shows an error: the text has moved.\nlet a = String::from("tea");\nlet b = a;\nprintln!("{a} {b}");')}`,
    `The same happens when you hand it to a function. Often, though, a function should only **look** at a value. So you **lend** it, with \`&\`:\n\n${fnExample('fn length(text: &String) -> usize {\n    text.len()\n}', 'let word = String::from("chocolate");\nlet n = length(&word);\nprintln!("{word} has {n} letters");')}\n\nAfterwards \`word\` is still yours. A \`&\` value is called a **reference**.`,
    `If the function should change the value, lend it with \`&mut\`. The variable must be \`mut\`, too:\n\n${fnExample('fn shout(text: &mut String) {\n    text.push(\'!\');\n}', 'let mut word = String::from("Stop");\nshout(&mut word);\nprintln!("{word}");')}`,
    'And there is a second rule: at any time, there may be **either** any number of `&`, **or** a single `&mut`. So nobody can change something while somebody else is looking at it. Rust checks all of this before the program runs, so it costs no time at all.',
    'If you really need a second copy, make one with `.clone()`. Simple values such as numbers and `bool` are always copied, so nothing moves there.',
  ],
  sandboxCode: fnProgram('fn describe(name: &str, scores: &Vec<i32>) {\n    println!("{name} has played {} games", scores.len());\n}', 'let mut scores = vec![3, 5];\nscores.push(8);\ndescribe("Ann", &scores);\nprintln!("The last score: {}", scores[scores.len() - 1]);'),
  sandboxSnippets: [
    snippet('A copy', program('let a = String::from("tea");\nlet b = a.clone();\nprintln!("{a} {b}");\nlet n = 5;\nlet m = n;\nprintln!("{n} {m}");')),
    snippet('Looking and changing', program('// Shows an error: first still looks into the list.\nlet mut names = vec!["Ann", "Ben"];\nlet first = &names[0];\nnames.push("Kim");\nprintln!("{first}");')),
  ],
  readMore: BOOK('ch04-01-what-is-ownership', 'The Rust Book: What Is Ownership?'),
  challenges: [
    inMain('easy', 'Two texts', {
      prompt: 'Rust refuses this program, because the text has moved. Make a copy, so that it shows `cat and cat`.',
      starter: 'let a = String::from("cat");\nlet b = a;\nprintln!("{a} and {b}");',
      answer: 'let a = String::from("cat");\nlet b = a.clone();\nprintln!("{a} and {b}");',
      hint: '`.clone()` makes a second one.',
      shows: 'cat and cat',
      again: { swap: [['"cat"', '"dog"']], shows: 'dog and dog' },
    }),
    fnTask('easy', 'Only lend it', {
      prompt: '`show` takes the list away, so it can\'t be used any more afterwards. Change the function and the call, so that the list is only lent.',
      starter: fnProgram('fn show(list: Vec<i32>) {\n    println!("{} numbers", list.len());\n}', 'let numbers = vec![4, 7, 9];\nshow(numbers);\nprintln!("The first is {}", numbers[0]);'),
      answer: fnProgram('fn show(list: &Vec<i32>) {\n    println!("{} numbers", list.len());\n}', 'let numbers = vec![4, 7, 9];\nshow(&numbers);\nprintln!("The first is {}", numbers[0]);'),
      hint: 'Two `&` are missing: one before the type, and one at the call.',
      shows: '3 numbers\nThe first is 4',
      again: { swap: [['vec![4, 7, 9]', 'vec![1]']], shows: '1 numbers\nThe first is 1' },
      tests: [['Without a copy', JSON.stringify({ avoids: 'clone' })]],
    }),
    fnTask('medium', 'Change it for me', {
      prompt: 'Write `add_bonus(points, bonus)`, which adds the bonus to **every** number in a list that belongs to somebody else.',
      write: 'fn add_bonus(points: &mut Vec<i32>, bonus: i32) {\n    for p in points {\n        *p += bonus;\n    }\n}',
      main: 'let mut points = vec![10, 20, 30];\nadd_bonus(&mut points, 5);\nprintln!("{points:?}");',
      hint: 'The parameter is a `&mut Vec<i32>`. In `for p in points`, each `p` is a reference, too: `*p += bonus;`.',
      shows: '[15, 25, 35]',
      tests: [after('let mut v = vec![1, 2]', 'add_bonus(&mut v, -1)', 'v == [0, 1]'), after('let mut v: Vec<i32> = vec![]', 'add_bonus(&mut v, 9)', 'v.is_empty()')],
    }),
    fnTask('medium', 'The longer word', {
      prompt: 'Write `longer(a, b)`, which gets two texts as `&str` and returns the longer one as a new `String`. If they are equally long, return the first.',
      write: 'fn longer(a: &str, b: &str) -> String {\n    if b.len() > a.len() {\n        b.to_string()\n    } else {\n        a.to_string()\n    }\n}',
      main: 'let first = String::from("sun");\nprintln!("{}", longer(&first, "moon"));\nprintln!("{first} is still here");',
      hint: '`a.len()` gives the length, and `a.to_string()` a text of its own.',
      shows: 'moon\nsun is still here',
      calls: [['longer("abc", "xyz")', '"abc"'], ['longer("", "x")', '"x"'], ['longer("four", "two")', '"four"']],
    }),
    fnTask('hard', 'Is there one?', {
      prompt: 'A list may be empty, and then it has no largest number. Other languages often return a made-up value. Rust has `Option` for this: either `Some(value)`, or `None`. Write `largest(list)`, which looks at a `&[i32]` and returns an `Option<i32>`.',
      write: 'fn largest(list: &[i32]) -> Option<i32> {\n    if list.is_empty() {\n        return None;\n    }\n    let mut best = list[0];\n    for &n in list {\n        if n > best {\n            best = n;\n        }\n    }\n    Some(best)\n}',
      main: 'match largest(&[3, 9, 4]) {\n    Some(n) => println!("The largest is {n}"),\n    None => println!("The list is empty"),\n}',
      hint: 'First deal with the empty list: `return None;`. Then begin with `list[0]`, and compare all of them. At the end, wrap the result: `Some(best)`.',
      shows: 'The largest is 9',
      again: { swap: [['&[3, 9, 4]', '&[]']], shows: 'The list is empty' },
      calls: [['largest(&[-5, -2, -9])', 'Some(-2)'], ['largest(&[])', 'None'], ['largest(&[7])', 'Some(7)']],
    }),
    fnTask('expert', 'Handing over', {
      prompt: 'A toy has one owner. Write a struct `Child` with a `name: String` and `toys: Vec<String>`. Write `give(from, to, toy)`, which moves the toy with this name from one child to the other and returns `true`. If the first child doesn\'t have it, nothing changes, and it returns `false`. The toy itself should move, without a copy.',
      write: rust`struct Child {
    name: String,
    toys: Vec<String>,
}

fn give(from: &mut Child, to: &mut Child, toy: &str) -> bool {
    match from.toys.iter().position(|t| t == toy) {
        Some(i) => {
            to.toys.push(from.toys.remove(i));
            true
        }
        None => false,
    }
}`,
      main: rust`let mut ann = Child { name: "Ann".to_string(), toys: vec!["ball".to_string(), "kite".to_string()] };
let mut ben = Child { name: "Ben".to_string(), toys: vec![] };
println!("{}", give(&mut ann, &mut ben, "kite"));
println!("{}", give(&mut ann, &mut ben, "robot"));
println!("{}: {:?}, {}: {:?}", ann.name, ann.toys, ben.name, ben.toys);`,
      hint: '`from.toys.iter().position(|t| t == toy)` gives `Some(i)` or `None`. `remove(i)` takes the text out of the list and gives it to you.',
      shows: 'true\nfalse\nAnn: ["ball"], Ben: ["kite"]',
      tests: [['Without a copy', JSON.stringify({ avoids: 'clone' })], after('let mut a = Child { name: String::new(), toys: vec!["x".to_string(), "x".to_string()] }; let mut b = Child { name: String::new(), toys: vec!["y".to_string()] }', 'give(&mut a, &mut b, "x")', 'a.toys == ["x"] && b.toys == ["y", "x"]')],
    }),
  ],
  questions: [
    mc('How many owners does a value have in Rust?', ['Exactly one', 'As many as you like', 'None', 'Two'], 0, 'When the owner ends, the value is cleaned up. So it happens exactly once.', fnGives('used\nbye', 'struct Toy;\nimpl Drop for Toy {\n    fn drop(&mut self) {\n        println!("bye");\n    }\n}', 'let _toy = Toy;\nprintln!("used");')),
    mc('After `let b = a;` with a String, what about `a`?', ['It can\'t be used any more', 'It is empty', 'It is a copy', 'It is still the owner'], 0, 'The text has moved to `b`.', fails('E0382', 'let a = String::from("x");\nlet b = a;\nprintln!("{a}{b}");')),
    mc('And after `let b = a;` with a whole number?', ['Both can be used', 'Only b can be used', 'Only a can be used', 'It isn\'t compiled'], 0, 'Simple values are copied.', gives('5 5', 'let a = 5;\nlet b = a;\nprintln!("{a} {b}");')),
    mc('What does `&word` mean in a call?', ['The word is only lent', 'A copy is made', 'The word is deleted', 'The word is moved'], 0, 'The function may look at it, and it stays yours.', fnGives('3 tea', 'fn length(text: &str) -> usize {\n    text.len()\n}', 'let word = String::from("tea");\nprintln!("{} {word}", length(&word));')),
    mc('How many `&mut` to the same value may be in use at the same time?', ['One', 'Two', 'Any number', 'None'], 0, 'And while it exists, nobody else may look, either.', fnFails('E0499', 'fn both(a: &mut i32, b: &mut i32) {\n    *a += *b;\n}', 'let mut n = 1;\nboth(&mut n, &mut n);\nprintln!("{n}");')),
    qShort('Which method makes a second copy of a String? Write its name only.', 'clone', '`let b = a.clone();`'),
  ],
})
