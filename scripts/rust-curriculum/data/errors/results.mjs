// Handling errors: Result: the value or the reason. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, isTrue, makeTopic, mc, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'results',
  title: 'Result: the value or the reason',
  paragraphs: [
    'An `Option` says that there is nothing. But often you want to know **why**. For that, Rust has `Result`, an enum with two variants: `Ok(value)` if it worked, and `Err(reason)` if it didn\'t.',
    fnExample(rust`fn divide(a: i32, b: i32) -> Result<i32, String> {
    if b == 0 {
        return Err("can't divide by 0".to_string());
    }
    Ok(a / b)
}`, rust`match divide(7, 0) {
    Ok(n) => println!("The result is {n}"),
    Err(reason) => println!("Not possible: {reason}"),
}`),
    'The type has two parts: `Result<i32, String>` is a number if it works, and otherwise a text with the reason. So you see at once from the first line of a function that it may fail. In many languages, you only find out when it happens.',
    `You know \`parse()\` already. It gives a \`Result\`, too:\n\n${example(rust`for text in ["42", "4x", ""] {
    match text.parse::<i32>() {
        Ok(n) => println!("{n}"),
        Err(e) => println!("{text:?}: {e}"),
    }
}`)}`,
    'Most methods of `Option` exist here as well:',
    '| Method | What it gives |\n| --- | --- |\n| `is_ok()`, `is_err()` | `true` or `false` |\n| `unwrap_or(0)` | the value, or 0 |\n| `ok()` | an `Option`, without the reason |\n| `unwrap()`, `expect("…")` | the value, or a panic |\n| `map(\\|n\\| …)` | changes the value, if there is one |\n| `map_err(\\|e\\| …)` | changes the reason, if there is one |',
    'If you ignore a `Result`, Rust complains. An error should never get lost silently. In CodeQuest, that even counts as a mistake.',
  ],
  sandboxCode: fnProgram(rust`fn check_name(name: &str) -> Result<String, String> {
    if name.is_empty() {
        return Err("the name is empty".to_string());
    }
    if name.chars().count() > 10 {
        return Err(format!("{name} is too long"));
    }
    Ok(name.to_uppercase())
}`, rust`for name in ["Ana", "", "Maximilianus"] {
    println!("{:?}", check_name(name));
}`),
  sandboxSnippets: [
    snippet('Ignored', fnProgram(rust`// Shows an error: nobody looks at the result.
fn save(name: &str) -> Result<(), String> {
    if name.is_empty() { Err("no name".to_string()) } else { Ok(()) }
}`, rust`save("");
println!("saved?");`)),
    snippet('Nothing to give back', fnProgram(rust`fn check(age: i32) -> Result<(), String> {
    if age < 0 {
        return Err(format!("{age} is impossible"));
    }
    Ok(())
}`, rust`println!("{:?} {:?}", check(5), check(-5));`)),
  ],
  readMore: BOOK('ch09-02-recoverable-errors-with-result', 'The Rust Book: Result'),
  challenges: [
    fnTask('easy', 'With a reason', {
      prompt: 'Write `half(n: i32) -> Result<i32, String>`, which gives the half of an even number. For an odd one, the reason is `7 is odd`, with the right number.',
      write: 'fn half(n: i32) -> Result<i32, String> {\n    if n % 2 == 0 {\n        Ok(n / 2)\n    } else {\n        Err(format!("{n} is odd"))\n    }\n}',
      main: 'println!("{:?} {:?}", half(10), half(7));',
      hint: '`Ok(…)` around the value, and `Err(format!(…))` around the reason.',
      shows: 'Ok(5) Err("7 is odd")',
      calls: [['half(0)', 'Ok(0)'], ['half(-3)', 'Err("-3 is odd".to_string())']],
    }),
    fnTask('easy', 'Show both', {
      prompt: 'Write `text(result: Result<i32, String>) -> String`: `Result: 5`, or `Problem: no number`.',
      write: 'fn text(result: Result<i32, String>) -> String {\n    match result {\n        Ok(n) => format!("Result: {n}"),\n        Err(reason) => format!("Problem: {reason}"),\n    }\n}',
      main: 'println!("{}", text(Ok(5)));\nprintln!("{}", text(Err("no number".to_string())));',
      hint: 'A `match` with `Ok(n)` and `Err(reason)`.',
      shows: 'Result: 5\nProblem: no number',
      calls: [['text(Ok(-1))', '"Result: -1"'], ['text(Err("x".to_string()))', '"Problem: x"']],
    }),
    fnTask('easy', 'Or else 1', {
      prompt: 'Write `pieces(text: &str) -> i32`, which turns a text into a number. If that doesn\'t work, it is 1. Use `unwrap_or`.',
      write: 'fn pieces(text: &str) -> i32 {\n    text.trim().parse().unwrap_or(1)\n}',
      main: 'println!("{} {}", pieces(" 12 "), pieces("many"));',
      hint: '`text.trim().parse().unwrap_or(1)`',
      shows: '12 1',
      calls: [['pieces("")', 1], ['pieces("-4")', -4]],
      tests: [['Uses unwrap_or', uses('unwrap_or')]],
    }),
    fnTask('medium', 'A good password?', {
      prompt: 'Write `check(password: &str) -> Result<(), String>`. The reasons, in this order: `too short` with fewer than 8 characters, `no digit` without a digit, `has a space` with a space. If all is well, it is `Ok(())`.',
      write: "fn check(password: &str) -> Result<(), String> {\n    if password.chars().count() < 8 {\n        return Err(\"too short\".to_string());\n    }\n    if !password.chars().any(|c| c.is_ascii_digit()) {\n        return Err(\"no digit\".to_string());\n    }\n    if password.contains(' ') {\n        return Err(\"has a space\".to_string());\n    }\n    Ok(())\n}",
      main: 'for p in ["crab", "crabcrab", "crab crab 7", "crabcrab7"] {\n    println!("{:?}", check(p));\n}',
      hint: 'Three times `if … { return Err(…); }`, and at the end `Ok(())`: it worked, and there is nothing to give back.',
      shows: 'Err("too short")\nErr("no digit")\nErr("has a space")\nOk(())',
      calls: [['check("éééééé7")', 'Err("too short".to_string())'], ['check("1234567 ")', 'Err("has a space".to_string())']],
    }),
    fnTask('medium', 'A better reason', {
      prompt: 'The reason from `parse` doesn\'t say what was typed. Write `number(text: &str) -> Result<i32, String>`, whose reason is `"4x" isn\'t a number`, with quotes. Use `map_err`: it changes the reason and leaves an `Ok` alone.',
      write: 'fn number(text: &str) -> Result<i32, String> {\n    text.parse().map_err(|_| format!("{text:?} isn\'t a number"))\n}',
      main: 'for text in ["42", "4x"] {\n    match number(text) {\n        Ok(n) => println!("{n}"),\n        Err(reason) => println!("{reason}"),\n    }\n}',
      hint: '`text.parse().map_err(|_| format!("{text:?} isn\'t a number"))`. With `{:?}`, a text is shown with quotes.',
      shows: '42\n"4x" isn\'t a number',
      calls: [['number("")', 'Err("\\"\\" isn\'t a number".to_string())'], ['number("-1")', 'Ok(-1)']],
    }),
    fnTask('medium', 'Count the good ones', {
      prompt: 'Write `sum_up(text: &str) -> (i32, usize)`, which adds all numbers in a text and also counts the words that aren\'t numbers: `3 x 4 y` gives `(7, 2)`.',
      write: 'fn sum_up(text: &str) -> (i32, usize) {\n    let mut sum = 0;\n    let mut bad = 0;\n    for word in text.split_whitespace() {\n        match word.parse::<i32>() {\n            Ok(n) => sum += n,\n            Err(_) => bad += 1,\n        }\n    }\n    (sum, bad)\n}',
      main: 'println!("{:?}", sum_up("3 x 4 y"));',
      hint: 'A `match` in the loop. The reason doesn\'t matter here, so `Err(_)`.',
      shows: '(7, 2)',
      calls: [['sum_up("")', '(0, 0)'], ['sum_up("1 2 3")', '(6, 0)'], ['sum_up("1.5")', '(0, 1)']],
    }),
    fnTask('hard', 'From one to the other', {
      prompt: 'Write `find_seat(taken: &[u32], wanted: u32) -> Result<u32, String>`. The plane has seats 1 to 100. For others: `there is no seat 101`. If the seat is taken, the reason suggests the next free one after it: `seat 5 is taken, try 7`. If none is free after it: `seat 5 is taken`.',
      write: 'fn find_seat(taken: &[u32], wanted: u32) -> Result<u32, String> {\n    if !(1..=100).contains(&wanted) {\n        return Err(format!("there is no seat {wanted}"));\n    }\n    if !taken.contains(&wanted) {\n        return Ok(wanted);\n    }\n    for seat in wanted + 1..=100 {\n        if !taken.contains(&seat) {\n            return Err(format!("seat {wanted} is taken, try {seat}"));\n        }\n    }\n    Err(format!("seat {wanted} is taken"))\n}',
      main: 'let taken = [5, 6, 100];\nfor wanted in [4, 5, 100, 101] {\n    println!("{:?}", find_seat(&taken, wanted));\n}',
      hint: 'Settle the two simple cases first. Then a loop from the next seat to the last one.',
      shows: 'Ok(4)\nErr("seat 5 is taken, try 7")\nErr("seat 100 is taken")\nErr("there is no seat 101")',
      calls: [['find_seat(&[], 0)', 'Err("there is no seat 0".to_string())'], ['find_seat(&[], 1)', 'Ok(1)']],
    }),
    fnTask('hard', 'Everything or nothing', {
      prompt: 'Write `transfer(accounts: &mut Vec<i32>, from: usize, to: usize, amount: i32) -> Result<(), String>`. The reasons, in this order: `no account 7` (check `from` first), `the amount must be positive`, `only 20 left`. If there is a reason, **nothing** may have changed.',
      write: 'fn transfer(accounts: &mut Vec<i32>, from: usize, to: usize, amount: i32) -> Result<(), String> {\n    for account in [from, to] {\n        if account >= accounts.len() {\n            return Err(format!("no account {account}"));\n        }\n    }\n    if amount <= 0 {\n        return Err("the amount must be positive".to_string());\n    }\n    if accounts[from] < amount {\n        return Err(format!("only {} left", accounts[from]));\n    }\n    accounts[from] -= amount;\n    accounts[to] += amount;\n    Ok(())\n}',
      main: 'let mut accounts = vec![50, 20];\nprintln!("{:?} {accounts:?}", transfer(&mut accounts.clone(), 1, 0, 30));\nmatch transfer(&mut accounts, 0, 1, 30) {\n    Ok(()) => println!("{accounts:?}"),\n    Err(reason) => println!("{reason}"),\n}',
      hint: 'First **all** checks, and only after that the changes.',
      shows: 'Err("only 20 left") [50, 20]\n[20, 50]',
      tests: [['Unknown accounts', isTrue('transfer(&mut vec![1], 7, 9, 1) == Err("no account 7".to_string()) && transfer(&mut vec![1], 0, 9, 1) == Err("no account 9".to_string())')], ['Nothing changes when it fails', isTrue('{ let mut a = vec![5, 5]; transfer(&mut a, 0, 1, 6).is_err() && transfer(&mut a, 0, 1, 0).is_err() && transfer(&mut a, 0, 2, 1).is_err() && a == [5, 5] }')]],
    }),
    fnTask('expert', 'Roman numbers', {
      prompt: 'Write `from_roman(text: &str) -> Result<u32, String>` for `I V X L C D M`. If a smaller sign stands before a larger one, it is taken away: `IX` is 9. The reasons: `empty` for an empty text, and `Z isn\'t a Roman digit` for the first wrong sign. You needn\'t check whether the order makes sense.',
      write: "fn value(sign: char) -> Result<u32, String> {\n    match sign {\n        'I' => Ok(1),\n        'V' => Ok(5),\n        'X' => Ok(10),\n        'L' => Ok(50),\n        'C' => Ok(100),\n        'D' => Ok(500),\n        'M' => Ok(1000),\n        _ => Err(format!(\"{sign} isn't a Roman digit\")),\n    }\n}\n\nfn from_roman(text: &str) -> Result<u32, String> {\n    let mut values = Vec::new();\n    for sign in text.chars() {\n        match value(sign) {\n            Ok(v) => values.push(v),\n            Err(reason) => return Err(reason),\n        }\n    }\n    if values.is_empty() {\n        return Err(\"empty\".to_string());\n    }\n    let mut sum = 0;\n    let mut largest = 0;\n    for v in values.into_iter().rev() {\n        if v < largest {\n            sum -= v;\n        } else {\n            sum += v;\n            largest = v;\n        }\n    }\n    Ok(sum)\n}",
      main: 'for text in ["XIV", "MCMXCIX", "XZ", ""] {\n    println!("{:?}", from_roman(text));\n}',
      hint: 'First turn all signs into numbers. Then go through them from the back: a value that is smaller than the largest one so far is taken away.',
      shows: 'Ok(14)\nOk(1999)\nErr("Z isn\'t a Roman digit")\nErr("empty")',
      calls: [['from_roman("III")', 'Ok(3)'], ['from_roman("MMXXVI")', 'Ok(2026)'], ['from_roman("i")', 'Err("i isn\'t a Roman digit".to_string())']],
    }),
    fnTask('expert', 'Try again', {
      prompt: 'The network sometimes fails. Write `with_retry(results: &[Result<i32, String>], tries: usize) -> Result<i32, String>`. The list says what each attempt will give, one after the other. Take the first `Ok`. After `tries` failed attempts, or when the list ends, give up with `gave up after 3 tries: timeout`, where the last reason comes at the end. With no attempt at all, it is `never tried`.',
      write: 'fn with_retry(results: &[Result<i32, String>], tries: usize) -> Result<i32, String> {\n    let mut last = None;\n    let mut count = 0;\n    for result in results.iter().take(tries) {\n        count += 1;\n        match result {\n            Ok(n) => return Ok(*n),\n            Err(reason) => last = Some(reason),\n        }\n    }\n    match last {\n        Some(reason) => Err(format!("gave up after {count} tries: {reason}")),\n        None => Err("never tried".to_string()),\n    }\n}',
      main: 'let no = |text: &str| Err(text.to_string());\nprintln!("{:?}", with_retry(&[no("busy"), Ok(7)], 3));\nprintln!("{:?}", with_retry(&[no("busy"), no("busy"), no("timeout"), Ok(7)], 3));',
      hint: '`results.iter().take(tries)` gives at most that many. Remember the last reason in an `Option`.',
      shows: 'Ok(7)\nErr("gave up after 3 tries: timeout")',
      calls: [['with_retry(&[], 5)', 'Err("never tried".to_string())'], ['with_retry(&[Ok(1)], 0)', 'Err("never tried".to_string())'], ['with_retry(&[Err("x".to_string())], 5)', 'Err("gave up after 1 tries: x".to_string())']],
    }),
  ],
  questions: [
    mc('Which two variants does `Result` have?', ['Ok and Err', 'Some and None', 'Yes and No', 'Good and Bad'], 0, '`Ok` carries the value, and `Err` the reason.'),
    mc('What does `Result<i32, String>` mean?', ['A number, or a text with the reason', 'A number and a text', 'A list of numbers', 'A text that is a number'], 0, 'First the type for success, then the one for the error.'),
    mc('When do you take `Result` instead of `Option`?', ['When the reason is interesting', 'When there are numbers', 'When it is faster', 'Never'], 0, '`None` can\'t tell you why.'),
    mc('What does `"4x".parse::<i32>().is_ok()` give?', ['false', 'true', 'None', '4'], 0, 'It isn\'t a number.', gives('false', 'println!("{}", "4x".parse::<i32>().is_ok());')),
    mc('A function has nothing to give back, but may fail. What does it return when all went well?', ['Ok(())', 'Ok', 'Err(())', 'None'], 0, 'The type is `Result<(), String>`.', fnGives('Ok(())', 'fn f() -> Result<(), String> {\n    Ok(())\n}', 'println!("{:?}", f());')),
    mc('What does `map_err` change?', ['Only the reason', 'Only the value', 'Both', 'Nothing'], 0, 'An `Ok` passes through unchanged.', gives('Err(2)', 'let r: Result<i32, i32> = Err(1);\nprintln!("{:?}", r.map_err(|e| e + 1));')),
    mc('What happens here if you call a function with a `Result` and ignore the result?', ['Rust complains', 'Nothing', 'The program panics', 'It is tried again'], 0, 'Errors shouldn\'t get lost silently.', fnFails('unused', 'fn f() -> Result<(), String> {\n    Ok(())\n}', 'f();')),
    mc('What does `Err::<i32, _>("no").ok()` give?', ['None', 'Some("no")', 'Err("no")', '0'], 0, '`ok()` makes an `Option`, and the reason is lost.', gives('None', 'println!("{:?}", Err::<i32, _>("no").ok());')),
    qShort('Which variant of `Result` carries the reason?', 'Err', 'Short for "error".'),
  ],
})
