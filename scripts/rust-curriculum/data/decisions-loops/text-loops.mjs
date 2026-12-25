// Decisions and loops: Through a text, letter by letter. Lesson, Try-it snippets, challenges and quiz.
import { avoids, BOOK, example, fails, gives, inMain, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'text_loops',
  title: 'Through a text, letter by letter',
  paragraphs: [
    '`chars()` gives you the characters of a text one after the other, and a `for` loop can go through them:',
    example(rust`for letter in "Rust".chars() {
    println!("{letter}");
}`),
    `The patterns from the last lesson work here as well. This counts a letter:\n\n${example(rust`let word = "banana";
let mut count = 0;
for letter in word.chars() {
    if letter == 'a' {
        count += 1;
    }
}
println!("{count}");`)}`,
    'Remember: a single character stands in **single** quotes. `letter == "a"` compares a character with a text, and Rust doesn\'t do that.',
    `To build a new text, start with an empty \`String\`, and add characters with \`push\`, or whole texts with \`push_str\`:\n\n${example(rust`let mut secret = String::new();
for letter in "hello".chars() {
    if letter == 'l' {
        secret.push('1');
    } else {
        secret.push(letter);
    }
}
println!("{secret}");`)}`,
    'If you need the place as well, write `enumerate()`. It counts along, beginning with 0: `for (i, letter) in word.chars().enumerate()`.',
    `And \`split_whitespace()\` goes through a text word by word, no matter how many spaces there are:\n\n${example(rust`for word in "to be  or not".split_whitespace() {
    println!("[{word}]");
}`)}`,
    'Characters can tell you what they are: `is_alphabetic()`, `is_ascii_digit()`, `is_uppercase()`, `is_whitespace()`.',
  ],
  sandboxCode: program(rust`let word = "Rust";
for (i, letter) in word.chars().enumerate() {
    println!("{i}: {letter}");
}`),
  sandboxSnippets: [
    snippet('Backwards', program(rust`for letter in "stressed".chars().rev() {
    print!("{letter}");
}
println!();`)),
    snippet('Only the digits', program(rust`let mut digits = String::new();
for sign in "Room 204, floor 2".chars() {
    if sign.is_ascii_digit() {
        digits.push(sign);
    }
}
println!("{digits}");`)),
    snippet('Wrong quotes', program(rust`// Shows an error: a character needs single quotes.
for letter in "tea".chars() {
    if letter == "e" {
        println!("found");
    }
}`)),
  ],
  readMore: BOOK('ch08-02-strings', 'The Rust Book: Strings'),
  challenges: [
    inMain('easy', 'One below the other', {
      prompt: 'Show each letter of the word in its own line, with a dash and a space in front, such as `- s`.',
      given: rust`let word = "sun";`,
      add: rust`for letter in word.chars() {
    println!("- {letter}");
}`,
      hint: '`for letter in word.chars()`',
      shows: '- s\n- u\n- n',
      again: { swap: [['"sun"', '"né"']], shows: '- n\n- é' },
    }),
    inMain('easy', 'Count the letter', {
      prompt: 'Count how often `wanted` is in the text, and show the number: `4`.',
      given: rust`let text = "mississippi";
let wanted = 's';`,
      add: rust`let mut count = 0;
for letter in text.chars() {
    if letter == wanted {
        count += 1;
    }
}
println!("{count}");`,
      hint: 'Compare each letter with `wanted`.',
      shows: '4',
      again: { swap: [["'s'", "'p'"]], shows: '2' },
    }),
    inMain('easy', 'A dash for each space', {
      prompt: 'Build a new text in which every space is a `-`, and show it: `my-summer-photo`. Do it with a loop, without `replace`.',
      given: rust`let text = "my summer photo";`,
      add: rust`let mut result = String::new();
for letter in text.chars() {
    if letter == ' ' {
        result.push('-');
    } else {
        result.push(letter);
    }
}
println!("{result}");`,
      hint: 'Begin with `String::new()`. In each round, `push` either a dash or the letter.',
      shows: 'my-summer-photo',
      again: { swap: [['"my summer photo"', '"a b c"']], shows: 'a-b-c' },
      tests: [['Works without replace', avoids('replace')]],
    }),
    inMain('medium', 'Backwards', {
      prompt: 'Show the word backwards: `desserts`.',
      given: rust`let word = "stressed";`,
      add: rust`for letter in word.chars().rev() {
    print!("{letter}");
}
println!();`,
      hint: '`word.chars().rev()` begins at the end.',
      shows: 'desserts',
      again: { swap: [['"stressed"', '"Ana"']], shows: 'anA' },
    }),
    inMain('medium', 'Every second letter', {
      prompt: 'Show only every second letter, beginning with the first: of `chocolate`, that is `cooae`.',
      given: rust`let word = "chocolate";`,
      add: rust`for (i, letter) in word.chars().enumerate() {
    if i % 2 == 0 {
        print!("{letter}");
    }
}
println!();`,
      hint: 'With `enumerate()`, you get the place `i`. The first one is 0. Or use `step_by(2)`.',
      shows: 'cooae',
      again: { swap: [['"chocolate"', '"abcd"']], shows: 'ac' },
    }),
    inMain('medium', 'What is in it?', {
      prompt: 'Count the letters, the digits and everything else, spaces included: `Letters: 9, digits: 3, others: 3`.',
      given: rust`let text = "Room 204, right!".trim_end_matches('!');`,
      add: rust`let mut letters = 0;
let mut digits = 0;
let mut others = 0;
for sign in text.chars() {
    if sign.is_alphabetic() {
        letters += 1;
    } else if sign.is_ascii_digit() {
        digits += 1;
    } else {
        others += 1;
    }
}
println!("Letters: {letters}, digits: {digits}, others: {others}");`,
      hint: '`sign.is_alphabetic()` and `sign.is_ascii_digit()` ask what it is.',
      shows: 'Letters: 9, digits: 3, others: 3',
      again: { swap: [['"Room 204, right!"', '"a1 b2"']], shows: 'Letters: 2, digits: 2, others: 1' },
    }),
    inMain('hard', 'The same both ways', {
      prompt: 'Some words read the same from both ends, such as `level`. Show `yes` or `no`. Small and capital letters count as the same.',
      given: rust`let word = "Level";`,
      add: rust`let small = word.to_lowercase();
let mut turned = String::new();
for letter in small.chars().rev() {
    turned.push(letter);
}
if small == turned {
    println!("yes");
} else {
    println!("no");
}`,
      hint: 'Turn it into small letters, build it backwards in a new `String`, and compare the two.',
      shows: 'yes',
      again: [{ swap: [['"Level"', '"Lever"']], shows: 'no' }, { swap: [['"Level"', '"Otto"']], shows: 'yes' }],
    }),
    inMain('hard', 'The longest word', {
      prompt: 'Show the longest word of the sentence and how many letters it has: `elephant (8)`. If two are the same length, the first one counts.',
      given: rust`let sentence = "the elephant ate my homework";`,
      add: rust`let mut longest = "";
for word in sentence.split_whitespace() {
    if word.chars().count() > longest.chars().count() {
        longest = word;
    }
}
println!("{longest} ({})", longest.chars().count());`,
      hint: 'Go through the words with `split_whitespace()`. Start with the empty text `""` as the longest so far.',
      shows: 'elephant (8)',
      again: { swap: [['"the elephant ate my homework"', '"a bb cc"']], shows: 'bb (2)' },
    }),
    inMain('expert', 'Capital Of Every Word', {
      prompt: 'Show the title with a capital letter at the start of every word: `The Lord Of The Rings`. The words have only letters from a to z, and one space between them.',
      given: rust`let title = "the lord of the rings";`,
      add: rust`let mut result = String::new();
let mut start = true;
for letter in title.chars() {
    if start {
        result.push(letter.to_ascii_uppercase());
    } else {
        result.push(letter);
    }
    start = letter == ' ';
}
println!("{result}");`,
      hint: 'A `bool` remembers whether a new word begins. It is true at the very start, and after each space.',
      shows: 'The Lord Of The Rings',
      again: { swap: [['"the lord of the rings"', '"a b see"']], shows: 'A B See' },
    }),
    inMain('expert', 'Shorter with numbers', {
      prompt: 'Make the text shorter: instead of the same letter several times, write it once with the number behind it. `aaabccdddd` becomes `a3b1c2d4`. The text is never empty.',
      given: rust`let text = "aaabccdddd";`,
      add: rust`let mut result = String::new();
let mut last = text.chars().nth(0).unwrap();
let mut count = 0;
for letter in text.chars() {
    if letter == last {
        count += 1;
    } else {
        result.push_str(&format!("{last}{count}"));
        last = letter;
        count = 1;
    }
}
result.push_str(&format!("{last}{count}"));
println!("{result}");`,
      hint: 'Keep the last letter and its count. When another letter comes, add both to the result and begin again. Don\'t forget the last group after the loop.',
      shows: 'a3b1c2d4',
      again: [{ swap: [['"aaabccdddd"', '"zz"']], shows: 'z2' }, { swap: [['"aaabccdddd"', '"abab"']], shows: 'a1b1a1b1' }],
    }),
  ],
  questions: [
    mc('What does this show?\n```\nfor c in "tea".chars() {\n    print!("{c}-");\n}\n```', ['t-e-a-', 'tea-', 't-e-a', '-t-e-a'], 0, 'The dash comes after every letter, the last one too.', gives('t-e-a-', rust`for c in "tea".chars() {
    print!("{c}-");
}`)),
    mc('How do you compare a character with the letter x?', ['c == \'x\'', 'c == "x"', 'c = \'x\'', 'c.is(x)'], 0, 'One character stands in single quotes.', fails('E0308', rust`let c = 'x';
println!("{}", c == "x");`)),
    mc('What does `enumerate()` add?', ['The place, counted from 0', 'The number of letters', 'The place, counted from 1', 'A line number'], 0, 'You get pairs such as `(0, \'t\')`.', gives('0t1e', rust`for (i, c) in "te".chars().enumerate() {
    print!("{i}{c}");
}`)),
    mc('How many rounds does `for w in "one two  three".split_whitespace()` make?', ['3', '4', '13', '2'], 0, 'Several spaces in a row count as one gap.', gives('3', rust`println!("{}", "one two  three".split_whitespace().count());`)),
    mc('Which method adds one character to a `String`?', ['push', 'push_str', 'add', 'append'], 0, '`push_str` is for a whole text.', gives('ab', rust`let mut s = String::from("a");
s.push('b');
println!("{s}");`)),
    mc('What does `"abc".chars().rev()` give?', ['c, b and a, one after the other', 'The text abc', 'a, b and c', 'Only c'], 0, 'A loop then goes through it backwards.', gives('cba', rust`for c in "abc".chars().rev() {
    print!("{c}");
}`)),
    mc('What does `\'7\'.is_alphabetic()` give?', ['false', 'true', '7', 'An error'], 0, 'A digit isn\'t a letter.', gives('false', rust`println!("{}", '7'.is_alphabetic());`)),
    mc('How do you make an empty text that can grow?', ['let mut s = String::new();', 'let s = "";', 'let mut s = "";', 'let s = String;'], 0, 'It must be a `String`, and it must be `mut`.', gives('[]', rust`let mut s = String::new();
println!("[{s}]");`)),
    qShort('Which method gives the characters of a text, one after the other?', 'chars', 'You write it `word.chars()`.'),
  ],
})
