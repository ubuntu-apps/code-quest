// Handling errors: Input you can't trust. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, fails, fnExample, fnProgram, fnTask, gives, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'checking_input',
  title: 'Input you can\'t trust',
  paragraphs: [
    'Until now, you have often written `.trim().parse().unwrap()`. That was fine for practising. In a real program, one wrong key would crash everything.',
    'Here is a recipe that works: **read, clean, turn into a type, check**. Each step can fail, and each gets its own message.',
    fnExample(rust`fn read_age(text: &str) -> Result<u32, String> {
    let text = text.trim();
    if text.is_empty() {
        return Err("please type something".to_string());
    }
    let Ok(age) = text.parse::<u32>() else {
        return Err(format!("{text} isn't a whole number"));
    };
    if age > 130 {
        return Err(format!("nobody is {age} years old"));
    }
    Ok(age)
}`, rust`for text in [" 42 ", "", "old", "999"] {
    println!("{:?}", read_age(text));
}`),
    '`let Ok(age) = … else { … };` is handy here: after it, `age` is a normal number, and the rest of the function isn\'t indented.',
    'The type does a part of the work. With `u32`, a negative number is refused by itself, and with `u8`, everything above 255.',
    `When asking for input, you want to repeat until it is right. A \`loop\` with \`break\` fits:\n\n${example(rust`let mut answers = ["ten", "10"].into_iter();
let number: i32 = loop {
    let Some(text) = answers.next() else {
        break 0;
    };
    match text.parse() {
        Ok(n) => break n,
        Err(_) => println!("{text} isn't a number, try again"),
    }
};
println!("Thank you, {number}");`)}`,
    'Check input **at the edge** of the program, once. After that, only clean values with good types go in, and the rest needn\'t worry any more.',
    'A good message says what is wrong, and shows what was typed. "Error 17" helps nobody.',
  ],
  sandboxCode: fnProgram(rust`fn read_percent(text: &str) -> Result<u8, String> {
    let text = text.trim().trim_end_matches('%');
    match text.parse::<u8>() {
        Ok(n) if n <= 100 => Ok(n),
        Ok(n) => Err(format!("{n} is more than 100")),
        Err(_) => Err(format!("{text:?} isn't a percentage")),
    }
}`, rust`for text in ["50%", " 7", "101", "300", "half"] {
    println!("{:?}", read_percent(text));
}`),
  sandboxSnippets: [
    snippet('Too large for the type', program(rust`println!("{:?}", "255".parse::<u8>());
println!("{:?}", "256".parse::<u8>().is_err());
println!("{:?}", "-1".parse::<u8>().is_err());`)),
    snippet('Careless', program(rust`// Shows an error when it runs: this isn't a number.
let age: u32 = "twelve".parse().unwrap();
println!("{age}");`)),
  ],
  readMore: BOOK('ch09-03-to-panic-or-not-to-panic', 'The Rust Book: To panic! or Not to panic!'),
  challenges: [
    fnTask('easy', 'A number of guests', {
      prompt: 'Write `guests(text: &str) -> Result<u32, String>`. Spaces around are fine. If it isn\'t a whole number from 0 on, the reason is `not a number`. If there are more than 20: `too many`.',
      write: 'fn guests(text: &str) -> Result<u32, String> {\n    let Ok(n) = text.trim().parse::<u32>() else {\n        return Err("not a number".to_string());\n    };\n    if n > 20 {\n        return Err("too many".to_string());\n    }\n    Ok(n)\n}',
      main: 'for text in [" 4 ", "four", "25", "-1"] {\n    println!("{:?}", guests(text));\n}',
      hint: '`let Ok(n) = text.trim().parse::<u32>() else { return Err(…); };`. With `u32`, a negative number is refused by itself.',
      shows: 'Ok(4)\nErr("not a number")\nErr("too many")\nErr("not a number")',
      calls: [['guests("20")', 'Ok(20)'], ['guests("")', 'Err("not a number".to_string())']],
    }),
    fnTask('easy', 'Yes or no', {
      prompt: 'Write `yes_no(text: &str) -> Result<bool, String>`: `y` and `yes` are `true`, `n` and `no` are `false`, no matter how they are capitalised. Otherwise, the reason is `please answer yes or no`.',
      write: 'fn yes_no(text: &str) -> Result<bool, String> {\n    match text.trim().to_lowercase().as_str() {\n        "y" | "yes" => Ok(true),\n        "n" | "no" => Ok(false),\n        _ => Err("please answer yes or no".to_string()),\n    }\n}',
      main: 'println!("{:?} {:?} {:?}", yes_no("Yes"), yes_no("n "), yes_no("maybe"));',
      hint: '`match text.trim().to_lowercase().as_str()`',
      shows: 'Ok(true) Ok(false) Err("please answer yes or no")',
      calls: [['yes_no("Y")', 'Ok(true)'], ['yes_no("NO")', 'Ok(false)'], ['yes_no("")', 'Err("please answer yes or no".to_string())']],
    }),
    fnTask('easy', 'One of the menu', {
      prompt: 'Write `choice(text: &str, dishes: &[&str]) -> Result<String, String>`. The person types a number, beginning with **1**. Give the dish, or as the reason `please type a number from 1 to 3`, with the right last number, for everything else.',
      write: 'fn choice(text: &str, dishes: &[&str]) -> Result<String, String> {\n    match text.trim().parse::<usize>() {\n        Ok(n) if n >= 1 && n <= dishes.len() => Ok(dishes[n - 1].to_string()),\n        _ => Err(format!("please type a number from 1 to {}", dishes.len())),\n    }\n}',
      main: 'let dishes = ["soup", "pasta", "cake"];\nfor text in ["2", "0", "4", "cake"] {\n    println!("{:?}", choice(text, &dishes));\n}',
      hint: 'An arm with a guard: `Ok(n) if n >= 1 && n <= dishes.len()`. The place in the list is `n - 1`.',
      shows: 'Ok("pasta")\nErr("please type a number from 1 to 3")\nErr("please type a number from 1 to 3")\nErr("please type a number from 1 to 3")',
      calls: [['choice("1", &["x"])', 'Ok("x".to_string())'], ['choice("2", &["x"])', 'Err("please type a number from 1 to 1".to_string())']],
    }),
    fnTask('medium', 'Ask until it is right', {
      prompt: 'Read lines from the input until one is a number from 1 to 10. For each wrong one, show `Again, please`. Then show `You chose 7`. If the input ends before that, show `Goodbye`.',
      headers: ['std::io'],
      write: 'fn ask() -> Option<i32> {\n    for line in io::stdin().lines() {\n        match line.unwrap().trim().parse() {\n            Ok(n @ 1..=10) => return Some(n),\n            _ => println!("Again, please"),\n        }\n    }\n    None\n}',
      main: 'match ask() {\n    Some(n) => println!("You chose {n}"),\n    None => println!("Goodbye"),\n}',
      hint: '`main` calls `ask() -> Option<i32>`. In it, go through the lines, and leave with `return Some(n)` as soon as one is right: `Ok(n @ 1..=10)`.',
      input: 'x\n11\n7\n3\n',
      shows: 'Again, please\nAgain, please\nYou chose 7',
      again: [{ input: '1\n', shows: 'You chose 1' }, { input: '0\n', shows: 'Again, please\nGoodbye' }],
    }),
    fnTask('medium', 'A time of day', {
      prompt: 'Write `time(text: &str) -> Result<(u32, u32), String>` for texts such as `7:05`. The reasons: `the colon is missing`, `7x isn\'t a number`, `there is no hour 24`, `there is no minute 60`. Check in this order: colon, both numbers from left to right, hour, minute.',
      write: "fn number(text: &str) -> Result<u32, String> {\n    text.parse().map_err(|_| format!(\"{text} isn't a number\"))\n}\n\nfn time(text: &str) -> Result<(u32, u32), String> {\n    let Some((hour, minute)) = text.split_once(':') else {\n        return Err(\"the colon is missing\".to_string());\n    };\n    match (number(hour), number(minute)) {\n        (Err(reason), _) | (_, Err(reason)) => Err(reason),\n        (Ok(h), _) if h > 23 => Err(format!(\"there is no hour {h}\")),\n        (_, Ok(m)) if m > 59 => Err(format!(\"there is no minute {m}\")),\n        (Ok(h), Ok(m)) => Ok((h, m)),\n    }\n}",
      main: 'for text in ["7:05", "705", "7x:05", "24:00", "23:60"] {\n    println!("{:?}", time(text));\n}',
      hint: 'A small helper for one number saves you from writing the same thing twice.',
      shows: 'Ok((7, 5))\nErr("the colon is missing")\nErr("7x isn\'t a number")\nErr("there is no hour 24")\nErr("there is no minute 60")',
      calls: [['time("0:0")', 'Ok((0, 0))'], ['time("1:b")', 'Err("b isn\'t a number".to_string())'], ['time("99:99")', 'Err("there is no hour 99".to_string())']],
    }),
    fnTask('medium', 'Money without decimals', {
      prompt: 'Money is best kept in cents, as a whole number. Write `cents(text: &str) -> Result<u32, String>`: `12.50` is 1250, `7` is 700. There may be no point, or exactly two digits after it. For everything else, the reason is `12.5 isn\'t a price`, with what was typed.',
      write: "fn cents(text: &str) -> Result<u32, String> {\n    let wrong = || format!(\"{text} isn't a price\");\n    let (whole, rest) = text.split_once('.').unwrap_or((text, \"00\"));\n    if rest.len() != 2 || !rest.chars().all(|c| c.is_ascii_digit()) {\n        return Err(wrong());\n    }\n    match (whole.parse::<u32>(), rest.parse::<u32>()) {\n        (Ok(whole), Ok(rest)) => Ok(whole * 100 + rest),\n        _ => Err(wrong()),\n    }\n}",
      main: 'for text in ["12.50", "7", "12.5", "free"] {\n    println!("{:?}", cents(text));\n}',
      hint: '`text.split_once(\'.\').unwrap_or((text, "00"))` treats a price without a point like one with `.00`.',
      shows: 'Ok(1250)\nOk(700)\nErr("12.5 isn\'t a price")\nErr("free isn\'t a price")',
      calls: [['cents("0.05")', 'Ok(5)'], ['cents(".50")', 'Err(".50 isn\'t a price".to_string())'], ['cents("1.2.3")', 'Err("1.2.3 isn\'t a price".to_string())'], ['cents("-1.00")', 'Err("-1.00 isn\'t a price".to_string())']],
    }),
    fnTask('hard', 'A date with sense', {
      prompt: 'Write `date(text: &str) -> Result<(u32, u32, u32), String>` for `2026-12-24`. The reasons: `the form is year-month-day` if there aren\'t three numbers with dashes, `there is no month 13`, and `month 2 has only 28 days`. Think of leap years.',
      write: "fn days_in(month: u32, year: u32) -> u32 {\n    match month {\n        2 if year % 4 == 0 && year % 100 != 0 || year % 400 == 0 => 29,\n        2 => 28,\n        4 | 6 | 9 | 11 => 30,\n        _ => 31,\n    }\n}\n\nfn date(text: &str) -> Result<(u32, u32, u32), String> {\n    let mut numbers = Vec::new();\n    for part in text.split('-') {\n        if let Ok(n) = part.parse::<u32>() {\n            numbers.push(n);\n        } else {\n            return Err(\"the form is year-month-day\".to_string());\n        }\n    }\n    let [year, month, day] = numbers[..] else {\n        return Err(\"the form is year-month-day\".to_string());\n    };\n    if !(1..=12).contains(&month) {\n        return Err(format!(\"there is no month {month}\"));\n    }\n    if day < 1 || day > days_in(month, year) {\n        return Err(format!(\"month {month} has only {} days\", days_in(month, year)));\n    }\n    Ok((year, month, day))\n}",
      main: 'for text in ["2026-12-24", "24.12.2026", "2026-13-01", "2026-02-29", "2024-02-29"] {\n    println!("{:?}", date(text));\n}',
      hint: 'Collect the numbers in a list, and then `let [year, month, day] = numbers[..] else { … };`. For day 0, use the same reason as for a day that is too large.',
      shows: 'Ok((2026, 12, 24))\nErr("the form is year-month-day")\nErr("there is no month 13")\nErr("month 2 has only 28 days")\nOk((2024, 2, 29))',
      calls: [['date("2026-1")', 'Err("the form is year-month-day".to_string())'], ['date("2026-4-31")', 'Err("month 4 has only 30 days".to_string())'], ['date("")', 'Err("the form is year-month-day".to_string())']],
    }),
    fnTask('hard', 'What about the rest?', {
      prompt: 'Write `order(line: &str, menu: &HashMap<String, u32>) -> Result<u32, String>`. A line such as `2 tea` gives the price. Reasons: `say how many and what` if there aren\'t two words, `0 is not a number of pieces` (for 0 and everything that isn\'t a number, with what was typed), and `we have no soup`.',
      headers: ['std::collections::HashMap'],
      write: 'fn order(line: &str, menu: &HashMap<String, u32>) -> Result<u32, String> {\n    let words: Vec<&str> = line.split_whitespace().collect();\n    let [count, dish] = words[..] else {\n        return Err("say how many and what".to_string());\n    };\n    let count = match count.parse::<u32>() {\n        Ok(n) if n > 0 => n,\n        _ => return Err(format!("{count} is not a number of pieces")),\n    };\n    match menu.get(dish) {\n        Some(price) => Ok(count * price),\n        None => Err(format!("we have no {dish}")),\n    }\n}',
      main: 'let menu = HashMap::from([("tea".to_string(), 3), ("cake".to_string(), 4)]);\nfor line in ["2 tea", "tea", "0 tea", "1 soup"] {\n    println!("{:?}", order(line, &menu));\n}',
      hint: 'Three steps, and each leaves with its own reason: the words, the number, the dish.',
      shows: 'Ok(6)\nErr("say how many and what")\nErr("0 is not a number of pieces")\nErr("we have no soup")',
      again: { swap: [['"2 tea"', '"3 cake"']], shows: 'Ok(12)\nErr("say how many and what")\nErr("0 is not a number of pieces")\nErr("we have no soup")' },
      calls: [['order("", &HashMap::new())', 'Err("say how many and what".to_string())'], ['order("x y", &HashMap::new())', 'Err("x is not a number of pieces".to_string())']],
    }),
    fnTask('expert', 'A colour', {
      prompt: 'Write `color(text: &str) -> Result<(u8, u8, u8), String>` for colours as on web pages: `#ff8000`, or in short `#f80`, where each sign counts twice. The reasons: `a colour begins with #`, `ff isn\'t 3 or 6 digits long`, and `g isn\'t a hexadecimal digit`, for the first wrong one. `sign.to_digit(16)` knows these digits.',
      write: "fn color(text: &str) -> Result<(u8, u8, u8), String> {\n    let Some(digits) = text.strip_prefix('#') else {\n        return Err(\"a colour begins with #\".to_string());\n    };\n    let mut values = Vec::new();\n    let length = digits.chars().count();\n    if length != 3 && length != 6 {\n        return Err(format!(\"{digits} isn't 3 or 6 digits long\"));\n    }\n    for sign in digits.chars() {\n        let Some(value) = sign.to_digit(16) else {\n            return Err(format!(\"{sign} isn't a hexadecimal digit\"));\n        };\n        values.push(value as u8);\n        if length == 3 {\n            values.push(value as u8);\n        }\n    }\n    let part = |i: usize| values[2 * i] * 16 + values[2 * i + 1];\n    Ok((part(0), part(1), part(2)))\n}",
      main: 'for text in ["#ff8000", "#f80", "red", "#ff", "#ff80g0"] {\n    println!("{:?}", color(text));\n}',
      hint: 'Collect the values of the digits in a list, and for the short form, push each one twice. Then there are always six, and two make one part: `first * 16 + second`.',
      shows: 'Ok((255, 128, 0))\nOk((255, 136, 0))\nErr("a colour begins with #")\nErr("ff isn\'t 3 or 6 digits long")\nErr("g isn\'t a hexadecimal digit")',
      calls: [['color("#000000")', 'Ok((0, 0, 0))'], ['color("#FFF")', 'Ok((255, 255, 255))'], ['color("#")', 'Err(" isn\'t 3 or 6 digits long".to_string())'], ['color("#ééé")', 'Err("é isn\'t a hexadecimal digit".to_string())']],
    }),
    fnTask('expert', 'The booking desk', {
      prompt: 'Each line of the input is `book A3` or `free A3`. The rows are A to C, and the seats 1 to 4. Show for each line: `A3 is booked`, `A3 is free again`, or one of these: `I don\'t understand: …` with the line, `there is no seat D1`, `A3 is already booked`, `A3 is free already`. Nothing that somebody types may stop the program.',
      headers: ['std::collections::HashSet', 'std::io'],
      write: "fn exists(seat: &str) -> bool {\n    let signs: Vec<char> = seat.chars().collect();\n    matches!(signs[..], ['A'..='C', '1'..='4'])\n}\n\nfn handle(line: &str, booked: &mut HashSet<String>) -> Result<String, String> {\n    let words: Vec<&str> = line.split_whitespace().collect();\n    let [command @ (\"book\" | \"free\"), seat] = words[..] else {\n        return Err(format!(\"I don't understand: {line}\"));\n    };\n    if !exists(seat) {\n        return Err(format!(\"there is no seat {seat}\"));\n    }\n    if command == \"book\" {\n        if booked.insert(seat.to_string()) {\n            Ok(format!(\"{seat} is booked\"))\n        } else {\n            Err(format!(\"{seat} is already booked\"))\n        }\n    } else if booked.remove(seat) {\n        Ok(format!(\"{seat} is free again\"))\n    } else {\n        Err(format!(\"{seat} is free already\"))\n    }\n}",
      main: 'let mut booked = HashSet::new();\nfor line in io::stdin().lines() {\n    match handle(&line.unwrap(), &mut booked) {\n        Ok(text) => println!("{text}"),\n        Err(reason) => println!("{reason}"),\n    }\n}',
      hint: '`main` calls `handle(line: &str, booked: &mut HashSet<String>) -> Result<String, String>`. `insert` and `remove` of a set both say with a `bool` whether something has changed.',
      input: 'book A3\nbook A3\nbook D1\nfree A3\nfree A3\nhello\n',
      shows: "A3 is booked\nA3 is already booked\nthere is no seat D1\nA3 is free again\nA3 is free already\nI don't understand: hello",
      again: { input: 'book A34\nbook é1\nbook\nbook C4\n', shows: "there is no seat A34\nthere is no seat é1\nI don't understand: book\nC4 is booked" },
    }),
  ],
  questions: [
    mc('Where should input be checked?', ['At the edge of the program, once', 'In every function again', 'At the very end', 'Nowhere'], 0, 'After that, only clean values go in.'),
    mc('Why is `.parse().unwrap()` bad for real input?', ['One wrong key stops the whole program', 'It is too slow', 'It gives 0 for wrong input', 'It isn\'t'], 0, 'People mistype, and that must be expected.', fails('ParseIntError', 'let n: i32 = "x".parse().unwrap();\nprintln!("{n}");')),
    mc('What does `"-5".parse::<u32>()` give?', ['An Err', 'Ok(5)', 'Ok(-5)', 'Ok(0)'], 0, 'A `u32` can\'t be negative, so the type helps with checking.', gives('true', 'println!("{}", "-5".parse::<u32>().is_err());')),
    mc('What must stand in the `else` of `let Ok(n) = … else { … };`?', ['Something that leaves, such as return', 'A number for n', 'Another let', 'Nothing'], 0, 'Or `break`, `continue` or a panic.'),
    mc('Which message is the best one?', ['"abc" isn\'t a number, please type a year such as 2026', 'Error 17', 'Wrong!', 'parse failed'], 0, 'It says what is wrong and how it is done right.'),
    mc('What does `" 7 ".parse::<i32>()` give?', ['An Err, because of the spaces', 'Ok(7)', 'Ok(0)', 'None'], 0, 'So `trim()` first.', gives('true', 'println!("{}", " 7 ".parse::<i32>().is_err());')),
    mc('What is the result of `loop { break 5; }`?', ['5', 'Nothing', 'An error', 'An endless loop'], 0, '`break` can carry a value out of a `loop`.', gives('5', 'let n = loop {\n    break 5;\n};\nprintln!("{n}");')),
    mc('Why is money best kept in cents?', ['Whole numbers have no rounding errors', 'Cents are smaller', 'f64 can\'t hold money', 'It is shorter to write'], 0, 'With `f64`, 0.1 + 0.2 isn\'t exactly 0.3.', gives('false', 'let (a, b): (f64, f64) = (0.1, 0.2);\nprintln!("{}", a + b == 0.3);')),
    qShort('Which method removes the spaces around a text? Write its name only.', 'trim', 'So that `" 7 "` becomes a number, too.'),
  ],
})
