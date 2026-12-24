// First steps: Your first program. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, gives, inMain, makeTopic, mc, qShort, rust, snippet, program } from '../_builders.mjs'

export default makeTopic({
  id: 'first_program',
  title: 'Your first program',
  paragraphs: [
    'Rust is a language for programs that should be **fast and safe**: parts of browsers, of Windows and Linux, and tools that run on millions of servers are written in it. It is known for its strict compiler, which finds many mistakes before the program ever runs. Better still, it explains them well.',
    `Every program starts in \`main\`:\n\n${example('println!("Hello, Rust!");')}`,
    '`fn` begins a function, and its lines stand between `{` and `}`. Most lines end with a semicolon `;`.',
    `\`println!\` shows a line. The \`!\` belongs to it: it says that this is a **macro**, which can do a little more than a function. Each \`{}\` in the text is a place for a value:\n\n${example('println!("{} apples and {} pears", 3, 4);\nprintln!("Together: {}", 3 + 4);')}`,
    `\`print!\` without \`ln\` stays on the same line. And what stands after \`//\` is a comment, which Rust skips:\n\n${example('// Three pieces, one line\nprint!("Ready, ");\nprint!("steady, ");\nprintln!("go!");')}`,
    'Rust is compiled: the whole program is translated first, and then it runs. If something is wrong anywhere, it doesn\'t start at all, and you see the first mistake with its line.',
  ],
  sandboxCode: program('println!("Hello from my first Rust program!");\nprintln!("2 + 2 is {}", 2 + 2);'),
  sandboxSnippets: [
    snippet('Several lines', program('println!("One");\nprintln!("Two\\nThree");')),
    snippet('A mistake', program('// Shows an error: the semicolon is missing.\nprintln!("Hello")\nprintln!("Bye");')),
  ],
  readMore: BOOK('ch01-02-hello-world', 'The Rust Book: Hello, World!'),
  challenges: [
    inMain('easy', 'Say hello', {
      prompt: 'Show the line `Hello, Rust!`.',
      add: 'println!("Hello, Rust!");',
      hint: '`println!("…");`, with the text in double quotes.',
      shows: 'Hello, Rust!',
      typedOk: true,
    }),
    inMain('easy', 'Two lines', {
      prompt: 'Show `Rust is fast` and, in a second line, `Rust is safe`.',
      add: 'println!("Rust is fast");\nprintln!("Rust is safe");',
      hint: 'One `println!` for each line.',
      shows: 'Rust is fast\nRust is safe',
      typedOk: true,
    }),
    inMain('medium', 'Let Rust calculate', {
      prompt: 'Show `A day has 86400 seconds`. Let Rust work out the number: 24 hours, 60 minutes, 60 seconds.',
      add: 'println!("A day has {} seconds", 24 * 60 * 60);',
      hint: 'Put `{}` where the number belongs, and the calculation after the comma.',
      shows: 'A day has 86400 seconds',
      tests: [['Rust does the calculating', JSON.stringify({ matches: '\\*' })]],
      typedOk: true,
    }),
    inMain('medium', 'Repair it', {
      prompt: 'This program has three mistakes. Repair it, so that it shows `Tea: 3` and `Coffee: 4`.',
      starter: 'printn!("Tea: {}", 3);\nprintln!("Coffee: {}", 4)\nprintln("Bye");',
      answer: 'println!("Tea: {}", 3);\nprintln!("Coffee: {}", 4);',
      hint: 'Look at the name in the first line and at the end of the second. The third line has too little, and isn\'t wanted at all.',
      shows: 'Tea: 3\nCoffee: 4',
      typedOk: true,
    }),
    inMain('hard', 'All in one line', {
      prompt: 'Show the line `1-2-3-go!` with **three** `print!` and one `println!`.',
      add: 'print!("1-");\nprint!("2-");\nprint!("3-");\nprintln!("go!");',
      hint: '`print!` doesn\'t go to a new line.',
      shows: '1-2-3-go!',
      tests: [['Uses print! three times', JSON.stringify({ matches: '(?:\\bprint!\\s*\\([\\s\\S]*){3}' })]],
      typedOk: true,
    }),
    inMain('expert', 'Signs that mean something', {
      prompt: 'Show exactly these two lines:\n\n```text\nShe said "hi" {twice}\nC:\\rust\n```\n\nIn a text, `\\"` stands for a double quote and `\\\\` for a backslash. A curly bracket is written twice: `{{` and `}}`.',
      add: rust`println!("She said \"hi\" {{twice}}");
println!("C:\\rust");`,
      hint: 'Each of these signs needs a partner in front of it, or itself a second time.',
      shows: 'She said "hi" {twice}\nC:\\rust',
      typedOk: true,
    }),
  ],
  questions: [
    mc('Where does every Rust program start?', ['In main', 'In the first line', 'In println!', 'At the end'], 0, 'Whatever stands in `main` runs from top to bottom.', gives('1\n2', 'println!("1");\nprintln!("2");')),
    mc('What does `println!("{} + {}", 1, 2);` show?', ['1 + 2', '3', '{} + {}', '1 2'], 0, 'Each `{}` is replaced by the next value. The `+` is just text.', gives('1 + 2', 'println!("{} + {}", 1, 2);')),
    mc('What is the difference between `print!` and `println!`?', ['println! ends the line', 'print! is faster', 'print! shows only numbers', 'There is none'], 0, 'The `ln` stands for "line".', gives('ab', 'print!("a");\nprintln!("b");')),
    mc('What happens if a semicolon is missing between two lines?', ['The program isn\'t compiled, and you see where it is missing', 'Rust adds it', 'Only this line is left out', 'The program stops there when it runs'], 0, 'Rust checks everything before the program runs.', fails('expected `;`', 'println!("a")\nprintln!("b");')),
    mc('What does the `!` in `println!` say?', ['That it is a macro', 'That the line is important', 'That it can fail', 'Nothing'], 0, 'Without it, Rust looks for a function called `println`, and there is none.', fails('E0423', 'println("a");')),
    qShort('Which two signs begin a comment?', '//', 'Rust skips the rest of the line.'),
  ],
})
