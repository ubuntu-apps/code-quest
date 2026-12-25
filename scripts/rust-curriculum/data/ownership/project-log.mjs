// Ownership and borrowing side quest (hard): Reading a log without copies. Lesson, Try-it snippets, challenges and quiz.
import { fnTask, gives, makeProject, matches, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('hard', {
  id: 'proj_log',
  title: 'Reading a log without copies',
  paragraphs: [
    'Servers write down everything that happens, one line each. Such a log can be many gigabytes long. So a program that reads it shouldn\'t copy anything. With slices, that is easy.',
    '```text\n09:15 ERROR disk: no space left\n09:16 INFO login: ana came in\n09:20 WARN disk: only 5 percent left\n```',
    'Each line has a time, a level (`INFO`, `WARN` or `ERROR`), the name of a part, a colon, and a message.',
    'Every function here gives back **pieces** of the line it got, as `&str`. No `String` is needed until the very end.',
    'Broken lines happen in every log. Your functions must not stop because of them.',
  ],
  sandboxCode: program(rust`let line = "09:15 ERROR disk: no space left";
let (time, rest) = line.split_once(' ').unwrap();
println!("[{time}] [{rest}]");`),
  sandboxSnippets: [
    snippet('Several cuts with one question', program(rust`let line = "a b c";
match line.split_once(' ') {
    Some((first, rest)) => println!("{first} | {rest}"),
    None => println!("broken"),
}
match "abc".split_once(' ') {
    Some((first, rest)) => println!("{first} | {rest}"),
    None => println!("broken"),
}`)),
  ],
  challenges: [
    fnTask('easy', 'Only the time', {
      prompt: 'Write `time(line: &str) -> &str`, which gives the part before the first space. If there is no space, it is `""`.',
      write: 'fn time(line: &str) -> &str {\n    match line.split_once(\' \') {\n        Some((time, _)) => time,\n        None => "",\n    }\n}',
      main: 'println!("{}", time("09:15 ERROR disk: no space left"));',
      hint: 'A `match` on `line.split_once(\' \')`.',
      shows: '09:15',
      calls: [['time("broken")', '""'], ['time("10:00 x y")', '"10:00"']],
    }),
    fnTask('easy', 'Which level?', {
      prompt: 'Write `level(line: &str) -> &str`, which gives the second word of the line, or `""` if there is none.',
      write: 'fn level(line: &str) -> &str {\n    line.split(\' \').nth(1).unwrap_or("")\n}',
      main: 'println!("{}", level("09:15 ERROR disk: no space left"));',
      hint: '`line.split(\' \').nth(1)` gives the second piece, or `None`. `unwrap_or("")` turns `None` into an empty text.',
      shows: 'ERROR',
      calls: [['level("broken")', '""'], ['level("09:16 INFO")', '"INFO"']],
    }),
    fnTask('medium', 'The message', {
      prompt: 'Write `message(line: &str) -> &str`, which gives everything after the first `: ` (a colon and a space). The time has a colon as well, but no space after it. If there is none, it is `""`.',
      write: 'fn message(line: &str) -> &str {\n    match line.split_once(": ") {\n        Some((_, message)) => message,\n        None => "",\n    }\n}',
      main: 'println!("{}", message("09:15 ERROR disk: no space left: 0 bytes"));',
      hint: '`split_once` also takes a text: `": "`.',
      shows: 'no space left: 0 bytes',
      calls: [['message("09:15 ERROR disk")', '""'], ['message("a: b")', '"b"']],
    }),
    fnTask('medium', 'Count the levels', {
      prompt: 'Write `count(log: &str) -> (i32, i32, i32)`, which gives the number of `INFO`, `WARN` and `ERROR` lines. Look only at the second word: a message may contain the word ERROR, too. Other lines don\'t count.',
      write: 'fn count(log: &str) -> (i32, i32, i32) {\n    let (mut info, mut warn, mut error) = (0, 0, 0);\n    for line in log.lines() {\n        match line.split(\' \').nth(1) {\n            Some("INFO") => info += 1,\n            Some("WARN") => warn += 1,\n            Some("ERROR") => error += 1,\n            _ => {}\n        }\n    }\n    (info, warn, error)\n}',
      main: 'let log = String::from("09:15 ERROR disk: full\\n09:16 INFO login: ana\\nbroken\\n09:20 INFO help: no ERROR found\\n");\nprintln!("{:?}", count(&log));',
      hint: 'You can match directly on `line.split(\' \').nth(1)`, with arms such as `Some("INFO") => …`.',
      shows: '(2, 0, 1)',
      calls: [['count("")', '(0, 0, 0)'], ['count("1 WARN a: b\\n2 WARN c: d\\n3 warn e: f")', '(0, 2, 0)']],
    }),
    fnTask('hard', 'All parts at once', {
      prompt: 'Write `parts(line: &str) -> Option<(&str, &str, &str, &str)>`, which gives `Some((time, level, part, message))`, or `None` if the line is broken. For the first line above: `Some(("09:15", "ERROR", "disk", "no space left"))`.',
      write: 'fn parts(line: &str) -> Option<(&str, &str, &str, &str)> {\n    if let Some((head, message)) = line.split_once(": ") {\n        if let Some((time, rest)) = head.split_once(\' \') {\n            if let Some((level, part)) = rest.split_once(\' \') {\n                return Some((time, level, part, message));\n            }\n        }\n    }\n    None\n}',
      main: 'println!("{:?}", parts("09:15 ERROR disk: no space left"));\nprintln!("{:?}", parts("broken"));',
      hint: '`if let Some((a, b)) = … { }` runs only if there is something, and unpacks it at once. Put three of them into each other. First cut at `": "`, then twice at a space.',
      shows: 'Some(("09:15", "ERROR", "disk", "no space left"))\nNone',
      calls: [['parts("09:15 ERROR: x")', 'None'], ['parts("a b c: d: e")', 'Some(("a", "b", "c", "d: e"))'], ['parts("")', 'None']],
      tests: [['Nothing is copied', matches('^(?![\\s\\S]*(clone|to_string|to_owned|format!)\\()')]],
    }),
    fnTask('expert', 'The report', {
      prompt: 'Read the whole log from the input, and show every `ERROR` as `09:15 disk - no space left`, then how many lines were broken, and then the first and the last time of all good lines:\n\n```text\n09:15 disk - no space left\n1 broken\nfrom 09:15 to 09:20\n```\n\nIf there is no good line, show `no good lines` instead of the last one. The log should be only in memory once, so use slices everywhere.',
      write: 'fn parts(line: &str) -> Option<(&str, &str, &str, &str)> {\n    let (head, message) = line.split_once(": ")?;\n    let (time, rest) = head.split_once(\' \')?;\n    let (level, part) = rest.split_once(\' \')?;\n    Some((time, level, part, message))\n}\n\nfn report(log: &str) {\n    let mut first = "";\n    let mut last = "";\n    let mut broken = 0;\n    for line in log.lines() {\n        match parts(line) {\n            Some((time, level, part, message)) => {\n                if level == "ERROR" {\n                    println!("{time} {part} - {message}");\n                }\n                if first.is_empty() {\n                    first = time;\n                }\n                last = time;\n            }\n            None => broken += 1,\n        }\n    }\n    println!("{broken} broken");\n    if first.is_empty() {\n        println!("no good lines");\n    } else {\n        println!("from {first} to {last}");\n    }\n}',
      main: 'let log = std::io::read_to_string(std::io::stdin()).unwrap();\nreport(&log);',
      hint: '`main` reads everything and calls `report(log: &str)`. Use your `parts` from the last challenge. `first` and `last` are pieces of the log as well.',
      input: '09:15 ERROR disk: no space left\n09:16 INFO login: ana came in\n#### garbage\n09:20 WARN disk: only 5 percent left\n',
      shows: '09:15 disk - no space left\n1 broken\nfrom 09:15 to 09:20',
      again: [{ input: 'x\ny\n', shows: '2 broken\nno good lines' }, { input: '10:00 ERROR net: lost\n10:01 ERROR net: back: ok\n', shows: '10:00 net - lost\n10:01 net - back: ok\n0 broken\nfrom 10:00 to 10:01' }],
      tests: [['The lines aren\'t copied', matches('^(?![\\s\\S]*\\.(clone|to_string|to_owned)\\()')]],
    }),
  ],
  questions: [
    mc('Why are slices good for a large log?', ['Nothing is copied', 'They are sorted', 'They make the file smaller', 'They skip broken lines'], 0, 'Each piece only says where it begins and how long it is.'),
    mc('What does `if let Some(x) = y { … }` do?', ['It runs the block only if y holds something, and calls it x', 'It compares x with y', 'It makes y equal to x', 'It loops over y'], 0, 'It is a short `match` with only one arm.', gives('5', 'let y = Some(5);\nif let Some(x) = y {\n    println!("{x}");\n}')),
    mc('What does `"a b c".split(\' \').nth(1)` give?', ['Some("b")', 'Some("a")', '"b"', 'None'], 0, '`nth` counts from 0.', gives('Some("b")', 'println!("{:?}", "a b c".split(\' \').nth(1));')),
    mc('Why must a program that reads logs never use `unwrap()` on a line?', ['A single broken line would stop it', 'unwrap is slow', 'unwrap makes a copy', 'It may, without any danger'], 0, 'Expect `None`, and count it.'),
    mc('How long may the pieces from `parts(line)` be used?', ['As long as the line isn\'t changed or cleaned up', 'For ever', 'Only in the same line of code', 'Until the next call'], 0, 'Rust checks that for you.'),
    mc('What does `None.unwrap_or("")` give for a missing text?', ['An empty text', 'None', 'It stops the program', '0'], 0, 'It is a value to fall back on.', gives('[]', 'let x: Option<&str> = None;\nprintln!("[{}]", x.unwrap_or(""));')),
  ],
})
