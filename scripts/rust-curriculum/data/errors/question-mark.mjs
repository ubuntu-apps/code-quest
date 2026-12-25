// Handling errors: The question mark. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fails, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, makeTopic, matches, mc, program, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'question_mark',
  title: 'The question mark',
  paragraphs: [
    'If a function has five steps, and each can fail, you would write five times `match`. That gets long. So Rust has a very short sign for it, the `?`:',
    fnExample(rust`fn number(text: &str) -> Result<i32, String> {
    text.trim().parse().map_err(|_| format!("{text} isn't a number"))
}

fn add(a: &str, b: &str) -> Result<i32, String> {
    let a = number(a)?;
    let b = number(b)?;
    Ok(a + b)
}`, rust`println!("{:?}", add("2", "3"));
println!("{:?}", add("2", "x"));`),
    'Read `number(a)?` like this: "Give me the number. If there is none, leave this function at once and hand the error on."',
    'It is short for `match number(a) { Ok(n) => n, Err(e) => return Err(e) }`.',
    'So the reason travels upwards, from function to function, until somebody can do something about it. Usually, that is `main`, which shows a message.',
    'Two rules:',
    '- The function must give back a `Result` itself, or an `Option`, if the `?` stands behind an `Option`.\n- The error type must fit. If it doesn\'t, `map_err` helps, and in two lessons, you will learn a better way.',
    `From an \`Option\` to a \`Result\`, there is \`ok_or\`. It adds a reason:\n\n${fnExample(rust`fn first_word(text: &str) -> Result<&str, String> {
    let word = text.split_whitespace().next().ok_or("the text is empty")?;
    Ok(word)
}`, 'println!("{:?} {:?}", first_word("hello you"), first_word("  "));')}`,
    '`main` can give back a `Result`, too: `fn main() -> Result<(), String>`. If it ends with an `Err`, Rust shows the reason, and the computer knows that the program has failed.',
  ],
  sandboxCode: fnProgram(rust`fn read_point(text: &str) -> Result<(i32, i32), String> {
    let (x, y) = text.split_once(',').ok_or("the comma is missing")?;
    let x = x.trim().parse().map_err(|_| "x isn't a number")?;
    let y = y.trim().parse().map_err(|_| "y isn't a number")?;
    Ok((x, y))
}`, rust`for text in ["3, 4", "3 4", "a, 4", "3, b"] {
    println!("{:?}", read_point(text));
}`),
  sandboxSnippets: [
    snippet('main can\'t hand it on', program(rust`// Shows an error: this main gives back nothing, so there is no way out for the ?.
let n: i32 = "5".parse()?;
println!("{n}");`)),
    snippet('With Option', fnProgram(rust`fn last_letter(text: &str) -> Option<char> {
    let word = text.split_whitespace().last()?;
    word.chars().last()
}`, 'println!("{:?} {:?}", last_letter("hey you"), last_letter(""));')),
  ],
  readMore: BOOK('ch09-02-recoverable-errors-with-result', 'The Rust Book: The ? Operator'),
  challenges: [
    fnTask('easy', 'Much shorter', {
      prompt: '`number` is there. Write `product(a: &str, b: &str) -> Result<i32, String>`, which multiplies two numbers that are given as text. Use `?` twice.',
      above: 'fn number(text: &str) -> Result<i32, String> {\n    text.parse().map_err(|_| format!("{text} isn\'t a number"))\n}',
      write: 'fn product(a: &str, b: &str) -> Result<i32, String> {\n    Ok(number(a)? * number(b)?)\n}',
      main: 'println!("{:?} {:?}", product("6", "7"), product("6", "x"));',
      hint: '`let a = number(a)?;`, the same for `b`, and at the end `Ok(a * b)`.',
      shows: 'Ok(42) Err("x isn\'t a number")',
      calls: [['product("y", "x")', 'Err("y isn\'t a number".to_string())'], ['product("0", "5")', 'Ok(0)']],
      tests: [['Uses ?', uses('?')]],
    }),
    fnTask('easy', 'Out with the match', {
      prompt: 'Make `total` shorter: replace both `match` by a `?`. It should do exactly the same.',
      starter: fnProgram('fn price(name: &str) -> Result<i32, String> {\n    match name {\n        "tea" => Ok(3),\n        "cake" => Ok(4),\n        _ => Err(format!("no {name} today")),\n    }\n}\n\nfn total(first: &str, second: &str) -> Result<i32, String> {\n    let a = match price(first) {\n        Ok(n) => n,\n        Err(e) => return Err(e),\n    };\n    let b = match price(second) {\n        Ok(n) => n,\n        Err(e) => return Err(e),\n    };\n    Ok(a + b)\n}', 'println!("{:?} {:?}", total("tea", "cake"), total("tea", "soup"));'),
      answer: fnProgram('fn price(name: &str) -> Result<i32, String> {\n    match name {\n        "tea" => Ok(3),\n        "cake" => Ok(4),\n        _ => Err(format!("no {name} today")),\n    }\n}\n\nfn total(first: &str, second: &str) -> Result<i32, String> {\n    let a = price(first)?;\n    let b = price(second)?;\n    Ok(a + b)\n}', 'println!("{:?} {:?}", total("tea", "cake"), total("tea", "soup"));'),
      hint: '`let a = price(first)?;`',
      shows: 'Ok(7) Err("no soup today")',
      calls: [['total("cake", "cake")', 'Ok(8)'], ['total("x", "y")', 'Err("no x today".to_string())']],
      tests: [['Uses ? twice', matches('\\?[\\s\\S]*\\?')], ['Only one match is left', matches('^(?![\\s\\S]*\\bmatch\\b[\\s\\S]*\\bmatch\\b)')]],
      typedOk: true,
    }),
    fnTask('easy', 'The last letter', {
      prompt: 'Write `shout(names: &[&str]) -> Option<String>`, which gives the first name in capital letters with a `!` behind it. If the list is empty, it is `None`. Use a `?`.',
      write: 'fn shout(names: &[&str]) -> Option<String> {\n    let name = names.first()?;\n    Some(format!("{}!", name.to_uppercase()))\n}',
      main: 'println!("{:?} {:?}", shout(&["Ana", "Ben"]), shout(&[]));',
      hint: '`let name = names.first()?;` leaves with `None` by itself.',
      shows: 'Some("ANA!") None',
      calls: [['shout(&["é"])', 'Some("É!".to_string())']],
      tests: [['Uses ?', uses('?')]],
    }),
    fnTask('medium', 'Add a reason', {
      prompt: 'Write `phone(book: &HashMap<String, String>, name: &str) -> Result<String, String>`, which gives the number without its dashes. If the name isn\'t in there, the reason is `Mia isn\'t in the book`. Use `ok_or_else` and a `?`.',
      headers: ['std::collections::HashMap'],
      write: "fn phone(book: &HashMap<String, String>, name: &str) -> Result<String, String> {\n    let number = book.get(name).ok_or_else(|| format!(\"{name} isn't in the book\"))?;\n    Ok(number.replace('-', \"\"))\n}",
      main: 'let book = HashMap::from([("Ana".to_string(), "555-12-34".to_string())]);\nprintln!("{:?} {:?}", phone(&book, "Ana"), phone(&book, "Mia"));',
      hint: '`book.get(name).ok_or_else(|| format!(…))?`. The `||` is a tiny function without parameters. It is only called if it is needed.',
      shows: 'Ok("5551234") Err("Mia isn\'t in the book")',
      again: { swap: [['"555-12-34"', '"1-2"']], shows: 'Ok("12") Err("Mia isn\'t in the book")' },
      tests: [['Uses ?', uses('?')]],
    }),
    fnTask('medium', 'Width times height', {
      prompt: 'Write `area(text: &str) -> Result<u32, String>` for texts such as `4x5`. The reasons: `the x is missing`, `the width is wrong` and `the height is wrong`. Use `?` for all three.',
      write: "fn area(text: &str) -> Result<u32, String> {\n    let (width, height) = text.split_once('x').ok_or(\"the x is missing\")?;\n    let width: u32 = width.parse().map_err(|_| \"the width is wrong\")?;\n    let height: u32 = height.parse().map_err(|_| \"the height is wrong\")?;\n    Ok(width * height)\n}",
      main: 'for text in ["4x5", "45", "ax5", "4x"] {\n    println!("{:?}", area(text));\n}',
      hint: '`ok_or("…")?` behind the `split_once`, and `map_err(|_| "…")?` behind each `parse`. The `?` turns a `&str` into a `String` by itself.',
      shows: 'Ok(20)\nErr("the x is missing")\nErr("the width is wrong")\nErr("the height is wrong")',
      calls: [['area("0x9")', 'Ok(0)'], ['area("1x2x3")', 'Err("the height is wrong".to_string())']],
    }),
    fnTask('medium', 'The reason with its line', {
      prompt: '`number` is there. Write `sum_lines(text: &str) -> Result<i32, String>`, which adds the numbers in all lines. If one is wrong, the reason names the line, counted from 1: `line 2: x isn\'t a number`.',
      above: 'fn number(text: &str) -> Result<i32, String> {\n    text.trim().parse().map_err(|_| format!("{} isn\'t a number", text.trim()))\n}',
      write: 'fn sum_lines(text: &str) -> Result<i32, String> {\n    let mut sum = 0;\n    for (i, line) in text.lines().enumerate() {\n        sum += number(line).map_err(|reason| format!("line {}: {reason}", i + 1))?;\n    }\n    Ok(sum)\n}',
      main: 'println!("{:?}", sum_lines("4\\n5\\n6"));\nprintln!("{:?}", sum_lines("4\\nx\\ny"));',
      hint: '`number(line).map_err(|reason| format!("line {}: {reason}", i + 1))?`, right in the loop.',
      shows: 'Ok(15)\nErr("line 2: x isn\'t a number")',
      calls: [['sum_lines("")', 'Ok(0)'], ['sum_lines("a")', 'Err("line 1: a isn\'t a number".to_string())']],
    }),
    fnTask('hard', 'Step by step', {
      prompt: 'A ticket such as `ICE 512: Berlin -> Rome` becomes a struct. Write `Ticket::parse(text: &str) -> Result<Ticket, String>`. The reasons, in this order: `no colon`, `no number` (if there is no space before the colon, or no number after it), `no arrow`, `from and to are the same`.',
      above: '#[derive(Debug, PartialEq)]\nstruct Ticket {\n    train: String,\n    number: u32,\n    from: String,\n    to: String,\n}',
      write: 'impl Ticket {\n    fn parse(text: &str) -> Result<Ticket, String> {\n        let (head, way) = text.split_once(": ").ok_or("no colon")?;\n        let (train, number) = head.split_once(\' \').ok_or("no number")?;\n        let number = number.parse().map_err(|_| "no number")?;\n        let (from, to) = way.split_once(" -> ").ok_or("no arrow")?;\n        if from == to {\n            return Err("from and to are the same".to_string());\n        }\n        Ok(Ticket { train: train.to_string(), number, from: from.to_string(), to: to.to_string() })\n    }\n}',
      main: 'println!("{:?}", Ticket::parse("ICE 512: Berlin -> Rome"));\nfor text in ["ICE 512", "ICE: a -> b", "ICE x: a -> b", "ICE 1: Rome", "ICE 1: Rome -> Rome"] {\n    println!("{:?}", Ticket::parse(text));\n}',
      hint: 'Four times `split_once` or `parse`, each with a reason and a `?`. Then the last check, and the struct in an `Ok`.',
      shows: 'Ok(Ticket { train: "ICE", number: 512, from: "Berlin", to: "Rome" })\nErr("no colon")\nErr("no number")\nErr("no number")\nErr("no arrow")\nErr("from and to are the same")',
      calls: [['Ticket::parse("")', 'Err("no colon".to_string())'], ['Ticket::parse("A 7: x -> y").unwrap().number', 7]],
    }),
    fnTask('hard', 'Chain of command', {
      prompt: 'Three functions, one on top of the other: `quantity(text: &str) -> Result<u32, String>` (reason: `bad quantity x`), `line_total(line: &str) -> Result<u32, String>` for lines such as `3*250`, which is quantity times price in cents (reason without a `*`: `no star in 3 250`), and `bill(text: &str) -> Result<String, String>`, which adds all lines and gives `Total: 7.50`. Each uses `?` for the one below it.',
      write: "fn quantity(text: &str) -> Result<u32, String> {\n    text.trim().parse().map_err(|_| format!(\"bad quantity {}\", text.trim()))\n}\n\nfn line_total(line: &str) -> Result<u32, String> {\n    let (count, price) = line.split_once('*').ok_or(format!(\"no star in {line}\"))?;\n    Ok(quantity(count)? * quantity(price)?)\n}\n\nfn bill(text: &str) -> Result<String, String> {\n    let mut cents = 0;\n    for line in text.lines() {\n        cents += line_total(line)?;\n    }\n    Ok(format!(\"Total: {}.{:02}\", cents / 100, cents % 100))\n}",
      main: 'println!("{:?}", bill("3*250\\n1*5"));\nprintln!("{:?}", bill("3*250\\n1 5"));\nprintln!("{:?}", bill("x*250"));',
      hint: 'The one below doesn\'t know who calls it. It only gives back an `Err`, and each `?` hands it on.',
      shows: 'Ok("Total: 7.55")\nErr("no star in 1 5")\nErr("bad quantity x")',
      calls: [['bill("")', 'Ok("Total: 0.00".to_string())'], ['line_total("2 * 5")', 'Ok(10)'], ['quantity("-1")', 'Err("bad quantity -1".to_string())']],
      tests: [['Uses ? at least twice', matches('\\?[\\s\\S]*\\?')]],
    }),
    fnTask('expert', 'Settings with fallbacks', {
      prompt: 'Write `size(text: &str) -> Result<u32, String>`. The text has lines such as `width = 800`. Look for `width` and `height`, and give their product. If a name is missing, take 100 for it. If a line with one of these names has no correct number, the reason is `width: 8oo isn\'t a number`. Other lines don\'t matter, whatever they look like. If a name comes twice, the first one counts.',
      write: "fn setting(text: &str, name: &str) -> Result<Option<u32>, String> {\n    for line in text.lines() {\n        if let Some((key, value)) = line.split_once('=') {\n            if key.trim() == name {\n                let value = value.trim();\n                let number = value.parse().map_err(|_| format!(\"{name}: {value} isn't a number\"))?;\n                return Ok(Some(number));\n            }\n        }\n    }\n    Ok(None)\n}\n\nfn size(text: &str) -> Result<u32, String> {\n    let width = setting(text, \"width\")?.unwrap_or(100);\n    let height = setting(text, \"height\")?.unwrap_or(100);\n    Ok(width * height)\n}",
      main: 'println!("{:?}", size("width = 800\\nheight = 600"));\nprintln!("{:?}", size("# hello\\nheight=5"));\nprintln!("{:?}", size("width = 8oo"));',
      hint: 'A helper `setting(text, name) -> Result<Option<u32>, String>`: an error, or perhaps a number. Then `setting(…)?.unwrap_or(100)`.',
      shows: 'Ok(480000)\nOk(500)\nErr("width: 8oo isn\'t a number")',
      calls: [['size("")', 'Ok(10000)'], ['size("width = 2\\nwidth = x")', 'Ok(200)'], ['size("depth = x\\n=\\nwidth")', 'Ok(10000)']],
    }),
    fnTask('expert', 'Run the little language', {
      prompt: 'Write `run(program: &str) -> Result<i32, String>`. There is one number, which begins with 0. The lines are `add 5`, `sub 2`, `mul 3`, `div 4`, each with a whole number. Empty lines are skipped. The result is the number at the end. Each reason begins with the line, counted from 1: `line 3: can\'t divide by 0`, `line 1: no number`, `line 1: x isn\'t a number`, `line 1: unknown command jump`. Check the command only after the number.',
      write: 'fn step(value: i32, line: &str) -> Result<i32, String> {\n    let (command, number) = line.split_once(\' \').ok_or("no number")?;\n    let n: i32 = number.trim().parse().map_err(|_| format!("{} isn\'t a number", number.trim()))?;\n    match command {\n        "add" => Ok(value + n),\n        "sub" => Ok(value - n),\n        "mul" => Ok(value * n),\n        "div" => value.checked_div(n).ok_or("can\'t divide by 0".to_string()),\n        _ => Err(format!("unknown command {command}")),\n    }\n}\n\nfn run(program: &str) -> Result<i32, String> {\n    let mut value = 0;\n    for (i, line) in program.lines().enumerate() {\n        if line.trim().is_empty() {\n            continue;\n        }\n        value = step(value, line.trim()).map_err(|reason| format!("line {}: {reason}", i + 1))?;\n    }\n    Ok(value)\n}',
      main: 'println!("{:?}", run("add 5\\nmul 6\\n\\ndiv 4"));\nfor program in ["add 1\\n\\ndiv 0", "add", "add x", "jump 5"] {\n    println!("{:?}", run(program));\n}',
      hint: 'One function for one line, which knows nothing about line numbers, and one for the whole program, which adds them with `map_err`. `value.checked_div(n)` gives `None` for a division by 0.',
      shows: 'Ok(7)\nErr("line 3: can\'t divide by 0")\nErr("line 1: no number")\nErr("line 1: x isn\'t a number")\nErr("line 1: unknown command jump")',
      calls: [['run("")', 'Ok(0)'], ['run("sub 3\\nsub 4")', 'Ok(-7)']],
    }),
  ],
  questions: [
    mc('What does `?` behind a `Result` do with an `Err`?', ['It leaves the function and hands the error on', 'It stops the program', 'It ignores the error', 'It shows the error'], 0, 'With an `Ok`, it takes out the value.'),
    mc('What must a function give back so that it can use `?` behind a `Result`?', ['A Result', 'A number', 'Nothing', 'A bool'], 0, 'Otherwise, the error couldn\'t be handed on.', fails('E0277', 'let n: i32 = "5".parse()?;\nprintln!("{n}");')),
    mc('What does `None.ok_or("missing")` give?', ['Err("missing")', 'Ok("missing")', 'None', 'Some("missing")'], 0, 'It turns an `Option` into a `Result`.', gives('Err("missing")', 'let n: Option<i32> = None;\nprintln!("{:?}", n.ok_or("missing"));')),
    mc('What is `n` after `let n = Ok::<i32, String>(5)?;`?', ['5', 'Ok(5)', 'Some(5)', 'true'], 0, 'The `?` unpacks it.', fnGives('Ok(6)', 'fn f() -> Result<i32, String> {\n    let n = Ok::<i32, String>(5)?;\n    Ok(n + 1)\n}', 'println!("{:?}", f());')),
    mc('Why is the last line of such a function often `Ok(sum)` and not `sum`?', ['The function must give back a Result', 'So that sum is copied', 'Because of the semicolon', 'It is only a habit'], 0, 'A number isn\'t a `Result`.', fnFails('E0308', 'fn f() -> Result<i32, String> {\n    5\n}', 'println!("{:?}", f());')),
    mc('Who should show the message in the end?', ['The place that can do something about it, often main', 'Every function on the way', 'The function where it happened', 'Nobody'], 0, 'All others only hand it on.'),
    mc('May `?` be used behind an `Option`?', ['Yes, in a function that gives back an Option', 'No', 'Yes, in every function', 'Only in main'], 0, 'If it is `None`, the function leaves with `None`.', fnGives('None', 'fn f(v: &[i32]) -> Option<i32> {\n    let n = v.first()?;\n    Some(n + 1)\n}', 'println!("{:?}", f(&[]));')),
    mc('What may `main` give back?', ['Nothing, or a Result', 'Only nothing', 'Only a number', 'Only an Option'], 0, 'With `fn main() -> Result<(), String>`, you may use `?` in `main`, too.'),
    qShort('Which sign hands an error on to the caller?', '?', 'A single question mark.'),
  ],
})
