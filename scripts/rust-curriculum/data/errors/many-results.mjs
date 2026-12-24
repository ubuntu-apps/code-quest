// Handling errors: Many results at once. Lesson, Try-it snippets, challenges and quiz.
import { example, fails, fnProgram, fnTask, gives, makeTopic, matches, mc, program, qShort, rust, snippet, STD } from '../_builders.mjs'

export default makeTopic({
  id: 'many_results',
  title: 'Many results at once',
  paragraphs: [
    'You read a list with 100 numbers. Some can be wrong. What do you want then? There are three possibilities, and each has its own way of writing.',
    `**1. All or nothing.** \`collect\` can turn many \`Result\` into **one**: either \`Ok\` with the whole list, or the first \`Err\`:\n\n${example(rust`let good: Result<Vec<i32>, _> = "1 2 3".split(' ').map(|w| w.parse::<i32>()).collect();
let bad: Result<Vec<i32>, _> = "1 x 3".split(' ').map(|w| w.parse::<i32>()).collect();
println!("{good:?}");
println!("{}", bad.is_err());`)}`,
    '`map(|w| …)` does the same with each value of an iterator. You will learn more about it in quest 9.',
    `**2. Take what is good.** \`flatten\` unpacks everything that is \`Ok\` and leaves out the rest, or, step by step, \`filter_map\`:\n\n${example(rust`let numbers: Vec<i32> = "1 x 3".split(' ').filter_map(|w| w.parse().ok()).collect();
println!("{numbers:?}");`)}`,
    'But careful: here, errors get lost silently. Only do that if they really don\'t matter.',
    `**3. Collect both.** That is the friendliest way. Nobody likes a form that shows one mistake, and after you have corrected it, the next one:\n\n${example(rust`let mut good = Vec::new();
let mut problems = Vec::new();
for (i, word) in "1 x 3 y".split(' ').enumerate() {
    match word.parse::<i32>() {
        Ok(n) => good.push(n),
        Err(_) => problems.push(format!("word {}: {word}", i + 1)),
    }
}
println!("{good:?}");
println!("{}", problems.join(", "));`)}`,
    '`sum()` can do the first one, too: `let total: Result<i32, _> = words.map(|w| w.parse::<i32>()).sum();`.',
  ],
  sandboxCode: fnProgram(rust`fn read_all(text: &str) -> Result<Vec<f64>, String> {
    text.lines()
        .map(|line| line.trim().parse().map_err(|_| format!("{line} isn't a number")))
        .collect()
}`, rust`println!("{:?}", read_all("1.5\n2\n3"));
println!("{:?}", read_all("1.5\ntwo\nthree"));`),
  sandboxSnippets: [
    snippet('Into which type?', program(rust`// Shows an error: collect must know what to make.
let list = "1 2".split(' ').map(|w| w.parse::<i32>()).collect();
println!("{}", list.is_ok());`)),
    snippet('With Option, too', program(rust`let all: Option<Vec<u32>> = "123".chars().map(|c| c.to_digit(10)).collect();
let not_all: Option<Vec<u32>> = "1a3".chars().map(|c| c.to_digit(10)).collect();
println!("{all:?} {not_all:?}");`)),
  ],
  readMore: STD('result/index', 'Rust reference: Result'),
  challenges: [
    fnTask('easy', 'All or nothing', {
      prompt: 'Write `numbers(text: &str) -> Result<Vec<i32>, String>`, which reads all words of a text as numbers. The first wrong one gives `x isn\'t a number`.',
      write: 'fn numbers(text: &str) -> Result<Vec<i32>, String> {\n    text.split_whitespace().map(|word| word.parse().map_err(|_| format!("{word} isn\'t a number"))).collect()\n}',
      main: 'println!("{:?}", numbers("1 2 3"));\nprintln!("{:?}", numbers("1 x y"));',
      hint: 'A loop with `push` and `?`, or in one line: `text.split_whitespace().map(|word| …).collect()`.',
      shows: 'Ok([1, 2, 3])\nErr("x isn\'t a number")',
      calls: [['numbers("")', 'Ok(vec![])'], ['numbers("-7")', 'Ok(vec![-7])']],
    }),
    fnTask('easy', 'What is good', {
      prompt: 'Write `good_ones(text: &str) -> Vec<i32>`, which reads all words that are numbers, and leaves out the others.',
      write: 'fn good_ones(text: &str) -> Vec<i32> {\n    text.split_whitespace().filter_map(|word| word.parse().ok()).collect()\n}',
      main: 'println!("{:?}", good_ones("3 apples and 5 pears"));',
      hint: 'In a loop: `if let Ok(n) = word.parse() { … }`. Or `filter_map(|word| word.parse().ok())`.',
      shows: '[3, 5]',
      calls: [['good_ones("a b").len()', 0], ['good_ones("1 -1 1.5")', 'vec![1, -1]']],
    }),
    fnTask('easy', 'Digits of a number', {
      prompt: 'Write `digits(text: &str) -> Option<Vec<u32>>`, which gives the digits of a text such as `2026`. If a character isn\'t a digit, it is `None`.',
      write: 'fn digits(text: &str) -> Option<Vec<u32>> {\n    text.chars().map(|sign| sign.to_digit(10)).collect()\n}',
      main: 'println!("{:?} {:?}", digits("2026"), digits("20x6"));',
      hint: '`collect` works with `Option` in the same way. Or a loop with `result.push(sign.to_digit(10)?)`.',
      shows: 'Some([2, 0, 2, 6]) None',
      calls: [['digits("")', 'Some(vec![])'], ['digits("7")', 'Some(vec![7])']],
    }),
    fnTask('medium', 'Both lists', {
      prompt: 'Write `sort_out(text: &str) -> (Vec<i32>, Vec<String>)`, which gives all numbers, and all words that aren\'t numbers, each in their order.',
      write: 'fn sort_out(text: &str) -> (Vec<i32>, Vec<String>) {\n    let mut good = Vec::new();\n    let mut bad = Vec::new();\n    for word in text.split_whitespace() {\n        match word.parse() {\n            Ok(n) => good.push(n),\n            Err(_) => bad.push(word.to_string()),\n        }\n    }\n    (good, bad)\n}',
      main: 'println!("{:?}", sort_out("4 x 5 y 6"));',
      hint: 'Two lists, and a `match` in the loop.',
      shows: '([4, 5, 6], ["x", "y"])',
      calls: [['sort_out("")', '(vec![], vec![])'], ['sort_out("a")', '(vec![], vec!["a".to_string()])']],
    }),
    fnTask('medium', 'A friendly form', {
      prompt: 'Write `check(name: &str, age: &str, email: &str) -> Result<(), Vec<String>>`, which finds **all** problems at once, in this order: `the name is empty`, `the age isn\'t a number` (whole, from 0 on), `the e-mail needs an @`.',
      write: "fn check(name: &str, age: &str, email: &str) -> Result<(), Vec<String>> {\n    let mut problems = Vec::new();\n    if name.trim().is_empty() {\n        problems.push(\"the name is empty\".to_string());\n    }\n    if age.trim().parse::<u32>().is_err() {\n        problems.push(\"the age isn't a number\".to_string());\n    }\n    if !email.contains('@') {\n        problems.push(\"the e-mail needs an @\".to_string());\n    }\n    if problems.is_empty() { Ok(()) } else { Err(problems) }\n}",
      main: 'println!("{:?}", check("Ana", "30", "ana@crab.org"));\nif let Err(problems) = check("", "x", "ana") {\n    for p in &problems {\n        println!("- {p}");\n    }\n}',
      hint: 'Don\'t leave with `return`. Collect everything in a list, and decide at the end.',
      shows: "Ok(())\n- the name is empty\n- the age isn't a number\n- the e-mail needs an @",
      calls: [['check("a", "-1", "@")', 'Err(vec!["the age isn\'t a number".to_string()])'], ['check(" ", "1", "x@y").unwrap_err().len()', 1]],
    }),
    fnTask('medium', 'Sum it up', {
      prompt: 'Write `total(lines: &[&str]) -> Result<i32, String>` for lines such as `tea 3`. Add all the prices. The first problem is handed on: `no price in tea`, for a line without a space, or `x isn\'t a price`.',
      write: "fn price(line: &str) -> Result<i32, String> {\n    let (_, price) = line.rsplit_once(' ').ok_or(format!(\"no price in {line}\"))?;\n    price.parse().map_err(|_| format!(\"{price} isn't a price\"))\n}\n\nfn total(lines: &[&str]) -> Result<i32, String> {\n    let mut sum = 0;\n    for line in lines {\n        sum += price(line)?;\n    }\n    Ok(sum)\n}",
      main: 'println!("{:?}", total(&["tea 3", "chocolate cake 4"]));\nprintln!("{:?} {:?}", total(&["tea 3", "tea"]), total(&["tea x"]));',
      hint: 'A helper for one line. `rsplit_once(\' \')` cuts at the **last** space. Then a loop with `?`, or `lines.iter().map(|line| price(line)).sum()`.',
      shows: 'Ok(7)\nErr("no price in tea") Err("x isn\'t a price")',
      calls: [['total(&[])', 'Ok(0)'], ['total(&["a -1", "b 1"])', 'Ok(0)']],
    }),
    fnTask('hard', 'A table of numbers', {
      prompt: 'Write `table(text: &str) -> Result<Vec<Vec<i32>>, String>`. Each line is a row, with commas between the numbers. All rows must be of the same length. The errors, with row and column from 1: `row 2, column 3: x isn\'t a number`, and `row 2 has 2 columns, not 3`. Check the numbers of a row first, and then its length.',
      write: "fn table(text: &str) -> Result<Vec<Vec<i32>>, String> {\n    let mut rows: Vec<Vec<i32>> = Vec::new();\n    for (r, line) in text.lines().enumerate() {\n        let mut row = Vec::new();\n        for (c, cell) in line.split(',').enumerate() {\n            let cell = cell.trim();\n            let n = cell.parse().map_err(|_| format!(\"row {}, column {}: {cell} isn't a number\", r + 1, c + 1))?;\n            row.push(n);\n        }\n        if let Some(first) = rows.first() {\n            if row.len() != first.len() {\n                return Err(format!(\"row {} has {} columns, not {}\", r + 1, row.len(), first.len()));\n            }\n        }\n        rows.push(row);\n    }\n    Ok(rows)\n}",
      main: 'println!("{:?}", table("1, 2, 3\\n4, 5, 6"));\nprintln!("{:?}", table("1, 2, 3\\n4, 5, x"));\nprintln!("{:?}", table("1, 2, 3\\n4, 5"));',
      hint: 'Two loops with `enumerate()`. The first row says how long the others must be: `rows.first()`.',
      shows: 'Ok([[1, 2, 3], [4, 5, 6]])\nErr("row 2, column 3: x isn\'t a number")\nErr("row 2 has 2 columns, not 3")',
      calls: [['table("")', 'Ok(vec![])'], ['table("7")', 'Ok(vec![vec![7]])'], ['table("1\\n1,2")', 'Err("row 2 has 2 columns, not 1".to_string())']],
    }),
    fnTask('hard', 'Not more than three', {
      prompt: 'If a file is quite broken, nobody wants to read 500 messages. Write `import(lines: &[&str]) -> Result<Vec<i32>, String>`: every line should be a number. If there are problems, the error lists them, joined with `; `, such as `line 2: x`. But only the first three, and after them `and 4 more`, if there are more.',
      write: 'fn import(lines: &[&str]) -> Result<Vec<i32>, String> {\n    let mut good = Vec::new();\n    let mut problems = Vec::new();\n    for (i, line) in lines.iter().enumerate() {\n        match line.parse() {\n            Ok(n) => good.push(n),\n            Err(_) => problems.push(format!("line {}: {line}", i + 1)),\n        }\n    }\n    if problems.is_empty() {\n        return Ok(good);\n    }\n    if problems.len() > 3 {\n        let more = problems.len() - 3;\n        problems.truncate(3);\n        problems.push(format!("and {more} more"));\n    }\n    Err(problems.join("; "))\n}',
      main: 'println!("{:?}", import(&["1", "2"]));\nprintln!("{:?}", import(&["1", "x"]));\nprintln!("{:?}", import(&["a", "b", "3", "c", "d", "e"]));',
      hint: 'Collect all problems first. If there are more than three: remember how many more, `truncate(3)`, and push the last text.',
      shows: 'Ok([1, 2])\nErr("line 2: x")\nErr("line 1: a; line 2: b; line 4: c; and 2 more")',
      calls: [['import(&[])', 'Ok(vec![])'], ['import(&["a", "b", "c"])', 'Err("line 1: a; line 2: b; line 3: c".to_string())']],
    }),
    fnTask('expert', 'Your own collect', {
      prompt: 'What does `collect` do with results? Write it yourself: `all(results: Vec<Result<i32, String>>) -> Result<Vec<i32>, String>`, which gives all values, or the first error. And `split(results: Vec<Result<i32, String>>) -> (Vec<i32>, Vec<String>)`, which gives both lists. Don\'t use `collect`, and don\'t copy anything.',
      write: 'fn all(results: Vec<Result<i32, String>>) -> Result<Vec<i32>, String> {\n    let mut values = Vec::new();\n    for result in results {\n        values.push(result?);\n    }\n    Ok(values)\n}\n\nfn split(results: Vec<Result<i32, String>>) -> (Vec<i32>, Vec<String>) {\n    let mut values = Vec::new();\n    let mut errors = Vec::new();\n    for result in results {\n        match result {\n            Ok(value) => values.push(value),\n            Err(error) => errors.push(error),\n        }\n    }\n    (values, errors)\n}',
      main: 'let bad = |text: &str| Err(text.to_string());\nprintln!("{:?} {:?}", all(vec![Ok(1), Ok(2)]), all(vec![Ok(1), bad("a"), bad("b")]));\nprintln!("{:?}", split(vec![Ok(1), bad("a"), Ok(2), bad("b")]));',
      hint: '`values.push(result?)` does two things: it unpacks an `Ok`, and leaves the function with an `Err`.',
      shows: 'Ok([1, 2]) Err("a")\n([1, 2], ["a", "b"])',
      calls: [['all(vec![])', 'Ok(vec![])'], ['split(vec![])', '(vec![], vec![])']],
      tests: [['Without collect and clone', matches('^(?![\\s\\S]*(collect|clone)\\()')]],
    }),
    fnTask('expert', 'The guest list', {
      prompt: 'The input has lines such as `Ana, 34`. Show all problems first, in the order of the lines: `Line 2: no comma`, `Line 3: no name`, `Line 4: x isn\'t an age` (for a whole number from 0 to 130, spaces around don\'t matter), `Line 5: Ana is on the list already`. Then show `3 guests, average age 28.5` with one decimal place, or `no guests`. Only good lines count. Empty lines are skipped, but counted.',
      headers: ['std::io'],
      write: "fn read(line: &str, guests: &[(String, u32)]) -> Result<(String, u32), String> {\n    let (name, age) = line.split_once(',').ok_or(\"no comma\")?;\n    let (name, age) = (name.trim(), age.trim());\n    if name.is_empty() {\n        return Err(\"no name\".to_string());\n    }\n    let age = age.parse().ok().filter(|a| *a <= 130).ok_or_else(|| format!(\"{age} isn't an age\"))?;\n    if guests.iter().any(|guest| guest.0 == name) {\n        return Err(format!(\"{name} is on the list already\"));\n    }\n    Ok((name.to_string(), age))\n}\n\nfn summary(guests: &[(String, u32)]) -> String {\n    if guests.is_empty() {\n        return \"no guests\".to_string();\n    }\n    let sum: u32 = guests.iter().map(|guest| guest.1).sum();\n    format!(\"{} guests, average age {:.1}\", guests.len(), sum as f64 / guests.len() as f64)\n}",
      main: 'let mut guests = Vec::new();\nfor (i, line) in io::stdin().lines().enumerate() {\n    let line = line.unwrap();\n    if line.trim().is_empty() {\n        continue;\n    }\n    match read(&line, &guests) {\n        Ok(guest) => guests.push(guest),\n        Err(problem) => println!("Line {}: {problem}", i + 1),\n    }\n}\nprintln!("{}", summary(&guests));',
      hint: '`main` calls `read(line: &str, guests: &[(String, u32)]) -> Result<(String, u32), String>` and `summary(guests: &[(String, u32)]) -> String`.',
      input: 'Ana, 34\nBen 20\n, 5\n\nMia, x\nAna, 9\nLeo, 23\n',
      shows: "Line 2: no comma\nLine 3: no name\nLine 5: x isn't an age\nLine 6: Ana is on the list already\n2 guests, average age 28.5",
      again: [{ input: '\nBen, 131\n', shows: "Line 2: 131 isn't an age\nno guests" }, { input: 'Zoe,0\n', shows: '1 guests, average age 0.0' }],
    }),
  ],
  questions: [
    mc('What can `collect` make out of many `Result<i32, E>`?', ['One Result with a whole list, or the first error', 'Only a list of errors', 'A sum', 'Nothing'], 0, 'If the type says `Result<Vec<i32>, E>`.', gives('Ok([1, 2])', 'let r: Result<Vec<i32>, String> = vec![Ok(1), Ok(2)].into_iter().collect();\nprintln!("{r:?}");')),
    mc('What is the danger of `filter_map(|w| w.parse().ok())`?', ['Errors get lost silently', 'It panics', 'It is slow', 'It sorts the values'], 0, 'Only use it if wrong values really don\'t matter.', gives('[1, 3]', 'let v: Vec<i32> = "1 x 3".split(\' \').filter_map(|w| w.parse().ok()).collect();\nprintln!("{v:?}");')),
    mc('What is the friendliest way with a form that has three mistakes?', ['Show all three at once', 'Show the first one only', 'Show the last one only', 'Close the form'], 0, 'Then it can be corrected in one go.'),
    mc('What does `values.push(result?)` do with an `Err`?', ['It leaves the function with this error', 'It pushes the error', 'It pushes 0', 'It skips it'], 0, 'The `?` is worked out first.'),
    mc('A text has 3 wrong numbers. What does "all or nothing" with `collect` tell you?', ['Only the first problem', 'All three', 'The last one', 'Only that there are three'], 0, 'If you want all of them, collect them in a list of your own.'),
    mc('Why must you write a type for `collect`?', ['It can make many different things', 'It is slower without', 'Because of the semicolon', 'You needn\'t'], 0, 'A list, a set, a text, a result …', fails('E0282', 'let list = "1 2".split(\' \').map(|w| w.parse::<i32>()).collect();\nprintln!("{}", list.is_ok());')),
    mc('Why is it good to say in which line a problem is?', ['So that it can be found quickly', 'So that the message is longer', 'Rust demands it', 'It isn\'t'], 0, '"Wrong number" in a file with 5,000 lines is no help.'),
    mc('What does `enumerate()` give for the first line, and what should people see?', ['0, but people should see 1', '1, and people should see 1', '0, and people should see 0', '1, but people should see 0'], 0, 'So show `i + 1`.'),
    qShort('What kind of enum does `collect` give if you ask for `Option<Vec<u32>>` and one value is `None`?', 'None', 'All or nothing works for `Option`, too.'),
  ],
})
