// Ownership and borrowing: One owner for each value. Lesson, Try-it snippets, challenges and quiz.
import { avoids, BOOK, example, fails, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'ownership',
  title: 'One owner for each value',
  paragraphs: [
    'This is the idea that makes Rust special. A program needs memory for its values, and it must give that memory back when they are no longer needed. In C, the programmer does this by hand. Forget it, and memory is lost. Do it twice, or too early, and the program crashes, or attackers get in.',
    'Other languages send a cleaner through the memory now and then, which takes time. Rust does neither. It has one simple rule: **every value has exactly one owner**. When the owner\'s block ends, the value is cleaned up, exactly once.',
    `If you give a \`String\` to another variable, it **moves** there. The new variable is the owner now, and the old name can't be used any more:\n\n${example(rust`// Shows an error: the text has moved to b.
let a = String::from("tea");
let b = a;
println!("{a}");`)}`,
    'Why so strict? If both names owned the same text, both would clean it up at the end. That is one of the worst mistakes in C, and in Rust it can\'t happen.',
    `Handing a \`String\` to a function moves it as well. The function is the new owner, and cleans up when it is done:\n\n${fnExample(rust`fn eat(food: String) {
    println!("{food} is gone");
}`, rust`let cake = String::from("Cake");
eat(cake);
// cake can't be used here any more`)}`,
    'All of this is checked before your program runs. So the safety costs no time while it is running.',
  ],
  sandboxCode: program(rust`let first = String::from("Rust");
let second = first;
println!("{second}");`),
  sandboxSnippets: [
    snippet('The end of a block', program(rust`{
    let word = String::from("short life");
    println!("{word}");
} // word is cleaned up here
println!("It is gone, and its memory is free again");`)),
    snippet('Eaten twice', fnProgram(rust`// Shows an error: the cake has moved into the function.
fn eat(food: String) {
    println!("{food} is gone");
}`, rust`let cake = String::from("Cake");
eat(cake);
eat(cake);`)),
    snippet('Watch the cleaning', rust`struct Toy(&'static str);

// Don't worry about this part. It shows when a value is cleaned up.
impl Drop for Toy {
    fn drop(&mut self) {
        println!("{} is cleaned up", self.0);
    }
}

fn main() {
    let _ball = Toy("Ball");
    {
        let _kite = Toy("Kite");
        println!("Inside");
    }
    println!("End of main");
}`),
  ],
  readMore: BOOK('ch04-01-what-is-ownership', 'The Rust Book: What Is Ownership?'),
  challenges: [
    inMain('easy', 'Ask the new owner', {
      prompt: 'The text has moved, so the last line asks the wrong variable. Repair the **last line**, so that it shows `cat`.',
      starter: 'let old = String::from("cat");\nlet new = old;\nprintln!("{old}");',
      answer: 'let old = String::from("cat");\nlet new = old;\nprintln!("{new}");',
      hint: 'After `let new = old;`, the text belongs to `new`.',
      shows: 'cat',
      again: { swap: [['"cat"', '"dog"']], shows: 'dog' },
      tests: [['The text still moves', matches('let\\s+new\\s*=\\s*old\\s*;')]],
    }),
    inMain('easy', 'First look, then give away', {
      prompt: 'Rust refuses this, because `name` is used after it has moved. Change the **order** of the lines, so that it shows `Ana is here`, and then `Bye, Ana`.',
      starter: 'let name = String::from("Ana");\nlet guest = name;\nprintln!("{name} is here");\nprintln!("Bye, {guest}");',
      answer: 'let name = String::from("Ana");\nprintln!("{name} is here");\nlet guest = name;\nprintln!("Bye, {guest}");',
      hint: 'Use `name` for the last time before you give the text away.',
      shows: 'Ana is here\nBye, Ana',
      again: { swap: [['"Ana"', '"Ben"']], shows: 'Ben is here\nBye, Ben' },
      tests: [['The text still moves', matches('let\\s+guest\\s*=\\s*name\\s*;')]],
    }),
    fnTask('easy', 'Eat it', {
      prompt: 'Write `eat(food: String)`, which takes a text and shows `Mmm, cake!`.',
      write: 'fn eat(food: String) {\n    println!("Mmm, {food}!");\n}',
      main: 'let snack = String::from("cake");\neat(snack);\neat(String::from("tea"));',
      hint: 'The type `String` without a `&` means that the function gets the text for good.',
      shows: 'Mmm, cake!\nMmm, tea!',
      again: { swap: [['"cake"', '"soup"']], shows: 'Mmm, soup!\nMmm, tea!' },
    }),
    fnTask('medium', 'And back again', {
      prompt: 'A function can give a value back, and so make the caller the owner again. Write `add_sugar(drink: String) -> String`, which takes a text and gives it back with ` with sugar` at the end.',
      write: 'fn add_sugar(mut drink: String) -> String {\n    drink.push_str(" with sugar");\n    drink\n}',
      main: 'let tea = String::from("tea");\nlet tea = add_sugar(tea);\nprintln!("{tea}");',
      hint: 'Write `mut drink: String` if you want to add something to the text you got. The last line is `drink`.',
      shows: 'tea with sugar',
      calls: [['add_sugar(String::from("milk"))', '"milk with sugar"'], ['add_sugar(String::new())', '" with sugar"']],
    }),
    inMain('medium', 'Moved in a loop', {
      prompt: 'In the first round, the text moves into `copy`, so there is nothing left for the second. Remove the move, so that it shows `Hello` three times.',
      starter: 'let word = String::from("Hello");\nfor _ in 0..3 {\n    let copy = word;\n    println!("{copy}");\n}',
      answer: 'let word = String::from("Hello");\nfor _ in 0..3 {\n    println!("{word}");\n}',
      hint: '`println!` only looks at a text, and doesn\'t take it. So you can show `word` itself.',
      shows: 'Hello\nHello\nHello',
      again: { swap: [['"Hello"', '"Bye"']], shows: 'Bye\nBye\nBye' },
      tests: [['Without a copy', avoids('clone')]],
    }),
    fnTask('medium', 'Who has the ball?', {
      prompt: 'Write `pass(ball: String, name: &str) -> String`, which shows `Ana has the red ball` and gives the ball back, so that it can go on to the next one.',
      write: 'fn pass(ball: String, name: &str) -> String {\n    println!("{name} has the {ball}");\n    ball\n}',
      main: 'let mut ball = String::from("red ball");\nfor name in ["Ana", "Ben", "Mia"] {\n    ball = pass(ball, name);\n}\nprintln!("At the end: {ball}");',
      hint: 'Show it first, and then give it back with the last line: `ball`.',
      shows: 'Ana has the red ball\nBen has the red ball\nMia has the red ball\nAt the end: red ball',
      again: { swap: [['"red ball"', '"frisbee"']], shows: 'Ana has the frisbee\nBen has the frisbee\nMia has the frisbee\nAt the end: frisbee' },
    }),
    fnTask('hard', 'Glue two texts', {
      prompt: 'Write `join(first: String, second: String) -> String`, which gives both texts with a `-` between them. Use the memory of the first one and only add to it. Don\'t make a copy.',
      write: 'fn join(mut first: String, second: String) -> String {\n    first.push(\'-\');\n    first.push_str(&second);\n    first\n}',
      main: 'let a = String::from("rain");\nlet b = String::from("coat");\nprintln!("{}", join(a, b));',
      hint: 'With `mut first: String`, you may add to the text. `push_str` wants to look only, so write `&second`.',
      shows: 'rain-coat',
      calls: [['join(String::from("a"), String::from("b"))', '"a-b"'], ['join(String::new(), String::new())', '"-"']],
      tests: [['Without a copy', avoids('clone')]],
    }),
    fnTask('hard', 'Moved or not?', {
      prompt: 'A text moves only in **one** case here, but Rust must be sure in every case. Repair `main`, so that it shows `Sent: hi` or `Kept: hi`. Leave `send` as it is.',
      starter: fnProgram('fn send(text: String) {\n    println!("Sent: {text}");\n}', 'let online = false;\nlet message = String::from("hi");\nif online {\n    send(message);\n}\nprintln!("Kept: {message}");'),
      answer: fnProgram('fn send(text: String) {\n    println!("Sent: {text}");\n}', 'let online = false;\nlet message = String::from("hi");\nif online {\n    send(message);\n} else {\n    println!("Kept: {message}");\n}'),
      hint: 'The last line belongs into an `else`. Then the text is never used after it has moved.',
      shows: 'Kept: hi',
      again: { swap: [['online = false', 'online = true']], shows: 'Sent: hi' },
      tests: [['Without a copy', avoids('clone')]],
    }),
    fnTask('expert', 'The longer one stays', {
      prompt: 'Write `longer(a: String, b: String) -> String`, which takes two texts and gives back the one with more characters. If both are the same length, it is the first. `main` uses it to find the longest word.',
      write: 'fn longer(a: String, b: String) -> String {\n    if b.chars().count() > a.chars().count() { b } else { a }\n}',
      main: 'let mut best = String::new();\nfor word in "a very remarkable day".split(\' \') {\n    best = longer(best, word.to_string());\n}\nprintln!("{best}");',
      hint: 'Compare `chars().count()`. The text that isn\'t given back is cleaned up at the end of the function.',
      shows: 'remarkable',
      calls: [['longer("one".to_string(), "two".to_string())', '"one"'], ['longer("é".to_string(), "ab".to_string())', '"ab"'], ['longer("ééé".to_string(), "abcd".to_string())', '"abcd"']],
      tests: [['Without a copy', avoids('clone')]],
    }),
    fnTask('expert', 'A chain of owners', {
      prompt: 'Write three functions that hand a text on, each taking a `String` and giving one back: `wash` puts `clean ` in front, `cut` adds ` in slices`, and `serve` puts it into square brackets. Together, `apple` becomes `[clean apple in slices]`.',
      write: 'fn wash(food: String) -> String {\n    format!("clean {food}")\n}\n\nfn cut(mut food: String) -> String {\n    food.push_str(" in slices");\n    food\n}\n\nfn serve(food: String) -> String {\n    format!("[{food}]")\n}',
      main: 'let plate = serve(cut(wash(String::from("apple"))));\nprintln!("{plate}");',
      hint: '`format!` only looks at the text and builds a new one. With `mut food`, you can also add to the old one.',
      shows: '[clean apple in slices]',
      calls: [['wash("pear".to_string())', '"clean pear"'], ['cut("pear".to_string())', '"pear in slices"'], ['serve("pear".to_string())', '"[pear]"']],
    }),
  ],
  questions: [
    mc('How many owners does a value have in Rust?', ['Exactly one', 'As many as you like', 'None', 'Two'], 0, 'So it is cleaned up exactly once.'),
    mc('After `let b = a;` with a `String`: what about `a`?', ['It can\'t be used any more', 'It is an empty text', 'It has a copy', 'It is still the owner'], 0, 'The text has moved to `b`.', fails('E0382', 'let a = String::from("x");\nlet b = a;\nprintln!("{a}{b}");')),
    mc('When is a value cleaned up?', ['At the end of its owner\'s block', 'At the end of the program, always', 'When you write free', 'When the memory is full'], 0, 'Rust puts the cleaning in the right place for you.', { code: 'struct Toy;\nimpl Drop for Toy {\n    fn drop(&mut self) {\n        print!("clean ");\n    }\n}\n\nfn main() {\n    {\n        let _t = Toy;\n    }\n    println!("end");\n}', output: 'clean end' }),
    mc('What happens to a `String` that you hand to `fn f(text: String)`?', ['It moves into the function', 'The function gets a copy', 'It is only lent', 'Nothing'], 0, 'After the call, the caller can\'t use it any more.', fnFails('E0382', 'fn f(text: String) {\n    println!("{text}");\n}', 'let t = String::from("x");\nf(t);\nf(t);')),
    mc('Which mistake from C can\'t happen because of the single owner?', ['Giving the same memory back twice', 'Dividing by zero', 'Adding wrongly', 'A misspelled word'], 0, 'Only the owner cleans up, and there is only one.'),
    mc('When does Rust check who owns what?', ['Before the program runs', 'While the program runs', 'At the end of the program', 'Only if you ask for it'], 0, 'That is why it costs no time at all later.'),
    mc('Does `println!("{word}")` take the text away?', ['No, it only looks at it', 'Yes', 'Only the first time', 'Only for long texts'], 0, 'You can show a text as often as you like.', gives('hihi', 'let w = String::from("hi");\nprint!("{w}");\nprint!("{w}");')),
    mc('How can a function give a text back to its caller?', ['As its result', 'Not at all', 'With println!', 'With the word back'], 0, 'With `-> String`, the caller becomes the owner.', fnGives('tea', 'fn f(t: String) -> String {\n    t\n}', 'let t = f(String::from("tea"));\nprintln!("{t}");')),
    qShort('A `String` goes from one variable to another, and the old name can\'t be used any more. The text has … ? One word.', 'moved', 'The compiler says "value used here after move".'),
  ],
})
