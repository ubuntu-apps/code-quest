// Functions: Parameters. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'parameters',
  title: 'Parameters',
  paragraphs: [
    'A function is far more useful if you can tell it something. In its round brackets, you name what it needs: its **parameters**.',
    fnExample(rust`fn cheer(times: i32) {
    for _ in 0..times {
        print!("Hey! ");
    }
    println!();
}`, rust`cheer(2);
cheer(4);`),
    'Every parameter needs its **type**, after a colon. Here Rust doesn\'t guess: whoever reads the first line of a function knows exactly how to use it.',
    `Several parameters are separated by commas. When you call the function, the values come in the same order:\n\n${fnExample(rust`fn show_price(item: &str, price: f64) {
    println!("{item} costs {price:.2}");
}`, rust`show_price("Tea", 2.5);
show_price("Cake", 3.2);`)}`,
    'For text, take `&str`. Text in quotes fits right away, and a `String` with a `&` in front: `greet(&name)`.',
    'The values may also be variables or calculations: `cheer(n + 1)`. The names in `main` and in the function have nothing to do with each other.',
    'A parameter can\'t be changed, just like a variable without `mut`. If you need that, make a new variable: `let mut n = n;`.',
  ],
  sandboxCode: fnProgram(rust`fn box_of(sign: char, width: usize) {
    println!("{}", sign.to_string().repeat(width));
}`, rust`box_of('#', 8);
box_of('.', 4);`),
  sandboxSnippets: [
    snippet('Text as a parameter', fnProgram(rust`fn greet(name: &str) {
    println!("Hello, {name}!");
}`, rust`greet("Ana");
let friend = String::from("Ben");
greet(&friend);`)),
    snippet('Type forgotten', fnProgram(rust`// Shows an error: every parameter needs a type.
fn show(n) {
    println!("{n}");
}`, 'show(3);')),
    snippet('One value too few', fnProgram(rust`// Shows an error: the function wants two values.
fn add(a: i32, b: i32) {
    println!("{}", a + b);
}`, 'add(5);')),
  ],
  readMore: BOOK('ch03-03-how-functions-work', 'The Rust Book: Functions'),
  challenges: [
    fnTask('easy', 'Greet somebody', {
      prompt: 'Write `greet(name: &str)`, which shows `Hello, Ana!` for `"Ana"`.',
      write: rust`fn greet(name: &str) {
    println!("Hello, {name}!");
}`,
      main: rust`greet("Ana");
greet("Ben");`,
      hint: 'Inside the function, `name` is a variable like any other.',
      shows: 'Hello, Ana!\nHello, Ben!',
      again: { swap: [['greet("Ben")', 'greet("you two")']], shows: 'Hello, Ana!\nHello, you two!' },
    }),
    fnTask('easy', 'The square', {
      prompt: 'Write `show_square(n: i32)`, which shows the number times itself: `7 x 7 = 49`.',
      write: rust`fn show_square(n: i32) {
    println!("{n} x {n} = {}", n * n);
}`,
      main: rust`show_square(7);
show_square(12);`,
      hint: 'The number appears twice in the text, and twice in the calculation.',
      shows: '7 x 7 = 49\n12 x 12 = 144',
      again: { swap: [['show_square(12)', 'show_square(1)']], shows: '7 x 7 = 49\n1 x 1 = 1' },
    }),
    fnTask('easy', 'Types for all', {
      prompt: 'Rust refuses this function, because something is missing. Repair it, so that it shows `Ana is 12`.',
      starter: fnProgram(rust`fn show(name, age) {
    println!("{name} is {age}");
}`, 'show("Ana", 12);'),
      answer: fnProgram(rust`fn show(name: &str, age: i32) {
    println!("{name} is {age}");
}`, 'show("Ana", 12);'),
      hint: 'Every parameter needs a type: `&str` for the text, and `i32` for the number.',
      shows: 'Ana is 12',
      again: { swap: [['"Ana", 12', '"Ben", 40']], shows: 'Ben is 40' },
    }),
    fnTask('medium', 'A rectangle of any size', {
      prompt: 'Write `rectangle(width: usize, height: usize)`, which shows a rectangle of `#`. For 5 and 2:\n\n```text\n#####\n#####\n```',
      write: rust`fn rectangle(width: usize, height: usize) {
    for _ in 0..height {
        println!("{}", "#".repeat(width));
    }
}`,
      main: rust`rectangle(5, 2);`,
      hint: 'A loop for the rows. Each row is `"#".repeat(width)`, which wants a `usize`.',
      shows: '#####\n#####',
      again: { swap: [['5, 2', '2, 3']], shows: '##\n##\n##' },
    }),
    fnTask('medium', 'In the wrong order', {
      prompt: 'The values stand in the wrong order, and Rust notices it by their types. Repair the **call**, so that it shows `Ana from Rome is 12 years old`.',
      starter: fnProgram(rust`fn show(name: &str, town: &str, age: i32) {
    println!("{name} from {town} is {age} years old");
}`, rust`let age = 12;
show(age, "Rome", "Ana");`),
      answer: fnProgram(rust`fn show(name: &str, town: &str, age: i32) {
    println!("{name} from {town} is {age} years old");
}`, rust`let age = 12;
show("Ana", "Rome", age);`),
      hint: 'The values come in the same order as the parameters: name, town, age.',
      shows: 'Ana from Rome is 12 years old',
      again: { swap: [['age = 12', 'age = 30']], shows: 'Ana from Rome is 30 years old' },
      tests: [['Leaves the function as it is', uses('fn show(name: &str, town: &str, age: i32)')]],
    }),
    fnTask('medium', 'Ticket prices', {
      prompt: 'Write `ticket(name: &str, age: i32)`, which shows the name and the price: below 12 it is 5 euros, otherwise 9. For `"Mia"` and 8: `Mia: 5 euros`.',
      write: rust`fn ticket(name: &str, age: i32) {
    let price = if age < 12 { 5 } else { 9 };
    println!("{name}: {price} euros");
}`,
      main: rust`ticket("Mia", 8);
ticket("Omar", 12);`,
      hint: 'Let an `if` give the price, and show it once.',
      shows: 'Mia: 5 euros\nOmar: 9 euros',
      again: { swap: [['"Omar", 12', '"Omar", 11']], shows: 'Mia: 5 euros\nOmar: 5 euros' },
    }),
    fnTask('hard', 'Time with zeros', {
      prompt: 'Write `show_time(minutes: i32)`, which shows the minutes since midnight as a time: 545 is `09:05`. After midnight, it begins again: 1500 is `01:00`.',
      write: rust`fn show_time(minutes: i32) {
    println!("{:02}:{:02}", minutes / 60 % 24, minutes % 60);
}`,
      main: rust`show_time(545);
show_time(1500);`,
      hint: '`{:02}` for both. The hour is `minutes / 60 % 24`.',
      shows: '09:05\n01:00',
      again: { swap: [['show_time(1500)', 'show_time(1439)']], shows: '09:05\n23:59' },
    }),
    fnTask('hard', 'A bar for each', {
      prompt: 'Write `bar(label: &str, value: usize)`: the label on the left in 8 places, then a `#` for each point, a space, and the number.\n\n```text\nRust    ##### 5\nC       ### 3\n```',
      write: rust`fn bar(label: &str, value: usize) {
    println!("{label:<8}{} {value}", "#".repeat(value));
}`,
      main: rust`bar("Rust", 5);
bar("C", 3);`,
      hint: '`{label:<8}` for the label, and `"#".repeat(value)` for the bar.',
      shows: 'Rust    ##### 5\nC       ### 3',
      again: { swap: [['"C", 3', '"Python", 1']], shows: 'Rust    ##### 5\nPython  # 1' },
    }),
    fnTask('expert', 'A tree in the middle', {
      prompt: 'Write `row(spaces: usize, stars: usize)`, which shows one row, and `tree(height: usize)`, which calls it for each row. For 3:\n\n```text\n  *\n ***\n*****\n```',
      write: rust`fn row(spaces: usize, stars: usize) {
    println!("{}{}", " ".repeat(spaces), "*".repeat(stars));
}

fn tree(height: usize) {
    for i in 1..=height {
        row(height - i, 2 * i - 1);
    }
}`,
      main: rust`tree(3);`,
      hint: 'In row `i`, there are `height - i` spaces and `2 * i - 1` stars.',
      shows: '  *\n ***\n*****',
      again: [{ swap: [['tree(3)', 'tree(1)']], shows: '*' }, { swap: [['tree(3)', 'row(2, 2)']], shows: '  **' }],
    }),
    fnTask('expert', 'A word in a box', {
      prompt: 'Write `boxed(text: &str, sign: char)`, which puts a frame of any sign around a text. The frame is as wide as it needs to be, also for letters such as `é`:\n\n```text\n========\n= café =\n========\n```',
      write: rust`fn boxed(text: &str, sign: char) {
    let line = sign.to_string().repeat(text.chars().count() + 4);
    println!("{line}");
    println!("{sign} {text} {sign}");
    println!("{line}");
}`,
      main: rust`boxed("café", '=');`,
      hint: '`sign.to_string()` makes a text of the character, which can be repeated.',
      shows: '========\n= café =\n========',
      again: { swap: [['"café", \'=\'', '"Rust", \'*\'']], shows: '********\n* Rust *\n********' },
    }),
  ],
  questions: [
    mc('What must every parameter have?', ['A type', 'A value', 'The word let', 'A capital letter'], 0, 'For example `age: i32`.', fnFails('expected one of', rust`fn f(n) {}`, 'f(1);')),
    mc('What does this show?\n```\nfn f(a: i32, b: i32) {\n    println!("{}", a - b);\n}\n\nfn main() {\n    f(3, 10);\n}\n```', ['-7', '7', '13', '3'], 0, 'The values come in the order of the parameters: 3 minus 10.', fnGives('-7', rust`fn f(a: i32, b: i32) {
    println!("{}", a - b);
}`, 'f(3, 10);')),
    mc('Which type should a parameter for text have?', ['&str', 'Text', 'char', 'str()'], 0, 'It takes text in quotes, and a `String` with a `&`.', fnGives('hihi', rust`fn twice(t: &str) {
    println!("{t}{t}");
}`, 'twice("hi");')),
    mc('`name` is a `String`. How do you give it to `fn greet(name: &str)`?', ['greet(&name)', 'greet(name)', 'greet("name")', 'greet(str name)'], 0, 'The `&` lends it to the function.', fnFails('E0308', rust`fn greet(name: &str) {
    println!("{name}");
}`, rust`let name = String::from("Ana");
greet(name);`)),
    mc('What happens with `f(1)` if `f` has two parameters?', ['The program isn\'t compiled', 'The second one becomes 0', 'The second one is empty', 'The program stops when it runs'], 0, 'Every parameter needs a value.', fnFails('E0061', rust`fn f(a: i32, b: i32) {
    println!("{a}{b}");
}`, 'f(1);')),
    mc('May the variable in `main` have another name than the parameter?', ['Yes, the names have nothing to do with each other', 'No, they must be the same', 'Only for numbers', 'Only for text'], 0, 'The function gets the value, not the name.', fnGives('5', rust`fn show(n: i32) {
    println!("{n}");
}`, rust`let apples = 5;
show(apples);`)),
    mc('What happens with `n += 1;` if `n` is a parameter `n: i32`?', ['It isn\'t compiled', 'n grows, also in main', 'n grows only in the function', 'Nothing'], 0, 'A parameter can\'t be changed unless you write `mut` before it.', fnFails('E0384', rust`fn f(n: i32) {
    n += 1;
    println!("{n}");
}`, 'f(1);')),
    mc('Which call fits `fn draw(sign: char, times: usize)`?', ['draw(\'#\', 3)', 'draw("#", 3)', 'draw(3, \'#\')', 'draw(\'#\' 3)'], 0, 'A character stands in single quotes, and it comes first.', fnFails('E0308', rust`fn draw(sign: char, times: usize) {
    println!("{sign}{times}");
}`, 'draw("#", 3);')),
    qShort('Which sign stands between a parameter and its type?', ':', '`age: i32`, just like after `let`.'),
  ],
})
