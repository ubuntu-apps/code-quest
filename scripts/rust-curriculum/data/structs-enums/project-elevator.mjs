// Structs and enums side quest (hard): An elevator. Lesson, Try-it snippets, challenges and quiz.
import { after, fnExample, fnProgram, fnTask, gives, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('hard', {
  id: 'proj_elevator',
  title: 'An elevator',
  paragraphs: [
    'An elevator is always in exactly one **state**: it waits with closed doors, it moves to a floor, or its doors are open for some seconds. Programs like this are called state machines, and they control traffic lights, washing machines and rockets.',
    fnExample(rust`#[derive(Debug, Clone, Copy, PartialEq)]
enum State {
    Waiting,
    Moving { to: i32 },
    Open { seconds: i32 },
}`, rust`println!("{:?}", State::Moving { to: 3 });`),
    'The data belongs to the state: there is a goal only while it moves, and seconds only while the doors are open. So "moving with open doors" can\'t even be written down. That is exactly what you want in an elevator!',
    'Once every second, `tick` is called, which works out what comes next:',
    '| Now | After one second |\n| --- | --- |\n| waiting | waiting |\n| moving, not there yet | one floor nearer |\n| moving, just arrived | doors open for 3 seconds |\n| open | one second less, and after the last one, waiting |',
    'Somebody presses a button with `call`. While the elevator is moving, it doesn\'t listen.',
  ],
  sandboxCode: fnProgram(rust`#[derive(Debug, Clone, Copy, PartialEq)]
enum Door {
    Closed,
    Open { seconds: i32 },
}

fn tick(door: Door) -> Door {
    match door {
        Door::Closed => Door::Closed,
        Door::Open { seconds: 1 } => Door::Closed,
        Door::Open { seconds } => Door::Open { seconds: seconds - 1 },
    }
}`, rust`let mut door = Door::Open { seconds: 3 };
for _ in 0..4 {
    println!("{door:?}");
    door = tick(door);
}`),
  sandboxSnippets: [
    snippet('One step nearer', program(rust`let mut floor: i32 = 5;
let to: i32 = 2;
while floor != to {
    floor += (to - floor).signum();
    print!("{floor} ");
}
println!();`)),
  ],
  challenges: [
    fnTask('easy', 'What do we see?', {
      prompt: 'Write the method `text(&self) -> String` for `State`: `waiting`, `on the way to 3`, or `open for 2 s`.',
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nenum State {\n    Waiting,\n    Moving { to: i32 },\n    Open { seconds: i32 },\n}',
      write: 'impl State {\n    fn text(&self) -> String {\n        match self {\n            State::Waiting => "waiting".to_string(),\n            State::Moving { to } => format!("on the way to {to}"),\n            State::Open { seconds } => format!("open for {seconds} s"),\n        }\n    }\n}',
      main: 'for state in [State::Waiting, State::Moving { to: 3 }, State::Open { seconds: 2 }] {\n    println!("{}", state.text());\n}',
      hint: 'Three arms, and the data is unpacked in the pattern.',
      shows: 'waiting\non the way to 3\nopen for 2 s',
      calls: [['State::Moving { to: -1 }.text()', '"on the way to -1"']],
    }),
    fnTask('easy', 'One floor nearer', {
      prompt: 'Write `nearer(floor: i32, to: i32) -> i32`, which gives the next floor on the way. If it is already there, it stays.',
      write: 'fn nearer(floor: i32, to: i32) -> i32 {\n    floor + (to - floor).signum()\n}',
      main: 'println!("{} {} {}", nearer(1, 5), nearer(5, 1), nearer(3, 3));',
      hint: 'Three cases with `if`. Or `(to - floor).signum()`, which gives -1, 0 or 1.',
      shows: '2 4 3',
      calls: [['nearer(0, -2)', -1], ['nearer(-2, 0)', -1]],
    }),
    fnTask('medium', 'Press the button', {
      prompt: 'Write `call(&mut self, floor: i32) -> bool` for `Elevator`. If it is moving, it doesn\'t listen (`false`). If it is called to its own floor, the doors open for 3 seconds. Otherwise it starts moving. In both cases, the answer is `true`.',
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nenum State {\n    Waiting,\n    Moving { to: i32 },\n    Open { seconds: i32 },\n}\n\nstruct Elevator {\n    floor: i32,\n    state: State,\n}',
      write: 'impl Elevator {\n    fn call(&mut self, floor: i32) -> bool {\n        if let State::Moving { .. } = self.state {\n            return false;\n        }\n        self.state = if floor == self.floor {\n            State::Open { seconds: 3 }\n        } else {\n            State::Moving { to: floor }\n        };\n        true\n    }\n}',
      main: 'let mut e = Elevator { floor: 0, state: State::Waiting };\nprintln!("{} {:?}", e.call(4), e.state);\nprintln!("{} {:?}", e.call(2), e.state);',
      hint: '`if let State::Moving { .. } = self.state { return false; }`, or `matches!`.',
      shows: 'true Moving { to: 4 }\nfalse Moving { to: 4 }',
      tests: [after('let mut e = Elevator { floor: 2, state: State::Open { seconds: 1 } }', 'e.call(2)', 'e.state == State::Open { seconds: 3 }'), after('let mut e = Elevator { floor: 2, state: State::Open { seconds: 1 } }', 'e.call(0)', 'e.state == State::Moving { to: 0 }')],
    }),
    fnTask('medium', 'One second later', {
      prompt: 'Write `tick(&mut self)`, as in the table: a moving elevator goes one floor nearer, and when it has **arrived** in this second, the doors open for 3 seconds. Open doors count down, and after the last second it waits.',
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nenum State {\n    Waiting,\n    Moving { to: i32 },\n    Open { seconds: i32 },\n}\n\nstruct Elevator {\n    floor: i32,\n    state: State,\n}',
      write: 'impl Elevator {\n    fn tick(&mut self) {\n        match self.state {\n            State::Waiting => {}\n            State::Moving { to } => {\n                self.floor += (to - self.floor).signum();\n                if self.floor == to {\n                    self.state = State::Open { seconds: 3 };\n                }\n            }\n            State::Open { seconds } if seconds > 1 => self.state = State::Open { seconds: seconds - 1 },\n            State::Open { .. } => self.state = State::Waiting,\n        }\n    }\n}',
      main: 'let mut e = Elevator { floor: 0, state: State::Moving { to: 2 } };\nfor _ in 0..6 {\n    e.tick();\n    println!("{} {:?}", e.floor, e.state);\n}',
      hint: 'A `match` on `self.state`. As the state is `Copy`, you may set `self.state` inside the arms.',
      shows: '1 Moving { to: 2 }\n2 Open { seconds: 3 }\n2 Open { seconds: 2 }\n2 Open { seconds: 1 }\n2 Waiting\n2 Waiting',
      tests: [after('let mut e = Elevator { floor: 5, state: State::Moving { to: 3 } }', 'e.tick()', 'e.floor == 4 && e.state == State::Moving { to: 3 }')],
    }),
    fnTask('hard', 'How long does it take?', {
      prompt: '`tick` is there. Write `seconds_until_free(&self) -> i32`, which says how many ticks it takes until the elevator is waiting. Don\'t change the elevator: work with a copy.',
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nenum State {\n    Waiting,\n    Moving { to: i32 },\n    Open { seconds: i32 },\n}\n\n#[derive(Clone, Copy)]\nstruct Elevator {\n    floor: i32,\n    state: State,\n}\n\nimpl Elevator {\n    fn tick(&mut self) {\n        match self.state {\n            State::Waiting => {}\n            State::Moving { to } => {\n                self.floor += (to - self.floor).signum();\n                if self.floor == to {\n                    self.state = State::Open { seconds: 3 };\n                }\n            }\n            State::Open { seconds } if seconds > 1 => self.state = State::Open { seconds: seconds - 1 },\n            State::Open { .. } => self.state = State::Waiting,\n        }\n    }\n}',
      write: 'impl Elevator {\n    fn seconds_until_free(&self) -> i32 {\n        let mut copy = *self;\n        let mut seconds = 0;\n        while copy.state != State::Waiting {\n            copy.tick();\n            seconds += 1;\n        }\n        seconds\n    }\n}',
      main: 'let e = Elevator { floor: 1, state: State::Moving { to: 6 } };\nprintln!("{} (still at {})", e.seconds_until_free(), e.floor);',
      hint: 'A type may have several `impl` blocks. `let mut copy = *self;` makes a copy, and then you let it run.',
      shows: '8 (still at 1)',
      calls: [['Elevator { floor: 1, state: State::Waiting }.seconds_until_free()', 0], ['Elevator { floor: 1, state: State::Open { seconds: 2 } }.seconds_until_free()', 2]],
    }),
    fnTask('expert', 'The whole ride', {
      prompt: 'Now several people press buttons, and the elevator remembers up to 5 floors, in the order in which they were called. Each line of the input is `call 4` or `wait 3` (that many seconds). For each second, show the floor and the state, such as `1 moving to 4`, `4 open` or `4 waiting`.\n\nIf it is waiting at the **beginning** of a second and there is a call, it takes the oldest one first (own floor: the doors open for 2 seconds, otherwise it moves), and then the second passes. The doors stay open for 2 seconds. When the list is full, show `list full`.',
      headers: ['std::io'],
      write: '#[derive(Clone, Copy, PartialEq)]\nenum State {\n    Waiting,\n    Moving { to: i32 },\n    Open { seconds: i32 },\n}\n\nstruct Elevator {\n    floor: i32,\n    state: State,\n    calls: [Option<i32>; 5],\n}\n\nimpl Elevator {\n    fn new() -> Self {\n        Self { floor: 0, state: State::Waiting, calls: [None; 5] }\n    }\n\n    fn call(&mut self, floor: i32) -> bool {\n        for place in &mut self.calls {\n            if place.is_none() {\n                *place = Some(floor);\n                return true;\n            }\n        }\n        false\n    }\n\n    fn next_call(&mut self) -> Option<i32> {\n        let first = self.calls[0].take();\n        self.calls.rotate_left(1);\n        first\n    }\n\n    fn tick(&mut self) {\n        if self.state == State::Waiting {\n            if let Some(to) = self.next_call() {\n                self.state = if to == self.floor { State::Open { seconds: 3 } } else { State::Moving { to } };\n            }\n        }\n        self.state = match self.state {\n            State::Waiting => State::Waiting,\n            State::Moving { to } => {\n                self.floor += (to - self.floor).signum();\n                if self.floor == to { State::Open { seconds: 2 } } else { State::Moving { to } }\n            }\n            State::Open { seconds: 1 } => State::Waiting,\n            State::Open { seconds } => State::Open { seconds: seconds - 1 },\n        };\n    }\n\n    fn text(&self) -> String {\n        match self.state {\n            State::Waiting => format!("{} waiting", self.floor),\n            State::Moving { to } => format!("{} moving to {to}", self.floor),\n            State::Open { .. } => format!("{} open", self.floor),\n        }\n    }\n}',
      main: 'let mut e = Elevator::new();\nfor line in io::stdin().lines() {\n    let line = line.unwrap();\n    let (command, number) = line.split_once(\' \').unwrap();\n    let number: i32 = number.parse().unwrap();\n    if command == "call" {\n        if !e.call(number) {\n            println!("list full");\n        }\n        continue;\n    }\n    for _ in 0..number {\n        e.tick();\n        println!("{}", e.text());\n    }\n}',
      hint: 'Keep the calls in `[Option<i32>; 5]`. The oldest one is at the front: `self.calls[0].take()`, and then `self.calls.rotate_left(1)` moves all others one place forward. A call to its own floor must show `open` for 2 seconds, too, and so begins with one second more, because one passes at once.',
      input: 'call 2\ncall 1\nwait 7\n',
      shows: '1 moving to 2\n2 open\n2 open\n2 waiting\n1 open\n1 open\n1 waiting',
      again: [{ input: 'call 0\nwait 4\n', shows: '0 open\n0 open\n0 waiting\n0 waiting' }, { input: 'call 1\ncall 2\ncall 3\ncall 4\ncall 5\ncall 6\nwait 1\n', shows: 'list full\n1 open' }],
    }),
  ],
  questions: [
    mc('Why is the goal inside `Moving { to }`, and not a field of the elevator?', ['There is a goal only while it moves', 'Fields can\'t be numbers', 'It saves typing', 'It must be private'], 0, 'So there can\'t be an old goal lying around while it waits.'),
    mc('What is a state machine?', ['Something that is always in exactly one of several states', 'A computer of the government', 'A loop without an end', 'A list of numbers'], 0, 'And clear rules say how it gets from one to the next.'),
    mc('What does `(to - floor).signum()` give for floor 5 and goal 2?', ['-1', '1', '0', '-3'], 0, 'Only the direction, and not how far it is.', gives('-1', 'let (to, floor): (i32, i32) = (2, 5);\nprintln!("{}", (to - floor).signum());')),
    mc('Why can "moving with open doors" never happen here?', ['It is impossible to write such a state', 'An if prevents it', 'The elevator is too slow', 'It can happen'], 0, 'What can\'t be written down needn\'t be checked.'),
    mc('What does `[None; 5]` make?', ['An array with five times None', 'An empty array', 'The fifth place of an array', 'None'], 0, 'Every place can hold a call later.', gives('5', 'let a: [Option<i32>; 5] = [None; 5];\nprintln!("{}", a.len());')),
    mc('Why does `seconds_until_free` work with a copy?', ['The real elevator must not move because of a question', 'Copies are faster', 'tick needs two elevators', 'It is a mistake'], 0, 'With `&self`, it couldn\'t change the real one anyway.'),
  ],
})
