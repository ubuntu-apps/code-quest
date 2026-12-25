// Closures, iterators and tests side quest (hard): The checking machine. Lesson, Try-it snippets, challenges and quiz.
import { fails, fnExample, fnProgram, fnTask, isTrue, makeProject, mc, rust } from '../_builders.mjs'

export default makeProject('hard', {
  id: 'proj_checker',
  title: 'The checking machine',
  paragraphs: [
    'At the end of this quest, you build a tool for real: a small library that finds mistakes in other people\'s functions, all by itself. Big projects use such tools, for example `proptest`.',
    'It has three parts:',
    '1. **Generators** make random inputs: numbers, lists, texts.\n2. **Rules** are closures that say whether something is right.\n3. **Shrinking** makes a found example as small as possible.',
    `A generator is simply a closure that gets the dice and gives a value. Out of small ones, you can build large ones:\n\n${fnExample(rust`struct Dice(u32);

impl Dice {
    fn next(&mut self, limit: u32) -> u32 {
        self.0 = self.0.wrapping_mul(1_103_515_245).wrapping_add(12_345);
        (self.0 >> 16) % limit
    }
}

fn number(limit: u32) -> impl Fn(&mut Dice) -> u32 {
    move |dice| dice.next(limit)
}

fn pair<A, B>(a: impl Fn(&mut Dice) -> A, b: impl Fn(&mut Dice) -> B) -> impl Fn(&mut Dice) -> (A, B) {
    move |dice| (a(dice), b(dice))
}`, rust`let mut dice = Dice(42);
let place = pair(number(8), number(8));
for _ in 0..3 {
    let (x, y) = place(&mut dice);
    println!("{}", x < 8 && y < 8);
}`)}`,
    'Closures that give closures, traits, generics, iterators: everything comes together here.',
  ],
  sandboxCode: fnProgram(rust`struct Dice(u32);

impl Dice {
    fn next(&mut self, limit: u32) -> u32 {
        self.0 = self.0.wrapping_mul(1_103_515_245).wrapping_add(12_345);
        (self.0 >> 16) % limit
    }
}

// Is this right for every number?
fn is_prime(n: u32) -> bool {
    n > 1 && (2..n).take_while(|d| d * d < n).all(|d| n % d != 0)
}

fn simple(n: u32) -> bool {
    (1..=n).filter(|d| n % d == 0).count() == 2
}`, rust`let mut dice = Dice(3);
let wrong = (0..500).map(|_| dice.next(100)).find(|n| is_prime(*n) != simple(*n));
match wrong {
    Some(n) => println!("They disagree about {n}"),
    None => println!("No difference found"),
}`),
  challenges: [
    fnTask('easy', 'One of these', {
      prompt: 'Write the generator `one_of(values: Vec<char>) -> impl Fn(&mut Dice) -> char`, which gives any of the values: `values[dice.next(length)]`.',
      above: 'struct Dice(u32);\n\nimpl Dice {\n    fn next(&mut self, limit: u32) -> u32 {\n        self.0 = self.0.wrapping_mul(1_103_515_245).wrapping_add(12_345);\n        (self.0 >> 16) % limit\n    }\n}',
      write: 'fn one_of(values: Vec<char>) -> impl Fn(&mut Dice) -> char {\n    move |dice| values[dice.next(values.len() as u32) as usize]\n}',
      main: "let coin = one_of(vec!['H', 'T']);\nlet mut dice = Dice(5);\nlet throws: String = (0..200).map(|_| coin(&mut dice)).collect();\nprintln!(\"{} {}\", throws.contains('H'), throws.contains('T'));\nprintln!(\"{}\", throws.len());",
      hint: '`move |dice| values[dice.next(values.len() as u32) as usize]`',
      shows: 'true true\n200',
      calls: [["one_of(vec!['x'])(&mut Dice(1))", "'x'"]],
      tests: [['Nothing else comes', isTrue("{ let g = one_of(vec!['a', 'b', 'c']); let mut d = Dice(9); (0..300).all(|_| \"abc\".contains(g(&mut d))) }")]],
      typedOk: true,
    }),
    fnTask('easy', 'Is the rule true?', {
      prompt: 'Write `first_wrong<T>(inputs: Vec<T>, rule: impl Fn(&T) -> bool) -> Option<T>`, which gives the first input for which the rule isn\'t true.',
      write: 'fn first_wrong<T>(inputs: Vec<T>, rule: impl Fn(&T) -> bool) -> Option<T> {\n    inputs.into_iter().find(|input| !rule(input))\n}',
      main: 'println!("{:?}", first_wrong(vec![2, 4, 5, 7], |n| n % 2 == 0));\nprintln!("{:?}", first_wrong(vec!["a", "b"], |t| t.len() == 1));',
      hint: '`inputs.into_iter().find(|input| !rule(input))`',
      shows: 'Some(5)\nNone',
      calls: [['first_wrong(Vec::<i32>::new(), |_| false)', 'None'], ['first_wrong(vec![1], |_| false)', 'Some(1)']],
    }),
    fnTask('medium', 'Lists of anything', {
      prompt: 'Write `list_of<T>(item: impl Fn(&mut Dice) -> T, max: u32) -> impl Fn(&mut Dice) -> Vec<T>`: first the length, `next(max + 1)`, and then so many values from `item`. And `mapped<A, B>(make: impl Fn(&mut Dice) -> A, f: impl Fn(A) -> B) -> impl Fn(&mut Dice) -> B`, which changes what a generator gives.',
      above: 'struct Dice(u32);\n\nimpl Dice {\n    fn next(&mut self, limit: u32) -> u32 {\n        self.0 = self.0.wrapping_mul(1_103_515_245).wrapping_add(12_345);\n        (self.0 >> 16) % limit\n    }\n}\n\nfn number(limit: u32) -> impl Fn(&mut Dice) -> u32 {\n    move |dice| dice.next(limit)\n}',
      write: 'fn list_of<T>(item: impl Fn(&mut Dice) -> T, max: u32) -> impl Fn(&mut Dice) -> Vec<T> {\n    move |dice| {\n        let length = dice.next(max + 1);\n        (0..length).map(|_| item(dice)).collect()\n    }\n}\n\nfn mapped<A, B>(make: impl Fn(&mut Dice) -> A, f: impl Fn(A) -> B) -> impl Fn(&mut Dice) -> B {\n    move |dice| f(make(dice))\n}',
      main: 'let mut dice = Dice(1);\nlet even = mapped(number(50), |n| n * 2);\nlet lists = list_of(even, 4);\nlet all: Vec<Vec<u32>> = (0..300).map(|_| lists(&mut dice)).collect();\nprintln!("{}", all.iter().flatten().all(|n| n % 2 == 0 && *n < 100));\nprintln!("{:?} {:?}", all.iter().map(|l| l.len()).min(), all.iter().map(|l| l.len()).max());',
      hint: 'Both give back a `move |dice| …`. `list_of(even, 4)` shows how generators go into each other.',
      shows: 'true\nSome(0) Some(4)',
      calls: [['list_of(number(5), 0)(&mut Dice(1)).len()', 0], ['mapped(|_: &mut Dice| 3, |n| n + 1)(&mut Dice(1))', 4]],
    }),
    fnTask('medium', 'Smaller and smaller', {
      prompt: 'Write the trait `Shrink` with `smaller(&self) -> Vec<Self>` (`where Self: Sized`), which gives simpler suggestions, the simplest first. For `u32`: 0, half of it, and one less, without doubles and without the number itself. So 10 gives `[0, 5, 9]`, 1 gives `[0]`, and 0 gives nothing. For `String`: for each character, the text without it.',
      write: 'trait Shrink {\n    fn smaller(&self) -> Vec<Self>\n    where\n        Self: Sized;\n}\n\nimpl Shrink for u32 {\n    fn smaller(&self) -> Vec<u32> {\n        if *self == 0 {\n            return Vec::new();\n        }\n        let mut list = vec![0, self / 2, self - 1];\n        list.dedup();\n        list\n    }\n}\n\nimpl Shrink for String {\n    fn smaller(&self) -> Vec<String> {\n        let signs: Vec<char> = self.chars().collect();\n        (0..signs.len())\n            .map(|skip| signs.iter().enumerate().filter(|(i, _)| *i != skip).map(|(_, c)| *c).collect())\n            .collect()\n    }\n}',
      main: 'println!("{:?} {:?} {:?}", 10u32.smaller(), 1u32.smaller(), 0u32.smaller());\nprintln!("{:?}", "né!".to_string().smaller());',
      hint: '`dedup()` removes neighbours that are equal, and the three numbers are in order already. For the text, go through all places, and leave out one character each time.',
      shows: '[0, 5, 9] [0] []\n["é!", "n!", "né"]',
      calls: [['2u32.smaller()', 'vec![0, 1]'], ['3u32.smaller()', 'vec![0, 1, 2]'], ['String::new().smaller().len()', 0]],
    }),
    fnTask('hard', 'Down to the core', {
      prompt: 'Write `shrink<T: Shrink>(start: T, fails: impl Fn(&T) -> bool) -> (T, u32)`. As long as one of the simpler suggestions still fails, take the first such one and go on from there. The result is the simplest example, and the number of steps. And `impl Shrink for Vec<u32>`: first all lists with one value less, and then all lists in which one value is replaced by one of its simpler ones.',
      above: 'trait Shrink: Sized {\n    fn smaller(&self) -> Vec<Self>;\n}\n\nimpl Shrink for u32 {\n    fn smaller(&self) -> Vec<u32> {\n        if *self == 0 {\n            return Vec::new();\n        }\n        let mut list = vec![0, self / 2, self - 1];\n        list.dedup();\n        list\n    }\n}',
      write: 'impl Shrink for Vec<u32> {\n    fn smaller(&self) -> Vec<Vec<u32>> {\n        let mut lists = Vec::new();\n        for i in 0..self.len() {\n            let mut shorter = self.clone();\n            shorter.remove(i);\n            lists.push(shorter);\n        }\n        for i in 0..self.len() {\n            for n in self[i].smaller() {\n                let mut simpler = self.clone();\n                simpler[i] = n;\n                lists.push(simpler);\n            }\n        }\n        lists\n    }\n}\n\nfn shrink<T: Shrink>(start: T, fails: impl Fn(&T) -> bool) -> (T, u32) {\n    let mut now = start;\n    let mut steps = 0;\n    while let Some(simpler) = now.smaller().into_iter().find(|value| fails(value)) {\n        now = simpler;\n        steps += 1;\n    }\n    (now, steps)\n}',
      main: 'println!("{:?}", shrink(1000, |n: &u32| *n >= 37).0);\nprintln!("{:?}", shrink(vec![5, 80, 3, 41], |l| l.iter().sum::<u32>() > 50).0);\nprintln!("{:?}", shrink(vec![9, 4, 7], |l| l.windows(2).any(|w| w[0] > w[1])).0);',
      hint: '`while let Some(simpler) = now.smaller().into_iter().find(|value| fails(value)) { … }`',
      shows: '37\n[51]\n[1, 0]',
      calls: [['shrink(0u32, |_| true)', '(0, 0)'], ['shrink(8u32, |n| *n == 8)', '(8, 0)'], ['vec![1u32].smaller()', 'vec![vec![], vec![0]]'], ['shrink(vec![1, 2, 3], |_| true).0.len()', 0]],
    }),
    fnTask('expert', 'The checking machine', {
      prompt: 'Now all together. Write `Checker` with `new() -> Self` (100 tries, start number 1), `tries(self, n: u32) -> Self` and `seed(self, n: u32) -> Self` for the settings, and `check(&self, name: &str, make: impl Fn(&mut Dice) -> Vec<u32>, rule: impl Fn(&[u32]) -> bool) -> String`. It gives `ok sorted: 100 tries`, or `FAILED sum: [51] (from 4 values)`: the smallest example that still fails, and how many values the first one found had. For making it smaller, use the same way as in the last challenge: first leave out values, then make values simpler (0, half, one less).',
      above: 'struct Dice(u32);\n\nimpl Dice {\n    fn next(&mut self, limit: u32) -> u32 {\n        self.0 = self.0.wrapping_mul(1_103_515_245).wrapping_add(12_345);\n        (self.0 >> 16) % limit\n    }\n\n    fn list(&mut self, max: u32, limit: u32) -> Vec<u32> {\n        (0..self.next(max + 1)).map(|_| self.next(limit)).collect()\n    }\n}',
      write: 'struct Checker {\n    tries: u32,\n    seed: u32,\n}\n\nfn simpler(list: &[u32]) -> Vec<Vec<u32>> {\n    let shorter = (0..list.len()).map(|i| [&list[..i], &list[i + 1..]].concat());\n    let smaller = (0..list.len()).filter(|i| list[*i] > 0).flat_map(|i| {\n        [0, list[i] / 2, list[i] - 1].map(|n| {\n            let mut copy = list.to_vec();\n            copy[i] = n;\n            copy\n        })\n    });\n    shorter.chain(smaller).collect()\n}\n\nimpl Checker {\n    fn new() -> Self {\n        Self { tries: 100, seed: 1 }\n    }\n\n    fn tries(self, n: u32) -> Self {\n        Self { tries: n, ..self }\n    }\n\n    fn seed(self, n: u32) -> Self {\n        Self { seed: n, ..self }\n    }\n\n    fn check(&self, name: &str, make: impl Fn(&mut Dice) -> Vec<u32>, rule: impl Fn(&[u32]) -> bool) -> String {\n        let mut dice = Dice(self.seed);\n        let found = (0..self.tries).map(|_| make(&mut dice)).find(|input| !rule(input));\n        let Some(mut example) = found else {\n            return format!("ok {name}: {} tries", self.tries);\n        };\n        let values = example.len();\n        while let Some(next) = simpler(&example).into_iter().find(|input| !rule(input)) {\n            example = next;\n        }\n        format!("FAILED {name}: {example:?} (from {values} values)")\n    }\n}',
      main: 'let checker = Checker::new().tries(200).seed(7);\nlet make = |dice: &mut Dice| dice.list(6, 100);\nprintln!("{}", checker.check("sorted", make, |list| {\n    let mut copy = list.to_vec();\n    copy.sort();\n    copy.windows(2).all(|w| w[0] <= w[1])\n}));\nlet report = checker.check("sum", make, |list| list.iter().sum::<u32>() <= 50);\nprintln!("{}", report.split(" (").next().unwrap());\nprintln!("{}", Checker::new().check("empty", |_| vec![], |list| list.is_empty()));',
      hint: 'The settings give back `Self`, so they can be written as a chain. In `check`: find the first bad input, and then loop as long as a simpler one is still bad.',
      shows: 'ok sorted: 200 tries\nFAILED sum: [51]\nok empty: 100 tries',
      calls: [['Checker::new().check("a", |_| vec![5, 9, 9], |l| l.len() < 2)', '"FAILED a: [0, 0] (from 3 values)"'], ['Checker::new().tries(0).check("b", |_| vec![], |_| false)', '"ok b: 0 tries"'], ['Checker::new().check("c", |_| vec![], |_| false)', '"FAILED c: [] (from 0 values)"'], ['Checker::new().check("d", |_| vec![100], |l| !l.contains(&100))', '"FAILED d: [100] (from 1 values)"']],
    }),
  ],
  questions: [
    mc('What is a generator in this project?', ['A closure that gets the dice and gives an input', 'A list of all inputs', 'A test', 'A person who types'], 0, 'Out of small ones, you can build larger ones.'),
    mc('Why does `[51]` say more than a list with 6 numbers?', ['The reason for the failure is clear at once', 'It is the first one found', 'It is sorted', 'It doesn\'t'], 0, 'The limit must be at 50.'),
    mc('Why does every check begin with the same start number?', ['So that a failure can be repeated', 'It is luckier', 'Dice can\'t do it differently', 'So that it is faster'], 0, 'With `seed`, you can choose another one.'),
    mc('100 tries were fine. Is the function right for sure?', ['No, but a mistake has become less likely', 'Yes', 'Only with 101 tries', 'Only for lists'], 0, 'Tests can show mistakes, but never prove that there are none.'),
    mc('What does `Checker::new().tries(200).seed(7)` need?', ['Each method gives back Self', 'Three checkers', 'A macro', 'unsafe'], 0, 'So the settings can be written one after the other.'),
    mc('What does `Self { tries: n, ..self }` do?', ['It takes over all other fields', 'It copies two checkers', 'It deletes the other fields', 'It makes a range'], 0, 'Only `tries` gets a new value.'),
  ],
})
