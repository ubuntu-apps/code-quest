// Ownership and borrowing side quest (easy): The guest list. Lesson, Try-it snippets, challenges and quiz.
import { after, fails, fnTask, gives, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('easy', {
  id: 'proj_guests',
  title: 'The guest list',
  paragraphs: [
    'You are standing at the door of a party with a list of names. The list is a `String`, with a name in each line. It belongs to `main`, and your functions get it lent.',
    'Some functions only look (`&str`): is somebody on the list, how many are there? Others change it (`&mut String`): add somebody, or cross somebody out.',
    '```text\nAna\nBen\nMia\n```',
    'Decide for each function which kind of lending it needs. The calls in `main` are already written, and they show you.',
    'In the last challenge, commands from the input change the list. And nobody is on it twice.',
  ],
  sandboxCode: program(rust`let list = String::from("Ana\nBen\nMia\n");
for name in list.lines() {
    println!("- {name}");
}`),
  sandboxSnippets: [
    snippet('Add a line', program(rust`let mut list = String::from("Ana\n");
list.push_str("Ben");
list.push('\n');
print!("{list}");`)),
  ],
  challenges: [
    fnTask('easy', 'How many guests?', {
      prompt: 'Write `guests(list: &str) -> usize`, which counts the lines of the list.',
      write: 'fn guests(list: &str) -> usize {\n    list.lines().count()\n}',
      main: 'let list = String::from("Ana\\nBen\\nMia\\n");\nprintln!("{} guests", guests(&list));',
      hint: '`list.lines().count()`',
      shows: '3 guests',
      calls: [['guests("")', 0], ['guests("Ana\\n")', 1]],
    }),
    fnTask('easy', 'One more guest', {
      prompt: 'Write `invite(list: &mut String, name: &str)`, which adds a line with the name, and a `\\n` behind it.',
      write: 'fn invite(list: &mut String, name: &str) {\n    list.push_str(name);\n    list.push(\'\\n\');\n}',
      main: 'let mut list = String::new();\ninvite(&mut list, "Ana");\ninvite(&mut list, "Ben");\nprint!("{list}");',
      hint: '`push_str` for the name, and `push` for the line break.',
      shows: 'Ana\nBen',
      tests: [after('let mut l = String::from("Li\\n")', 'invite(&mut l, "é")', 'l == "Li\\né\\n"')],
    }),
    fnTask('medium', 'Are you on the list?', {
      prompt: 'Write `is_invited(list: &str, name: &str) -> bool`. Capital letters and spaces around the name don\'t matter, but it must be the whole name: `An` isn\'t `Ana`.',
      write: 'fn is_invited(list: &str, name: &str) -> bool {\n    let wanted = name.trim().to_lowercase();\n    for line in list.lines() {\n        if line.to_lowercase() == wanted {\n            return true;\n        }\n    }\n    false\n}',
      main: 'let list = String::from("Ana\\nBen\\n");\nprintln!("{} {}", is_invited(&list, " ana "), is_invited(&list, "An"));',
      hint: 'Prepare the wanted name once, before the loop. Then compare it with every line in small letters.',
      shows: 'true false',
      calls: [['is_invited("", "Ana")', false], ['is_invited("Ana\\nBen\\n", "BEN")', true], ['is_invited("Ana\\n", "")', false]],
    }),
    fnTask('medium', 'Crossed out', {
      prompt: 'Write `remove(list: &mut String, name: &str) -> bool`, which takes the line with exactly this name out of the list, and says whether there was one.',
      write: 'fn remove(list: &mut String, name: &str) -> bool {\n    let mut rest = String::new();\n    let mut found = false;\n    for line in list.lines() {\n        if line == name {\n            found = true;\n        } else {\n            rest.push_str(line);\n            rest.push(\'\\n\');\n        }\n    }\n    *list = rest;\n    found\n}',
      main: 'let mut list = String::from("Ana\\nBen\\nMia\\n");\nprintln!("{} {}", remove(&mut list, "Ben"), remove(&mut list, "Joe"));\nprint!("{list}");',
      hint: 'You can\'t change the list while you loop over it. So collect the lines that stay in a new text, and put it into the old place after the loop.',
      shows: 'true false\nAna\nMia',
      tests: [after('let mut l = String::from("Ana\\n")', 'remove(&mut l, "Ana")', 'l.is_empty()'), after('let mut l = String::from("Ana\\n")', 'remove(&mut l, "An")', 'l == "Ana\\n"')],
    }),
    fnTask('hard', 'Longest name, lent', {
      prompt: 'For the name tags, you must know the longest name. Write `longest(list: &str) -> &str`, which gives it as a piece of the list, without a copy. If two are the same length, it is the first one, and for an empty list it is `""`.',
      write: 'fn longest(list: &str) -> &str {\n    let mut best = "";\n    for name in list.lines() {\n        if name.chars().count() > best.chars().count() {\n            best = name;\n        }\n    }\n    best\n}',
      main: 'let list = String::from("Ana\\nMaximilian\\nBen\\n");\nprintln!("{}", longest(&list));',
      hint: 'Each `name` from `lines()` is a slice of the list. So `best` may point to it, and be given back.',
      shows: 'Maximilian',
      calls: [['longest("")', '""'], ['longest("Bo\\nLi\\n")', '"Bo"'], ['longest("abc\\néééé\\n")', '"éééé"']],
    }),
    fnTask('expert', 'At the door', {
      prompt: 'Each line of the input is a command: `invite Ana`, `remove Ana` or `check Ana`. Write `run(list: &mut String, command: &str, name: &str) -> String`, which does it and gives the answer: `Ana is invited`, `Ana is on the list already`, `Ana is off the list`, `Ana isn\'t on the list`, `Welcome, Ana` or `Sorry, Ana`. In the end, `main` shows how many guests there are.',
      headers: ['std::io'],
      write: 'fn is_invited(list: &str, name: &str) -> bool {\n    for line in list.lines() {\n        if line == name {\n            return true;\n        }\n    }\n    false\n}\n\nfn remove(list: &mut String, name: &str) {\n    let mut rest = String::new();\n    for line in list.lines() {\n        if line != name {\n            rest.push_str(line);\n            rest.push(\'\\n\');\n        }\n    }\n    *list = rest;\n}\n\nfn run(list: &mut String, command: &str, name: &str) -> String {\n    let invited = is_invited(list, name);\n    match (command, invited) {\n        ("invite", true) => format!("{name} is on the list already"),\n        ("invite", false) => {\n            list.push_str(name);\n            list.push(\'\\n\');\n            format!("{name} is invited")\n        }\n        ("remove", true) => {\n            remove(list, name);\n            format!("{name} is off the list")\n        }\n        ("remove", false) => format!("{name} isn\'t on the list"),\n        (_, true) => format!("Welcome, {name}"),\n        (_, false) => format!("Sorry, {name}"),\n    }\n}',
      main: 'let mut list = String::new();\nfor line in io::stdin().lines() {\n    let line = line.unwrap();\n    let (command, name) = line.split_once(\' \').unwrap();\n    println!("{}", run(&mut list, command, name));\n}\nprintln!("{} guests", list.lines().count());',
      hint: 'First ask whether the name is on the list. Then match on the pair `(command, invited)`: there are six cases.',
      input: 'invite Ana\ninvite Ben\ninvite Ana\nremove Ben\ncheck Ben\ncheck Ana\n',
      shows: 'Ana is invited\nBen is invited\nAna is on the list already\nBen is off the list\nSorry, Ben\nWelcome, Ana\n1 guests',
      again: { input: 'remove Mia\ninvite Mia\ncheck Mia\nremove Mia\n', shows: 'Mia isn\'t on the list\nMia is invited\nWelcome, Mia\nMia is off the list\n0 guests' },
    }),
  ],
  questions: [
    mc('Who owns the guest list?', ['main', 'The function invite', 'Every function', 'Nobody'], 0, 'The functions only get it lent.'),
    mc('Which function needs `&mut String`?', ['invite', 'is_invited', 'guests', 'longest'], 0, 'It is the only one of them that changes the list.'),
    mc('Why does `remove` build a new text?', ['The list can\'t be changed while the loop looks at it', 'A String can\'t get shorter', 'It is faster to type', 'Because the names are long'], 0, 'The new one takes the old one\'s place after the loop.', fails('E0502', 'let mut l = String::from("a\\nb\\n");\nfor line in l.lines() {\n    if line == "a" {\n        l.clear();\n    }\n}')),
    mc('`longest` gives back a `&str`. What must not happen while it is in use?', ['The list being changed', 'The list being shown', 'Another function looking at it', 'Nothing is forbidden'], 0, 'Otherwise the piece could point to nothing.'),
    mc('What does `"Ana\\nBen\\n".lines().count()` give?', ['2', '3', '8', '1'], 0, 'After the last line break, no new line begins.', gives('2', 'println!("{}", "Ana\\nBen\\n".lines().count());')),
    mc('What does `match (command, invited)` do?', ['It looks at two values at once', 'It compares the two with each other', 'It joins them', 'It isn\'t allowed'], 0, 'So one `match` settles all six cases.', gives('new', 'match ("invite", false) {\n    ("invite", true) => println!("old"),\n    ("invite", false) => println!("new"),\n    _ => println!("other"),\n}')),
  ],
})
