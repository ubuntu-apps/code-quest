// Traits and generics side quest (medium): The storeroom. Lesson, Try-it snippets, challenges and quiz.
import { after, fnExample, fnProgram, fnTask, gives, isTrue, makeProject, mc, rust } from '../_builders.mjs'

export default makeProject('medium', {
  id: 'proj_storeroom',
  title: 'The storeroom',
  paragraphs: [
    'A storeroom for **anything**: tools, books, animals. It gives a number to everything that is put in, and finds it again. You write it once, and use it for all types.',
    fnExample(rust`struct Store<T> {
    items: Vec<Option<T>>,
}

impl<T> Store<T> {
    fn new() -> Self {
        Self { items: Vec::new() }
    }

    fn put(&mut self, item: T) -> usize {
        self.items.push(Some(item));
        self.items.len() - 1
    }

    fn get(&self, id: usize) -> Option<&T> {
        self.items.get(id)?.as_ref()
    }
}`, rust`let mut store = Store::new();
let hammer = store.put("hammer");
let saw = store.put("saw");
println!("{:?} {:?} {:?}", store.get(hammer), store.get(saw), store.get(9));`),
    'Some abilities are only there if the type can do something: searching needs `PartialEq`, a list needs `Display`, and the most expensive one needs a trait of your own.',
    'And at the end, `for item in &store` works, as with a real collection.',
  ],
  sandboxCode: fnProgram(rust`trait Priced {
    fn price(&self) -> u32;
}

struct Tool(u32);

impl Priced for Tool {
    fn price(&self) -> u32 {
        self.0
    }
}

fn total<T: Priced>(items: &[T]) -> u32 {
    items.iter().map(|item| item.price()).sum()
}`, 'println!("{}", total(&[Tool(5), Tool(12)]));'),
  challenges: [
    fnTask('easy', 'Put in and get', {
      prompt: 'Write `Store<T>` with `new() -> Self`, `put(&mut self, item: T) -> usize`, which gives a number from 0 on, and `get(&self, id: usize) -> Option<&T>`.',
      write: 'struct Store<T> {\n    items: Vec<T>,\n}\n\nimpl<T> Store<T> {\n    fn new() -> Self {\n        Self { items: Vec::new() }\n    }\n\n    fn put(&mut self, item: T) -> usize {\n        self.items.push(item);\n        self.items.len() - 1\n    }\n\n    fn get(&self, id: usize) -> Option<&T> {\n        self.items.get(id)\n    }\n}',
      main: 'let mut store = Store::new();\nprintln!("{} {}", store.put("saw"), store.put("axe"));\nprintln!("{:?} {:?}", store.get(1), store.get(2));',
      hint: 'A `Vec<T>` inside is enough. The number is the place in it.',
      shows: '0 1\nSome("axe") None',
      tests: [after('let mut s = Store::new(); let id', 'id = s.put(2.5)', 's.get(id) == Some(&2.5)')],
    }),
    fnTask('easy', 'Is it there?', {
      prompt: 'Add `find(&self, item: &T) -> Option<usize>`, which gives the number of an equal thing. For that, `T` needs an ability.',
      above: 'struct Store<T> {\n    items: Vec<T>,\n}',
      write: 'impl<T: PartialEq> Store<T> {\n    fn find(&self, item: &T) -> Option<usize> {\n        for (id, other) in self.items.iter().enumerate() {\n            if other == item {\n                return Some(id);\n            }\n        }\n        None\n    }\n}',
      main: 'let store = Store { items: vec!["saw", "axe"] };\nprintln!("{:?} {:?}", store.find(&"axe"), store.find(&"pen"));',
      hint: '`impl<T: PartialEq> Store<T> { … }`, or in short `self.items.iter().position(|other| other == item)`.',
      shows: 'Some(1) None',
      calls: [['Store { items: vec![7, 7] }.find(&7)', 'Some(0)'], ['Store { items: Vec::<i32>::new() }.find(&7)', 'None']],
    }),
    fnTask('medium', 'Out again', {
      prompt: 'If something is taken out, the numbers of the others must stay the same. So a gap remains: `Vec<Option<T>>`. Write `new`, `put(&mut self, item: T) -> usize`, which fills the first gap, if there is one, `take(&mut self, id: usize) -> Option<T>` and `len(&self) -> usize`, which counts only real things.',
      write: 'struct Store<T> {\n    items: Vec<Option<T>>,\n}\n\nimpl<T> Store<T> {\n    fn new() -> Self {\n        Self { items: Vec::new() }\n    }\n\n    fn put(&mut self, item: T) -> usize {\n        for (id, place) in self.items.iter_mut().enumerate() {\n            if place.is_none() {\n                *place = Some(item);\n                return id;\n            }\n        }\n        self.items.push(Some(item));\n        self.items.len() - 1\n    }\n\n    fn take(&mut self, id: usize) -> Option<T> {\n        self.items.get_mut(id)?.take()\n    }\n\n    fn len(&self) -> usize {\n        self.items.iter().flatten().count()\n    }\n}',
      main: 'let mut s = Store::new();\nfor item in ["a", "b", "c"] {\n    s.put(item);\n}\nprintln!("{:?} {:?} {}", s.take(1), s.take(1), s.len());\nprintln!("{} {}", s.put("d"), s.put("e"));',
      hint: '`self.items.get_mut(id)?.take()` takes the value out and leaves `None` there. That works with an `Option`, and nothing is copied.',
      shows: 'Some("b") None 2\n1 3',
      tests: [after('let mut s = Store::new()', '{ s.put(String::from("x")); }', 's.take(9).is_none() && s.take(0) == Some("x".to_string()) && s.len() == 0')],
    }),
    fnTask('medium', 'The most expensive one', {
      prompt: 'Write the trait `Priced` with `price(&self) -> u32`, and for every `Store<T>` with such things `total(&self) -> u32` and `dearest(&self) -> Option<&T>` (with a tie, the first).',
      above: 'struct Store<T> {\n    items: Vec<T>,\n}',
      write: 'trait Priced {\n    fn price(&self) -> u32;\n}\n\nimpl<T: Priced> Store<T> {\n    fn total(&self) -> u32 {\n        self.items.iter().map(|item| item.price()).sum()\n    }\n\n    fn dearest(&self) -> Option<&T> {\n        let mut best = self.items.first()?;\n        for item in &self.items {\n            if item.price() > best.price() {\n                best = item;\n            }\n        }\n        Some(best)\n    }\n}',
      main: '#[derive(Debug)]\nstruct Tool(&\'static str, u32);\n\nimpl Priced for Tool {\n    fn price(&self) -> u32 {\n        self.1\n    }\n}\n\nlet store = Store { items: vec![Tool("saw", 20), Tool("drill", 90), Tool("press", 90)] };\nprintln!("{} {:?}", store.total(), store.dearest());',
      hint: '`impl<T: Priced> Store<T> { … }`. `max_by_key` would give the last one with a tie, so write a loop.',
      shows: '200 Some(Tool("drill", 90))',
      tests: [['An empty one', isTrue('{ struct P; impl Priced for P { fn price(&self) -> u32 { 1 } } let s = Store::<P> { items: vec![] }; s.total() == 0 && s.dearest().is_none() }')]],
    }),
    fnTask('hard', 'In a for loop', {
      prompt: 'The store has gaps. Write `iter(&self) -> impl Iterator<Item = (usize, &T)>`, which gives number and thing without the gaps, a `Display` for every `T` with `Display`, one line for each such as `#0 saw`, joined with `\\n`, or `(empty)`, and `keep(&mut self, good: fn(&T) -> bool) -> usize`, which throws out everything that isn\'t good, and says how many that were.',
      headers: ['std::fmt'],
      above: 'struct Store<T> {\n    items: Vec<Option<T>>,\n}',
      write: 'impl<T> Store<T> {\n    fn iter(&self) -> impl Iterator<Item = (usize, &T)> {\n        self.items.iter().enumerate().filter_map(|(id, place)| Some((id, place.as_ref()?)))\n    }\n\n    fn keep(&mut self, good: fn(&T) -> bool) -> usize {\n        let mut count = 0;\n        for place in &mut self.items {\n            if place.as_ref().is_some_and(|item| !good(item)) {\n                *place = None;\n                count += 1;\n            }\n        }\n        count\n    }\n}\n\nimpl<T: fmt::Display> fmt::Display for Store<T> {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        let lines: Vec<String> = self.iter().map(|(id, item)| format!("#{id} {item}")).collect();\n        if lines.is_empty() { write!(f, "(empty)") } else { write!(f, "{}", lines.join("\\n")) }\n    }\n}',
      main: 'let mut store = Store { items: vec![Some("saw"), None, Some("axe"), Some("hammer")] };\nprintln!("{store}");\nprintln!("{}", store.keep(|item| item.len() == 3));\nfor (id, item) in store.iter() {\n    println!("{id} {item}");\n}',
      hint: '`self.items.iter().enumerate().filter_map(|(id, place)| Some((id, place.as_ref()?)))`. Everything else can use `iter()`.',
      shows: '#0 saw\n#2 axe\n#3 hammer\n1\n0 saw\n2 axe',
      calls: [['Store::<i32> { items: vec![None] }.to_string()', '"(empty)"'], ['Store::<i32> { items: vec![] }.iter().count()', 0], ['Store { items: vec![Some(1), Some(2), None] }.keep(|n| *n > 5)', 2]],
    }),
    fnTask('expert', 'The rental shop', {
      prompt: 'Now use it. Each line of the input is a command for a shop that lends things: `add drill 5` (name and price for a day) shows `#0 drill`, `rent 0 ana` shows `ana has drill`, `back 0 3` (number and days) shows `ana pays 15`, and `list` shows each thing: `#0 drill, 5 a day` or `#0 drill, with ana`. Problems: `there is no #7`, `drill is with ana`, `drill is not rented`, and for everything else `unknown: …` with the line. At the end, show `Earned 15`.',
      headers: ['std::io'],
      write: 'struct Thing {\n    name: String,\n    price: u32,\n    with: Option<String>,\n}\n\nstruct Shop {\n    things: Vec<Thing>,\n    earned: u32,\n}\n\nimpl Shop {\n    fn new() -> Self {\n        Self { things: Vec::new(), earned: 0 }\n    }\n\n    fn thing(&mut self, id: &str) -> Result<&mut Thing, String> {\n        let place = id.parse().ok().and_then(|id: usize| self.things.get_mut(id));\n        place.ok_or(format!("there is no #{id}"))\n    }\n\n    fn rent(&mut self, id: &str, person: &str) -> Result<String, String> {\n        let thing = self.thing(id)?;\n        if let Some(other) = &thing.with {\n            return Err(format!("{} is with {other}", thing.name));\n        }\n        thing.with = Some(person.to_string());\n        Ok(format!("{person} has {}", thing.name))\n    }\n\n    fn back(&mut self, id: &str, days: u32) -> Result<String, String> {\n        let thing = self.thing(id)?;\n        let person = thing.with.take().ok_or(format!("{} is not rented", thing.name))?;\n        let price = thing.price * days;\n        self.earned += price;\n        Ok(format!("{person} pays {price}"))\n    }\n\n    fn list(&self) -> String {\n        let line = |(id, thing): (usize, &Thing)| match &thing.with {\n            Some(person) => format!("#{id} {}, with {person}", thing.name),\n            None => format!("#{id} {}, {} a day", thing.name, thing.price),\n        };\n        self.things.iter().enumerate().map(line).collect::<Vec<_>>().join("\\n")\n    }\n\n    fn run(&mut self, line: &str) -> Result<String, String> {\n        let unknown = || format!("unknown: {line}");\n        let words: Vec<&str> = line.split_whitespace().collect();\n        match words[..] {\n            ["add", name, price] => {\n                let price = price.parse().map_err(|_| unknown())?;\n                self.things.push(Thing { name: name.to_string(), price, with: None });\n                Ok(format!("#{} {name}", self.things.len() - 1))\n            }\n            ["rent", id, person] => self.rent(id, person),\n            ["back", id, days] => self.back(id, days.parse().map_err(|_| unknown())?),\n            ["list"] => Ok(self.list()),\n            _ => Err(unknown()),\n        }\n    }\n}',
      main: 'let mut shop = Shop::new();\nfor line in io::stdin().lines() {\n    match shop.run(&line.unwrap()) {\n        Ok(text) | Err(text) => println!("{text}"),\n    }\n}\nprintln!("Earned {}", shop.earned);',
      hint: '`main` calls `Shop::new()`, `shop.run(line: &str) -> Result<String, String>`, and reads the field `earned`. A method for each command keeps it tidy.',
      input: 'add drill 5\nadd saw 2\nrent 0 ana\nrent 0 ben\nlist\nback 0 3\nback 0 3\nrent 7 ana\n',
      shows: '#0 drill\n#1 saw\nana has drill\ndrill is with ana\n#0 drill, with ana\n#1 saw, 2 a day\nana pays 15\ndrill is not rented\nthere is no #7\nEarned 15',
      again: [{ input: 'add saw x\ndance\nrent a b\nadd saw 1\nback 0 x\n', shows: 'unknown: add saw x\nunknown: dance\nthere is no #a\n#0 saw\nunknown: back 0 x\nEarned 0' }],
    }),
  ],
  questions: [
    mc('Why is `find` in a block `impl<T: PartialEq> Store<T>`?', ['Only values that can be compared can be searched', 'It is faster', 'Every method needs a block of its own', 'Because of the Option'], 0, 'A `Store` of other things still works, just without `find`.'),
    mc('Why is a gap left when something is taken out?', ['So that the other numbers stay right', 'It is faster to write', 'Rust can\'t remove things', 'To save memory'], 0, 'With `remove`, all things behind it would move up.'),
    mc('What does `.take()` do with an `Option` in a list?', ['It gives out the value and leaves None there', 'It copies the value', 'It deletes the place', 'It takes the first n values'], 0, 'The place stays, but it is empty.', gives('Some(5) None', 'let mut x = Some(5);\nlet y = x.take();\nprintln!("{y:?} {x:?}");')),
    mc('What does `flatten()` do with an iterator over `Option`?', ['It skips None and unpacks Some', 'It sorts it', 'It turns None into 0', 'It stops at the first None'], 0, 'So you see only the real things.', gives('4', 'println!("{}", [Some(1), None, Some(3)].iter().flatten().sum::<i32>());')),
    mc('What does `fn iter(&self) -> impl Iterator<Item = &T>` hide?', ['The exact type of the iterator', 'The values', 'The length', 'Nothing'], 0, 'The user needn\'t know how the store works inside.'),
    mc('How many times must you write `Store` for tools, books and animals?', ['Once', 'Three times', 'Twice', 'Once for each thing in it'], 0, 'That is the use of `<T>`.'),
  ],
})
