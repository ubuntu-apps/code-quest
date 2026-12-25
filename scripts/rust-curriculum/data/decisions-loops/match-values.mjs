// Decisions and loops: match. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'match_values',
  title: 'match',
  paragraphs: [
    '`match` compares one value with several patterns, from top to bottom, and runs the first one that fits. Each line is called an **arm**: the pattern, an arrow `=>`, and what to do.',
    example(rust`let place = 2;
match place {
    1 => println!("Gold"),
    2 => println!("Silver"),
    3 => println!("Bronze"),
    _ => println!("No medal"),
}`),
    'The `_` fits everything. Rust wants to be sure that **no case is forgotten**: if a value fits nowhere, the program isn\'t compiled. That is one of the most loved parts of Rust.',
    `Several patterns are joined with \`|\`, and ranges work as well:\n\n${example(rust`let month = 11;
let days = match month {
    2 => 28,
    4 | 6 | 9 | 11 => 30,
    1..=12 => 31,
    _ => 0,
};
println!("{days} days");`)}`,
    'As you see, a `match` can give a value, just like `if`. All arms must then give the same type.',
    `If an arm needs several lines, put them in curly brackets. And a condition after the pattern is called a **guard**. The name \`n\` gets the value:\n\n${example(rust`let guests = 14;
match guests {
    0 => println!("Nobody"),
    n if n % 2 == 1 => {
        println!("{n} is odd");
        println!("Somebody has no partner");
    }
    n => println!("{} pairs", n / 2),
}`)}`,
  ],
  sandboxCode: program(rust`let word = "hola";
let language = match word {
    "hello" | "hi" => "English",
    "hola" => "Spanish",
    "ciao" => "Italian",
    _ => "unknown",
};
println!("{language}");`),
  sandboxSnippets: [
    snippet('Characters', program(rust`let sign = 'e';
match sign {
    'a' | 'e' | 'i' | 'o' | 'u' => println!("vowel"),
    'a'..='z' => println!("consonant"),
    _ => println!("no small letter"),
}`)),
    snippet('A case is missing', program(rust`// Shows an error: what should happen with 3?
let n = 3;
match n {
    1 => println!("one"),
    2 => println!("two"),
}`)),
    snippet('Two values at once', program(rust`let rain = true;
let cold = false;
match (rain, cold) {
    (true, true) => println!("Stay at home"),
    (true, false) => println!("Umbrella"),
    (false, _) => println!("Go for a walk"),
}`)),
  ],
  readMore: BOOK('ch06-02-match', 'The Rust Book: match'),
  challenges: [
    inMain('easy', 'The day in short', {
      prompt: 'Show `Mon` for 1, `Tue` for 2, `Wed` for 3, and `?` for every other number.',
      given: rust`let day = 2;`,
      add: rust`match day {
    1 => println!("Mon"),
    2 => println!("Tue"),
    3 => println!("Wed"),
    _ => println!("?"),
}`,
      hint: 'Four arms, and `_` for the rest.',
      shows: 'Tue',
      again: [{ swap: [['day = 2', 'day = 1']], shows: 'Mon' }, { swap: [['day = 2', 'day = 3']], shows: 'Wed' }, { swap: [['day = 2', 'day = 9']], shows: '?' }],
    }),
    inMain('easy', 'One case is missing', {
      prompt: 'Rust sees that a case is missing. Add it: every other colour gives `Unknown colour`.',
      starter: rust`let colour = "green";
match colour {
    "red" => println!("Stop"),
    "blue" => println!("Hospital"),
}`,
      answer: rust`let colour = "green";
match colour {
    "red" => println!("Stop"),
    "blue" => println!("Hospital"),
    _ => println!("Unknown colour"),
}`,
      hint: '`_` fits everything that is left.',
      shows: 'Unknown colour',
      again: { swap: [['colour = "green"', 'colour = "blue"']], shows: 'Hospital' },
    }),
    inMain('easy', 'Turn left', {
      prompt: 'You turn left. From `north` you then look `west`, from `west` `south`, from `south` `east`, and from everything else `north`. Let the `match` give the new direction, and show it.',
      given: rust`let direction = "west";`,
      add: rust`let new = match direction {
    "north" => "west",
    "west" => "south",
    "south" => "east",
    _ => "north",
};
println!("{new}");`,
      hint: '`let new = match direction { … };`, with a semicolon at the end.',
      shows: 'south',
      again: [{ swap: [['direction = "west"', 'direction = "north"']], shows: 'west' }, { swap: [['direction = "west"', 'direction = "south"']], shows: 'east' }, { swap: [['direction = "west"', 'direction = "east"']], shows: 'north' }],
    }),
    inMain('medium', 'Vowel or not', {
      prompt: 'Show `vowel` for a, e, i, o and u, `letter` for every other small letter, and `no letter` for the rest.',
      given: rust`let sign = 'o';`,
      add: rust`match sign {
    'a' | 'e' | 'i' | 'o' | 'u' => println!("vowel"),
    'a'..='z' => println!("letter"),
    _ => println!("no letter"),
}`,
      hint: 'Join the vowels with `|`. The range `\'a\'..=\'z\'` comes after them.',
      shows: 'vowel',
      again: [{ swap: [["'o'", "'k'"]], shows: 'letter' }, { swap: [["'o'", "'5'"]], shows: 'no letter' }],
    }),
    inMain('medium', 'The school mark in words', {
      prompt: 'Show `excellent` for 90 to 100 points, `good` for 70 to 89, `passed` for 50 to 69, `failed` for 0 to 49, and `impossible` for everything else.',
      given: rust`let points = 72;`,
      add: rust`let words = match points {
    90..=100 => "excellent",
    70..=89 => "good",
    50..=69 => "passed",
    0..=49 => "failed",
    _ => "impossible",
};
println!("{words}");`,
      hint: 'Four ranges with `..=`, and `_` at the end.',
      shows: 'good',
      again: [{ swap: [['points = 72', 'points = 100']], shows: 'excellent' }, { swap: [['points = 72', 'points = 50']], shows: 'passed' }, { swap: [['points = 72', 'points = 0']], shows: 'failed' }, { swap: [['points = 72', 'points = -1']], shows: 'impossible' }],
    }),
    inMain('medium', 'Too early', {
      prompt: 'Everybody gets `Welcome` here, even Ana, who should get `Hello, boss`. Repair it.',
      starter: rust`let name = "Ana";
let greeting = match name {
    _ => "Welcome",
    "Ana" => "Hello, boss",
};
println!("{greeting}");`,
      answer: rust`let name = "Ana";
let greeting = match name {
    "Ana" => "Hello, boss",
    _ => "Welcome",
};
println!("{greeting}");`,
      hint: 'The first pattern that fits wins, and `_` fits everything.',
      shows: 'Hello, boss',
      again: { swap: [['name = "Ana"', 'name = "Ben"']], shows: 'Welcome' },
    }),
    inMain('hard', 'A small calculator', {
      prompt: 'Calculate with `a` and `b`, as `sign` says: `+`, `-`, `*` or `/`. Show the result, such as `42`. For every other sign, show `Unknown sign`, and if something is divided by 0, `Not by 0`.',
      given: rust`let a = 6;
let sign = '*';
let b = 7;`,
      add: rust`match sign {
    '+' => println!("{}", a + b),
    '-' => println!("{}", a - b),
    '*' => println!("{}", a * b),
    '/' if b == 0 => println!("Not by 0"),
    '/' => println!("{}", a / b),
    _ => println!("Unknown sign"),
}`,
      hint: 'For dividing, use two arms: one with the guard `if b == 0`, and then one without.',
      shows: '42',
      again: [{ swap: [["'*'", "'+'"]], shows: '13' }, { swap: [["'*'", "'/'"], ['b = 7', 'b = 2']], shows: '3' }, { swap: [["'*'", "'/'"], ['b = 7', 'b = 0']], shows: 'Not by 0' }, { swap: [["'*'", "'%'"]], shows: 'Unknown sign' }, { swap: [["'*'", "'-'"]], shows: '-1' }],
    }),
    inMain('hard', 'Rock, paper, scissors', {
      prompt: 'Show who wins: `Ana`, `Ben` or `Nobody`. Rock beats scissors, scissors beat paper, and paper beats rock. Match both at once.',
      given: rust`let ana = "paper";
let ben = "rock";`,
      add: rust`let winner = match (ana, ben) {
    ("rock", "scissors") | ("scissors", "paper") | ("paper", "rock") => "Ana",
    (a, b) if a == b => "Nobody",
    _ => "Ben",
};
println!("{winner}");`,
      hint: '`match (ana, ben)`. One arm holds the three pairs with which Ana wins.',
      shows: 'Ana',
      again: [{ swap: [['ben = "rock"', 'ben = "paper"']], shows: 'Nobody' }, { swap: [['ben = "rock"', 'ben = "scissors"']], shows: 'Ben' }, { swap: [['ana = "paper"', 'ana = "rock"'], ['ben = "rock"', 'ben = "scissors"']], shows: 'Ana' }],
    }),
    inMain('expert', 'FizzBuzz for one', {
      prompt: 'Show `Fizz` if the number can be divided by 3, `Buzz` for 5, `FizzBuzz` for both, and otherwise the number. Do it with **one** `match` on both rests: `match (n % 3, n % 5)`.',
      given: rust`let n = 30;`,
      add: rust`match (n % 3, n % 5) {
    (0, 0) => println!("FizzBuzz"),
    (0, _) => println!("Fizz"),
    (_, 0) => println!("Buzz"),
    _ => println!("{n}"),
}`,
      hint: 'A rest of 0 means "can be divided". `(0, _)` fits when the first is 0, whatever the second may be.',
      shows: 'FizzBuzz',
      again: [{ swap: [['n = 30', 'n = 9']], shows: 'Fizz' }, { swap: [['n = 30', 'n = 20']], shows: 'Buzz' }, { swap: [['n = 30', 'n = 7']], shows: '7' }],
      tests: [['Uses match', matches('\\bmatch\\b')]],
    }),
    inMain('expert', 'With the right ending', {
      prompt: 'Show the number with its English ending: `1st`, `2nd`, `3rd`, `4th`. Careful: 11, 12 and 13 end with `th`, but 21 is `21st` and 111 is `111th`.',
      given: rust`let n = 22;`,
      add: rust`let ending = match (n % 10, n % 100) {
    (_, 11..=13) => "th",
    (1, _) => "st",
    (2, _) => "nd",
    (3, _) => "rd",
    _ => "th",
};
println!("{n}{ending}");`,
      hint: 'Look at the last digit (`n % 10`) and at the last two (`n % 100`). The exceptions come first.',
      shows: '22nd',
      again: [{ swap: [['n = 22', 'n = 11']], shows: '11th' }, { swap: [['n = 22', 'n = 113']], shows: '113th' }, { swap: [['n = 22', 'n = 101']], shows: '101st' }, { swap: [['n = 22', 'n = 53']], shows: '53rd' }, { swap: [['n = 22', 'n = 40']], shows: '40th' }],
    }),
  ],
  questions: [
    mc('What does `_` mean in a `match`?', ['Everything else', 'Nothing', 'Zero', 'An empty text'], 0, 'It fits every value.', gives('other', rust`match 5 {
    1 => println!("one"),
    _ => println!("other"),
}`)),
    mc('What happens if a `match` on a number doesn\'t cover all numbers?', ['The program isn\'t compiled', 'It stops when such a number comes', 'Nothing is shown then', 'The last arm is taken'], 0, 'Rust makes sure that you forget nothing.', fails('E0004', rust`let n = 5;
match n {
    1 => println!("one"),
}`)),
    mc('What does this show?\n```\nmatch 4 {\n    1..=5 => println!("A"),\n    4 => println!("B"),\n    _ => println!("C"),\n}\n```', ['A', 'B', 'C', 'A and B'], 0, 'The first pattern that fits wins, and only that arm runs.', gives('A', rust`match 4 {
    1..=5 => println!("A"),
    4 => println!("B"),
    _ => println!("C"),
}`)),
    mc('How do you write "2 or 3" as a pattern?', ['2 | 3', '2 || 3', '2, 3', '2 or 3'], 0, 'In a pattern, it is a single `|`.', gives('yes', rust`match 3 {
    2 | 3 => println!("yes"),
    _ => println!("no"),
}`)),
    mc('What is a guard?', ['A condition after a pattern, such as `n if n > 9`', 'The last arm', 'The brackets around the arms', 'A second match'], 0, 'The arm fits only if the condition is true as well.', gives('large', rust`match 12 {
    n if n > 9 => println!("large"),
    _ => println!("small"),
}`)),
    mc('What does `let x = match 2 { 1 => 10, 2 => 20, _ => 0 };` give to `x`?', ['20', '2', '10', '0'], 0, 'A `match` can give a value, just like `if`.', gives('20', rust`let x = match 2 { 1 => 10, 2 => 20, _ => 0 };
println!("{x}");`)),
    mc('What must stand between the pattern and what to do?', ['=>', '->', ':', '=='], 0, 'The arrow with two lines.'),
    mc('What fits the pattern `(0, _)`?', ['Every pair whose first value is 0', 'Only (0, 0)', 'Every pair', 'Every pair with a 0 in it'], 0, 'The second value doesn\'t matter.', gives('yes', rust`match (0, 7) {
    (0, _) => println!("yes"),
    _ => println!("no"),
}`)),
    qShort('What do you call one line of a `match`, with pattern and arrow?', 'arm', 'A `match` may have as many arms as you like.'),
  ],
})
