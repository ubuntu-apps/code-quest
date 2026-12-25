// First steps: Text. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, gives, inMain, makeTopic, mc, program, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'strings',
  title: 'Text: &str and String',
  paragraphs: [
    'Rust has two types for text. Text in quotes is a `&str` (say "string slice"): it is ready-made and stays as it is. A `String` is a text that can grow.',
    `\`String::from\` makes one, and \`push_str\` adds to it. For that, it must be \`mut\`:\n\n${example(rust`let mut order = String::from("Tea");
order.push_str(" and cake");
println!("{order}");`)}`,
    `The easiest way to put a text together is \`format!\`. It works just like \`println!\`, but gives you the text instead of showing it:\n\n${example(rust`let name = "Mia";
let greeting = format!("Hello, {name}!");
println!("{greeting}");`)}`,
    `Text can do a lot. You write a point after it, and then what you want:\n\n${example(rust`let town = "Rome";
println!("{}", town.to_uppercase());
println!("{}", town.replace("R", "D"));
println!("{}", town.repeat(3));
println!("{}", town.contains("om"));`)}`,
    `How long is a text? \`chars().count()\` counts the characters. There is \`len()\` too, but that counts **bytes**, and letters such as \`é\` need two of them:\n\n${example(rust`let word = "café";
println!("{} characters", word.chars().count());
println!("{} bytes", word.len());`)}`,
    '`chars()` goes through the characters, and `nth(0)` takes the first, because Rust counts from 0. There might be none, so the result comes in a wrapping that `unwrap()` takes off: `word.chars().nth(0).unwrap()`.',
    `\`&text[..3]\` is the part before place 3, and \`&text[3..]\` the part from there on. These places are counted in bytes, so use them for plain letters and digits:\n\n${example(rust`let code = "NL-4821";
println!("{}", &code[..2]);
println!("{}", &code[3..]);`)}`,
  ],
  sandboxCode: program(rust`let first = "Ana";
let last = "Lima";
let full = format!("{first} {last}");
println!("{full} has {} characters", full.chars().count());`),
  sandboxSnippets: [
    snippet('Let it grow', program(rust`let mut list = String::from("milk");
list.push_str(", bread");
list.push('!');
println!("{list}");`)),
    snippet('Big and small', program(rust`let word = "Rust";
println!("{} {}", word.to_uppercase(), word.to_lowercase());`)),
    snippet('Fixed text', program(rust`// Shows an error: a &str can't grow. Make it a String.
let mut word = "Hello";
word.push_str("!");
println!("{word}");`)),
    snippet('In the middle of é', program(rust`// Shows an error: é takes two bytes, and place 4 is between them.
let word = "café";
println!("{}", &word[..4]);`)),
  ],
  readMore: BOOK('ch08-02-strings', 'The Rust Book: Strings'),
  challenges: [
    inMain('easy', 'A greeting', {
      prompt: 'Put the text `Good evening, Mia!` together with `format!`, keep it in a variable, and show it.',
      given: rust`let name = "Mia";`,
      add: rust`let greeting = format!("Good evening, {name}!");
println!("{greeting}");`,
      hint: '`let greeting = format!("…");`, with `{name}` in the text.',
      shows: 'Good evening, Mia!',
      again: { swap: [['"Mia"', '"Omar"']], shows: 'Good evening, Omar!' },
      tests: [['Uses format!', uses('format!')]],
    }),
    inMain('easy', 'How long is it?', {
      prompt: 'Show how many letters the word has: `9 letters`. It should also be right for words such as `café`.',
      given: rust`let word = "chocolate";`,
      add: rust`println!("{} letters", word.chars().count());`,
      hint: '`word.chars().count()` counts characters, and `len()` bytes.',
      shows: '9 letters',
      again: { swap: [['"chocolate"', '"café"']], shows: '4 letters' },
    }),
    inMain('easy', 'Loud', {
      prompt: 'Show the text in capital letters, with an exclamation mark: `STOP THAT!`.',
      given: rust`let text = "Stop that";`,
      add: rust`println!("{}!", text.to_uppercase());`,
      hint: 'The `!` can stand in the text of the `println!`, right after the `{}`.',
      shows: 'STOP THAT!',
      again: { swap: [['"Stop that"', '"Over here"']], shows: 'OVER HERE!' },
    }),
    inMain('medium', 'Let it grow', {
      prompt: 'Rust refuses to add something to this text. Repair the first line, so that it shows `Good morning`.',
      starter: rust`let mut message = "Good";
message.push_str(" morning");
println!("{message}");`,
      answer: rust`let mut message = String::from("Good");
message.push_str(" morning");
println!("{message}");`,
      hint: 'Text in quotes can\'t grow, but a `String` can: `String::from("Good")`.',
      shows: 'Good morning',
      again: { swap: [['"Good"', '"What a"']], shows: 'What a morning' },
    }),
    inMain('medium', 'New paint', {
      prompt: 'Everything red is painted blue. Show the sentence with `blue` in every place: `A blue car and a blue bike`.',
      given: rust`let sentence = "A red car and a red bike";`,
      add: rust`println!("{}", sentence.replace("red", "blue"));`,
      hint: '`replace` takes the old text and the new one, and changes every place.',
      shows: 'A blue car and a blue bike',
      again: { swap: [['"A red car and a red bike"', '"Three red doors"']], shows: 'Three blue doors' },
    }),
    inMain('medium', 'For the register', {
      prompt: 'Show the last name in capital letters, then the first name: `LIMA, Ana`.',
      given: rust`let first = "Ana";
let last = "Lima";`,
      add: rust`println!("{}, {first}", last.to_uppercase());`,
      hint: '`last.to_uppercase()` goes after the comma, because only names may stand in the brackets.',
      shows: 'LIMA, Ana',
      again: { swap: [['"Ana"', '"Joe"'], ['"Lima"', '"van Dam"']], shows: 'VAN DAM, Joe' },
    }),
    inMain('hard', 'Initials', {
      prompt: 'Show the first letter of both names, each with a point: `A.L.`',
      given: rust`let first = "Ana";
let last = "Lima";`,
      add: rust`let a = first.chars().nth(0).unwrap();
let b = last.chars().nth(0).unwrap();
println!("{a}.{b}.");`,
      hint: '`first.chars().nth(0).unwrap()` is the first character.',
      shows: 'A.L.',
      again: { swap: [['"Ana"', '"Émile"'], ['"Lima"', '"Zola"']], shows: 'É.Z.' },
    }),
    inMain('hard', 'What the code says', {
      prompt: 'A parcel code has two letters for the country, a dash, and a number. Show both parts:\n\n```text\nCountry: NL\nNumber: 4821\n```',
      given: rust`let code = "NL-4821";`,
      add: rust`println!("Country: {}", &code[..2]);
println!("Number: {}", &code[3..]);`,
      hint: '`&code[..2]` is the part before place 2. The number begins at place 3.',
      shows: 'Country: NL\nNumber: 4821',
      again: { swap: [['"NL-4821"', '"US-77"']], shows: 'Country: US\nNumber: 77' },
    }),
    inMain('expert', 'The middle letter', {
      prompt: 'Show the letter in the middle of the word: for `piano`, that is `a`. The word always has an odd number of letters, but some of them may be letters such as `é`.',
      given: rust`let word = "piano";`,
      add: rust`let middle = word.chars().count() / 2;
println!("{}", word.chars().nth(middle).unwrap());`,
      hint: 'Half the number of characters is the place of the middle one, because Rust counts from 0.',
      shows: 'a',
      again: [
        { swap: [['"piano"', '"Zoé"']], shows: 'o' },
        { swap: [['"piano"', '"élève"']], shows: 'è' },
      ],
    }),
    inMain('expert', 'A framed name', {
      prompt: 'Show the name in a frame that is just as wide as it needs to be:\n\n```text\n*******\n* Ana *\n*******\n```',
      given: rust`let name = "Ana";`,
      add: rust`let line = "*".repeat(name.chars().count() + 4);
println!("{line}");
println!("* {name} *");
println!("{line}");`,
      hint: '`"*".repeat(7)` gives seven stars. The frame needs 4 more than the name has characters.',
      shows: '*******\n* Ana *\n*******',
      again: { swap: [['"Ana"', '"Chloé"']], shows: '*********\n* Chloé *\n*********' },
    }),
  ],
  questions: [
    mc('Which text can grow?', ['A String', 'A &str', 'Both', 'None'], 0, 'Text in quotes is a `&str`, which stays as it is.', fails('E0599', rust`let mut a = "x";
a.push_str("y");
println!("{a}");`)),
    mc('What does `format!` do?', ['It gives you a text, without showing it', 'It shows a text', 'It deletes a text', 'It makes text bold'], 0, 'You can keep the text in a variable.', gives('7 cats', rust`let t = format!("{} cats", 7);
println!("{t}");`)),
    mc('What does `"café".len()` give?', ['5', '4', '3', 'An error'], 0, '`len` counts bytes, and `é` needs two.', gives('5', rust`println!("{}", "café".len());`)),
    mc('How do you count the characters of `word`?', ['word.chars().count()', 'word.len()', 'word.size()', 'count(word)'], 0, '`len()` counts bytes.', gives('4', rust`let word = "café";
println!("{}", word.chars().count());`)),
    mc('What does `"ab".repeat(3)` give?', ['ababab', 'ab3', 'aaabbb', 'ab ab ab'], 0, 'The text three times, with nothing in between.', gives('ababab', rust`println!("{}", "ab".repeat(3));`)),
    mc('What does `&"planet"[..4]` give?', ['plan', 'plane', 'et', 'n'], 0, 'The part before place 4, which is the first four letters.', gives('plan', rust`println!("{}", &"planet"[..4]);`)),
    mc('What does this show?\n```\nlet mut t = String::from("sun");\nt.push_str("day");\nprintln!("{t}");\n```', ['sunday', 'sun day', 'sun', 'day'], 0, '`push_str` adds right at the end, without a space.', gives('sunday', rust`let mut t = String::from("sun");
t.push_str("day");
println!("{t}");`)),
    mc('What is `"rust".chars().nth(1).unwrap()`?', ['u', 'r', 's', '1'], 0, 'Rust counts from 0, so 1 is the second character.', gives('u', rust`println!("{}", "rust".chars().nth(1).unwrap());`)),
    qShort('What does `"Tea".to_lowercase()` give?', 'tea', 'All letters become small.', gives('tea', rust`println!("{}", "Tea".to_lowercase());`)),
  ],
})
