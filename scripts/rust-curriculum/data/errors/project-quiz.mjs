// Handling errors side quest (easy): The quiz master. Lesson, Try-it snippets, challenges and quiz.
import { fails, fnProgram, fnTask, gives, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('easy', {
  id: 'proj_quiz',
  title: 'The quiz master',
  paragraphs: [
    'A quiz with questions and answers from a text. People type, so everything can go wrong, and your quiz master stays calm:',
    '```text\nHow many legs has a crab?|10\nWhich year is it?|2026\n```',
    'Each line is a question and its answer, with a `|` between them. If a line is broken, it is reported, and the others still work.',
    'Answers are compared kindly: spaces around and capital letters don\'t matter.',
    'What you need: `Result` with a reason for broken lines, `Option` for "no more answers", and a clear order: first check, then play.',
  ],
  sandboxCode: fnProgram(rust`fn same(a: &str, b: &str) -> bool {
    a.trim().to_lowercase() == b.trim().to_lowercase()
}`, rust`println!("{}", same(" Ten ", "ten"));
println!("{}", same("ten", "tin"));`),
  sandboxSnippets: [
    snippet('Two parts', program(rust`for line in ["How many?|10", "broken"] {
    match line.split_once('|') {
        Some((question, answer)) => println!("{question} -> {answer}"),
        None => println!("no | in {line:?}"),
    }
}`)),
  ],
  challenges: [
    fnTask('easy', 'Is it right?', {
      prompt: 'Write `is_right(typed: &str, answer: &str) -> bool`. Spaces around and capital letters don\'t matter. An empty answer is never right.',
      write: 'fn is_right(typed: &str, answer: &str) -> bool {\n    let typed = typed.trim().to_lowercase();\n    !typed.is_empty() && typed == answer.trim().to_lowercase()\n}',
      main: 'println!("{} {} {}", is_right(" Crab ", "crab"), is_right("crap", "crab"), is_right("", ""));',
      hint: 'Clean both sides in the same way: `trim().to_lowercase()`.',
      shows: 'true false false',
      calls: [['is_right("10", "10")', true], ['is_right("  ", "")', false], ['is_right("ÉTÉ", "été")', true]],
    }),
    fnTask('easy', 'Read a question', {
      prompt: 'Write `parse(line: &str) -> Result<(String, String), String>`, which takes a line apart at the `|`. The reasons: `the | is missing`, `the question is empty`, `the answer is empty`. Spaces around both parts are removed.',
      write: "fn parse(line: &str) -> Result<(String, String), String> {\n    let (question, answer) = line.split_once('|').ok_or(\"the | is missing\")?;\n    let (question, answer) = (question.trim(), answer.trim());\n    if question.is_empty() {\n        return Err(\"the question is empty\".to_string());\n    }\n    if answer.is_empty() {\n        return Err(\"the answer is empty\".to_string());\n    }\n    Ok((question.to_string(), answer.to_string()))\n}",
      main: 'for line in ["How many legs? | 10", "How many legs?", "|10", "How many? | "] {\n    println!("{:?}", parse(line));\n}',
      hint: '`line.split_once(\'|\').ok_or("the | is missing")?`',
      shows: 'Ok(("How many legs?", "10"))\nErr("the | is missing")\nErr("the question is empty")\nErr("the answer is empty")',
      calls: [['parse("a|b|c")', 'Ok(("a".to_string(), "b|c".to_string()))'], ['parse("|")', 'Err("the question is empty".to_string())']],
    }),
    fnTask('medium', 'All questions', {
      prompt: '`parse` is there. Write `load(text: &str) -> (Vec<(String, String)>, Vec<String>)`, which gives all good questions, and all problems with their line, counted from 1: `line 2: the | is missing`. Empty lines are skipped, but counted.',
      above: "fn parse(line: &str) -> Result<(String, String), String> {\n    let (question, answer) = line.split_once('|').ok_or(\"the | is missing\")?;\n    Ok((question.trim().to_string(), answer.trim().to_string()))\n}",
      write: 'fn load(text: &str) -> (Vec<(String, String)>, Vec<String>) {\n    let mut questions = Vec::new();\n    let mut problems = Vec::new();\n    for (i, line) in text.lines().enumerate() {\n        if line.trim().is_empty() {\n            continue;\n        }\n        match parse(line) {\n            Ok(question) => questions.push(question),\n            Err(reason) => problems.push(format!("line {}: {reason}", i + 1)),\n        }\n    }\n    (questions, problems)\n}',
      main: 'let (questions, problems) = load("a|1\\nbroken\\n\\nb|2\\nalso broken");\nprintln!("{questions:?}");\nprintln!("{problems:?}");',
      hint: 'Two lists, and a `match` on `parse(line)` in the loop.',
      shows: '[("a", "1"), ("b", "2")]\n["line 2: the | is missing", "line 5: the | is missing"]',
      calls: [['load("")', '(vec![], vec![])']],
    }),
    fnTask('medium', 'A mark at the end', {
      prompt: 'Write `mark(right: usize, all: usize) -> Result<String, String>`: `3 of 4, 75%`, rounded down. With 0 questions, the reason is `no questions`, and with more right ones than questions `that can\'t be`.',
      write: 'fn mark(right: usize, all: usize) -> Result<String, String> {\n    if all == 0 {\n        return Err("no questions".to_string());\n    }\n    if right > all {\n        return Err("that can\'t be".to_string());\n    }\n    Ok(format!("{right} of {all}, {}%", right * 100 / all))\n}',
      main: 'println!("{:?} {:?} {:?}", mark(3, 4), mark(0, 0), mark(5, 4));',
      hint: 'First both checks. Multiply by 100 before you divide.',
      shows: 'Ok("3 of 4, 75%") Err("no questions") Err("that can\'t be")',
      calls: [['mark(2, 3)', 'Ok("2 of 3, 66%".to_string())'], ['mark(0, 5)', 'Ok("0 of 5, 0%".to_string())'], ['mark(1, 0)', 'Err("no questions".to_string())']],
    }),
    fnTask('hard', 'Three tries', {
      prompt: 'Write `ask(answer: &str, typed: &[&str]) -> Result<usize, String>`. A person has at most three tries. Give the number of the try that was right. Empty lines don\'t count as a try. The reasons: `the answer was crab` after three wrong ones, and `you gave up`, if the typed lines end before that.',
      write: 'fn ask(answer: &str, typed: &[&str]) -> Result<usize, String> {\n    let mut tries = 0;\n    for line in typed {\n        let line = line.trim().to_lowercase();\n        if line.is_empty() {\n            continue;\n        }\n        tries += 1;\n        if line == answer.to_lowercase() {\n            return Ok(tries);\n        }\n        if tries == 3 {\n            return Err(format!("the answer was {answer}"));\n        }\n    }\n    Err("you gave up".to_string())\n}',
      main: 'println!("{:?}", ask("crab", &["fish", "", "Crab"]));\nprintln!("{:?}", ask("crab", &["a", "b", "c", "crab"]));\nprintln!("{:?}", ask("crab", &["a"]));',
      hint: 'Count only the lines that aren\'t empty. The third wrong one leaves the function, so a fourth one is never looked at.',
      shows: 'Ok(2)\nErr("the answer was crab")\nErr("you gave up")',
      calls: [['ask("x", &[])', 'Err("you gave up".to_string())'], ['ask("x", &["a", "b", "x"])', 'Ok(3)']],
    }),
    fnTask('expert', 'The whole quiz', {
      prompt: 'The questions are in the program, as `QUIZ`, and one line of it is broken. Show first what is wrong: `Skipped line 2: the | is missing`. Then, for each question, show it, and read one line. Compare kindly, and show `Right!` or `No, it is 10`. If the input has ended, show `Goodbye` and ask nothing more. At the end, show `2 of 3 right`, where the last number counts all good questions.',
      headers: ['std::io'],
      above: 'const QUIZ: &str = "How many legs has a crab?|10\\nWhat is this?\\nWhich animal is Ferris?|crab\\nHow many bits has a byte?|8";',
      write: "struct Question {\n    text: String,\n    answer: String,\n}\n\nfn parse(line: &str) -> Result<Question, String> {\n    let (text, answer) = line.split_once('|').ok_or(\"the | is missing\")?;\n    Ok(Question { text: text.to_string(), answer: answer.to_string() })\n}\n\nfn load(text: &str) -> Vec<Question> {\n    let mut questions = Vec::new();\n    for (i, line) in text.lines().enumerate() {\n        match parse(line) {\n            Ok(question) => questions.push(question),\n            Err(reason) => println!(\"Skipped line {}: {reason}\", i + 1),\n        }\n    }\n    questions\n}\n\nfn play(questions: &[Question]) -> usize {\n    let mut right = 0;\n    let mut lines = io::stdin().lines();\n    for question in questions {\n        println!(\"{}\", question.text);\n        let Some(Ok(typed)) = lines.next() else {\n            println!(\"Goodbye\");\n            break;\n        };\n        if typed.trim().to_lowercase() == question.answer.to_lowercase() {\n            println!(\"Right!\");\n            right += 1;\n        } else {\n            println!(\"No, it is {}\", question.answer);\n        }\n    }\n    right\n}",
      main: 'let questions = load(QUIZ);\nlet right = play(&questions);\nprintln!("{right} of {} right", questions.len());',
      hint: '`main` calls `load(QUIZ)`, which gives the good questions, and `play(&questions)`, which gives the number of right answers. `let mut lines = io::stdin().lines();`, and then `lines.next()` for each question.',
      input: '10\nFish\n8\n',
      shows: 'Skipped line 2: the | is missing\nHow many legs has a crab?\nRight!\nWhich animal is Ferris?\nNo, it is crab\nHow many bits has a byte?\nRight!\n2 of 3 right',
      again: { input: ' 10 \nCRAB\n', shows: 'Skipped line 2: the | is missing\nHow many legs has a crab?\nRight!\nWhich animal is Ferris?\nRight!\nHow many bits has a byte?\nGoodbye\n2 of 3 right' },
    }),
  ],
  questions: [
    mc('One line of the questions is broken. What does a good program do?', ['Report the line, and go on with the others', 'Panic', 'Leave it out without a word', 'Throw all questions away'], 0, 'Then the mistake can be found and corrected.'),
    mc('What does `lines.next()` give when the input has ended?', ['None', 'An empty text', 'The last line again', 'It waits for ever'], 0, 'So the program can say goodbye.'),
    mc('Why are both texts made small before they are compared?', ['So that Crab and crab count as the same', 'It is faster', 'Texts can only be compared in small letters', 'So that they are shorter'], 0, 'People shouldn\'t fail because of the shift key.'),
    mc('Why does `mark` check `all == 0` first?', ['Dividing by 0 would stop the program', '0 is an odd number', 'Because of the percent sign', 'It needn\'t'], 0, 'With whole numbers, a division by 0 panics.', fails('attempt to divide by zero', 'let all: Vec<i32> = vec![];\nprintln!("{}", 100 / all.len());')),
    mc('What is `right * 100 / all` for 2 of 3?', ['66', '67', '0', '66.7'], 0, 'Whole numbers are cut off, not rounded.', gives('66', 'println!("{}", 2 * 100 / 3);')),
    mc('What does `let Some(Ok(typed)) = lines.next() else { … };` check at once?', ['There is a line, and it could be read', 'The line is right', 'The line is a number', 'There are two lines'], 0, 'Patterns may go into each other.'),
  ],
})
