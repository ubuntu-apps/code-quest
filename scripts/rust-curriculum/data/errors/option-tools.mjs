// Handling errors: Tools for Option and Result. Lesson, Try-it snippets, challenges and quiz.
import { avoids, example, fnTask, gives, makeTopic, matches, mc, program, qShort, rust, snippet, STD, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'option_tools',
  title: 'Tools for Option and Result',
  paragraphs: [
    'A `match` always works. But for a few common things, there are methods that say more clearly what you mean. You needn\'t learn them all today. It is enough to know that they exist.',
    '**The value, or something else:**',
    '| Method | If there is nothing |\n| --- | --- |\n| `unwrap_or(5)` | 5 |\n| `unwrap_or_default()` | the empty value of the type: 0, `""`, an empty list |\n| `unwrap_or_else(\\|\\| …)` | works something out, only when it is needed |\n| `or(Some(5))` | the other `Option` |',
    '**Change what is inside:**',
    '| Method | What it does |\n| --- | --- |\n| `map(\\|n\\| n + 1)` | changes the value |\n| `and_then(\\|n\\| …)` | goes on with a step that can fail itself |\n| `filter(\\|n\\| *n > 0)` | makes it `None` if the value doesn\'t fit |\n| `map_or(0, \\|n\\| n * 2)` | changes it, or takes 0 |\n| `is_some_and(\\|n\\| n > 0)` | is there one, and does it fit? |',
    `The difference between \`map\` and \`and_then\`: if your tiny function gives an \`Option\` itself, \`map\` would wrap it twice.\n\n${example(rust`let text = Some("42");
println!("{:?}", text.map(|t| t.parse::<i32>().ok()));
println!("{:?}", text.and_then(|t| t.parse::<i32>().ok()));`)}`,
    `So several steps can be put into a row:\n\n${example(rust`let line = "price: 12";
let price = line
    .split_once(": ")
    .and_then(|(_, number)| number.parse::<i32>().ok())
    .filter(|n| *n > 0)
    .unwrap_or(1);
println!("{price}");`)}`,
    'If a `String` is inside and you only want to look, `as_deref()` makes an `Option<&str>` out of an `Option<String>`, and `as_ref()` an `Option<&T>`, so that nothing moves out.',
    'Don\'t overdo it. If a chain gets hard to read, a `match` is the better choice.',
  ],
  sandboxCode: program(rust`let words = ["7", "x", "-2"];
for word in words {
    let n = word.parse::<i32>().ok();
    println!(
        "{:?} {} {}",
        n.map(|n| n * 10),
        n.unwrap_or_default(),
        n.is_some_and(|n| n > 0),
    );
}`),
  sandboxSnippets: [
    snippet('First this, then that', program(rust`let typed: Option<&str> = None;
let saved: Option<&str> = Some("Ana");
println!("{}", typed.or(saved).unwrap_or("guest"));`)),
    snippet('Only look', program(rust`let nickname: Option<String> = Some(String::from("Speedy"));
println!("{}", nickname.as_deref().unwrap_or("nobody"));
println!("{nickname:?} is still there");`)),
    snippet('Moved out', program(rust`// Shows an error: unwrap_or takes the text out, so it is gone after that.
let nickname: Option<String> = Some(String::from("Speedy"));
println!("{}", nickname.unwrap_or(String::new()));
println!("{nickname:?}");`)),
  ],
  readMore: STD('option/index', 'Rust reference: Option'),
  challenges: [
    fnTask('easy', 'Which name?', {
      prompt: 'Write `greet(nickname: Option<&str>, name: Option<&str>) -> String`: `Hello, …` with the nickname, or the name if there is none, or `friend`. Use `or` and `unwrap_or`.',
      write: 'fn greet(nickname: Option<&str>, name: Option<&str>) -> String {\n    format!("Hello, {}", nickname.or(name).unwrap_or("friend"))\n}',
      main: 'println!("{}", greet(Some("Speedy"), Some("Ana")));\nprintln!("{}", greet(None, Some("Ana")));\nprintln!("{}", greet(None, None));',
      hint: '`nickname.or(name).unwrap_or("friend")`',
      shows: 'Hello, Speedy\nHello, Ana\nHello, friend',
      calls: [['greet(Some("x"), None)', '"Hello, x"']],
      tests: [['Without match and if', matches('^(?![\\s\\S]*\\b(match|if)\\b)')]],
    }),
    fnTask('easy', 'The empty value', {
      prompt: 'Write `number(text: &str) -> i32`, which gives the number in the text, or 0. Use `unwrap_or_default`.',
      write: 'fn number(text: &str) -> i32 {\n    text.trim().parse().unwrap_or_default()\n}',
      main: 'println!("{} {}", number(" 12"), number("none"));',
      hint: '`text.trim().parse().unwrap_or_default()`. For an `i32`, the empty value is 0.',
      shows: '12 0',
      calls: [['number("")', 0], ['number("-9")', -9]],
      tests: [['Uses unwrap_or_default', uses('unwrap_or_default')]],
    }),
    fnTask('easy', 'Is it there, and does it fit?', {
      prompt: 'Write `may_drive(age: Option<u32>) -> bool`: is the age known, and at least 18? Use `is_some_and`.',
      write: 'fn may_drive(age: Option<u32>) -> bool {\n    age.is_some_and(|a| a >= 18)\n}',
      main: 'println!("{} {} {}", may_drive(Some(30)), may_drive(Some(17)), may_drive(None));',
      hint: '`age.is_some_and(|a| a >= 18)`',
      shows: 'true false false',
      calls: [['may_drive(Some(18))', true]],
      tests: [['Uses is_some_and', uses('is_some_and')]],
    }),
    fnTask('medium', 'One step after the other', {
      prompt: 'Write `second_number(text: &str) -> Option<i32>`, which gives the second word as a number, if there is one and it is a number. Use `and_then`, and neither `match` nor `?`.',
      write: 'fn second_number(text: &str) -> Option<i32> {\n    text.split_whitespace().nth(1).and_then(|word| word.parse().ok())\n}',
      main: 'println!("{:?} {:?} {:?}", second_number("tea 4"), second_number("tea"), second_number("tea x"));',
      hint: '`.nth(1)` gives an `Option<&str>`. `word.parse().ok()` gives an `Option` again, so `and_then` and not `map`.',
      shows: 'Some(4) None None',
      calls: [['second_number("")', 'None'], ['second_number("1 2 3")', 'Some(2)']],
      tests: [['Uses and_then', uses('and_then')], ['Without match and ?', matches('^(?![\\s\\S]*(\\bmatch\\b|\\?;|\\)\\?))')]],
    }),
    fnTask('medium', 'Only sensible values', {
      prompt: 'Write `percent(text: &str) -> Option<u32>`: the number before a `%` sign, but only if it is from 0 to 100. `50%` gives `Some(50)`. Without a `%`, it is `None`. Put it into one chain with `strip_suffix`, `and_then` and `filter`.',
      write: "fn percent(text: &str) -> Option<u32> {\n    text.strip_suffix('%').and_then(|n| n.parse().ok()).filter(|n| *n <= 100)\n}",
      main: 'println!("{:?} {:?} {:?}", percent("50%"), percent("50"), percent("120%"));',
      hint: '`filter(|n| *n <= 100)` makes it `None` if the value doesn\'t fit. The `n` is a reference there.',
      shows: 'Some(50) None None',
      calls: [['percent("0%")', 'Some(0)'], ['percent("100%")', 'Some(100)'], ['percent("%")', 'None'], ['percent("-1%")', 'None']],
      tests: [['Uses filter', uses('.filter(')]],
    }),
    fnTask('medium', 'Look, but don\'t take', {
      prompt: 'Write the method `label(&self) -> String` for `Person`: `Ana (Speedy)` with a nickname, and otherwise only `Ana`. The person must stay as it is, and nothing is cloned. `as_deref` or `as_ref` will help, together with `map_or`, or an `if let` with a `&`.',
      above: 'struct Person {\n    name: String,\n    nickname: Option<String>,\n}',
      write: 'impl Person {\n    fn label(&self) -> String {\n        self.nickname.as_deref().map_or(self.name.to_string(), |nick| format!("{} ({nick})", self.name))\n    }\n}',
      main: 'let ana = Person { name: "Ana".to_string(), nickname: Some("Speedy".to_string()) };\nlet ben = Person { name: "Ben".to_string(), nickname: None };\nprintln!("{} {}", ana.label(), ben.label());\nprintln!("{:?}", ana.nickname);',
      hint: '`self.nickname.as_deref()` gives an `Option<&str>`. Then `map_or(value if there is none, |nick| …)`.',
      shows: 'Ana (Speedy) Ben\nSome("Speedy")',
      calls: [['Person { name: "X".to_string(), nickname: Some("Y".to_string()) }.label()', '"X (Y)"']],
      tests: [['Without clone', avoids('clone')]],
    }),
    fnTask('hard', 'Where do we find it?', {
      prompt: 'A setting may stand in three places: typed in by the user, in a file, or neither, and then it is worked out. Write `color(typed: Option<&str>, file: &HashMap<String, String>, user: &str) -> String`. Take the typed one, if it isn\'t empty. Otherwise the one in the file under the user\'s name. Otherwise `color-` with the number of letters in the user\'s name.',
      headers: ['std::collections::HashMap'],
      write: 'fn color(typed: Option<&str>, file: &HashMap<String, String>, user: &str) -> String {\n    typed\n        .filter(|text| !text.is_empty())\n        .or(file.get(user).map(|text| text.as_str()))\n        .map(|text| text.to_string())\n        .unwrap_or_else(|| format!("color-{}", user.chars().count()))\n}',
      main: 'let file = HashMap::from([("Ana".to_string(), "red".to_string())]);\nprintln!("{}", color(Some("blue"), &file, "Ana"));\nprintln!("{}", color(Some(""), &file, "Ana"));\nprintln!("{}", color(None, &file, "Ben"));',
      hint: '`filter` throws out the empty text, `or` tries the next place, and `unwrap_or_else(|| …)` works out the last one only if it is needed.',
      shows: 'blue\nred\ncolor-3',
      again: { swap: [['&file, "Ben"', '&file, "Maximilian"']], shows: 'blue\nred\ncolor-10' },
      calls: [['color(None, &HashMap::new(), "")', '"color-0"']],
    }),
    fnTask('hard', 'Swap the two', {
      prompt: 'An empty field is fine, but a wrong one isn\'t. Write `optional(text: &str) -> Result<Option<i32>, String>`: an empty text gives `Ok(None)`, a number `Ok(Some(5))`, and everything else `Err("x isn\'t a number")`. And `both(a: &str, b: &str) -> Result<i32, String>`, which adds two such fields, where an empty one counts as 0.',
      write: 'fn optional(text: &str) -> Result<Option<i32>, String> {\n    if text.is_empty() {\n        return Ok(None);\n    }\n    text.parse().map(Some).map_err(|_| format!("{text} isn\'t a number"))\n}\n\nfn both(a: &str, b: &str) -> Result<i32, String> {\n    Ok(optional(a)?.unwrap_or(0) + optional(b)?.unwrap_or(0))\n}',
      main: 'println!("{:?} {:?} {:?}", optional("5"), optional(""), optional("x"));\nprintln!("{:?} {:?}", both("5", ""), both("5", "y"));',
      hint: 'In `both`: first the `?` for the error, and then `unwrap_or(0)` for the empty field.',
      shows: 'Ok(Some(5)) Ok(None) Err("x isn\'t a number")\nOk(5) Err("y isn\'t a number")',
      calls: [['both("", "")', 'Ok(0)'], ['both("-1", "4")', 'Ok(3)']],
    }),
    fnTask('expert', 'The boss of the boss', {
      prompt: 'Each worker has a name and perhaps a boss, given by the place in the list. Write `boss_of_boss(staff: &[Worker], name: &str) -> Option<&str>`, which gives the name of the boss of somebody\'s boss, without `match` and without `if`. A place that doesn\'t exist counts as "no boss". And `chain(staff: &[Worker], name: &str) -> usize`: how many bosses are above somebody? For an unknown name, it is 0. There are no circles.',
      above: 'struct Worker {\n    name: &\'static str,\n    boss: Option<usize>,\n}',
      write: 'fn find<\'a>(staff: &\'a [Worker], name: &str) -> Option<&\'a Worker> {\n    staff.iter().find(|worker| worker.name == name)\n}\n\nfn boss<\'a>(staff: &\'a [Worker], worker: &Worker) -> Option<&\'a Worker> {\n    staff.get(worker.boss?)\n}\n\nfn boss_of_boss<\'a>(staff: &\'a [Worker], name: &str) -> Option<&\'a str> {\n    find(staff, name).and_then(|w| boss(staff, w)).and_then(|w| boss(staff, w)).map(|w| w.name)\n}\n\nfn chain(staff: &[Worker], name: &str) -> usize {\n    let mut count = 0;\n    let mut worker = find(staff, name);\n    while let Some(above) = worker.and_then(|w| boss(staff, w)) {\n        count += 1;\n        worker = Some(above);\n    }\n    count\n}',
      main: 'let staff = [\n    Worker { name: "Ana", boss: None },\n    Worker { name: "Ben", boss: Some(0) },\n    Worker { name: "Mia", boss: Some(1) },\n];\nprintln!("{:?} {:?}", boss_of_boss(&staff, "Mia"), boss_of_boss(&staff, "Ben"));\nprintln!("{} {} {}", chain(&staff, "Mia"), chain(&staff, "Ana"), chain(&staff, "Leo"));',
      hint: 'Two helpers: one that finds a worker by the name, and one that gives the boss of a worker. The result points into `staff`, so it needs a lifetime: `fn boss_of_boss<\'a>(staff: &\'a [Worker], name: &str) -> Option<&\'a str>`.',
      shows: 'Some("Ana") None\n2 0 0',
      calls: [['boss_of_boss(&[], "x")', 'None'], ['boss_of_boss(&[Worker { name: "a", boss: Some(9) }], "a")', 'None'], ['chain(&[Worker { name: "a", boss: Some(9) }], "a")', 0]],
      tests: [['Without match and if', matches('^(?![\\s\\S]*\\b(match|if)\\b)')]],
    }),
    fnTask('expert', 'Your own and_then', {
      prompt: 'How do such tools work inside? Write `chain(first: Option<i32>, next: fn(i32) -> Option<i32>) -> Option<i32>`, which does the same as `and_then`, without using it. And `apply_all(start: i32, steps: &[fn(i32) -> Option<i32>]) -> Option<i32>`, which does one step after the other and stops at the first `None`.',
      write: 'fn chain(first: Option<i32>, next: fn(i32) -> Option<i32>) -> Option<i32> {\n    match first {\n        Some(n) => next(n),\n        None => None,\n    }\n}\n\nfn apply_all(start: i32, steps: &[fn(i32) -> Option<i32>]) -> Option<i32> {\n    let mut value = Some(start);\n    for step in steps {\n        value = chain(value, *step);\n    }\n    value\n}',
      main: 'fn half(n: i32) -> Option<i32> {\n    if n % 2 == 0 { Some(n / 2) } else { None }\n}\n\nprintln!("{:?} {:?}", chain(Some(10), half), chain(None, half));\nprintln!("{:?} {:?}", apply_all(12, &[half, half]), apply_all(12, &[half, half, half]));',
      hint: 'A function can be handed over like a value. Its type is `fn(i32) -> Option<i32>`, and you call it with `next(n)`.',
      shows: 'Some(5) None\nSome(3) None',
      calls: [['apply_all(7, &[])', 'Some(7)'], ['chain(Some(1), |n| Some(n + 1))', 'Some(2)'], ['chain(Some(1), |_| None)', 'None']],
      tests: [['Without and_then', avoids('and_then')]],
    }),
  ],
  questions: [
    mc('What does `None.unwrap_or_default()` give for an `Option<i32>`?', ['0', 'None', '1', 'The program stops'], 0, 'The empty value of the type.', gives('0', 'let n: Option<i32> = None;\nprintln!("{}", n.unwrap_or_default());')),
    mc('What does `Some(5).filter(|n| *n > 9)` give?', ['None', 'Some(5)', '5', 'false'], 0, 'The value doesn\'t fit, so it goes.', gives('None', 'println!("{:?}", Some(5).filter(|n| *n > 9));')),
    mc('When do you need `and_then` instead of `map`?', ['When the next step gives an Option itself', 'When there are two values', 'When there is an error', 'When it should be faster'], 0, 'Otherwise you would get an `Option` in an `Option`.', gives('Some(Some(1))', 'println!("{:?}", Some(1).map(|n| Some(n)));')),
    mc('What does `None.or(Some(3))` give?', ['Some(3)', 'None', '3', 'true'], 0, 'The first one that is there.', gives('Some(3)', 'println!("{:?}", None.or(Some(3)));')),
    mc('What does `Some(4).map_or(0, |n| n * 2)` give?', ['8', 'Some(8)', '0', '4'], 0, 'With `None`, it would be 0.', gives('8', 'println!("{}", Some(4).map_or(0, |n| n * 2));')),
    mc('Why `unwrap_or_else(|| …)` instead of `unwrap_or(…)`?', ['The replacement is only worked out if it is needed', 'It never fails', 'It is shorter', 'It shows a message'], 0, 'That matters if it takes long.'),
    mc('What does `as_deref()` make out of an `Option<String>`?', ['An Option<&str>', 'A String', 'A &String', 'A Result'], 0, 'So you can look inside without taking the text out.', gives('Some("a")', 'let s: Option<String> = Some("a".to_string());\nlet t: Option<&str> = s.as_deref();\nprintln!("{t:?}");')),
    mc('What does `Some(3).is_some_and(|n| n > 2)` give?', ['true', 'Some(true)', '3', 'false'], 0, 'There is one, and it fits.', gives('true', 'println!("{}", Some(3).is_some_and(|n| n > 2));')),
    qShort('Which method changes the value inside of an `Option` and leaves `None` alone? Write its name only.', 'map', '`Some(2).map(|n| n + 1)` is `Some(3)`.'),
  ],
})
