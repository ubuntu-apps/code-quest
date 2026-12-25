// Traits and generics: Types with a placeholder. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'generic_types',
  title: 'Types with a placeholder',
  paragraphs: [
    'Structs and enums can have placeholders, too. You know some: `Vec<T>`, `Option<T>`, `HashMap<K, V>`. Now you make your own.',
    fnExample(rust`#[derive(Debug)]
struct Pair<T> {
    left: T,
    right: T,
}

impl<T> Pair<T> {
    fn new(left: T, right: T) -> Self {
        Self { left, right }
    }

    fn swap(self) -> Self {
        Self { left: self.right, right: self.left }
    }
}`, rust`println!("{:?}", Pair::new(1, 2).swap());
println!("{:?}", Pair::new("a", "b"));`),
    'Why is there `<T>` twice in `impl<T> Pair<T>`? The first one says "for every type T". The second one is a part of the name of the type.',
    `Some methods need more than others. You can write them in an \`impl\` block with a condition. Then they exist only for the types that fit:\n\n${fnExample(rust`struct Pair<T> {
    left: T,
    right: T,
}

impl<T: PartialOrd> Pair<T> {
    fn largest(&self) -> &T {
        if self.left > self.right { &self.left } else { &self.right }
    }
}`, 'println!("{}", Pair { left: 3, right: 8 }.largest());')}`,
    'So a `Pair<T>` can hold everything, but only one with values that can be compared has `largest`.',
    'This is how `Option` is defined, one of the most important types of all: `enum Option<T> { None, Some(T) }`. And `Result` has two placeholders: `enum Result<T, E> { Ok(T), Err(E) }`.',
    'When is it worth it? If the same type would make sense with different contents: a stack, a queue, a cache. If you only ever use it with `i32`, write `i32`.',
  ],
  sandboxCode: fnProgram(rust`struct Stack<T> {
    items: Vec<T>,
}

impl<T> Stack<T> {
    fn new() -> Self {
        Self { items: Vec::new() }
    }

    fn push(&mut self, item: T) {
        self.items.push(item);
    }

    fn pop(&mut self) -> Option<T> {
        self.items.pop()
    }
}`, rust`let mut stack = Stack::new();
stack.push("a");
stack.push("b");
println!("{:?} {:?} {:?}", stack.pop(), stack.pop(), stack.pop());`),
  sandboxSnippets: [
    snippet('One type at a time', fnProgram(rust`// Shows an error: a Pair<T> has twice the same type.
struct Pair<T> {
    left: T,
    right: T,
}`, 'let p = Pair { left: 1, right: "one" };\nprintln!("{} {}", p.left, p.right);')),
    snippet('Your own enum', fnProgram(rust`#[derive(Debug)]
enum Load<T> {
    Waiting,
    Ready(T),
}

impl<T> Load<T> {
    fn is_ready(&self) -> bool {
        matches!(self, Load::Ready(_))
    }
}`, rust`let a: Load<i32> = Load::Waiting;
let b = Load::Ready("a picture");
println!("{} {} {b:?}", a.is_ready(), b.is_ready());`)),
  ],
  readMore: BOOK('ch10-01-syntax', 'The Rust Book: Generic Data Types'),
  challenges: [
    fnTask('easy', 'A point for all numbers', {
      prompt: 'Write a generic struct `Point<T>` with `x` and `y`, both of the type `T`, that can be shown with `{:?}`.',
      write: '#[derive(Debug)]\nstruct Point<T> {\n    x: T,\n    y: T,\n}',
      main: 'println!("{:?}", Point { x: 1, y: 2 });\nprintln!("{:?}", Point { x: 0.5, y: 1.5 });',
      hint: '`struct Point<T> { x: T, y: T }`',
      shows: 'Point { x: 1, y: 2 }\nPoint { x: 0.5, y: 1.5 }',
      again: { swap: [['x: 1, y: 2', "x: 'a', y: 'b'"]], shows: "Point { x: 'a', y: 'b' }\nPoint { x: 0.5, y: 1.5 }" },
    }),
    fnTask('easy', 'With a label', {
      prompt: 'Write `Labeled<T>` with `label: String` and `value: T`, and in an `impl` block `new(label: &str, value: T) -> Self`.',
      write: 'struct Labeled<T> {\n    label: String,\n    value: T,\n}\n\nimpl<T> Labeled<T> {\n    fn new(label: &str, value: T) -> Self {\n        Self { label: label.to_string(), value }\n    }\n}',
      main: 'let age = Labeled::new("age", 42);\nlet name = Labeled::new("name", "Ana");\nprintln!("{}: {}, {}: {}", age.label, age.value, name.label, name.value);',
      hint: '`impl<T> Labeled<T> { … }`, with the `<T>` twice.',
      shows: 'age: 42, name: Ana',
      again: { swap: [['"age", 42', '"size", 1.5']], shows: 'size: 1.5, name: Ana' },
    }),
    fnTask('easy', 'Two placeholders', {
      prompt: 'Write `Both<A, B>` with the fields `first: A` and `second: B`, and the method `flip(self) -> Both<B, A>`.',
      write: '#[derive(Debug, PartialEq)]\nstruct Both<A, B> {\n    first: A,\n    second: B,\n}\n\nimpl<A, B> Both<A, B> {\n    fn flip(self) -> Both<B, A> {\n        Both { first: self.second, second: self.first }\n    }\n}',
      main: 'let b = Both { first: 1, second: "one" }.flip();\nprintln!("{} {}", b.first, b.second);',
      hint: 'In the result, the two have changed places: `Both { first: self.second, second: self.first }`.',
      shows: 'one 1',
      tests: [['Twice flipped is the same as before', isTrue("{ let b = Both { first: 'x', second: 2.5 }.flip().flip(); b.first == 'x' && b.second == 2.5 }")]],
    }),
    fnTask('medium', 'Your own stack', {
      prompt: 'Write `Stack<T>` with a `Vec<T>` inside: `new() -> Self`, `push(&mut self, item: T)`, `pop(&mut self) -> Option<T>`, `peek(&self) -> Option<&T>`, which only looks at the top, and `len(&self) -> usize`.',
      write: 'struct Stack<T> {\n    items: Vec<T>,\n}\n\nimpl<T> Stack<T> {\n    fn new() -> Self {\n        Self { items: Vec::new() }\n    }\n\n    fn push(&mut self, item: T) {\n        self.items.push(item);\n    }\n\n    fn pop(&mut self) -> Option<T> {\n        self.items.pop()\n    }\n\n    fn peek(&self) -> Option<&T> {\n        self.items.last()\n    }\n\n    fn len(&self) -> usize {\n        self.items.len()\n    }\n}',
      main: 'let mut s = Stack::new();\ns.push("plate");\ns.push("bowl");\nprintln!("{:?} {}", s.peek(), s.len());\nprintln!("{:?} {:?} {:?}", s.pop(), s.pop(), s.pop());',
      hint: 'Every method is one line, which hands the work to the vector.',
      shows: 'Some("bowl") 2\nSome("bowl") Some("plate") None',
      tests: [after('let mut s = Stack::new()', '{ s.push(1.5); s.push(2.5) }', 's.pop() == Some(2.5) && s.len() == 1 && s.peek() == Some(&1.5)')],
    }),
    fnTask('medium', 'Only for some', {
      prompt: 'The struct is there. Write `new(items: Vec<T>) -> Self` for every `T`, but `total(&self) -> i32` only for `Basket<i32>`, and `text(&self) -> String` for every `T` with `Display`: all values, joined with `, `.',
      headers: ['std::fmt::Display'],
      above: 'struct Basket<T> {\n    items: Vec<T>,\n}',
      write: 'impl<T> Basket<T> {\n    fn new(items: Vec<T>) -> Self {\n        Self { items }\n    }\n}\n\nimpl Basket<i32> {\n    fn total(&self) -> i32 {\n        self.items.iter().sum()\n    }\n}\n\nimpl<T: Display> Basket<T> {\n    fn text(&self) -> String {\n        self.items.iter().map(|item| item.to_string()).collect::<Vec<_>>().join(", ")\n    }\n}',
      main: 'let numbers = Basket::new(vec![3, 4]);\nlet words = Basket::new(vec!["tea", "cake"]);\nprintln!("{} {}", numbers.total(), numbers.text());\nprintln!("{}", words.text());',
      hint: 'Three `impl` blocks: `impl<T> Basket<T>`, `impl Basket<i32>` and `impl<T: Display> Basket<T>`.',
      shows: '7 3, 4\ntea, cake',
      calls: [['Basket::<i32>::new(vec![]).total()', 0], ["Basket::new(vec!['a']).text()", '"a"']],
    }),
    fnTask('medium', 'Maybe, by yourself', {
      prompt: 'Write your own `Option`: the enum `Maybe<T>` with `Just(T)` and `Nothing`, and the methods `or(self, other: T) -> T`, which gives the value or the other one, and `is_there(&self) -> bool`.',
      write: 'enum Maybe<T> {\n    Just(T),\n    Nothing,\n}\n\nimpl<T> Maybe<T> {\n    fn or(self, other: T) -> T {\n        match self {\n            Maybe::Just(value) => value,\n            Maybe::Nothing => other,\n        }\n    }\n\n    fn is_there(&self) -> bool {\n        matches!(self, Maybe::Just(_))\n    }\n}',
      main: 'println!("{} {}", Maybe::Just(5).or(0), Maybe::Nothing.or("nobody"));\nprintln!("{}", Maybe::Just(\'x\').is_there());',
      hint: '`enum Maybe<T> { Just(T), Nothing }`, and in the methods a `match`.',
      shows: '5 nobody\ntrue',
      tests: [['Nothing is not there', isTrue('!Maybe::<i32>::Nothing.is_there()')], ['Works with a String', isTrue('Maybe::Just(String::from("a")).or(String::new()) == "a"')]],
    }),
    fnTask('hard', 'The last few', {
      prompt: 'Write `Recent<T>`, which remembers only the last `size` values: `new(size: usize) -> Self`, `add(&mut self, value: T) -> Option<T>`, which gives back the one that had to go, and `list(&self) -> Vec<&T>` from the oldest to the newest. With a size of 0, everything goes at once.',
      headers: ['std::collections::VecDeque'],
      write: 'struct Recent<T> {\n    size: usize,\n    values: VecDeque<T>,\n}\n\nimpl<T> Recent<T> {\n    fn new(size: usize) -> Self {\n        Self { size, values: VecDeque::new() }\n    }\n\n    fn add(&mut self, value: T) -> Option<T> {\n        self.values.push_back(value);\n        if self.values.len() > self.size { self.values.pop_front() } else { None }\n    }\n\n    fn list(&self) -> Vec<&T> {\n        self.values.iter().collect()\n    }\n}',
      main: 'let mut r = Recent::new(2);\nfor word in ["a", "b", "c"] {\n    println!("{:?}", r.add(word));\n}\nprintln!("{:?}", r.list());',
      hint: 'First add it, and if there are too many then, `pop_front()` gives exactly the right result.',
      shows: 'None\nNone\nSome("a")\n["b", "c"]',
      tests: [after('let mut r = Recent::new(0); let x', 'x = r.add(5)', 'x == Some(5) && r.list().is_empty()'), ['Works with a String', isTrue('{ let mut r = Recent::new(1); r.add(String::from("a")); r.add(String::from("b")) == Some("a".to_string()) }')]],
    }),
    fnTask('hard', 'A tree of anything', {
      prompt: 'Write `Tree<T>` with `value: T` and `children: Vec<Tree<T>>`, and the methods `leaf(value: T) -> Self`, `with(self, child: Tree<T>) -> Self`, which adds a child and gives the tree back, `count(&self) -> usize`, and `depth(&self) -> usize`, which is 1 for a single leaf.',
      write: 'struct Tree<T> {\n    value: T,\n    children: Vec<Tree<T>>,\n}\n\nimpl<T> Tree<T> {\n    fn leaf(value: T) -> Self {\n        Self { value, children: Vec::new() }\n    }\n\n    fn with(mut self, child: Tree<T>) -> Self {\n        self.children.push(child);\n        self\n    }\n\n    fn count(&self) -> usize {\n        let mut sum = 1;\n        for child in &self.children {\n            sum += child.count();\n        }\n        sum\n    }\n\n    fn depth(&self) -> usize {\n        let mut deepest = 0;\n        for child in &self.children {\n            deepest = deepest.max(child.depth());\n        }\n        deepest + 1\n    }\n}',
      main: 'let family = Tree::leaf("Ana").with(Tree::leaf("Ben").with(Tree::leaf("Mia"))).with(Tree::leaf("Leo"));\nprintln!("{} {} {}", family.value, family.count(), family.depth());',
      hint: 'Both methods call themselves for each child. For `with`, take `mut self`, push, and give back `self`.',
      shows: 'Ana 4 3',
      calls: [['Tree::leaf(1).count()', 1], ['Tree::leaf(1).depth()', 1], ['Tree::leaf(1).with(Tree::leaf(2)).with(Tree::leaf(3)).depth()', 2]],
    }),
    fnTask('expert', 'A cache that works things out', {
      prompt: 'Write `Memo<K, V>` with a function of the type `fn(&K) -> V` and a map: `new(work: fn(&K) -> V) -> Self`, `get(&mut self, key: K) -> V`, which works out each value only once, and `known(&self) -> usize`. Which abilities do `K` and `V` need?',
      headers: ['std::collections::HashMap', 'std::hash::Hash'],
      write: 'struct Memo<K, V> {\n    work: fn(&K) -> V,\n    values: HashMap<K, V>,\n}\n\nimpl<K: Hash + Eq, V: Clone> Memo<K, V> {\n    fn new(work: fn(&K) -> V) -> Self {\n        Self { work, values: HashMap::new() }\n    }\n\n    fn get(&mut self, key: K) -> V {\n        if let Some(value) = self.values.get(&key) {\n            return value.clone();\n        }\n        let value = (self.work)(&key);\n        self.values.insert(key, value.clone());\n        value\n    }\n\n    fn known(&self) -> usize {\n        self.values.len()\n    }\n}',
      main: 'let mut squares = Memo::new(|n: &i32| {\n    println!("working");\n    n * n\n});\nprintln!("{} {} {}", squares.get(4), squares.get(4), squares.get(5));\nprintln!("{}", squares.known());',
      hint: 'Keys of a `HashMap` need `Hash + Eq`. The value is kept and given back, so it needs `Clone`. A function in a field is called with brackets around it: `(self.work)(&key)`.',
      shows: 'working\nworking\n16 16 25\n2',
      tests: [['Works with texts', isTrue('{ let mut m = Memo::new(|s: &String| s.len()); m.get("abc".to_string()) == 3 && m.get("abc".to_string()) == 3 && m.known() == 1 }')]],
    }),
    fnTask('expert', 'A grid for everything', {
      prompt: 'Write `Grid<T>`, which keeps all values in **one** `Vec<T>`: `new(rows: usize, columns: usize, value: T) -> Self` for types with `Clone`, `get(&self, row: usize, column: usize) -> Option<&T>`, `set(&mut self, row: usize, column: usize, value: T) -> bool`, and, for types with `Display`, `text(&self) -> String`: spaces between the values, and `\\n` between the rows. Nothing may panic, and a column that is too large must not end up in the next row!',
      headers: ['std::fmt::Display'],
      write: 'struct Grid<T> {\n    rows: usize,\n    columns: usize,\n    cells: Vec<T>,\n}\n\nimpl<T: Clone> Grid<T> {\n    fn new(rows: usize, columns: usize, value: T) -> Self {\n        Self { rows, columns, cells: vec![value; rows * columns] }\n    }\n}\n\nimpl<T> Grid<T> {\n    fn place(&self, row: usize, column: usize) -> Option<usize> {\n        if row < self.rows && column < self.columns { Some(row * self.columns + column) } else { None }\n    }\n\n    fn get(&self, row: usize, column: usize) -> Option<&T> {\n        self.cells.get(self.place(row, column)?)\n    }\n\n    fn set(&mut self, row: usize, column: usize, value: T) -> bool {\n        match self.place(row, column) {\n            Some(place) => {\n                self.cells[place] = value;\n                true\n            }\n            None => false,\n        }\n    }\n}\n\nimpl<T: Display> Grid<T> {\n    fn text(&self) -> String {\n        let mut lines = Vec::new();\n        for row in 0..self.rows {\n            let mut words = Vec::new();\n            for column in 0..self.columns {\n                words.push(self.cells[row * self.columns + column].to_string());\n            }\n            lines.push(words.join(" "));\n        }\n        lines.join("\\n")\n    }\n}',
      main: "let mut g = Grid::new(2, 3, 0);\nprintln!(\"{} {} {}\", g.set(1, 2, 7), g.set(0, 3, 9), g.set(2, 0, 9));\nprintln!(\"{:?} {:?}\", g.get(1, 2), g.get(0, 3));\nprintln!(\"{}\", g.text());",
      hint: 'The place in the list is `row * columns + column`. A private helper checks both numbers and gives an `Option<usize>`.',
      shows: 'true false false\nSome(7) None\n0 0 0\n0 0 7',
      calls: [["Grid::new(1, 1, 'x').text()", '"x"'], ['Grid::new(0, 5, 1).get(0, 0)', 'None'], ['Grid::new(0, 5, 1).text()', '""']],
    }),
  ],
  questions: [
    mc('Which type is generic?', ['Vec<T>', 'i32', 'String', 'bool'], 0, 'It works with any contents.'),
    mc('Why are there two `<T>` in `impl<T> Pair<T>`?', ['The first introduces T, the second belongs to the type', 'It is a typing mistake', 'Because a pair has two values', 'One for each method'], 0, 'Read: "for every T, the type Pair of T gets these methods".'),
    mc('What does `impl Pair<i32> { … }` do?', ['These methods exist only for pairs of i32', 'It makes a new type', 'It turns everything into i32', 'It is an error'], 0, 'A `Pair<String>` doesn\'t have them.', fnFails('E0599', 'struct P<T>(T);\n\nimpl P<i32> {\n    fn double(&self) -> i32 {\n        self.0 * 2\n    }\n}', 'P("a").double();')),
    mc('What is the definition of `Option`?', ['enum Option<T> { None, Some(T) }', 'struct Option<T> { value: T }', 'trait Option<T>', 'enum Option { Yes, No }'], 0, 'An ordinary generic enum.'),
    mc('How many placeholders does `Result` have?', ['2', '1', '3', '0'], 0, '`T` for the value, and `E` for the error.'),
    mc('What does Rust say to `Pair { left: 1, right: "a" }` for `struct Pair<T> { left: T, right: T }`?', ['The two types don\'t match', 'Nothing, it works', 'It becomes a text', 'It panics'], 0, 'There is only one `T`.', fnFails('E0308', 'struct Pair<T> {\n    left: T,\n    right: T,\n}', 'let p = Pair { left: 1, right: "a" };')),
    mc('Which abilities does the key of a `HashMap` need?', ['Hash and Eq', 'Display', 'Copy', 'None'], 0, 'With `derive(PartialEq, Eq, Hash)`, your own types can be keys, too.'),
    mc('You only ever need a stack of `i32`. What is best?', ['Write it for i32', 'Make it generic in any case', 'Use a trait', 'Use Box<dyn>'], 0, 'Simple first. It can be made generic later.'),
    qShort('How do you write the type "a `Pair` of `String`", if `Pair<T>` is generic?', 'Pair<String>', 'The real type takes the place of the placeholder.'),
  ],
})
