// Capstone projects: A computer of your own. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, code, fnProgram, fnTask, isTrue, makeTopic, mc, output, program, qShort, rust, snippet } from '../_builders.mjs'

const OP = rust`#[derive(Debug, Clone, Copy, PartialEq)]
enum Op {
    Push(i64),
    Add,
    Sub,
    Mul,
    Div,
    Load(usize),
    Store(usize),
    Jump(usize),
    JumpZero(usize),
    Print,
}`
const DISPLAY = rust`impl fmt::Display for Op {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            Op::Push(n) => write!(f, "push {n}"),
            Op::Add => write!(f, "add"),
            Op::Sub => write!(f, "sub"),
            Op::Mul => write!(f, "mul"),
            Op::Div => write!(f, "div"),
            Op::Load(place) => write!(f, "load {place}"),
            Op::Store(place) => write!(f, "store {place}"),
            Op::Jump(to) => write!(f, "jump {to}"),
            Op::JumpZero(to) => write!(f, "jumpzero {to}"),
            Op::Print => write!(f, "print"),
        }
    }
}`
const READ = rust`fn read_op(line: &str) -> Option<Op> {
    let words: Vec<&str> = line.split_whitespace().collect();
    Some(match words[..] {
        ["push", n] => Op::Push(n.parse().ok()?),
        ["add"] => Op::Add,
        ["sub"] => Op::Sub,
        ["mul"] => Op::Mul,
        ["div"] => Op::Div,
        ["load", place] => Op::Load(place.parse().ok()?),
        ["store", place] => Op::Store(place.parse().ok()?),
        ["jump", to] => Op::Jump(to.parse().ok()?),
        ["jumpzero", to] => Op::JumpZero(to.parse().ok()?),
        ["print"] => Op::Print,
        _ => return None,
    })
}`
const MACHINE = rust`#[derive(Debug, Default)]
struct Machine {
    stack: Vec<i64>,
    memory: [i64; 16],
    output: Vec<String>,
    /// The number of the next instruction
    at: usize,
}`
const POP = rust`impl Machine {
    fn pop(&mut self) -> Result<i64, String> {
        self.stack.pop().ok_or("the stack is empty".to_string())
    }
}`
const CALC = rust`impl Machine {
    fn calculate(&mut self, op: Op) -> Result<(), String> {
        let b = self.pop()?;
        let a = self.pop()?;
        let result = match op {
            Op::Add => a.checked_add(b),
            Op::Sub => a.checked_sub(b),
            Op::Mul => a.checked_mul(b),
            Op::Div if b == 0 => return Err("division by 0".to_string()),
            Op::Div => a.checked_div(b),
            _ => return Err(format!("{op:?} can't calculate")),
        };
        self.stack.push(result.ok_or("the number is too large")?);
        Ok(())
    }
}`
const STEP = rust`impl Machine {
    fn step(&mut self, op: Op) -> Result<(), String> {
        self.at += 1;
        match op {
            Op::Push(n) => self.stack.push(n),
            Op::Load(place) => self.stack.push(*self.memory.get(place).ok_or(format!("no memory at {place}"))?),
            Op::Store(place) => {
                let value = self.pop()?;
                *self.memory.get_mut(place).ok_or(format!("no memory at {place}"))? = value;
            }
            Op::Jump(to) => self.at = to,
            Op::JumpZero(to) => {
                if self.pop()? == 0 {
                    self.at = to;
                }
            }
            Op::Print => {
                let value = self.pop()?;
                self.output.push(value.to_string());
            }
            Op::Add | Op::Sub | Op::Mul | Op::Div => self.calculate(op)?,
        }
        Ok(())
    }
}`
const RUN = rust`impl Machine {
    fn run(&mut self, program: &[Op], limit: u32) -> Result<(), String> {
        for _ in 0..limit {
            let Some(op) = program.get(self.at) else {
                return Ok(());
            };
            let at = self.at;
            self.step(*op).map_err(|reason| format!("instruction {at}: {reason}"))?;
        }
        if self.at < program.len() { Err("it takes too long".to_string()) } else { Ok(()) }
    }
}`
const ASSEMBLE = rust`fn assemble(text: &str) -> Result<Vec<Op>, String> {
    let lines: Vec<&str> = text.lines().map(|line| line.split(';').next().unwrap_or("").trim()).collect();
    let mut labels = HashMap::new();
    let mut count = 0;
    for line in &lines {
        match line.strip_suffix(':') {
            Some(label) => _ = labels.insert(label, count),
            None if line.is_empty() => {}
            None => count += 1,
        }
    }
    let mut program = Vec::new();
    for (i, line) in lines.iter().enumerate() {
        if line.is_empty() || line.ends_with(':') {
            continue;
        }
        let op = match line.split_once(' ') {
            Some((word @ ("jump" | "jumpzero"), label)) => {
                let to = *labels.get(label.trim()).ok_or(format!("line {}: no label {}", i + 1, label.trim()))?;
                if word == "jump" { Op::Jump(to) } else { Op::JumpZero(to) }
            }
            _ => read_op(line).ok_or(format!("line {}: what is {line}?", i + 1))?,
        };
        program.push(op);
    }
    Ok(program)
}`
const COMPILE = rust`fn variable(name: &str) -> Option<usize> {
    match name.as_bytes() {
        [letter @ b'a'..=b'p'] => Some((letter - b'a') as usize),
        _ => None,
    }
}

fn op_of(sign: &str) -> Option<(Op, u8)> {
    match sign {
        "+" => Some((Op::Add, 1)),
        "-" => Some((Op::Sub, 1)),
        "*" => Some((Op::Mul, 2)),
        "/" => Some((Op::Div, 2)),
        _ => None,
    }
}

fn compile(text: &str) -> Result<Vec<Op>, String> {
    let (mut program, mut waiting) = (Vec::new(), Vec::<&str>::new());
    let mut value_next = true;
    for word in text.split_whitespace() {
        let wrong = Err(format!("{word} doesn't fit here"));
        if let Some((_, rank)) = op_of(word) {
            if value_next {
                return wrong;
            }
            while let Some((op, _)) = waiting.last().and_then(|sign| op_of(sign)).filter(|(_, other)| *other >= rank) {
                program.push(op);
                waiting.pop();
            }
            waiting.push(word);
            value_next = true;
        } else if word == ")" {
            if value_next {
                return wrong;
            }
            while let Some(sign) = waiting.pop_if(|sign| *sign != "(") {
                program.extend(op_of(sign).map(|(op, _)| op));
            }
            if waiting.pop().is_none() {
                return wrong;
            }
        } else if !value_next {
            return wrong;
        } else if word == "(" {
            waiting.push(word);
        } else {
            let value = word.parse().ok().map(Op::Push).or(variable(word).map(Op::Load));
            program.push(value.ok_or(format!("what is {word}?"))?);
            value_next = false;
        }
    }
    if value_next {
        return Err("a value is missing".to_string());
    }
    while let Some(sign) = waiting.pop() {
        let (op, _) = op_of(sign).ok_or(") is missing")?;
        program.push(op);
    }
    Ok(program)
}`
const join = (...parts) => parts.join('\n\n')

