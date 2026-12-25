// Decisions and loops: loop, break and continue. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'loop_break',
  title: 'loop, break and continue',
  paragraphs: [
    '`break` leaves a loop at once, and the program goes on after it. `continue` skips only the rest of this round.',
    example(rust`for n in 1..=10 {
    if n == 3 {
        continue;
    }
    if n == 6 {
        break;
    }
    print!("{n} ");
}
println!();`),
    `Rust has a loop that goes on for ever, called \`loop\`. It is meant to be left with \`break\`, somewhere in the middle:\n\n${example(rust`let mut n = 100;
loop {
    n += 1;
    if n % 7 == 0 && n % 11 == 0 {
        break;
    }
}
println!("{n}");`)}`,
    `A \`break\` can take a value with it, which is then the value of the whole \`loop\`:\n\n${example(rust`let mut n = 100;
let found = loop {
    n += 1;
    if n % 7 == 0 && n % 11 == 0 {
        break n;
    }
};
println!("{found}");`)}`,
    'That works only with `loop`. A `for` or `while` might end without a `break`, and then there would be no value.',
    'Be careful with `continue` in a `while` loop: if the line that changes the variable comes after it, that line is skipped as well, and the loop hangs.',
    'Reading until something special comes is a typical case: `if line == "stop" { break; }`.',
  ],
  sandboxCode: program(rust`let mut power = 1;
let first = loop {
    power *= 2;
    if power > 1000 {
        break power;
    }
};
println!("The first power of 2 above 1000 is {first}");`),
  sandboxSnippets: [
    snippet('Search and stop', program(rust`for letter in "hello world".chars() {
    if letter == ' ' {
        break;
    }
    print!("{letter}");
}
println!();`)),
    snippet('Skip some', program(rust`for n in 1..=10 {
    if n % 3 == 0 {
        continue;
    }
    print!("{n} ");
}
println!();`)),
    snippet('No value here', program(rust`// Shows an error: only loop can give a value with break.
let x = for n in 1..5 {
    if n == 3 {
        break n;
    }
};`)),
  ],
  readMore: BOOK('ch03-05-control-flow', 'The Rust Book: Control Flow'),
  challenges: [
    inMain('easy', 'Stop at the first', {
      prompt: 'Show the numbers one below the other, but stop **before** the first negative one.',
      given: rust`let numbers = [4, 8, 1, -2, 9];`,
      add: rust`for n in numbers {
    if n < 0 {
        break;
    }
    println!("{n}");
}`,
      hint: 'Ask first, and show after that.',
      shows: '4\n8\n1',
      again: { swap: [['[4, 8, 1, -2, 9]', '[5, -1, 6]']], shows: '5' },
    }),
    inMain('easy', 'Without thirteen', {
      prompt: 'Many hotels have no floor 13. Show the floors from 11 to `top` without it, in one line with a space after each: `11 12 14 15`.',
      given: rust`let top = 15;`,
      add: rust`for floor in 11..=top {
    if floor == 13 {
        continue;
    }
    print!("{floor} ");
}
println!();`,
      hint: '`continue` skips the rest of the round.',
      shows: '11 12 14 15',
      again: { swap: [['top = 15', 'top = 13']], shows: '11 12' },
    }),
    inMain('easy', 'The first one that fits', {
      prompt: 'Find the first number above `start` that can be divided by 17, and show it: `102`. Use `loop`.',
      given: rust`let start = 100;`,
      add: rust`let mut n = start + 1;
loop {
    if n % 17 == 0 {
        break;
    }
    n += 1;
}
println!("{n}");`,
      hint: 'Begin with `start + 1`. If it fits, `break`, otherwise go to the next one.',
      shows: '102',
      again: [{ swap: [['start = 100', 'start = 17']], shows: '34' }, { swap: [['start = 100', 'start = 0']], shows: '17' }],
      tests: [['Uses loop', matches('\\bloop\\b')]],
    }),
    inMain('medium', 'Sum until stop', {
      prompt: 'Read numbers, one in each line, until the line is `stop`, and show their sum: `Sum: 15`. What comes after `stop` doesn\'t count.',
      headers: ['std::io'],
      add: rust`let mut sum = 0;
for line in io::stdin().lines() {
    let line = line.unwrap();
    if line.trim() == "stop" {
        break;
    }
    let n: i32 = line.trim().parse().unwrap();
    sum += n;
}
println!("Sum: {sum}");`,
      hint: 'Compare the text with `"stop"` before you turn it into a number.',
      input: '4\n5\n6\nstop\n100\n',
      shows: 'Sum: 15',
      again: { input: 'stop\n7\n', shows: 'Sum: 0' },
    }),
    inMain('medium', 'The hanging loop', {
      prompt: 'This loop hangs at 3. Repair it, so that it shows `1 2 4 5`, with a space after each.',
      starter: rust`let last = 5;
let mut n = 1;
while n <= last {
    if n == 3 {
        continue;
    }
    print!("{n} ");
    n += 1;
}
println!();`,
      answer: rust`let last = 5;
let mut n = 1;
while n <= last {
    if n == 3 {
        n += 1;
        continue;
    }
    print!("{n} ");
    n += 1;
}
println!();`,
      hint: 'With `continue`, the line `n += 1;` is skipped. Add 1 before it, or use a `for` loop.',
      shows: '1 2 4 5',
      again: { swap: [['last = 5', 'last = 3']], shows: '1 2' },
    }),
    inMain('medium', 'break with a value', {
      prompt: 'Let a `loop` **give** the smallest power of 3 above the limit: 1, 3, 9, 27 and so on. Keep it in `result`, and show it: `Result: 243`.',
      given: rust`let limit = 100;
let mut power = 1;`,
      add: rust`let result = loop {
    if power > limit {
        break power;
    }
    power *= 3;
};
println!("Result: {result}");`,
      hint: '`let result = loop { … break power; … };`, with a semicolon at the end.',
      shows: 'Result: 243',
      again: [{ swap: [['limit = 100', 'limit = 0']], shows: 'Result: 1' }, { swap: [['limit = 100', 'limit = 243']], shows: 'Result: 729' }],
      tests: [['break takes a value with it', matches('break\\s+[\\w(]')]],
    }),
    inMain('hard', 'Is it a prime?', {
      prompt: 'A prime number can only be divided by 1 and itself. The smallest is 2. Show `prime` or `no prime`, and stop as soon as you find a divisor.',
      given: rust`let n = 91;`,
      add: rust`let mut prime = n >= 2;
for i in 2..n {
    if n % i == 0 {
        prime = false;
        break;
    }
}
if prime {
    println!("prime");
} else {
    println!("no prime");
}`,
      hint: 'Try all numbers from 2 up to the one before `n`. A `bool` remembers the answer. And 1 isn\'t a prime.',
      shows: 'no prime',
      again: [{ swap: [['n = 91', 'n = 97']], shows: 'prime' }, { swap: [['n = 91', 'n = 2']], shows: 'prime' }, { swap: [['n = 91', 'n = 1']], shows: 'no prime' }],
    }),
    inMain('hard', 'Where is it?', {
      prompt: 'Show the place of the first `wanted` in the text, counted from 1, such as `Place 5`. If it isn\'t there, show `Not found`.',
      given: rust`let text = "chocolate";
let wanted = 'o';`,
      add: rust`let mut place = 0;
for (i, letter) in text.chars().enumerate() {
    if letter == wanted {
        place = i + 1;
        break;
    }
}
if place == 0 {
    println!("Not found");
} else {
    println!("Place {place}");
}`,
      hint: 'Start with a place of 0, which means "not found". `enumerate()` counts from 0, so add 1.',
      shows: 'Place 3',
      again: [{ swap: [["'o'", "'x'"]], shows: 'Not found' }, { swap: [["'o'", "'c'"]], shows: 'Place 1' }, { swap: [["'o'", "'e'"]], shows: 'Place 9' }],
    }),
    inMain('expert', 'The cash box', {
      prompt: 'Each line is `in`, `out` or `end`, the first two with an amount. If there isn\'t enough money for an `out`, show `Refused: 80` and go on. After `end`, show what is in the box: `Box: 70`. It begins with 0.',
      headers: ['std::io'],
      add: rust`let mut cash = 0;
for line in io::stdin().lines() {
    let line = line.unwrap();
    if line.trim() == "end" {
        break;
    }
    let (what, amount) = line.trim().split_once(' ').unwrap();
    let amount: i32 = amount.parse().unwrap();
    if what == "in" {
        cash += amount;
        continue;
    }
    if amount > cash {
        println!("Refused: {amount}");
        continue;
    }
    cash -= amount;
}
println!("Box: {cash}");`,
      hint: 'First ask for `end`. Then `split_once(\' \')` gives you the word and the amount.',
      input: 'in 50\nout 80\nin 40\nout 20\nend\nin 1000\n',
      shows: 'Refused: 80\nBox: 70',
      again: { input: 'out 1\nin 5\nout 5\nend\n', shows: 'Refused: 1\nBox: 0' },
    }),
    inMain('expert', 'Three tries', {
      prompt: 'Somebody has three tries to type the right code. After a wrong one, show how many are left: `Wrong, 2 left`. If it is right, show `Open` and stop. After the third wrong one, show `Locked`, and nothing more.',
      headers: ['std::io'],
      given: rust`let code = "4711";`,
      add: rust`let mut tries = 3;
for line in io::stdin().lines() {
    if line.unwrap().trim() == code {
        println!("Open");
        break;
    }
    tries -= 1;
    if tries == 0 {
        println!("Locked");
        break;
    }
    println!("Wrong, {tries} left");
}`,
      hint: 'Two ways lead out of the loop: the right code, and no tries left.',
      input: '1234\n4711\n',
      shows: 'Wrong, 2 left\nOpen',
      again: [{ input: '1\n2\n3\n4711\n', shows: 'Wrong, 2 left\nWrong, 1 left\nLocked' }, { input: '4711\n', shows: 'Open' }],
    }),
  ],
  questions: [
    mc('What does `break` do?', ['It leaves the loop', 'It skips one round', 'It ends the program', 'It waits'], 0, 'The program goes on after the loop.', gives('1end', rust`for i in 1..5 {
    if i == 2 {
        break;
    }
    print!("{i}");
}
println!("end");`)),
    mc('What does `continue` do?', ['It goes on with the next round', 'It leaves the loop', 'It repeats the same round', 'Nothing'], 0, 'Only the rest of this round is skipped.', gives('134', rust`for i in 1..5 {
    if i == 2 {
        continue;
    }
    print!("{i}");
}`)),
    mc('When does a `loop` end?', ['When it reaches a break', 'After 10 rounds', 'When its condition is false', 'Never, it can\'t be ended'], 0, 'It has no condition of its own.'),
    mc('Which loop can give a value with `break`?', ['loop', 'for', 'while', 'All of them'], 0, 'The others might end without a `break`.', fails('E0571', rust`let x = while true {
    break 5;
};`)),
    mc('What does this show?\n```\nlet mut n = 0;\nlet x = loop {\n    n += 2;\n    if n > 5 {\n        break n * 10;\n    }\n};\nprintln!("{x}");\n```', ['60', '6', '50', '20'], 0, 'At 6 the loop ends, and it gives 60.', gives('60', rust`let mut n = 0;
let x = loop {
    n += 2;
    if n > 5 {
        break n * 10;
    }
};
println!("{x}");`)),
    mc('Why does `continue` often make a `while` loop hang?', ['The line that changes the variable is skipped', 'It isn\'t allowed there', 'It starts the loop again from 0', 'It makes the loop slow'], 0, 'In a `for` loop, this can\'t happen.'),
    mc('What does this show?\n```\nfor c in "a,b".chars() {\n    if c == \',\' {\n        break;\n    }\n    print!("{c}");\n}\n```', ['a', 'a,', 'ab', 'a,b'], 0, 'At the comma, the loop is left before anything is shown.', gives('a', rust`for c in "a,b".chars() {
    if c == ',' {
        break;
    }
    print!("{c}");
}`)),
    mc('A search has found what it wanted. What is `break` good for?', ['The loop needn\'t look at the rest', 'The result becomes more exact', 'It shows the result', 'It is always needed'], 0, 'And a later hit can\'t replace the first one.'),
    qShort('Which word skips the rest of a round?', 'continue', 'The next round begins at once.'),
  ],
})
