// Functions: Your own functions. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fails, fnExample, fnGives, fnProgram, fnTask, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'first_functions',
  title: 'Your own functions',
  paragraphs: [
    'A function is a small program with a name. You write it once, and then you can run it as often as you like. You already have one in every program: `main`.',
    fnExample(rust`fn line() {
    println!("----------");
}`, rust`line();
println!("Menu");
line();`),
    '`fn` begins the function, then come its name, round brackets, and its lines in curly brackets. To run it, you **call** it: the name with round brackets, and a semicolon.',
    'Writing a function doesn\'t run it. The program begins in `main`, and a function that nobody calls does nothing.',
    'It doesn\'t matter whether a function stands above or below `main`. Rust reads the whole file first.',
    `A function may call other functions:\n\n${fnExample(rust`fn hello() {
    println!("Hello!");
}

fn hello_twice() {
    hello();
    hello();
}`, rust`hello_twice();`)}`,
    'Names of functions look like those of variables: small letters, with `_` between the words. A good name says what the function does.',
  ],
  sandboxCode: fnProgram(rust`fn cheer() {
    println!("Hip hip hooray!");
}`, rust`cheer();
cheer();`),
  sandboxSnippets: [
    snippet('Below main', rust`fn main() {
    later();
}

fn later() {
    println!("I stand below main");
}`),
    snippet('In a loop', fnProgram(rust`fn wave() {
    print!("~");
}`, rust`for _ in 0..20 {
    wave();
}
println!();`)),
    snippet('Not there', program(rust`// Shows an error: there is no function called helo.
helo();`)),
  ],
  readMore: BOOK('ch03-03-how-functions-work', 'The Rust Book: Functions'),
  challenges: [
    fnTask('easy', 'Your first function', {
      prompt: 'Write a function `greet` that shows `Good morning`. `main` calls it already.',
      write: rust`fn greet() {
    println!("Good morning");
}`,
      main: rust`greet();`,
      hint: '`fn greet() { … }`, with the `println!` inside.',
      shows: 'Good morning',
      again: { swap: [['greet();\n}', 'greet();\n    greet();\n}']], shows: 'Good morning\nGood morning' },
    }),
    fnTask('easy', 'Call it', {
      prompt: 'The function is there, but nobody calls it. Call it **three times**.',
      starter: fnProgram(rust`fn knock() {
    println!("Knock!");
}`, ''),
      answer: fnProgram(rust`fn knock() {
    println!("Knock!");
}`, rust`knock();
knock();
knock();`),
      hint: '`knock();`, with the brackets, inside `main`. Or use a loop.',
      shows: 'Knock!\nKnock!\nKnock!',
      again: { swap: [['"Knock!"', '"Hello?"']], shows: 'Hello?\nHello?\nHello?' },
    }),
    fnTask('easy', 'Brackets forgotten', {
      prompt: 'This does nothing. Repair the call, so that it shows `Woof`.',
      starter: fnProgram(rust`fn bark() {
    println!("Woof");
}`, rust`bark;`),
      answer: fnProgram(rust`fn bark() {
    println!("Woof");
}`, rust`bark();`),
      hint: 'Without brackets, you only mention the function.',
      shows: 'Woof',
      again: { swap: [['"Woof"', '"Meow"']], shows: 'Meow' },
    }),
    fnTask('medium', 'A framed title', {
      prompt: 'Write a function `stars` that shows a line of 10 stars. `main` puts one above and one below the title:\n\n```text\n**********\n Rust\n**********\n```',
      write: rust`fn stars() {
    println!("{}", "*".repeat(10));
}`,
      main: rust`stars();
println!(" Rust");
stars();`,
      hint: '`"*".repeat(10)` gives ten stars.',
      shows: '**********\n Rust\n**********',
      again: { swap: [['println!(" Rust");\n', '']], shows: '**********\n**********' },
    }),
    fnTask('medium', 'Two small signs', {
      prompt: 'Two small signs are missing in this program. Add them, so that it shows `Hi`, `...` and `Bye`, each in its own line. Leave `pause` as it is.',
      starter: rust`fn pause() {
    println!("...");
}

fn main() {
    println!("Hi");
    pause;
    println("Bye");
}`,
      answer: rust`fn pause() {
    println!("...");
}

fn main() {
    println!("Hi");
    pause();
    println!("Bye");
}`,
      hint: 'Look at the last two lines of `main`: the brackets of a call, and the `!` of a macro.',
      shows: 'Hi\n...\nBye',
      again: { swap: [['"..."', '"wait"']], shows: 'Hi\nwait\nBye' },
    }),
    fnTask('medium', 'Three of a kind', {
      prompt: 'The same three lines stand here twice. Put them into a function `verse`, and call it twice.',
      starter: program(rust`println!("Row, row, row your boat");
println!("Gently down the stream");
println!("Row, row, row your boat");
println!("Gently down the stream");`),
      answer: fnProgram(rust`fn verse() {
    println!("Row, row, row your boat");
    println!("Gently down the stream");
}`, rust`verse();
verse();`),
      hint: 'Each line should stand in your code only once.',
      shows: 'Row, row, row your boat\nGently down the stream\nRow, row, row your boat\nGently down the stream',
      tests: [['There is a function verse', matches('fn\\s+verse\\s*\\(')], ['Each line stands there only once', matches('^(?:(?!Gently)[\\s\\S])*Gently(?:(?!Gently)[\\s\\S])*$')]],
      typedOk: true,
    }),
    fnTask('hard', 'Functions that call functions', {
      prompt: 'Write `door`, which shows `| o|`, and `house`, which shows a roof, two doors one below the other, and the ground. `house` must call `door`:\n\n```text\n/--\\\n| o|\n| o|\n----\n```',
      write: rust`fn door() {
    println!("| o|");
}

fn house() {
    println!("/--\\");
    door();
    door();
    println!("----");
}`,
      main: rust`house();`,
      hint: 'A backslash is written twice in a text: `"/--\\\\"`.',
      shows: '/--\\\n| o|\n| o|\n----',
      again: { swap: [['house();\n}', 'door();\n}']], shows: '| o|' },
    }),
    fnTask('hard', 'The menu', {
      prompt: 'Write a function `menu` that shows the three lines below. `main` calls it before every choice, and shows what was chosen.\n\n```text\n1 Play\n2 Help\n3 Quit\n```',
      write: rust`fn menu() {
    println!("1 Play");
    println!("2 Help");
    println!("3 Quit");
}`,
      main: rust`for choice in [2, 3] {
    menu();
    println!("You chose {choice}");
}`,
      hint: 'Only the three lines of the menu belong into the function.',
      shows: '1 Play\n2 Help\n3 Quit\nYou chose 2\n1 Play\n2 Help\n3 Quit\nYou chose 3',
      again: { swap: [['[2, 3]', '[1]']], shows: '1 Play\n2 Help\n3 Quit\nYou chose 1' },
    }),
    fnTask('expert', 'Ask, then answer', {
      prompt: 'Write a function `ask` that reads a name from the input and shows `Hello, Ana!`. `main` calls it twice, and the input has two names.',
      headers: ['std::io'],
      write: rust`fn ask() {
    let mut name = String::new();
    io::stdin().read_line(&mut name).unwrap();
    println!("Hello, {}!", name.trim());
}`,
      main: rust`ask();
ask();`,
      hint: 'Everything belongs into the function, the `String` too. So each call begins with an empty one.',
      input: 'Ana\nBen\n',
      shows: 'Hello, Ana!\nHello, Ben!',
      again: { input: 'Mia\nOmar\n', shows: 'Hello, Mia!\nHello, Omar!' },
    }),
    fnTask('expert', 'Two that take turns', {
      prompt: 'Write `tick` and `tock`, which show `tick` and `tock`, each in its own line, and `seconds`, which reads a number and calls the two in turn that many times, beginning with `tick`. For 3: tick, tock, tick.',
      headers: ['std::io'],
      write: rust`fn tick() {
    println!("tick");
}

fn tock() {
    println!("tock");
}

fn seconds() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for i in 0..n {
        if i % 2 == 0 {
            tick();
        } else {
            tock();
        }
    }
}`,
      main: rust`seconds();`,
      hint: 'In a loop from 0, the even rounds are `tick` and the odd ones `tock`.',
      input: '3\n',
      shows: 'tick\ntock\ntick',
      again: [{ input: '1\n', shows: 'tick' }, { input: '4\n', shows: 'tick\ntock\ntick\ntock' }],
    }),
  ],
  questions: [
    mc('What does this show?\n```\nfn hi() {\n    println!("hi");\n}\n\nfn main() {\n    println!("start");\n}\n```', ['start', 'hi and start', 'start and hi', 'hi'], 0, 'Nobody calls `hi`.', fnGives('start', rust`fn hi() {
    println!("hi");
}`, rust`println!("start");`)),
    mc('How do you call the function `draw`?', ['draw();', 'draw;', 'fn draw();', 'call draw;'], 0, 'The brackets are what makes it run.', fnGives('x', rust`fn draw() {
    println!("x");
}`, 'draw();')),
    mc('May a function stand below `main`?', ['Yes, the order doesn\'t matter', 'No, never', 'Only if it is short', 'Only if it isn\'t called'], 0, 'Rust reads the whole file first.', { code: 'fn main() {\n    a();\n}\n\nfn a() {\n    println!("a");\n}', output: 'a' }),
    mc('What is a function mainly good for?', ['Writing something once and using it often', 'Making numbers larger', 'Hiding mistakes', 'Showing text in colour'], 0, 'And a good name makes the program easier to read.'),
    mc('Which name follows Rust\'s style for a function?', ['show_menu', 'ShowMenu', 'show menu', 'SHOW_MENU'], 0, 'Small letters, with `_` between the words.'),
    mc('What does this show?\n```\nfn a() {\n    print!("A");\n}\n\nfn b() {\n    a();\n    print!("B");\n    a();\n}\n\nfn main() {\n    b();\n}\n```', ['ABA', 'AB', 'BA', 'AAB'], 0, '`b` calls `a` before and after its own output.', fnGives('ABA', rust`fn a() {
    print!("A");
}

fn b() {
    a();
    print!("B");
    a();
}`, 'b();')),
    mc('What happens if you call a function that doesn\'t exist?', ['The program isn\'t compiled', 'The line is skipped', 'The program stops there', 'Rust makes an empty one'], 0, 'You see the name that Rust can\'t find.', fails('E0425', 'nothing_here();')),
    mc('Where does the program go when a function is over?', ['Back to where it was called', 'To the end of the program', 'To the next function', 'To the beginning of main'], 0, 'It goes on right after the call.'),
    qShort('Which word begins a function in Rust?', 'fn', 'Short for "function".'),
  ],
})
