// Functions: Yes-or-no functions. Lesson, Try-it snippets, challenges and quiz.
import { fnExample, fnGives, fnProgram, fnTask, gives, makeTopic, matches, mc, qShort, rust, snippet, STD } from '../_builders.mjs'

export default makeTopic({
  id: 'yes_no',
  title: 'Yes-or-no functions',
  paragraphs: [
    'Many functions answer a question. They give back a `bool`, and their name often begins with `is_`, `has_` or `can_`.',
    fnExample(rust`fn is_even(n: i32) -> bool {
    n % 2 == 0
}`, rust`if is_even(8) {
    println!("Two teams of the same size");
}`),
    'A comparison is already `true` or `false`, so it can be the result directly. `if n % 2 == 0 { true } else { false }` says the same in a long-winded way.',
    'In an `if`, such a call reads almost like a sentence. And `!is_even(n)` is its opposite.',
    `If a loop looks for something, \`return\` ends the search as soon as the answer is clear. Only when the loop is over do you know that nothing was found:\n\n${fnExample(rust`fn has_digit(text: &str) -> bool {
    for sign in text.chars() {
        if sign.is_ascii_digit() {
            return true;
        }
    }
    false
}`, rust`println!("{} {}", has_digit("room 7"), has_digit("room"));`)}`,
    'A typical mistake is an `else { return false; }` inside the loop. Then the answer depends on the first character alone.',
    'Such functions are easy to test, and easy to combine: `is_long(word) && has_digit(word)`.',
  ],
  sandboxCode: fnProgram(rust`fn is_weekend(day: &str) -> bool {
    day == "Saturday" || day == "Sunday"
}`, rust`for day in ["Friday", "Saturday"] {
    println!("{day}: {}", is_weekend(day));
}`),
  sandboxSnippets: [
    snippet('Too early', fnProgram(rust`// Wrong: this looks only at the first character.
fn has_digit(text: &str) -> bool {
    for sign in text.chars() {
        if sign.is_ascii_digit() {
            return true;
        } else {
            return false;
        }
    }
    false
}`, 'println!("{}", has_digit("room 7"));')),
    snippet('Combined', fnProgram(rust`fn is_small(n: i32) -> bool {
    n < 10
}

fn is_odd(n: i32) -> bool {
    n % 2 != 0
}`, rust`for n in 5..12 {
    if is_small(n) && !is_odd(n) {
        println!("{n}");
    }
}`)),
  ],
  readMore: STD('primitive.bool', 'Rust reference: bool'),
  challenges: [
    fnTask('easy', 'Grown up?', {
      prompt: 'Write `is_adult(age: i32) -> bool`: from 18 on, the answer is `true`.',
      write: 'fn is_adult(age: i32) -> bool {\n    age >= 18\n}',
      main: 'println!("{}", is_adult(20));',
      hint: 'The comparison itself is the result.',
      shows: 'true',
      calls: [['is_adult(18)', true], ['is_adult(17)', false]],
    }),
    fnTask('easy', 'Divisible', {
      prompt: 'Write `divides(a: i32, b: i32) -> bool`, which says whether `b` can be divided by `a` without a rest. `divides(3, 12)` is true.',
      write: 'fn divides(a: i32, b: i32) -> bool {\n    b % a == 0\n}',
      main: 'println!("{}", divides(3, 12));',
      hint: 'Look at the rest of `b` divided by `a`.',
      shows: 'true',
      calls: [['divides(12, 3)', false], ['divides(7, 49)', true], ['divides(5, 12)', false], ['divides(4, 0)', true]],
    }),
    fnTask('easy', 'Shorter, please', {
      prompt: 'This works, but takes five lines for what fits into one. Make the comparison itself the result, without `if`.',
      starter: fnProgram('fn is_hot(degrees: i32) -> bool {\n    if degrees > 30 {\n        return true;\n    } else {\n        return false;\n    }\n}', 'println!("{}", is_hot(35));'),
      answer: fnProgram('fn is_hot(degrees: i32) -> bool {\n    degrees > 30\n}', 'println!("{}", is_hot(35));'),
      hint: '`degrees > 30` is already true or false.',
      shows: 'true',
      calls: [['is_hot(30)', false], ['is_hot(31)', true]],
      tests: [['Works without if', matches('^(?![\\s\\S]*\\bif\\b)')]],
    }),
    fnTask('medium', 'Is the letter in it?', {
      prompt: 'Write `has_letter(word: &str, wanted: char) -> bool` with a loop, without `contains`.',
      write: 'fn has_letter(word: &str, wanted: char) -> bool {\n    for letter in word.chars() {\n        if letter == wanted {\n            return true;\n        }\n    }\n    false\n}',
      main: 'println!("{}", has_letter("river", \'v\'));',
      hint: '`return true;` as soon as you find it. After the loop, the answer is `false`.',
      shows: 'true',
      calls: [["has_letter(\"river\", 'x')", false], ["has_letter(\"river\", 'e')", true], ["has_letter(\"\", 'a')", false]],
      tests: [['Works without contains', matches('^(?![\\s\\S]*contains)')]],
    }),
    fnTask('medium', 'Too early', {
      prompt: 'This should say whether **all** characters are digits. For `"4x7"` it says `true`, and that is wrong. Repair it.',
      starter: fnProgram('fn only_digits(text: &str) -> bool {\n    for sign in text.chars() {\n        if sign.is_ascii_digit() {\n            return true;\n        }\n    }\n    false\n}', 'println!("{}", only_digits("4x7"));'),
      answer: fnProgram('fn only_digits(text: &str) -> bool {\n    for sign in text.chars() {\n        if !sign.is_ascii_digit() {\n            return false;\n        }\n    }\n    true\n}', 'println!("{}", only_digits("4x7"));'),
      hint: 'One digit doesn\'t prove anything, but one other sign does. So look for the opposite, and turn both answers round.',
      shows: 'false',
      calls: [['only_digits("4711")', true], ['only_digits("471b")', false], ['only_digits("x")', false]],
    }),
    fnTask('medium', 'A prime?', {
      prompt: 'Write `is_prime(n: u32) -> bool`. A prime can only be divided by 1 and itself, and the smallest one is 2. `main` shows the primes up to 20.',
      write: 'fn is_prime(n: u32) -> bool {\n    if n < 2 {\n        return false;\n    }\n    for i in 2..n {\n        if n % i == 0 {\n            return false;\n        }\n    }\n    true\n}',
      main: 'for n in 0..=20 {\n    if is_prime(n) {\n        print!("{n} ");\n    }\n}\nprintln!();',
      hint: 'First settle 0 and 1. Then one divisor is enough for `return false;`.',
      shows: '2 3 5 7 11 13 17 19',
      calls: [['is_prime(1)', false], ['is_prime(2)', true], ['is_prime(91)', false], ['is_prime(97)', true]],
    }),
    fnTask('hard', 'Reads the same both ways', {
      prompt: 'Write `is_palindrome(text: &str) -> bool`. Only letters count, and small and capital ones are the same: `"Never odd or even"` is one.',
      write: 'fn is_palindrome(text: &str) -> bool {\n    let mut letters = String::new();\n    let mut turned = String::new();\n    for letter in text.to_lowercase().chars() {\n        if letter.is_alphabetic() {\n            letters.push(letter);\n            turned.insert(0, letter);\n        }\n    }\n    letters == turned\n}',
      main: 'println!("{}", is_palindrome("Never odd or even"));',
      hint: 'Build two texts of the letters: one as usual, one the other way round. `turned.insert(0, letter)` puts a character in front.',
      shows: 'true',
      calls: [['is_palindrome("Rust")', false], ['is_palindrome("Anna")', true], ['is_palindrome("Was it a car or a cat I saw?")', true], ['is_palindrome("ab")', false]],
    }),
    fnTask('hard', 'May I use this name?', {
      prompt: 'Write `is_good_name(name: &str) -> bool` for the names of players: 3 to 10 characters, only small letters a to z, digits and `_`, and the first one must be a letter.',
      write: 'fn is_good_name(name: &str) -> bool {\n    let length = name.chars().count();\n    if length < 3 || length > 10 {\n        return false;\n    }\n    for (i, sign) in name.chars().enumerate() {\n        if i == 0 && !sign.is_ascii_lowercase() {\n            return false;\n        }\n        if !sign.is_ascii_lowercase() && !sign.is_ascii_digit() && sign != \'_\' {\n            return false;\n        }\n    }\n    true\n}',
      main: 'println!("{}", is_good_name("super_ana7"));',
      hint: 'Settle the length first. Then look for anything that is **not** allowed.',
      shows: 'true',
      calls: [['is_good_name("jo")', false], ['is_good_name("7up")', false], ['is_good_name("super_ana77")', false], ['is_good_name("Ana")', false], ['is_good_name("a-b-c")', false], ['is_good_name("abc")', true]],
    }),
    fnTask('expert', 'A valid time', {
      prompt: 'Write `is_time(text: &str) -> bool`. A valid time has exactly the form `09:30`, with two digits, a colon and two digits, up to `23:59`.',
      write: 'fn is_time(text: &str) -> bool {\n    if text.len() != 5 {\n        return false;\n    }\n    for (i, sign) in text.chars().enumerate() {\n        if i == 2 && sign != \':\' {\n            return false;\n        }\n        if i != 2 && !sign.is_ascii_digit() {\n            return false;\n        }\n    }\n    let hour: i32 = text[..2].parse().unwrap();\n    let minute: i32 = text[3..].parse().unwrap();\n    hour < 24 && minute < 60\n}',
      main: 'println!("{}", is_time("09:30"));',
      hint: 'First make sure that every place holds the right kind of sign. Then you can safely parse `text[..2]` and `text[3..]`.',
      shows: 'true',
      calls: [['is_time("24:00")', false], ['is_time("23:59")', true], ['is_time("9:30")', false], ['is_time("ab:cd")', false], ['is_time("12:60")', false], ['is_time("12-30")', false]],
    }),
    fnTask('expert', 'Perfect numbers', {
      prompt: 'A number is perfect if its divisors, without itself, add up to it: 6 is 1 + 2 + 3. Write `is_perfect(n: u32) -> bool`. `main` shows all perfect numbers up to 1000.',
      write: 'fn is_perfect(n: u32) -> bool {\n    let mut sum = 0;\n    for i in 1..n {\n        if n % i == 0 {\n            sum += i;\n        }\n    }\n    n > 0 && sum == n\n}',
      main: 'for n in 0..=1000 {\n    if is_perfect(n) {\n        println!("{n}");\n    }\n}',
      hint: 'Add up all numbers below `n` that divide it. And 0 isn\'t perfect, although the sum fits.',
      shows: '6\n28\n496',
      calls: [['is_perfect(0)', false], ['is_perfect(1)', false], ['is_perfect(28)', true], ['is_perfect(12)', false]],
    }),
  ],
  questions: [
    mc('Which type does a yes-or-no function give back?', ['bool', 'i32', 'char', 'String'], 0, 'It is `true` or `false`.'),
    mc('Which function body is the best for "is n negative?"', ['n < 0', 'if n < 0 { true } else { false }', 'n < 0;', 'return (n < 0) == true;'], 0, 'The comparison itself is the answer.', fnGives('true', 'fn is_negative(n: i32) -> bool {\n    n < 0\n}', 'println!("{}", is_negative(-1));')),
    mc('A loop looks for a digit. When may you say "there is none"?', ['After the loop', 'After the first character', 'As soon as one character isn\'t a digit', 'Before the loop'], 0, 'Only then have all characters been seen.'),
    mc('A loop checks whether all characters are digits. When is the answer `false` clear?', ['As soon as one isn\'t a digit', 'As soon as one is a digit', 'Only after the loop', 'Never'], 0, 'One is enough to disprove "all".'),
    mc('What does `!is_open(5)` mean?', ['The opposite of what is_open(5) says', 'An important call', 'An error', 'is_open is called twice'], 0, 'The `!` turns a `bool` round.', fnGives('false', 'fn is_open(hour: i32) -> bool {\n    hour < 18\n}', 'println!("{}", !is_open(5));')),
    mc('What does this show?\n```\nfn f(t: &str) -> bool {\n    for c in t.chars() {\n        if c == \'a\' {\n            return true;\n        }\n    }\n    false\n}\n\nfn main() {\n    println!("{}", f(""));\n}\n```', ['false', 'true', 'Nothing', 'An error'], 0, 'The loop doesn\'t run at all for an empty text.', fnGives('false', 'fn f(t: &str) -> bool {\n    for c in t.chars() {\n        if c == \'a\' {\n            return true;\n        }\n    }\n    false\n}', 'println!("{}", f(""));')),
    mc('Which name is best for a function that asks whether a year is a leap year?', ['is_leap_year', 'leap', 'calculate', 'year_function'], 0, '`if is_leap_year(2028)` reads like a sentence.'),
    mc('What happens to the lines after `return true;` in the same part?', ['They are never run', 'They run first', 'They run once', 'They run after main'], 0, '`return` leaves the function at once.'),
    qShort('What does `!true` give?', 'false', 'The `!` means "not".', gives('false', 'println!("{}", !true);')),
  ],
})
