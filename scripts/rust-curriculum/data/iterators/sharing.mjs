// Closures, iterators and tests: Two owners: Rc and RefCell. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, example, fails, fnProgram, fnTask, gives, inMain, isTrue, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'sharing',
  title: 'Two owners: Rc and RefCell',
  paragraphs: [
    'Everything has exactly one owner. That is nearly always right. But what if two closures should count with the **same** counter? Or two rooms share a door? For that, there is `Rc`, the "reference counter".',
    example(rust`use std::rc::Rc;

let a = Rc::new(String::from("a shared text"));
let b = Rc::clone(&a);
println!("{a} / {b}");
println!("{} owners", Rc::strong_count(&a));
drop(a);
println!("{b}, {} owner", Rc::strong_count(&b));`),
    '`Rc::clone(&a)` doesn\'t copy the text. It only makes a second owner and counts up. When the last one goes, the value is cleaned up. So nothing leaks, and nothing is freed too early.',
    'But through an `Rc`, you can only **read**, because others look at the same value. If it should be changed, you need a `RefCell` in it. It lends out while the program is running:',
    example(rust`use std::cell::RefCell;
use std::rc::Rc;

let score = Rc::new(RefCell::new(0));
let other = Rc::clone(&score);
*score.borrow_mut() += 10;
*other.borrow_mut() += 5;
println!("{}", score.borrow());`),
    '`borrow()` is for reading, and `borrow_mut()` for changing. The old rule still counts: many readers, **or** one who changes. But here it isn\'t checked when compiling, only when running. If you break it, the program stops with "already borrowed".',
    'So keep each `borrow_mut()` as short as possible, best in a single line. For simple numbers, there is `Cell` with `get()` and `set()`, which can\'t go wrong at all.',
    'Two that point to each other never get to 0 owners. For the way back, take a `Weak`: it points, but isn\'t an owner.',
    '**When do you need it?** Rarely. First try with normal ownership. `Rc<RefCell<…>>` is for cases where really several have to own and change the same thing. (Between threads, their relatives are called `Arc` and `Mutex`.)',
  ],
  sandboxCode: fnProgram(rust`use std::cell::RefCell;
use std::rc::Rc;`, rust`let log = Rc::new(RefCell::new(Vec::new()));

let door = {
    let log = Rc::clone(&log);
    move || log.borrow_mut().push("door")
};
let light = {
    let log = Rc::clone(&log);
    move || log.borrow_mut().push("light")
};

door();
light();
door();
println!("{:?}", log.borrow());
println!("{} owners", Rc::strong_count(&log));`),
  sandboxSnippets: [
    snippet('Only reading', program(rust`// Shows an error: an Rc alone can't be changed.
use std::rc::Rc;

let list = Rc::new(vec![1, 2]);
list.push(3);`)),
    snippet('Two at once', program(rust`// Shows an error when it runs: it is still borrowed for reading.
use std::cell::RefCell;

let n = RefCell::new(5);
let look = n.borrow();
*n.borrow_mut() += 1;
println!("{look}");`)),
    snippet('A simple Cell', program(rust`use std::cell::Cell;

let clicks = Cell::new(0);
let click = || clicks.set(clicks.get() + 1);
click();
click();
println!("{}", clicks.get());`)),
  ],
  readMore: BOOK('ch15-04-rc', 'The Rust Book: Rc, the Reference Counted Smart Pointer'),
  challenges: [
    inMain('easy', 'One more owner', {
      prompt: 'Make a second owner `b` of the same text with `Rc::clone`, so that it shows `crab crab 2`.',
      headers: ['std::rc::Rc'],
      starter: 'let a = Rc::new(String::from("crab"));\n// Write b here\nprintln!("{a} {b} {}", Rc::strong_count(&a));',
      answer: 'let a = Rc::new(String::from("crab"));\nlet b = Rc::clone(&a);\nprintln!("{a} {b} {}", Rc::strong_count(&a));',
      hint: '`let b = Rc::clone(&a);`',
      shows: 'crab crab 2',
      again: { swap: [['"crab"', '"sea"']], shows: 'sea sea 2' },
    }),
    inMain('easy', 'Change it through both', {
      prompt: 'Add 5 to the number through `a`, and 7 through `b`. Then it shows `12`.',
      headers: ['std::cell::RefCell', 'std::rc::Rc'],
      starter: 'let a = Rc::new(RefCell::new(0));\nlet b = Rc::clone(&a);\n// Change it here\nprintln!("{}", a.borrow());',
      answer: 'let a = Rc::new(RefCell::new(0));\nlet b = Rc::clone(&a);\n*a.borrow_mut() += 5;\n*b.borrow_mut() += 7;\nprintln!("{}", a.borrow());',
      hint: '`*a.borrow_mut() += 5;`, with a star at the front.',
      shows: '12',
      again: { swap: [['RefCell::new(0)', 'RefCell::new(100)']], shows: '112' },
      tests: [['Uses both', matches('a\\.borrow_mut\\(\\)[\\s\\S]*b\\.borrow_mut\\(\\)|b\\.borrow_mut\\(\\)[\\s\\S]*a\\.borrow_mut\\(\\)')]],
    }),
    fnTask('easy', 'Count the visits', {
      prompt: 'A `Cell` can be changed even through a `&self`. Write `Page` with `text: String` and `visits: Cell<u32>`, `new(text: &str) -> Self` and `read(&self) -> &str`, which counts each visit.',
      headers: ['std::cell::Cell'],
      write: 'struct Page {\n    text: String,\n    visits: Cell<u32>,\n}\n\nimpl Page {\n    fn new(text: &str) -> Self {\n        Self { text: text.to_string(), visits: Cell::new(0) }\n    }\n\n    fn read(&self) -> &str {\n        self.visits.set(self.visits.get() + 1);\n        &self.text\n    }\n}',
      main: 'let page = Page::new("hello");\nprintln!("{} {}", page.read(), page.read());\nprintln!("{}", page.visits.get());',
      hint: '`self.visits.set(self.visits.get() + 1);`',
      shows: 'hello hello\n2',
      tests: [after('let p = Page::new("x")', 'p.read()', 'p.visits.get() == 1')],
    }),
    fnTask('medium', 'Two buttons, one counter', {
      prompt: 'Write `buttons(count: &Rc<RefCell<i32>>) -> (impl Fn() + use<>, impl Fn() + use<>)`, which gives two closures: the first one adds 1, and the second one takes 1 away. Each owns an `Rc` of its own.',
      headers: ['std::cell::RefCell', 'std::rc::Rc'],
      write: 'fn buttons(count: &Rc<RefCell<i32>>) -> (impl Fn() + use<>, impl Fn() + use<>) {\n    let (a, b) = (Rc::clone(count), Rc::clone(count));\n    (move || *a.borrow_mut() += 1, move || *b.borrow_mut() -= 1)\n}',
      main: 'let count = Rc::new(RefCell::new(10));\nlet (plus, minus) = buttons(&count);\nplus();\nplus();\nminus();\nprintln!("{} {}", count.borrow(), Rc::strong_count(&count));',
      hint: 'First two clones of the `Rc`, one for each closure, and then `move || *a.borrow_mut() += 1`. (The `use<>` says that the closures don\'t borrow anything.)',
      shows: '11 3',
      tests: [['Cleans up', isTrue('{ let c = Rc::new(RefCell::new(0)); { let (p, _m) = buttons(&c); p(); } Rc::strong_count(&c) == 1 && *c.borrow() == 1 }')]],
    }),
    fnTask('medium', 'A shared wallet', {
      prompt: 'Two people have one wallet. Write `Person` with `new(name: &str, wallet: &Rc<RefCell<u32>>) -> Self` and `pay(&self, amount: u32) -> String`: `Ana pays 30, 70 left`, or `Ana can\'t pay 90`.',
      headers: ['std::cell::RefCell', 'std::rc::Rc'],
      write: 'struct Person {\n    name: String,\n    wallet: Rc<RefCell<u32>>,\n}\n\nimpl Person {\n    fn new(name: &str, wallet: &Rc<RefCell<u32>>) -> Self {\n        Self { name: name.to_string(), wallet: Rc::clone(wallet) }\n    }\n\n    fn pay(&self, amount: u32) -> String {\n        let mut money = self.wallet.borrow_mut();\n        match money.checked_sub(amount) {\n            Some(rest) => {\n                *money = rest;\n                format!("{} pays {amount}, {rest} left", self.name)\n            }\n            None => format!("{} can\'t pay {amount}", self.name),\n        }\n    }\n}',
      main: 'let wallet = Rc::new(RefCell::new(100));\nlet (ana, ben) = (Person::new("Ana", &wallet), Person::new("Ben", &wallet));\nprintln!("{}\\n{}\\n{}", ana.pay(30), ben.pay(90), ben.pay(70));\nprintln!("{}", wallet.borrow());',
      hint: '`let mut money = self.wallet.borrow_mut();` and then `*money`. At the end of the method, it is given back by itself.',
      shows: 'Ana pays 30, 70 left\nBen can\'t pay 90\nBen pays 70, 0 left\n0',
      tests: [after('let w = Rc::new(RefCell::new(5)); let p = Person::new("x", &w)', 'p.pay(6)', '*w.borrow() == 5')],
    }),
    fnTask('medium', 'Already borrowed!', {
      prompt: 'This program stops with "already borrowed", because `borrow()` still holds on to the list while something is pushed. Repair `double_up`, so that a list `[1, 2]` becomes `[1, 2, 1, 2]`.',
      starter: rust`use std::cell::RefCell;

fn double_up(list: &RefCell<Vec<i32>>) {
    for n in list.borrow().iter() {
        list.borrow_mut().push(*n);
    }
}

fn main() {
    let list = RefCell::new(vec![1, 2]);
    double_up(&list);
    println!("{:?}", list.borrow());
}`,
      answer: rust`use std::cell::RefCell;

fn double_up(list: &RefCell<Vec<i32>>) {
    let copy = list.borrow().clone();
    list.borrow_mut().extend(copy);
}

fn main() {
    let list = RefCell::new(vec![1, 2]);
    double_up(&list);
    println!("{:?}", list.borrow());
}`,
      hint: 'First make a copy in a line of its own: `let copy = list.borrow().clone();`. At its end, the list is free again.',
      shows: '[1, 2, 1, 2]',
      tests: [after('let l = RefCell::new(vec![7])', '{ double_up(&l); double_up(&l) }', 'l.borrow().len() == 4'), after('let l = RefCell::new(vec![])', 'double_up(&l)', 'l.borrow().is_empty()')],
    }),
    fnTask('hard', 'Rooms and doors', {
      prompt: 'Rooms are connected in circles. Write `Room` with `name` and `doors: RefCell<Vec<Rc<Room>>>`, `Room::new(name: &str) -> Rc<Room>`, `connect(a: &Rc<Room>, b: &Rc<Room>)`, a door in both directions, and `reachable(start: &Rc<Room>) -> Vec<String>`, the names of all rooms that can be reached, sorted, including the start. The names are all different. (Circles of `Rc` are never cleaned up. Here we accept that.)',
      headers: ['std::cell::RefCell', 'std::collections::BTreeSet', 'std::rc::Rc'],
      write: 'struct Room {\n    name: String,\n    doors: RefCell<Vec<Rc<Room>>>,\n}\n\nimpl Room {\n    fn new(name: &str) -> Rc<Room> {\n        Rc::new(Room { name: name.to_string(), doors: RefCell::new(Vec::new()) })\n    }\n}\n\nfn connect(a: &Rc<Room>, b: &Rc<Room>) {\n    a.doors.borrow_mut().push(Rc::clone(b));\n    b.doors.borrow_mut().push(Rc::clone(a));\n}\n\nfn reachable(start: &Rc<Room>) -> Vec<String> {\n    let mut seen = BTreeSet::from([start.name.clone()]);\n    let mut to_do = vec![Rc::clone(start)];\n    while let Some(room) = to_do.pop() {\n        for next in room.doors.borrow().iter() {\n            if seen.insert(next.name.clone()) {\n                to_do.push(Rc::clone(next));\n            }\n        }\n    }\n    seen.into_iter().collect()\n}',
      main: 'let [hall, kitchen, attic, cellar] = ["hall", "kitchen", "attic", "cellar"].map(Room::new);\nconnect(&hall, &kitchen);\nconnect(&kitchen, &attic);\nconnect(&attic, &hall);\nprintln!("{:?} {:?}", reachable(&hall), reachable(&cellar));',
      hint: 'For `reachable`: a stack of rooms to look at, and a `BTreeSet` of the names you have seen.',
      shows: '["attic", "hall", "kitchen"] ["cellar"]',
      tests: [['Works in both directions', isTrue('{ let (a, b) = (Room::new("a"), Room::new("b")); connect(&a, &b); reachable(&b) == ["a", "b"] && reachable(&a).len() == 2 }')]],
    }),
    fnTask('hard', 'Back to the boss', {
      prompt: 'An `Employee` knows its team (`Rc`), and the way back to the boss is a `Weak`, so that no circle arises. Write `Employee::new(name: &str) -> Rc<Employee>`, `hire(boss: &Rc<Employee>, new: &Rc<Employee>)` and `boss_of(e: &Employee) -> Option<String>`, the name of the boss, if there is still one. `Rc::downgrade(&rc)` makes a `Weak`, and `weak.upgrade()` gives an `Option<Rc<…>>`.',
      headers: ['std::cell::RefCell', 'std::rc::{Rc, Weak}'],
      write: 'struct Employee {\n    name: String,\n    boss: RefCell<Weak<Employee>>,\n    team: RefCell<Vec<Rc<Employee>>>,\n}\n\nimpl Employee {\n    fn new(name: &str) -> Rc<Employee> {\n        Rc::new(Employee { name: name.to_string(), boss: RefCell::new(Weak::new()), team: RefCell::new(Vec::new()) })\n    }\n}\n\nfn hire(boss: &Rc<Employee>, new: &Rc<Employee>) {\n    *new.boss.borrow_mut() = Rc::downgrade(boss);\n    boss.team.borrow_mut().push(Rc::clone(new));\n}\n\nfn boss_of(e: &Employee) -> Option<String> {\n    let boss = e.boss.borrow().upgrade()?;\n    Some(boss.name.clone())\n}',
      main: 'let ben = Employee::new("Ben");\n{\n    let ana = Employee::new("Ana");\n    hire(&ana, &ben);\n    println!("{:?} {:?} {}", boss_of(&ben), boss_of(&ana), ana.team.borrow().len());\n}\nprintln!("{:?} {}", boss_of(&ben), Rc::strong_count(&ben));',
      hint: '`boss: RefCell<Weak<Employee>>`, at the beginning with `Weak::new()`. When the boss is gone, `upgrade()` gives `None`.',
      shows: 'Some("Ana") None 1\nNone 1',
      tests: [['The way back doesn\'t own', isTrue('{ let (a, b) = (Employee::new("a"), Employee::new("b")); hire(&a, &b); Rc::strong_count(&a) == 1 && Rc::strong_count(&b) == 2 }')]],
    }),
    fnTask('expert', 'Observers', {
      prompt: 'Write `Value` for a number that others watch: `new(n: i32) -> Self`, `watch(&mut self, f: impl Fn(i32, i32) + \'static)`, whose closure gets the old and the new value, and `set(&mut self, n: i32)`, which tells everybody, but only if the value really changes. Then write `history(value: &mut Value) -> Rc<RefCell<Vec<i32>>>`, which gives a list that grows with every new value from now on.',
      headers: ['std::cell::RefCell', 'std::rc::Rc'],
      write: 'struct Value {\n    now: i32,\n    watchers: Vec<Box<dyn Fn(i32, i32)>>,\n}\n\nimpl Value {\n    fn new(n: i32) -> Self {\n        Self { now: n, watchers: Vec::new() }\n    }\n\n    fn watch(&mut self, f: impl Fn(i32, i32) + \'static) {\n        self.watchers.push(Box::new(f));\n    }\n\n    fn set(&mut self, n: i32) {\n        if n == self.now {\n            return;\n        }\n        let old = std::mem::replace(&mut self.now, n);\n        for watcher in &self.watchers {\n            watcher(old, n);\n        }\n    }\n}\n\nfn history(value: &mut Value) -> Rc<RefCell<Vec<i32>>> {\n    let list = Rc::new(RefCell::new(Vec::new()));\n    let inner = Rc::clone(&list);\n    value.watch(move |_, new| inner.borrow_mut().push(new));\n    list\n}',
      main: 'let mut temp = Value::new(20);\ntemp.watch(|old, new| println!("{old} -> {new}"));\ntemp.set(21);\nlet list = history(&mut temp);\ntemp.set(21);\ntemp.set(25);\ntemp.set(19);\nprintln!("{:?}", list.borrow());',
      hint: 'In `history`, the closure gets a clone of the `Rc`, and the function gives back the other one.',
      shows: '20 -> 21\n21 -> 25\n25 -> 19\n[25, 19]',
      tests: [['Two lists', isTrue('{ let mut v = Value::new(0); let a = history(&mut v); v.set(1); let b = history(&mut v); v.set(2); *a.borrow() == [1, 2] && *b.borrow() == [2] }')]],
    }),
    fnTask('expert', 'A spreadsheet', {
      prompt: 'Write cells of a spreadsheet. `Cell::number(n: i32) -> Rc<Cell>` holds a number, and `Cell::formula(parts: &[&Rc<Cell>], f: impl Fn(&[i32]) -> i32 + \'static) -> Rc<Cell>` is worked out from other cells. `value(&self) -> i32` always gives the present value, `set(&self, n: i32) -> bool` changes a number, and is `false` for a formula. If a number changes, all formulas show the new result.',
      headers: ['std::cell::RefCell', 'std::rc::Rc'],
      write: 'enum Content {\n    Number(i32),\n    Formula(Vec<Rc<Cell>>, Box<dyn Fn(&[i32]) -> i32>),\n}\n\nstruct Cell {\n    content: RefCell<Content>,\n}\n\nimpl Cell {\n    fn number(n: i32) -> Rc<Cell> {\n        Rc::new(Cell { content: RefCell::new(Content::Number(n)) })\n    }\n\n    fn formula(parts: &[&Rc<Cell>], f: impl Fn(&[i32]) -> i32 + \'static) -> Rc<Cell> {\n        let parts = parts.iter().map(|part| Rc::clone(part)).collect();\n        Rc::new(Cell { content: RefCell::new(Content::Formula(parts, Box::new(f))) })\n    }\n\n    fn value(&self) -> i32 {\n        match &*self.content.borrow() {\n            Content::Number(n) => *n,\n            Content::Formula(parts, f) => {\n                let values: Vec<i32> = parts.iter().map(|part| part.value()).collect();\n                f(&values)\n            }\n        }\n    }\n\n    fn set(&self, n: i32) -> bool {\n        match &mut *self.content.borrow_mut() {\n            Content::Number(old) => {\n                *old = n;\n                true\n            }\n            Content::Formula(..) => false,\n        }\n    }\n}',
      main: 'let (price, count) = (Cell::number(5), Cell::number(3));\nlet total = Cell::formula(&[&price, &count], |v| v[0] * v[1]);\nlet with_tax = Cell::formula(&[&total], |v| v[0] * 120 / 100);\nprintln!("{} {}", total.value(), with_tax.value());\nprintln!("{} {}", count.set(10), total.set(1));\nprintln!("{} {}", total.value(), with_tax.value());',
      hint: 'An enum in a `RefCell`: a number, or a list of `Rc<Cell>` with a boxed closure. `value` asks the parts again each time, so it is always up to date.',
      shows: '15 18\ntrue false\n50 60',
      tests: [['The sum of nothing', isTrue('Cell::formula(&[], |v| v.iter().sum()).value() == 0')], ['The same part twice', isTrue('{ let a = Cell::number(4); let s = Cell::formula(&[&a, &a], |v| v.iter().sum()); a.set(5); s.value() == 10 }')]],
    }),
  ],
  questions: [
    mc('What does `Rc::clone(&a)` do?', ['It makes one more owner of the same value', 'It copies the whole value', 'It deletes a', 'It locks the value'], 0, 'Only a number is counted up.', gives('2', 'let a = std::rc::Rc::new(5);\nlet b = std::rc::Rc::clone(&a);\nprintln!("{}", std::rc::Rc::strong_count(&a));')),
    mc('When is the value in an `Rc` cleaned up?', ['When its last owner goes', 'When the first owner goes', 'Never', 'After a minute'], 0, 'Then the count is 0.'),
    mc('Can you change the value in an `Rc<Vec<i32>>` just like that?', ['No, for that you need a RefCell in it', 'Yes, always', 'Yes, with let mut', 'Only numbers'], 0, 'Others are looking at the same value.', fails('E0596', 'let list = std::rc::Rc::new(vec![1]);\nlist.push(2);')),
    mc('What does a `RefCell` do if you break the borrowing rules?', ['The program stops while running', 'The program isn\'t compiled', 'It waits', 'It makes a copy'], 0, 'The check is moved from compiling to running.', fails('already borrowed', 'let n = std::cell::RefCell::new(5);\nlet look = n.borrow();\n*n.borrow_mut() += 1;\nprintln!("{look}");')),
    mc('How do you avoid "already borrowed"?', ['Keep each borrow_mut() as short as possible', 'Use more Rc', 'Write unsafe', 'Never use borrow()'], 0, 'Best in a single line.'),
    mc('Two `Rc` point to each other. What is the problem?', ['They are never cleaned up', 'The program doesn\'t start', 'They delete each other', 'There is none'], 0, 'For the way back, take a `Weak`.'),
    mc('What does `weak.upgrade()` give if the value is gone already?', ['None', 'An empty value', 'It panics', '0'], 0, 'So it can\'t point to nothing.', gives('true', 'let weak = {\n    let a = std::rc::Rc::new(5);\n    std::rc::Rc::downgrade(&a)\n};\nprintln!("{}", weak.upgrade().is_none());')),
    mc('What should you try before you use `Rc<RefCell<…>>`?', ['Whether one single owner is enough', 'Whether unsafe is quicker', 'Nothing, it is always the best', 'A global variable'], 0, 'It is needed less often than one thinks.'),
    qShort('With which method do you get a value from a `RefCell` that you may change? Write its name only.', 'borrow_mut', '`*cell.borrow_mut() += 1;`'),
  ],
})
