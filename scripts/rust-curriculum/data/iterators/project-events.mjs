// Closures, iterators and tests side quest (medium): The event machine. Lesson, Try-it snippets, challenges and quiz.
import { fails, fnExample, fnProgram, fnTask, isTrue, makeProject, mc, rust } from '../_builders.mjs'

export default makeProject('medium', {
  id: 'proj_events',
  title: 'The event machine',
  paragraphs: [
    'Every program with buttons works like this: something happens (an **event**), and whoever is interested in it reacts. The one who reports the event needn\'t know who is listening.',
    fnExample(rust`struct Machine {
    handlers: Vec<(String, Box<dyn Fn(&str) -> String>)>,
}

impl Machine {
    fn on(&mut self, event: &str, handler: impl Fn(&str) -> String + 'static) {
        self.handlers.push((event.to_string(), Box::new(handler)));
    }

    fn fire(&self, event: &str, data: &str) -> Vec<String> {
        self.handlers.iter().filter(|h| h.0 == event).map(|h| (h.1)(data)).collect()
    }
}`, rust`let mut machine = Machine { handlers: Vec::new() };
machine.on("key", |key| format!("you pressed {key}"));
machine.on("key", |key| format!("{} is a nice key", key.to_uppercase()));
machine.on("mouse", |place| format!("click at {place}"));
println!("{:?}", machine.fire("key", "a"));`),
    'You build it step by step: with handlers that remember something, that can be removed again, and that share their data with each other through `Rc<RefCell<…>>`.',
  ],
  sandboxCode: fnProgram(rust`use std::cell::RefCell;
use std::rc::Rc;`, rust`let points = Rc::new(RefCell::new(0));
let handlers: Vec<Box<dyn Fn()>> = vec![
    Box::new({
        let points = Rc::clone(&points);
        move || *points.borrow_mut() += 10
    }),
    Box::new({
        let points = Rc::clone(&points);
        move || println!("now {}", points.borrow())
    }),
];
for _ in 0..2 {
    for handler in &handlers {
        handler();
    }
}`),
  challenges: [
    fnTask('easy', 'Call them all', {
      prompt: 'Write `fire(handlers: &[Box<dyn Fn(i32) -> i32>], n: i32) -> Vec<i32>`, which calls every handler with `n` and collects the answers.',
      write: 'fn fire(handlers: &[Box<dyn Fn(i32) -> i32>], n: i32) -> Vec<i32> {\n    handlers.iter().map(|handler| handler(n)).collect()\n}',
      main: 'println!("{:?}", fire(&[Box::new(|n| n + 1), Box::new(|n| n * n)], 5));',
      hint: '`handlers.iter().map(|handler| handler(n)).collect()`',
      shows: '[6, 25]',
      calls: [['fire(&[], 1).len()', 0], ['fire(&[Box::new(|_| 0)], 9)', 'vec![0]']],
    }),
    fnTask('easy', 'Handlers that remember', {
      prompt: 'Write `clicks() -> Box<dyn FnMut() -> String>`, a handler that counts: `click 1`, `click 2` …',
      write: 'fn clicks() -> Box<dyn FnMut() -> String> {\n    let mut count = 0;\n    Box::new(move || {\n        count += 1;\n        format!("click {count}")\n    })\n}',
      main: 'let mut a = clicks();\nlet mut b = clicks();\nprintln!("{} {} {}", a(), a(), b());',
      hint: 'A variable in the function, and `Box::new(move || { … })`.',
      shows: 'click 1 click 2 click 1',
      calls: [['clicks()()', '"click 1"']],
    }),
    fnTask('medium', 'By their names', {
      prompt: 'Write `Machine` with `new() -> Self`, `on(&mut self, event: &str, handler: impl FnMut(i32) -> String + \'static)` and `fire(&mut self, event: &str, data: i32) -> Vec<String>`, which calls only the handlers of this event, in their order.',
      write: 'struct Machine {\n    handlers: Vec<(String, Box<dyn FnMut(i32) -> String>)>,\n}\n\nimpl Machine {\n    fn new() -> Self {\n        Self { handlers: Vec::new() }\n    }\n\n    fn on(&mut self, event: &str, handler: impl FnMut(i32) -> String + \'static) {\n        self.handlers.push((event.to_string(), Box::new(handler)));\n    }\n\n    fn fire(&mut self, event: &str, data: i32) -> Vec<String> {\n        let mut answers = Vec::new();\n        for (name, handler) in &mut self.handlers {\n            if name == event {\n                answers.push(handler(data));\n            }\n        }\n        answers\n    }\n}',
      main: 'let mut m = Machine::new();\nlet mut total = 0;\nm.on("pay", move |n| {\n    total += n;\n    format!("total {total}")\n});\nm.on("pay", |n| format!("thanks for {n}"));\nm.on("quit", |_| "bye".to_string());\nprintln!("{:?} {:?}", m.fire("pay", 5), m.fire("pay", 7));\nprintln!("{:?} {:?}", m.fire("quit", 0), m.fire("jump", 1));',
      hint: '`FnMut` may change something, so you need `&mut self.handlers` for calling.',
      shows: '["total 5", "thanks for 5"] ["total 12", "thanks for 7"]\n["bye"] []',
      tests: [['Nobody listens', isTrue('Machine::new().fire("x", 1).is_empty()')]],
    }),
    fnTask('medium', 'Unsubscribe', {
      prompt: 'Write `Machine` with `on(&mut self, handler: impl Fn() -> i32 + \'static) -> usize`, which gives a number for the handler, `off(&mut self, id: usize) -> bool`, which removes it (`false` if it isn\'t there any more), and `fire(&self) -> Vec<i32>`. The numbers are never used twice.',
      write: '#[derive(Default)]\nstruct Machine {\n    handlers: Vec<(usize, Box<dyn Fn() -> i32>)>,\n    next: usize,\n}\n\nimpl Machine {\n    fn on(&mut self, handler: impl Fn() -> i32 + \'static) -> usize {\n        self.next += 1;\n        self.handlers.push((self.next, Box::new(handler)));\n        self.next\n    }\n\n    fn off(&mut self, id: usize) -> bool {\n        let before = self.handlers.len();\n        self.handlers.retain(|handler| handler.0 != id);\n        self.handlers.len() < before\n    }\n\n    fn fire(&self) -> Vec<i32> {\n        self.handlers.iter().map(|handler| (handler.1)()).collect()\n    }\n}',
      main: 'let mut m = Machine::default();\nlet (a, b) = (m.on(|| 1), m.on(|| 2));\nprintln!("{:?} {}", m.fire(), a != b);\nprintln!("{} {} {:?}", m.off(a), m.off(a), m.fire());\nlet c = m.on(|| 3);\nprintln!("{} {:?}", c != a && c != b, m.fire());',
      hint: 'A counter `next` that only goes up, and `retain` for removing. `#[derive(Default)]` gives you `Machine::default()`.',
      shows: '[1, 2] true\ntrue false [2]\ntrue [2, 3]',
      tests: [['An unknown number', isTrue('!Machine::default().off(77)')]],
    }),
    fnTask('hard', 'Shared points', {
      prompt: 'Handlers that work on the same data. Write `Game` with `points: Rc<RefCell<i32>>` and `log: Rc<RefCell<Vec<String>>>`. `rules(game: &Game) -> Vec<Box<dyn Fn(&str)>>` gives three handlers: for `coin`, 10 points are added. For `trap`, half the points are lost (rounded down, so 15 become 7). And the third notes every event as `coin -> 10`, with the points after it.',
      headers: ['std::cell::RefCell', 'std::rc::Rc'],
      above: '#[derive(Default)]\nstruct Game {\n    points: Rc<RefCell<i32>>,\n    log: Rc<RefCell<Vec<String>>>,\n}\n\nimpl Game {\n    fn play(&self, handlers: &[Box<dyn Fn(&str)>], event: &str) {\n        for handler in handlers {\n            handler(event);\n        }\n    }\n}',
      write: 'fn rules(game: &Game) -> Vec<Box<dyn Fn(&str)>> {\n    let coin = Rc::clone(&game.points);\n    let trap = Rc::clone(&game.points);\n    let points = Rc::clone(&game.points);\n    let log = Rc::clone(&game.log);\n    vec![\n        Box::new(move |event| {\n            if event == "coin" {\n                *coin.borrow_mut() += 10;\n            }\n        }),\n        Box::new(move |event| {\n            if event == "trap" {\n                *trap.borrow_mut() /= 2;\n            }\n        }),\n        Box::new(move |event| log.borrow_mut().push(format!("{event} -> {}", points.borrow()))),\n    ]\n}',
      main: 'let game = Game::default();\nlet handlers = rules(&game);\nfor event in ["coin", "coin", "trap", "coin", "wait"] {\n    game.play(&handlers, event);\n}\nprintln!("{}", game.log.borrow().join("\\n"));',
      hint: 'Each closure needs an `Rc` of its own. So make all the clones first, with different names, and then use `move`.',
      shows: 'coin -> 10\ncoin -> 20\ntrap -> 10\ncoin -> 20\nwait -> 20',
      tests: [['Halves are rounded down', isTrue('{ let g = Game::default(); *g.points.borrow_mut() = 15; let h = rules(&g); g.play(&h, "trap"); *g.points.borrow() == 7 && *g.log.borrow() == ["trap -> 7"] }')]],
    }),
    fnTask('expert', 'The house', {
      prompt: 'A smart house. Each line of the input is a rule or an event. `when door do light on` makes a rule: at the event `door`, the action `light on` happens. `count bell 3 do call police` makes a rule that acts only at every third `bell`. `event door` reports an event. Show for each action `door: light on`, in the order of the rules. An action can be `event …` itself: then this event is reported at once (`when smoke do event alarm`). So that it can\'t go round for ever, stop at a depth of 5 with the line `too deep`. Lines that aren\'t understood give `what?`.',
      headers: ['std::io'],
      write: 'struct Rule {\n    event: String,\n    action: String,\n    due: Box<dyn FnMut() -> bool>,\n}\n\n#[derive(Default)]\nstruct House {\n    rules: Vec<Rule>,\n}\n\nfn every(n: u32) -> impl FnMut() -> bool {\n    let mut count = 0;\n    move || {\n        count += 1;\n        count % n == 0\n    }\n}\n\nimpl House {\n    fn add(&mut self, event: &str, action: &str, due: impl FnMut() -> bool + \'static) {\n        self.rules.push(Rule { event: event.to_string(), action: action.to_string(), due: Box::new(due) });\n    }\n\n    fn fire(&mut self, event: &str, depth: u32, lines: &mut Vec<String>) {\n        if depth > 5 {\n            lines.push("too deep".to_string());\n            return;\n        }\n        for i in 0..self.rules.len() {\n            let rule = &mut self.rules[i];\n            if rule.event != event || !(rule.due)() {\n                continue;\n            }\n            let action = rule.action.clone();\n            match action.strip_prefix("event ") {\n                Some(next) => self.fire(next, depth + 1, lines),\n                None => lines.push(format!("{event}: {action}")),\n            }\n        }\n    }\n\n    fn run(&mut self, line: &str) -> Option<Vec<String>> {\n        let mut lines = Vec::new();\n        if let Some(event) = line.strip_prefix("event ") {\n            self.fire(event, 1, &mut lines);\n            return Some(lines);\n        }\n        let (rule, action) = line.split_once(" do ")?;\n        let words: Vec<&str> = rule.split(\' \').collect();\n        match words[..] {\n            ["when", event] => self.add(event, action, || true),\n            ["count", event, n] => self.add(event, action, every(n.parse().ok().filter(|n| *n > 0)?)),\n            _ => return None,\n        }\n        Some(lines)\n    }\n}',
      main: 'let mut house = House::default();\nfor line in io::stdin().lines() {\n    match house.run(&line.unwrap()) {\n        Some(lines) => lines.iter().for_each(|line| println!("{line}")),\n        None => println!("what?"),\n    }\n}',
      hint: '`main` calls `House::default()` and `house.run(line: &str) -> Option<Vec<String>>`. Each rule can carry a closure that says whether it is its turn. An event begins with depth 1, and each event inside goes one deeper. A depth above 5 is too deep.',
      input: 'when door do light on\ncount bell 2 do call police\nwhen smoke do event alarm\nwhen alarm do siren\nevent door\nevent bell\nevent bell\nevent smoke\nevent nothing\nhello\n',
      shows: 'door: light on\nbell: call police\nalarm: siren\nwhat?',
      again: [{ input: 'when a do event b\nwhen b do event a\nwhen a do hop\ncount x 0 do y\nevent b\n', shows: 'what?\ntoo deep\na: hop\na: hop' }],
    }),
  ],
  questions: [
    mc('What is good about events and handlers?', ['The one who reports needn\'t know who reacts', 'They need no memory', 'They are always faster', 'There can only be one handler'], 0, 'So new reactions can be added without changing the rest.'),
    mc('Why are the handlers in boxes?', ['Each closure has a type of its own', 'Boxes are safer', 'So that they can be sorted', 'Because of the events'], 0, 'A list needs one common type.'),
    mc('A handler counts its calls. Which trait does it need?', ['FnMut', 'Fn', 'FnOnce', 'Clone'], 0, 'It changes something with each call.'),
    mc('Why does `off` need a number, and not the closure itself?', ['Closures can\'t be compared', 'Numbers are prettier', 'Closures are secret', 'It doesn\'t'], 0, 'So everybody gets a number when subscribing.', fails('E0369', 'let a = || 1;\nprintln!("{}", a == a);')),
    mc('Two handlers change the same points. What do they use?', ['An Rc<RefCell<i32>> each', 'A global variable', 'Two copies of the number', 'unsafe'], 0, 'Both own it together, and change it one after the other.'),
    mc('An event triggers itself again and again. What prevents an endless circle?', ['A limit for the depth', 'More handlers', 'A shorter name', 'Nothing can'], 0, 'Otherwise the program would run out of memory.'),
  ],
})