export default makeTopic({
  id: 'capstone_computer',
  title: 'A computer of your own',
  paragraphs: [
    'How does a computer work, deep down? It carries out tiny instructions, one after the other: put a number there, add two, jump to another place. In this project, you build such a computer, as a program. That is called a **virtual machine**. Java, Python and WebAssembly work just like that, and even the Rust in your browser runs in one right now.',
    'Your computer has a **stack** for calculating, a **memory** with 16 places, and an output. These are all of its instructions:',
    '| Instruction | What it does |\n| --- | --- |\n| `push 5` | puts a number on the stack |\n| `add` `sub` `mul` `div` | takes two numbers from it, and puts the result on it |\n| `store 0` | takes a number, and puts it into memory place 0 |\n| `load 0` | puts a copy of memory place 0 on the stack |\n| `jump 7` | goes on with instruction 7 |\n| `jumpzero 7` | takes a number, and jumps if it is 0 |\n| `print` | takes a number and shows it |',
    `In Rust, that is an \`enum\`, and some of the instructions carry a number along:\n\n${code(OP)}`,
    'An example: `10 - 4` is `push 10`, `push 4`, `sub`. The number that was pushed first stands on the left. And `2 * (3 + 4)` becomes `push 2`, `push 3`, `push 4`, `add`, `mul`. No brackets are needed!',
    'With `jumpzero`, you get `if` and `while`. You don\'t need more to calculate everything that can be calculated.',
    'You begin with single instructions, write programs in the language of your machine, and in the end a **compiler**: it translates a small language with `while` into instructions.',
    'A program of others must never bring your machine to a fall. An empty stack, a wrong place in memory, dividing by 0, an endless loop: for each of these there is an `Err`, and no panic.',
  ],
  sandboxCode: fnProgram(join(OP, MACHINE, POP, CALC, STEP, RUN), rust`// Counts from 3 down to 1. Instructions are counted from 0.
let program = [
    Op::Push(3),
    Op::Store(0),
    Op::Load(0), // 2: the loop begins here
    Op::JumpZero(10),
    Op::Load(0),
    Op::Print,
    Op::Load(0),
    Op::Push(1),
    Op::Sub,
    Op::Jump(1),
];
let mut machine = Machine::default();
println!("{:?}", machine.run(&program, 1000));
println!("{}", machine.output.join(" "));`),
  sandboxSnippets: [
    snippet('The size of an instruction', fnProgram(OP, 'println!("{} bytes for each", size_of::<Op>());')),
    snippet('Patterns for words', program(rust`for line in ["push 5", "add", "push", "jump up"] {
    let words: Vec<&str> = line.split_whitespace().collect();
    match words[..] {
        ["push", n] => println!("push the number {n}"),
        [word] => println!("just {word}"),
        _ => println!("something else"),
    }
}`)),
  ],
  readMore: BOOK('ch06-02-match', 'The Rust Book: match'),
  challenges: [
    fnTask('easy', 'From the stack', {
      prompt: 'Write the method `pop(&mut self) -> Result<i64, String>`, which takes the uppermost number from the stack. If there is none, the mistake is `the stack is empty`.',
      above: MACHINE,
      write: POP,
      main: 'let mut machine = Machine { stack: vec![4, 7], ..Default::default() };\nprintln!("{:?} {:?} {:?}", machine.pop(), machine.pop(), machine.pop());',
      hint: '`self.stack.pop()` gives an `Option`. `ok_or(…)` makes a `Result` out of it.',
      shows: 'Ok(7) Ok(4) Err("the stack is empty")',
      calls: [['Machine::default().pop().is_err()', true]],
    }),
    fnTask('easy', 'Show an instruction', {
      prompt: 'Write `Display` for `Op`, so that each instruction looks like in the table of the lesson: `push 5`, `add`, `load 0`, `jumpzero 7`.',
      headers: ['std::fmt'],
      above: OP,
      write: DISPLAY,
      main: 'for op in [Op::Push(-5), Op::Add, Op::Load(3), Op::JumpZero(7), Op::Print] {\n    println!("{op}");\n}',
      hint: 'One arm for each instruction: `Op::Push(n) => write!(f, "push {n}")`.',
      shows: 'push -5\nadd\nload 3\njumpzero 7\nprint',
      calls: [['Op::Store(1).to_string()', '"store 1"'], ['Op::Jump(0).to_string()', '"jump 0"'], ['[Op::Sub, Op::Mul, Op::Div].map(|op| op.to_string())', '["sub", "mul", "div"]']],
    }),
    fnTask('easy', 'Read an instruction', {
      prompt: 'Write `read_op(line: &str) -> Option<Op>`, the way back. Spaces around and several in between don\'t matter. Whatever isn\'t an instruction gives `None`: also `push`, `push x`, `add 1` and `load -1`.',
      above: OP,
      write: READ,
      main: 'for line in ["push -5", " load   3 ", "add", "push", "dance"] {\n    println!("{:?}", read_op(line));\n}',
      hint: 'Collect the words in a `Vec<&str>`. Then `match words[..] { ["push", n] => …, ["add"] => …`. In an arm, `n.parse().ok()?` leaves the function with `None` if it isn\'t a number.',
      shows: 'Some(Push(-5))\nSome(Load(3))\nSome(Add)\nNone\nNone',
      calls: [['read_op("add 1")', 'None'], ['read_op("push x")', 'None'], ['read_op("load -1")', 'None'], ['read_op("")', 'None'], ['read_op("jumpzero 12")', 'Some(Op::JumpZero(12))'], ['["sub", "mul", "div", "print", "store 2", "jump 0"].map(read_op)', '[Some(Op::Sub), Some(Op::Mul), Some(Op::Div), Some(Op::Print), Some(Op::Store(2)), Some(Op::Jump(0))]']],
    }),
    fnTask('medium', 'Calculate', {
      prompt: 'Write `calculate(&mut self, op: Op) -> Result<(), String>` for `Add`, `Sub`, `Mul` and `Div`. The upper number is the **right** one: with 10 and then 4 on the stack, `Sub` gives 6. Mistakes are `division by 0`, `the number is too large`, and those of `pop`. For all other instructions, choose a mistake yourself.',
      above: join(OP, MACHINE, POP),
      write: CALC,
      main: 'let mut machine = Machine { stack: vec![3, 10, 4], ..Default::default() };\nprintln!("{:?} {:?}", machine.calculate(Op::Sub), machine.stack);\nprintln!("{:?} {:?}", machine.calculate(Op::Mul), machine.stack);\nprintln!("{:?}", machine.calculate(Op::Add));',
      hint: 'First `let b = self.pop()?;`, and then `a`. The methods `checked_add`, `checked_sub` … give `None` if it gets too large.',
      shows: 'Ok(()) [3, 6]\nOk(()) [18]\nErr("the stack is empty")',
      tests: [
        ['By 0', isTrue('Machine { stack: vec![1, 0], ..Default::default() }.calculate(Op::Div) == Err("division by 0".to_string())')],
        ['Too large', isTrue('Machine { stack: vec![i64::MAX, 1], ..Default::default() }.calculate(Op::Add) == Err("the number is too large".to_string())')],
        ['Too large when dividing', isTrue('Machine { stack: vec![i64::MIN, -1], ..Default::default() }.calculate(Op::Div) == Err("the number is too large".to_string())')],
        after('let mut m = Machine { stack: vec![7, 2], ..Default::default() }', 'm.calculate(Op::Div).unwrap()', 'm.stack == [3]'),
        ['Not for others', isTrue('Machine { stack: vec![7, 2], ..Default::default() }.calculate(Op::Print).is_err()')],
      ],
    }),
    fnTask('medium', 'One step', {
      prompt: 'Write `step(&mut self, op: Op) -> Result<(), String>`, which carries out one instruction. First, `at` goes up by 1. A jump then sets it to its goal. For the four kinds of calculating, use `calculate`. `print` puts the number into `output` as a text. If there is no such place in the memory, it is `no memory at 16`.',
      above: join(OP, MACHINE, POP, CALC),
      write: STEP,
      main: 'let mut machine = Machine::default();\nfor op in [Op::Push(6), Op::Store(2), Op::Load(2), Op::Load(2), Op::Mul, Op::Print] {\n    machine.step(op).unwrap();\n}\nprintln!("{:?} {:?} at {}", machine.output, machine.stack, machine.at);\nprintln!("{:?}", machine.step(Op::Load(16)));',
      hint: '`self.memory.get(place)` and `get_mut(place)` give an `Option`, so a wrong place doesn\'t panic. With `*… = value`, you write into it.',
      shows: '["36"] [] at 6\nErr("no memory at 16")',
      tests: [
        after('let mut m = Machine { stack: vec![0], ..Default::default() }', 'm.step(Op::JumpZero(9)).unwrap()', 'm.at == 9 && m.stack.is_empty()'),
        after('let mut m = Machine { stack: vec![5], ..Default::default() }', 'm.step(Op::JumpZero(9)).unwrap()', 'm.at == 1 && m.stack.is_empty()'),
        after('let mut m = Machine::default()', 'm.step(Op::Jump(0)).unwrap()', 'm.at == 0'),
        ['No such place', isTrue('Machine { stack: vec![5], ..Default::default() }.step(Op::Store(99)).is_err()')],
      ],
    }),
    fnTask('medium', 'The whole program', {
      prompt: 'Write `run(&mut self, program: &[Op], limit: u32) -> Result<(), String>`. As long as there is an instruction with the number `at`, carry it out. If `at` is behind the last one, the program is finished. A mistake gets the number of the instruction in front: `instruction 2: division by 0`. After `limit` steps, if it isn\'t finished, the mistake is `it takes too long`.',
      above: join(OP, MACHINE, POP, CALC, STEP),
      write: RUN,
      main: 'let mut machine = Machine::default();\nlet program = [Op::Push(1), Op::Push(0), Op::Div, Op::Print];\nprintln!("{:?}", machine.run(&program, 100));\nprintln!("{:?}", Machine::default().run(&[Op::Jump(0)], 100));\nlet mut machine = Machine::default();\nprintln!("{:?} {:?}", machine.run(&[Op::Push(5), Op::Print], 2), machine.output);',
      hint: 'A loop `for _ in 0..limit`, and in it `program.get(self.at)`. Remember `at` before the step, for the message.',
      shows: 'Err("instruction 2: division by 0")\nErr("it takes too long")\nOk(()) ["5"]',
      calls: [['Machine::default().run(&[], 0)', 'Ok(())'], ['Machine::default().run(&[Op::Push(1)], 0).is_err()', true], ['Machine::default().run(&[Op::Jump(50)], 5)', 'Ok(())']],
    }),
    fnTask('hard', 'Names for places', {
      prompt: 'Counting instructions is tiring. Write `assemble(text: &str) -> Result<Vec<Op>, String>`, which understands **labels**: a line `loop:` gives the next instruction a name, and `jump loop` and `jumpzero end` go there, also forwards. Empty lines are skipped, and so is everything after a `;`. Mistakes are `line 2: no label up` and `line 3: what is dance?`, with the number of the line from 1 on.',
      headers: ['std::collections::HashMap'],
      above: join(OP, READ),
      write: ASSEMBLE,
      main: 'let text = "push 3 ; a number\\nloop:\\n  jumpzero end\\n  jump loop\\n\\nend:";\nprintln!("{:?}", assemble(text));\nprintln!("{:?}", assemble("add\\njump up"));\nprintln!("{:?}", assemble("; hello\\n\\ndance"));',
      hint: 'Go through the text twice. The first time, note for each label how many instructions stand before it. The second time, translate.',
      shows: 'Ok([Push(3), JumpZero(3), Jump(1)])\nErr("line 2: no label up")\nErr("line 3: what is dance?")',
      calls: [['assemble("")', 'Ok(vec![])'], ['assemble("a:\\nb:\\njump b")', 'Ok(vec![Op::Jump(0)])'], ['assemble("push").is_err()', true], ['assemble("jump   x\\nx:")', 'Ok(vec![Op::Jump(1)])']],
    }),
    fnTask('hard', 'Program your computer', {
      prompt: 'Now you write in the language of your own machine. `factorial() -> &\'static str` gives a program (with labels). At the start, there is a number `n` from 0 to 20 in memory place 0. The program shows `1 * 2 * … * n`: for 5 it is 120, and for 0 it is 1. It may change the memory.',
      headers: ['std::collections::HashMap'],
      above: join(OP, READ, ASSEMBLE, MACHINE, POP, CALC, STEP, RUN, rust`fn result(program: &str, n: i64) -> String {
    let mut machine = Machine::default();
    machine.memory[0] = n;
    match assemble(program).and_then(|program| machine.run(&program, 1000)) {
        Ok(()) => machine.output.join(" "),
        Err(reason) => reason,
    }
}`),
      write: rust`fn factorial() -> &'static str {
    "push 1
    store 1
    loop:
    load 0
    jumpzero end
    load 1
    load 0
    mul
    store 1
    load 0
    push 1
    sub
    store 0
    jump loop
    end:
    load 1
    print"
}`,
      main: 'for n in [0, 1, 5, 10] {\n    println!("{}", result(factorial(), n));\n}',
      hint: 'Place 1 holds the result, and begins with 1. As long as place 0 isn\'t 0: multiply the result by it, and make it smaller by 1.',
      shows: '1\n1\n120\n3628800',
      calls: [['result(factorial(), 20)', '"2432902008176640000"'], ['result(factorial(), 3)', '"6"']],
    }),
    fnTask('expert', 'Translate a formula', {
      prompt: 'Write `compile(text: &str) -> Result<Vec<Op>, String>`, which turns a formula into instructions. All parts are separated by spaces: `2 * ( a + 3 )`. There are whole numbers, `+ - * /`, brackets, and the variables `a` to `p` for the memory places 0 to 15. `*` and `/` come first, and equal ones go from left to right. Mistakes get a text of your choice. An old trick for this ("shunting yard"): values are translated at once. Signs wait in a list. Before a new sign waits there, all waiting ones that are just as strong or stronger go into the program.',
      above: OP,
      write: COMPILE,
      main: 'println!("{:?}", compile("2 * ( a + 3 )"));\nprintln!("{:?}", compile("9 - 4 - p"));\nfor text in ["2 +", "( 1", "1 )", "1 2", "x", ""] {\n    println!("{}", compile(text).is_err());\n}',
      hint: 'Remember whether a value or a sign must come next. An opening bracket waits, too, and stops the others. A closing one brings out everything up to the opening one. At the end, all waiting signs come out from the back.',
      shows: 'Ok([Push(2), Load(0), Push(3), Add, Mul])\nOk([Push(9), Push(4), Sub, Load(15), Sub])\ntrue\ntrue\ntrue\ntrue\ntrue\ntrue',
      calls: [
        ['compile("1 + 2 * 3 - 4")', 'Ok(vec![Op::Push(1), Op::Push(2), Op::Push(3), Op::Mul, Op::Add, Op::Push(4), Op::Sub])'],
        ['compile("-5")', 'Ok(vec![Op::Push(-5)])'],
        ['compile("( ( b ) )")', 'Ok(vec![Op::Load(1)])'],
        ['compile("( )").is_err()', true],
        ['compile("* 2").is_err()', true],
        ['compile("8 / ( 4 / 2 )")', 'Ok(vec![Op::Push(8), Op::Push(4), Op::Push(2), Op::Div, Op::Div])'],
      ],
    }),
    fnTask('expert', 'A language with loops', {
      prompt: 'The crowning: read a program from the input, translate it, and run it on your machine. There are four kinds of lines: `a = b * 2` (a variable from `a` to `p`), `print a + 1`, `while a - 10` … `end`, which repeats as long as the value **isn\'t** 0, and empty ones. Loops can stand inside each other, and spaces in front of a line don\'t matter. First show all outputs, and then, if something went wrong while running, `Error: …`. If the program can\'t be translated, show only `Error in line 2: …`, with the reason from `compile`, `what is this?` for unknown lines, or `end without while`. If an `end` is missing at the end, show `Error: end is missing`. The limit is 100,000 steps.',
      starter: fnProgram(join(OP, MACHINE, POP, CALC, STEP, RUN, COMPILE), 'let text = io::read_to_string(io::stdin()).unwrap();\n// your turn', ['std::io']),
      answer: fnProgram(join(OP, MACHINE, POP, CALC, STEP, RUN, COMPILE, rust`/// Adds the instructions of one line. The open loops: where each begins, and where its exit is.
fn add_line(line: &str, program: &mut Vec<Op>, loops: &mut Vec<(usize, usize)>) -> Result<(), String> {
    if line.is_empty() {
    } else if line == "end" {
        let (begin, exit) = loops.pop().ok_or("end without while")?;
        program.push(Op::Jump(begin));
        program[exit] = Op::JumpZero(program.len());
    } else if let Some(value) = line.strip_prefix("print ") {
        program.extend(compile(value)?);
        program.push(Op::Print);
    } else if let Some(value) = line.strip_prefix("while ") {
        let begin = program.len();
        program.extend(compile(value)?);
        loops.push((begin, program.len()));
        program.push(Op::JumpZero(0)); // The goal is filled in at the end of the loop
    } else {
        let (name, value) = line.split_once(" = ").ok_or("what is this?")?;
        let place = variable(name).ok_or("what is this?")?;
        program.extend(compile(value)?);
        program.push(Op::Store(place));
    }
    Ok(())
}

fn translate(text: &str) -> Result<Vec<Op>, String> {
    let (mut program, mut loops) = (Vec::new(), Vec::new());
    for (i, line) in text.lines().enumerate() {
        add_line(line.trim(), &mut program, &mut loops).map_err(|reason| format!("Error in line {}: {reason}", i + 1))?;
    }
    if loops.is_empty() { Ok(program) } else { Err("Error: end is missing".to_string()) }
}`), rust`let text = io::read_to_string(io::stdin()).unwrap();
match translate(&text) {
    Err(reason) => println!("{reason}"),
    Ok(program) => {
        let mut machine = Machine::default();
        let result = machine.run(&program, 100_000);
        for line in &machine.output {
            println!("{line}");
        }
        if let Err(reason) = result {
            println!("Error: {reason}");
        }
    }
}`, ['std::io']),
      hint: 'A `while` becomes: the condition, `JumpZero` to the exit, the lines inside, and `Jump` back to the condition. When you translate the `while`, you don\'t know the exit yet. So write `JumpZero(0)`, remember its place in a list, and fill in the goal at the `end`.',
      input: 'a = 1\nwhile a - 4\n  b = 3\n  while b\n    print a * 10 + b\n    b = b - 1\n  end\n  a = a + 1\nend\nprint 1 / ( a - 4 )\n',
      shows: '13\n12\n11\n23\n22\n21\n33\n32\n31\nError: instruction 30: division by 0',
      again: [{ input: 'print 5\n\nhello\n', shows: 'Error in line 3: what is this?' }, { input: 'end\n', shows: 'Error in line 1: end without while' }, { input: 'while 1\n', shows: 'Error: end is missing' }, { input: 'print 7\nwhile 1\nend\n', shows: '7\nError: it takes too long' }, { input: 'a = 0\nb = 1\nwhile 90 - b + a / a\nend\n', shows: 'Error: instruction 9: division by 0' }, { input: 'a = 0\nb = 1\nn = 10\nwhile n\nprint a\nc = a + b\na = b\nb = c\nn = n - 1\nend\n', shows: '0\n1\n1\n2\n3\n5\n8\n13\n21\n34' }],
    }),
  ],
  questions: [
    mc('What is a virtual machine?', ['A computer that is itself a program', 'A computer in space', 'A very fast computer', 'A drawing of a computer'], 0, 'Java, Python and WebAssembly work like that.'),
    mc('What is on the stack after `push 2`, `push 3`, `push 4`, `mul`, `add`?', ['14', '20', '24', '9'], 0, '3 * 4 comes first, and then 2 is added.'),
    mc('Why does the machine need no brackets?', ['The order of the instructions says everything', 'It can\'t calculate', 'They are removed by accident', 'It asks the user'], 0, 'What comes first in the program is worked out first.'),
    mc('What is a label?', ['A name for a place in the program', 'A price tag', 'A variable in memory', 'A comment'], 0, 'So you needn\'t count instructions, and can add new ones in between.'),
    mc('Why does `assemble` go through the text twice?', ['A jump can go to a label that comes later', 'To find more mistakes', 'So that it is faster', 'Because of the comments'], 0, 'The first time, it only collects the places of the labels.'),
    mc('Why is there a limit for the steps?', ['A program may contain an endless loop', 'The stack is small', 'Rust demands it', 'So that it is faster'], 0, 'For any program, you can\'t know beforehand whether it will ever end.'),
    mc('What does a compiler do?', ['It translates a program into another language, often into instructions', 'It looks for viruses', 'It runs a program line by line', 'It makes texts shorter'], 0, 'Yours turns formulas and loops into instructions for your machine.'),
    mc('How does a `while` become instructions?', ['Condition, jump out if it is 0, the lines, and jump back', 'All lines are copied 100 times', 'With a special instruction', 'It can\'t be done'], 0, '`if` works in the same way, only without the jump back.'),
    qShort('What does your machine show for `push 10`, `push 4`, `sub`, `print`?', '6', 'What was pushed first stands on the left.'),
  ],
})
