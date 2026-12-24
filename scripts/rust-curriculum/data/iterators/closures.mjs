// Closures, iterators and tests: Functions without a name. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, BOOK, example, fails, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, rust, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'closures',
  title: 'Functions without a name',
  paragraphs: [
    'Sometimes you need a tiny function only once, right there where you are. For that, there are **closures**: functions without a name, between two bars.',
    example(rust`let double = |n: i32| n * 2;
println!("{} {}", double(4), double(10));

let greet = |name: &str| {
    let text = format!("Hello, {name}!");
    text.to_uppercase()
};
println!("{}", greet("crab"));`),
    'Between the bars stand the parameters. Then comes the body: one expression, or a block. The types can nearly always be left out, because Rust finds them itself.',
    'What is so special about it? A closure can **see the variables around it**. A normal function can\'t:',
    example(rust`let tax = 19;
let with_tax = |price: i32| price + price * tax / 100;
println!("{}", with_tax(200));`),
    '`with_tax` uses `tax`, although it isn\'t a parameter. The closure has taken it along. That is what the name comes from: it encloses its surroundings.',
    'You have used closures all the time: in `sort_by(|a, b| b.cmp(a))`, in `map_err(|_| …)`, in `unwrap_or_else(|| …)`. If there are no parameters, the bars stand next to each other: `|| 5`.',
    'Once Rust knows the types of a closure, they are fixed. So the same closure can\'t be called with an `i32` first and then with a text.',
  ],
  sandboxCode: program(rust`let limit = 10;
let too_big = |n| n > limit;
for n in [3, 12, 10] {
    println!("{n}: {}", too_big(n));
}

let mut words = vec!["whale", "crab", "octopus"];
words.sort_by_key(|word| word.len());
println!("{words:?}");`),
  sandboxSnippets: [
    snippet('A function can\'t see that', program(rust`// Shows an error: fn doesn't know the variables around it.
let tax = 19;
fn with_tax(price: i32) -> i32 {
    price + price * tax / 100
}
println!("{}", with_tax(200));`)),
    snippet('The type is fixed', program(rust`// Shows an error: first a number, then a text.
let same = |x| x;
println!("{}", same(5));
println!("{}", same("five"));`)),
    snippet('Nothing in the bars', program(rust`let roll = || 4;
println!("{}", roll() + roll());`)),
  ],
  readMore: BOOK('ch13-01-closures', 'The Rust Book: Closures'),
  challenges: [
    inMain('easy', 'Square it', {
      prompt: 'Write a closure `square`, which gives a number times itself, so that it shows `49`.',
      starter: '// Write square here\nprintln!("{}", square(7));',
      answer: 'let square = |n: i32| n * n;\nprintln!("{}", square(7));',
      hint: '`let square = |n: i32| …;`',
      shows: '49',
      again: { swap: [['square(7)', 'square(-3)']], shows: '9' },
      tests: [['Is a closure', matches('let\\s+square\\s*=\\s*(move\\s*)?\\|')]],
    }),
    inMain('easy', 'With what is around', {
      prompt: 'The closure `discount` should take `percent` off a price. It gets only the price, and sees `percent`.',
      starter: 'let percent = 25;\nlet discount = |price: i32| price;\nprintln!("{} {}", discount(200), discount(40));',
      answer: 'let percent = 25;\nlet discount = |price: i32| price - price * percent / 100;\nprintln!("{} {}", discount(200), discount(40));',
      hint: '`price - price * percent / 100`',
      shows: '150 30',
      again: { swap: [['percent = 25', 'percent = 10']], shows: '180 36' },
    }),
    inMain('easy', 'Sort by the last letter', {
      prompt: 'Sort the words by their last letter. `sort_by_key` gets a closure that gives the key of a word: `word.chars().last()`.',
      starter: 'let mut words = vec!["crab", "whale", "sea", "fish"];\nprintln!("{words:?}");',
      answer: 'let mut words = vec!["crab", "whale", "sea", "fish"];\nwords.sort_by_key(|word| word.chars().last());\nprintln!("{words:?}");',
      hint: '`words.sort_by_key(|word| …);`',
      shows: '["sea", "crab", "whale", "fish"]',
      again: { swap: [['"crab", "whale"', '"tuna", "whale"']], shows: '["tuna", "sea", "whale", "fish"]' },
      tests: [['Uses a closure', matches('\\|\\s*&?\\w+')]],
    }),
    inMain('medium', 'With a block', {
      prompt: 'Write a closure `grade`, which gives `"A"` for 90 points or more, `"B"` for 75 or more, and otherwise `"C"`.',
      starter: '// Write grade here\nfor points in [95, 75, 20] {\n    println!("{points}: {}", grade(points));\n}',
      answer: 'let grade = |points: i32| {\n    if points >= 90 {\n        "A"\n    } else if points >= 75 {\n        "B"\n    } else {\n        "C"\n    }\n};\nfor points in [95, 75, 20] {\n    println!("{points}: {}", grade(points));\n}',
      hint: 'If the body is a block, put it into curly brackets, and a semicolon at the end of the `let`.',
      shows: '95: A\n75: B\n20: C',
      again: { swap: [['[95, 75, 20]', '[90, 89, 74]']], shows: '90: A\n89: B\n74: C' },
      tests: [['Is a closure', matches('let\\s+grade\\s*=\\s*(move\\s*)?\\|')]],
    }),
    fnTask('medium', 'Only what is needed', {
      prompt: '`unwrap_or(…)` always works out the other value, even if it isn\'t needed. `unwrap_or_else(|| …)` gets a closure, and calls it only for `None`. Write `name_of(nick: Option<String>, id: u32) -> String`, which gives the nick, or `guest-7` with the id. Use `unwrap_or_else`.',
      write: 'fn name_of(nick: Option<String>, id: u32) -> String {\n    nick.unwrap_or_else(|| format!("guest-{id}"))\n}',
      main: 'println!("{} {}", name_of(Some("crab".to_string()), 1), name_of(None, 7));',
      hint: 'The closure has no parameters: `|| format!("guest-{id}")`. It sees `id`.',
      shows: 'crab guest-7',
      calls: [['name_of(None, 0)', '"guest-0"'], ['name_of(Some(String::new()), 5)', '""']],
      tests: [['Uses unwrap_or_else', uses('unwrap_or_else')]],
    }),
    fnTask('medium', 'Nearest to the goal', {
      prompt: 'Write `by_distance(numbers: &mut [i32], goal: i32)`, which sorts the numbers by their distance to `goal`, the nearest first. With the same distance, the smaller number comes first.',
      write: 'fn by_distance(numbers: &mut [i32], goal: i32) {\n    numbers.sort_by_key(|n| ((n - goal).abs(), *n));\n}',
      main: 'let mut numbers = [1, 12, 9, 30, 11];\nby_distance(&mut numbers, 10);\nprintln!("{numbers:?}");',
      hint: 'The key may be a tuple: `(distance, number)`. The closure sees `goal`.',
      shows: '[9, 11, 12, 1, 30]',
      tests: [after('let mut n = [5, 5, -5]', 'by_distance(&mut n, 0)', 'n == [-5, 5, 5]'), after('let mut n: [i32; 0] = []', 'by_distance(&mut n, 0)', 'n.is_empty()')],
    }),
    fnTask('hard', 'Keep only some', {
      prompt: '`retain` gets a closure and keeps every value for which it gives `true`. Write `clean(words: &mut Vec<String>, forbidden: &[&str], max: usize)`, which throws out the forbidden words and all words with more than `max` characters.',
      write: 'fn clean(words: &mut Vec<String>, forbidden: &[&str], max: usize) {\n    words.retain(|word| word.chars().count() <= max && !forbidden.contains(&word.as_str()));\n}',
      main: 'let mut words: Vec<String> = "the big whale sings".split(\' \').map(String::from).collect();\nclean(&mut words, &["the"], 4);\nprintln!("{words:?}");',
      hint: '`words.retain(|word| condition)`. In a list of `&str`, you look for `&word.as_str()`.',
      shows: '["big"]',
      tests: [after('let mut w = vec!["ab".to_string(), "é".to_string()]', 'clean(&mut w, &[], 1)', 'w == ["é"]'), after('let mut w = vec!["a".to_string()]', 'clean(&mut w, &["b"], 9)', 'w.len() == 1')],
    }),
    fnTask('hard', 'Not only once', {
      prompt: 'Write `find_all(text: &str, wanted: &str) -> Vec<usize>`, which gives the numbers of all words (from 0) that are equal to `wanted`, no matter whether letters are capital, and without `.,!?` at the end of the word. In it, write a closure `clean`, which you use for both sides.',
      write: 'fn find_all(text: &str, wanted: &str) -> Vec<usize> {\n    let clean = |word: &str| word.trim_end_matches([\'.\', \',\', \'!\', \'?\']).to_lowercase();\n    let wanted = clean(wanted);\n    let mut places = Vec::new();\n    for (i, word) in text.split_whitespace().enumerate() {\n        if clean(word) == wanted {\n            places.push(i);\n        }\n    }\n    places\n}',
      main: 'println!("{:?}", find_all("Crab, crab! A crab crabs.", "crab"));',
      hint: '`let clean = |word: &str| word.trim_end_matches([\'.\', \',\', \'!\', \'?\']).to_lowercase();`',
      shows: '[0, 1, 3]',
      calls: [['find_all("", "a").len()', 0], ['find_all("Oh?! oh", "OH.")', 'vec![0, 1]']],
      tests: [['Has a closure clean', matches('let\\s+clean\\s*=\\s*(move\\s*)?\\|')]],
    }),
    fnTask('expert', 'Colours by name', {
      prompt: 'Write `sort_table(rows: &mut Vec<(String, i32, f64)>, column: &str, down: bool) -> bool`. The column is `name`, `count` or `price`. The result is `false` if there is no such column, and then nothing changes. With `down`, the largest comes first. Rows that are equal keep their order, also with `down`. Use `sort_by` with one closure.',
      headers: ['std::cmp::Ordering'],
      write: 'fn sort_table(rows: &mut Vec<(String, i32, f64)>, column: &str, down: bool) -> bool {\n    if !matches!(column, "name" | "count" | "price") {\n        return false;\n    }\n    rows.sort_by(|a, b| {\n        let order: Ordering = match column {\n            "name" => a.0.cmp(&b.0),\n            "count" => a.1.cmp(&b.1),\n            _ => a.2.total_cmp(&b.2),\n        };\n        if down { order.reverse() } else { order }\n    });\n    true\n}',
      main: 'let mut rows = vec![("tea".to_string(), 5, 2.5), ("cake".to_string(), 2, 4.0), ("milk".to_string(), 5, 1.2)];\nfor (column, down) in [("name", false), ("count", true), ("price", false), ("size", true)] {\n    let sorted = sort_table(&mut rows, column, down);\n    let names: Vec<&str> = rows.iter().map(|row| row.0.as_str()).collect();\n    println!("{sorted} {names:?}");\n}',
      hint: 'In the closure, first work out the order for the column, and then `if down { order.reverse() } else { order }`. If you turned the whole list around instead, equal rows would change places.',
      shows: 'true ["cake", "milk", "tea"]\ntrue ["milk", "tea", "cake"]\ntrue ["milk", "tea", "cake"]\nfalse ["milk", "tea", "cake"]',
      calls: [['sort_table(&mut vec![], "name", true)', true], ['sort_table(&mut vec![], "", true)', false]],
    }),
    fnTask('expert', 'Step by step to the root', {
      prompt: 'Write `root(goal: f64) -> f64` for numbers from 1 on, without `sqrt`. In it, write a closure `better`, which makes a better guess `(x + goal / x) / 2.0` out of a guess `x`, and a closure `good`, which says whether `x * x` is nearer to `goal` than a billionth of `goal`. Begin with `goal`, and improve until it is good.',
      write: 'fn root(goal: f64) -> f64 {\n    let better = |x: f64| (x + goal / x) / 2.0;\n    let good = |x: f64| (x * x - goal).abs() < goal * 1e-9;\n    let mut x = goal;\n    while !good(x) {\n        x = better(x);\n    }\n    x\n}',
      main: 'println!("{:.4} {:.4} {:.4}", root(2.0), root(144.0), root(1.0));',
      hint: 'Both closures see `goal`. Then `while !good(x) { x = better(x); }`.',
      shows: '1.4142 12.0000 1.0000',
      calls: [['(root(1e6) - 1000.0).abs() < 0.001', true], ['(root(10.0) * root(10.0) - 10.0).abs() < 0.0001', true]],
      tests: [['Without sqrt', avoids('sqrt')], ['Has two closures', matches('let\\s+(better|good)\\s*=[\\s\\S]*let\\s+(better|good)\\s*=')]],
    }),
  ],
  questions: [
    mc('What stands between the bars of a closure?', ['The parameters', 'The result', 'The name', 'A comment'], 0, '`|a, b| a + b`'),
    mc('What can a closure do that an `fn` in the same place can\'t?', ['Use the variables around it', 'Give something back', 'Have parameters', 'Be called twice'], 0, 'It takes its surroundings along.', fails('E0434', 'let n = 5;\nfn f() -> i32 {\n    n\n}\nprintln!("{}", f());')),
    mc('What does this show?\n```\nlet n = 3;\nlet add = |x| x + n;\nprintln!("{}", add(4));\n```', ['7', '4', '3', 'An error'], 0, '`n` is seen by the closure.', gives('7', 'let n = 3;\nlet add = |x| x + n;\nprintln!("{}", add(4));')),
    mc('How do you write a closure without parameters?', ['|| 5', '| | -> 5', '() 5', 'fn 5'], 0, 'The two bars stand next to each other.'),
    mc('A closure was called with an `i32`. Can you call it with a `&str` afterwards?', ['No, its types are fixed', 'Yes', 'Only with clone', 'Only once'], 0, 'For different types, you need a generic function.', fails('E0308', 'let same = |x| x;\nsame(5);\nsame("a");')),
    mc('What is the difference between `unwrap_or(f())` and `unwrap_or_else(|| f())`?', ['The second one calls f only for None', 'The first one is newer', 'The second one is shorter', 'There is none'], 0, 'That matters if `f` takes long, or changes something.'),
    mc('What does `words.retain(|w| w.len() > 3)` do?', ['It keeps only words with more than 3 bytes', 'It deletes the first three words', 'It gives a new list', 'It sorts by length'], 0, 'What gives `true` stays.', gives('["crab"]', 'let mut w = vec!["a", "crab", "sea"];\nw.retain(|w| w.len() > 3);\nprintln!("{w:?}");')),
    mc('When do you take a normal function rather than a closure?', ['When it is long, or is used in several places', 'Never', 'When it has parameters', 'When it gives a number'], 0, 'A name helps with reading and testing.'),
    qShort('Which sign stands before and after the parameters of a closure?', '|', '`|n| n + 1`'),
  ],
})
