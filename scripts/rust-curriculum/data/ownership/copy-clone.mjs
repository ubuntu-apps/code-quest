// Ownership and borrowing: Copies: with and without clone. Lesson, Try-it snippets, challenges and quiz.
import { avoids, BOOK, example, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'copy_clone',
  title: 'Copies: with and without clone',
  paragraphs: [
    'If you really need a second `String`, make one with `.clone()`. Then there are two texts with two owners:',
    example(rust`let a = String::from("tea");
let mut b = a.clone();
b.push('!');
println!("{a} and {b}");`),
    'Numbers, `bool` and `char` are small, and copying them costs nothing. So they never move. They are simply **copied**:',
    example(rust`let a = 5;
let b = a;
println!("{a} and {b}");`),
    'What is the difference? A number fits completely into its variable. A `String` keeps its letters in another place in memory, and the variable only knows where. Copying the variable would give two owners for the same letters. That is what Rust doesn\'t allow.',
    'A `&str` can be copied freely, too. It never owns the letters, it only looks at them. And a tuple is copied if all its parts can be: `(i32, bool)` yes, `(i32, String)` no.',
    '`.clone()` works on everything, but for a long text it takes time and memory. It isn\'t wrong, especially when you begin. But often it is enough to **lend** the text, as you will see in the next lesson.',
    'Inside a call, you see at once what happens: `f(text)` moves, `f(text.clone())` hands over a second one.',
  ],
  sandboxCode: program(rust`let original = String::from("plan A");
let backup = original.clone();
let original = original + " with changes";
println!("{original}");
println!("{backup}");`),
  sandboxSnippets: [
    snippet('Numbers don\'t move', fnProgram(rust`fn show(n: i32) {
    println!("{n}");
}`, rust`let n = 7;
show(n);
show(n);`)),
    snippet('A tuple with a String', program(rust`// Shows an error: the tuple contains a String, so it moves.
let a = (1, String::from("one"));
let b = a;
println!("{:?} {:?}", a, b);`)),
    snippet('A &str is copied', program(rust`let a = "tea";
let b = a;
println!("{a} {b}");`)),
  ],
  readMore: BOOK('ch04-01-what-is-ownership', 'The Rust Book: What Is Ownership?'),
  challenges: [
    inMain('easy', 'Two of them', {
      prompt: 'Rust refuses this, because the text has moved. Make a second text, so that it shows `cat and cat`.',
      starter: 'let a = String::from("cat");\nlet b = a;\nprintln!("{a} and {b}");',
      answer: 'let a = String::from("cat");\nlet b = a.clone();\nprintln!("{a} and {b}");',
      hint: '`a.clone()` makes a second one.',
      shows: 'cat and cat',
      again: { swap: [['"cat"', '"dog"']], shows: 'dog and dog' },
    }),
    inMain('easy', 'Before and after', {
      prompt: 'Keep the text as it is in `before`, add ` and jam` to `text`, and show both, each in its own line.',
      given: 'let mut text = String::from("bread");',
      add: 'let before = text.clone();\ntext.push_str(" and jam");\nprintln!("{before}");\nprintln!("{text}");',
      hint: 'Make the copy first, and change the text after that.',
      shows: 'bread\nbread and jam',
      again: { swap: [['"bread"', '"toast"']], shows: 'toast\ntoast and jam' },
    }),
    fnTask('easy', 'Eat twice', {
      prompt: '`eat` takes the text away. Change `main`, so that the cake can be eaten twice. Leave `eat` as it is.',
      starter: fnProgram('fn eat(food: String) {\n    println!("Mmm, {food}!");\n}', 'let cake = String::from("cake");\neat(cake);\neat(cake);'),
      answer: fnProgram('fn eat(food: String) {\n    println!("Mmm, {food}!");\n}', 'let cake = String::from("cake");\neat(cake.clone());\neat(cake);'),
      hint: 'Hand over a copy the first time. The second time, you can give the cake itself.',
      shows: 'Mmm, cake!\nMmm, cake!',
      again: { swap: [['"cake"', '"pie"']], shows: 'Mmm, pie!\nMmm, pie!' },
      tests: [['Leaves the function as it is', uses('fn eat(food: String)')]],
    }),
    inMain('medium', 'One copy too many', {
      prompt: 'This makes three copies, but not a single one is needed. Remove them all. It should still show `long story` and `long story!`.',
      starter: 'let story = String::from("long story");\nprintln!("{}", story.clone());\nlet mut louder = story.clone();\nlouder.push(\'!\');\nprintln!("{}", louder.clone());',
      answer: 'let story = String::from("long story");\nprintln!("{story}");\nlet mut louder = story;\nlouder.push(\'!\');\nprintln!("{louder}");',
      hint: '`println!` only looks. And after the second line, nobody needs `story` any more, so it may move.',
      shows: 'long story\nlong story!',
      again: { swap: [['"long story"', '"tale"']], shows: 'tale\ntale!' },
      tests: [['No clone is left', avoids('clone')]],
    }),
    fnTask('medium', 'Three siblings', {
      prompt: 'Write `family(surname: String) -> (String, String)`, which gives `Ana` and `Ben` the same surname: `("Ana Li", "Ben Li")`.',
      write: 'fn family(surname: String) -> (String, String) {\n    (format!("Ana {surname}"), format!("Ben {surname}"))\n}',
      main: 'let (first, second) = family(String::from("Li"));\nprintln!("{first} and {second}");',
      hint: '`format!` only looks at `surname`, so you can use it twice without a copy.',
      shows: 'Ana Li and Ben Li',
      calls: [['family("Roy".to_string())', '("Ana Roy".to_string(), "Ben Roy".to_string())']],
    }),
    inMain('medium', 'Swap two texts', {
      prompt: 'Swap the two texts, without a copy, and show `blue red`.',
      given: 'let mut a = String::from("red");\nlet mut b = String::from("blue");',
      add: 'let other = a;\na = b;\nb = other;\nprintln!("{a} {b}");',
      hint: 'With a third variable, each text simply moves: `let other = a;`, then `a = b;`, then `b = other;`. Or use a tuple.',
      shows: 'blue red',
      again: { swap: [['"red"', '"1"'], ['"blue"', '"2"']], shows: '2 1' },
      tests: [['Without a copy', avoids('clone')]],
    }),
    fnTask('hard', 'With an undo', {
      prompt: 'Write `edit(text: String, word: &str) -> (String, String)`, which gives back two texts: the new one with a space and the word at the end, and the old one, so that the change can be undone.',
      write: 'fn edit(text: String, word: &str) -> (String, String) {\n    let new = format!("{text} {word}");\n    (new, text)\n}',
      main: 'let (new, old) = edit(String::from("I like"), "tea");\nprintln!("{new}");\nprintln!("Undone: {old}");',
      hint: 'Build the new text with `format!`, which only looks. Then the old one can still be given back.',
      shows: 'I like tea\nUndone: I like',
      calls: [['edit("a".to_string(), "b")', '("a b".to_string(), "a".to_string())']],
      tests: [['Without a copy', avoids('clone')]],
    }),
    fnTask('hard', 'Again and again', {
      prompt: 'Write `chorus(line: String, times: i32) -> String`, which gives the line several times, each time with a `\\n` at the end, without using `repeat`. For 0, the result is empty.',
      write: 'fn chorus(line: String, times: i32) -> String {\n    let mut song = String::new();\n    for _ in 0..times {\n        song.push_str(&line);\n        song.push(\'\\n\');\n    }\n    song\n}',
      main: 'print!("{}", chorus(String::from("La la la"), 3));',
      hint: '`push_str(&line)` only looks at the line, so no copy is needed in any round.',
      shows: 'La la la\nLa la la\nLa la la',
      calls: [['chorus("a".to_string(), 2)', '"a\\na\\n"'], ['chorus("a".to_string(), 0)', '""']],
      tests: [['Works without repeat', avoids('repeat')], ['Without a copy', avoids('clone')]],
    }),
    fnTask('expert', 'As few copies as possible', {
      prompt: '`store` keeps a text, so it must own one. `main` stores `note` three times. Write the loop so that only **two** copies are made: the last call gets the text itself.',
      starter: fnProgram('fn store(shelf: i32, text: String) {\n    println!("Shelf {shelf}: {text}");\n}', 'let note = String::from("milk");\nlet shelves = 3;\n'),
      answer: fnProgram('fn store(shelf: i32, text: String) {\n    println!("Shelf {shelf}: {text}");\n}', 'let note = String::from("milk");\nlet shelves = 3;\nfor shelf in 1..shelves {\n    store(shelf, note.clone());\n}\nstore(shelves, note);'),
      hint: 'Let the loop go up to the shelf before the last one: `1..shelves`. The last call stands after it.',
      shows: 'Shelf 1: milk\nShelf 2: milk\nShelf 3: milk',
      again: { swap: [['shelves = 3', 'shelves = 1'], ['"milk"', '"eggs"']], shows: 'Shelf 1: eggs' },
      tests: [['The last call gets the text itself', matches('store\\([^()]*,\\s*note\\s*\\)')], ['The others get a copy', matches('note\\.clone\\(\\)')]],
    }),
    fnTask('expert', 'The shorter one twice', {
      prompt: 'Write `balance(a: String, b: String) -> (String, String)`: if one text is shorter, it is doubled (`"ab"` becomes `"abab"`), once. The order stays. If both have the same number of characters, nothing changes.',
      write: 'fn balance(a: String, b: String) -> (String, String) {\n    let (x, y) = (a.chars().count(), b.chars().count());\n    if x < y {\n        (a.repeat(2), b)\n    } else if y < x {\n        (a, b.repeat(2))\n    } else {\n        (a, b)\n    }\n}',
      main: 'let (left, right) = balance(String::from("ab"), String::from("wxyz"));\nprintln!("{left} {right}");',
      hint: 'Work out both lengths first. In each case, one text is new, and the other just moves on.',
      shows: 'abab wxyz',
      calls: [['balance("abc".to_string(), "é".to_string())', '("abc".to_string(), "éé".to_string())'], ['balance("ab".to_string(), "cd".to_string())', '("ab".to_string(), "cd".to_string())']],
      tests: [['Without a clone', avoids('clone')]],
    }),
  ],
  questions: [
    mc('What does `a.clone()` do?', ['It makes a second, independent value', 'It moves a', 'It lends a', 'It deletes a'], 0, 'After that, each can be changed by itself.', gives('a ab', 'let a = String::from("a");\nlet mut b = a.clone();\nb.push(\'b\');\nprintln!("{a} {b}");')),
    mc('After `let b = a;` with an `i32`: which can you use?', ['Both', 'Only b', 'Only a', 'Neither'], 0, 'Numbers are copied.', gives('5 5', 'let a = 5;\nlet b = a;\nprintln!("{a} {b}");')),
    mc('Which of these moves instead of being copied?', ['String', 'i32', 'bool', 'char'], 0, 'Its letters are in another place in memory, and they may have only one owner.'),
    mc('Why isn\'t a `String` copied by itself?', ['A long text would cost time and memory without you noticing', 'It is impossible', 'Texts are secret', 'It would be spelled wrongly'], 0, 'So you must write `clone()`, and everybody can see it.'),
    mc('What happens to `("a", 5)` in `let y = x;`?', ['It is copied, and both can be used', 'It moves', 'It isn\'t compiled', 'Only the 5 is copied'], 0, 'Both a `&str` and a number can be copied.', gives('("a", 5) ("a", 5)', 'let x = ("a", 5);\nlet y = x;\nprintln!("{x:?} {y:?}");')),
    mc('What does this show?\n```\nlet mut a = 1;\nlet b = a;\na = 9;\nprintln!("{a} {b}");\n```', ['9 1', '9 9', '1 1', '1 9'], 0, '`b` is a copy of its own.', gives('9 1', 'let mut a = 1;\nlet b = a;\na = 9;\nprintln!("{a} {b}");')),
    mc('`f` takes a `String`. After which call can you still use `t`?', ['f(t.clone())', 'f(t)', 'After both', 'After neither'], 0, 'Then the function gets the second one.', fnGives('x x', 'fn f(t: String) {\n    print!("{t} ");\n}', 'let t = String::from("x");\nf(t.clone());\nprintln!("{t}");')),
    mc('Is it bad to use `clone()`?', ['No, but often lending is enough', 'Yes, always', 'Yes, it is unsafe', 'No, use it everywhere'], 0, 'It is safe in any case. It only costs a little.'),
    qShort('Which method makes a second `String`? Write its name only.', 'clone', '`let b = a.clone();`'),
  ],
})
