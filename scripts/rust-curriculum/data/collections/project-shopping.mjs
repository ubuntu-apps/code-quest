// Collections side quest (easy): The shopping list. Lesson, Try-it snippets, challenges and quiz.
import { after, fnProgram, fnTask, gives, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('easy', {
  id: 'proj_shopping',
  title: 'The shopping list',
  paragraphs: [
    'Build a program that keeps your shopping list. You type what you need, tick off what you have, and see what is left.',
    '```text\nadd milk\nadd tea 2\ndone milk\nlist\n```',
    '```text\n[x] 1 milk\n[ ] 2 tea\n1 left\n```',
    'The list is a `Vec` of small structs: name, number, and whether it is done. A `Vec` is right here, because the order should stay as you typed it.',
    'If somebody adds the same thing again, there shouldn\'t be a second line. The number grows instead.',
  ],
  sandboxCode: fnProgram(rust`struct Item {
    name: String,
    count: i32,
    done: bool,
}`, rust`let items = vec![
    Item { name: String::from("milk"), count: 1, done: true },
    Item { name: String::from("tea"), count: 2, done: false },
];
for item in &items {
    let mark = if item.done { 'x' } else { ' ' };
    println!("[{mark}] {} {}", item.count, item.name);
}`),
  sandboxSnippets: [
    snippet('Name and number', program(rust`for text in ["tea 2", "milk"] {
    let (name, count) = text.split_once(' ').unwrap_or((text, "1"));
    println!("{name}: {count}");
}`)),
  ],
  challenges: [
    fnTask('easy', 'One line of the list', {
      prompt: 'Write the method `line(&self) -> String` for `Item`: `[x] 1 milk` if it is done, and otherwise with a space between the brackets: `[ ] 2 tea`.',
      above: 'struct Item {\n    name: String,\n    count: i32,\n    done: bool,\n}\n\nfn item(name: &str, count: i32, done: bool) -> Item {\n    Item { name: name.to_string(), count, done }\n}',
      write: "impl Item {\n    fn line(&self) -> String {\n        let mark = if self.done { 'x' } else { ' ' };\n        format!(\"[{mark}] {} {}\", self.count, self.name)\n    }\n}",
      main: 'println!("{}", item("milk", 1, true).line());\nprintln!("{}", item("tea", 2, false).line());',
      hint: 'First find the mark with `if`, and then one `format!`.',
      shows: '[x] 1 milk\n[ ] 2 tea',
      calls: [['item("a", 10, false).line()', '"[ ] 10 a"']],
    }),
    fnTask('easy', 'What is left?', {
      prompt: 'Write `left(items: &[Item]) -> usize`, which counts the items that aren\'t done yet.',
      above: 'struct Item {\n    name: String,\n    done: bool,\n}\n\nfn item(name: &str, done: bool) -> Item {\n    Item { name: name.to_string(), done }\n}',
      write: 'fn left(items: &[Item]) -> usize {\n    let mut count = 0;\n    for item in items {\n        if !item.done {\n            count += 1;\n        }\n    }\n    count\n}',
      main: 'println!("{}", left(&[item("milk", true), item("tea", false), item("bread", false)]));',
      hint: 'A loop with `if !item.done`.',
      shows: '2',
      calls: [['left(&[])', 0], ['left(&[item("a", true)])', 0]],
    }),
    fnTask('medium', 'Add, but no doubles', {
      prompt: 'Write `add(items: &mut Vec<Item>, name: &str, count: i32)`. If the item is on the list already, its number grows, and it is no longer done. Otherwise it comes to the end.',
      above: '#[derive(Debug, PartialEq)]\nstruct Item {\n    name: String,\n    count: i32,\n    done: bool,\n}',
      write: 'fn add(items: &mut Vec<Item>, name: &str, count: i32) {\n    match items.iter_mut().find(|item| item.name == name) {\n        Some(item) => {\n            item.count += count;\n            item.done = false;\n        }\n        None => items.push(Item { name: name.to_string(), count, done: false }),\n    }\n}',
      main: 'let mut items = Vec::new();\nadd(&mut items, "tea", 2);\nadd(&mut items, "milk", 1);\nadd(&mut items, "tea", 1);\nfor item in &items {\n    println!("{} {}", item.count, item.name);\n}',
      hint: '`items.iter_mut().find(|item| item.name == name)`, and a `match` on it.',
      shows: '3 tea\n1 milk',
      tests: [after('let mut i = vec![Item { name: "a".to_string(), count: 1, done: true }]', 'add(&mut i, "a", 1)', 'i.len() == 1 && i[0].count == 2 && !i[0].done')],
    }),
    fnTask('medium', 'Tick it off', {
      prompt: 'Write `tick(items: &mut Vec<Item>, name: &str) -> bool`, which marks an item as done. If it isn\'t on the list, or is done already, the answer is `false`.',
      above: 'struct Item {\n    name: String,\n    done: bool,\n}',
      write: 'fn tick(items: &mut Vec<Item>, name: &str) -> bool {\n    for item in items {\n        if item.name == name && !item.done {\n            item.done = true;\n            return true;\n        }\n    }\n    false\n}',
      main: 'let mut items = vec![Item { name: "milk".to_string(), done: false }];\nprintln!("{} {} {}", tick(&mut items, "milk"), tick(&mut items, "milk"), tick(&mut items, "tea"));\nprintln!("{}", items[0].done);',
      hint: '`items` is a `&mut Vec`, so `for item in items` gives `&mut Item`. `return true` as soon as it is found.',
      shows: 'true false false\ntrue',
      tests: [after('let mut i = vec![Item { name: "a".to_string(), done: false }, Item { name: "b".to_string(), done: false }]', 'tick(&mut i, "b")', '!i[0].done && i[1].done')],
    }),
    fnTask('hard', 'Sort it by shelves', {
      prompt: 'Write `by_shelf(items: &[(&str, &str)]) -> Vec<String>`, which gets pairs of item and shelf, and gives one line for each shelf, sorted by the alphabet: `dairy: butter, milk`. The items on a shelf are sorted, too.',
      headers: ['std::collections::{BTreeMap, BTreeSet}'],
      write: 'fn by_shelf(items: &[(&str, &str)]) -> Vec<String> {\n    let mut shelves: BTreeMap<&str, Vec<&str>> = BTreeMap::new();\n    for (item, shelf) in items {\n        shelves.entry(shelf).or_default().push(item);\n    }\n    let mut lines = Vec::new();\n    for (shelf, mut items) in shelves {\n        items.sort();\n        lines.push(format!("{shelf}: {}", items.join(", ")));\n    }\n    lines\n}',
      main: 'for line in by_shelf(&[("milk", "dairy"), ("tea", "drinks"), ("butter", "dairy")]) {\n    println!("{line}");\n}',
      hint: 'A `BTreeMap` from the shelf to a list of items. Before you join them, sort them.',
      shows: 'dairy: butter, milk\ndrinks: tea',
      calls: [['by_shelf(&[]).len()', 0], ['by_shelf(&[("b", "x"), ("a", "x")])', 'vec!["x: a, b".to_string()]']],
    }),
    fnTask('expert', 'The whole program', {
      prompt: 'Read commands from the input:\n\n- `add tea 2` or `add tea` (that is 1). The same name again: the number grows, and the item is open again. Nothing is shown.\n- `done tea`: marks it. If it isn\'t on the list or done already, show `tea isn\'t open`.\n- `clear`: removes everything that is done.\n- `list`: shows all lines as `[x] 1 milk` or `[ ] 2 tea`, and then `2 left`. If the list is empty, only `Nothing to buy`.\n- Everything else: `Unknown: …` with the whole line.',
      headers: ['std::io'],
      write: 'struct Item {\n    name: String,\n    count: i32,\n    done: bool,\n}\n\nstruct List {\n    items: Vec<Item>,\n}\n\nimpl List {\n    fn new() -> Self {\n        Self { items: Vec::new() }\n    }\n\n    fn find(&mut self, name: &str) -> Option<&mut Item> {\n        self.items.iter_mut().find(|item| item.name == name)\n    }\n\n    fn add(&mut self, name: &str, count: i32) {\n        if let Some(item) = self.find(name) {\n            item.count += count;\n            item.done = false;\n        } else {\n            self.items.push(Item { name: name.to_string(), count, done: false });\n        }\n    }\n\n    fn show(&self) {\n        if self.items.is_empty() {\n            println!("Nothing to buy");\n            return;\n        }\n        for item in &self.items {\n            let mark = if item.done { \'x\' } else { \' \' };\n            println!("[{mark}] {} {}", item.count, item.name);\n        }\n        println!("{} left", self.items.iter().filter(|item| !item.done).count());\n    }\n\n    fn run(&mut self, line: &str) {\n        let words: Vec<&str> = line.split_whitespace().collect();\n        match words[..] {\n            ["add", name] => self.add(name, 1),\n            ["add", name, count] => self.add(name, count.parse().unwrap_or(1)),\n            ["done", name] => match self.find(name) {\n                Some(item) if !item.done => item.done = true,\n                _ => println!("{name} isn\'t open"),\n            },\n            ["clear"] => self.items.retain(|item| !item.done),\n            ["list"] => self.show(),\n            _ => println!("Unknown: {line}"),\n        }\n    }\n}',
      main: 'let mut list = List::new();\nfor line in io::stdin().lines() {\n    list.run(&line.unwrap());\n}',
      hint: '`main` needs a type `List` with `new()` and `run(&mut self, line: &str)`. Collect the words of the line into a `Vec<&str>`, and match on the slice: `match words[..] { ["add", name] => …, ["add", name, count] => … }`.',
      input: 'add milk\nadd tea 2\ndone milk\nlist\nclear\nadd tea\nlist\ndone soup\n',
      shows: '[x] 1 milk\n[ ] 2 tea\n1 left\n[ ] 3 tea\n1 left\nsoup isn\'t open',
      again: { input: 'list\nbuy tea\nadd tea\ndone tea\ndone tea\nadd tea 4\nlist\n', shows: 'Nothing to buy\nUnknown: buy tea\ntea isn\'t open\n[ ] 5 tea\n1 left' },
    }),
  ],
  questions: [
    mc('Why is a `Vec` right for this list, and not a `HashMap`?', ['The order should stay as it was typed', 'A HashMap can\'t hold structs', 'A Vec has no doubles', 'It isn\'t right'], 0, 'And shopping lists are short, so searching is quick.'),
    mc('What does `items.retain(|item| !item.done)` keep?', ['What isn\'t done yet', 'What is done', 'Everything', 'The first item'], 0, 'What fits the question stays.'),
    mc('What does `"tea".split_once(\' \').unwrap_or(("tea", "1"))` give?', ['("tea", "1")', '("tea", "")', 'None', 'The program stops'], 0, 'There is no space, so the fallback is taken.', gives('("tea", "1")', 'println!("{:?}", "tea".split_once(\' \').unwrap_or(("tea", "1")));')),
    mc('What does the pattern `["add", name]` fit?', ['A list with exactly two words, the first of them add', 'Every list with add in it', 'A list with one word', 'The text add name'], 0, 'With three words, it needs a pattern of its own.', gives('tea', 'let words = vec!["add", "tea"];\nif let ["add", name] = words[..] {\n    println!("{name}");\n}')),
    mc('What gives you a reference to an item in the list that you can change?', ['iter_mut().find(…)', 'iter().find(…)', 'position(…)', 'clone()'], 0, 'With `iter()`, you may only look.'),
    mc('What should happen if a command is unknown?', ['The program says so and goes on', 'The program stops', 'Nothing, and nobody notices', 'The list is deleted'], 0, 'People mistype all the time.'),
  ],
})
