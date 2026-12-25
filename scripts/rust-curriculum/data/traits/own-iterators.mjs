// Traits and generics: Your own iterator. Lesson, Try-it snippets, challenges and quiz.
import { avoids, BOOK, fnExample, fnProgram, fnTask, gives, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'own_iterators',
  title: 'Your own iterator',
  paragraphs: [
    'What does `for x in thing` need? Only one trait: `Iterator`. And in it, only one method must be written: `next`. It gives `Some(value)`, or `None` at the end.',
    fnExample(rust`struct Countdown {
    n: u32,
}

impl Iterator for Countdown {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.n == 0 {
            return None;
        }
        self.n -= 1;
        Some(self.n + 1)
    }
}`, rust`for n in (Countdown { n: 3 }) {
    println!("{n}");
}
println!("{}", Countdown { n: 4 }.sum::<u32>());`),
    '`type Item = u32;` says what kind of values come out. The struct remembers where it is. That is why `next` needs `&mut self`.',
    'And now the present: `sum`, `max`, `map`, `filter`, `take`, `zip`, `collect` … more than 70 methods work at once.',
    'An iterator may go on for ever! Values are only worked out when somebody asks for them. With `take(10)` or `take_while(…)`, you stop it.',
    `If your type is a **collection** and not an iterator itself, give it a method \`iter()\`. And with \`IntoIterator\` for \`&YourType\`, \`for x in &thing\` works as well:\n\n${fnExample(rust`struct Team {
    names: Vec<String>,
}

impl<'a> IntoIterator for &'a Team {
    type Item = &'a String;
    type IntoIter = std::slice::Iter<'a, String>;

    fn into_iter(self) -> Self::IntoIter {
        self.names.iter()
    }
}`, rust`let team = Team { names: vec!["Ana".to_string(), "Ben".to_string()] };
for name in &team {
    println!("{name}");
}`)}`,
    'The `\'a` is new. It means: "the names live as long as the team". The next lesson is about that.',
  ],
  sandboxCode: fnProgram(rust`struct Doubling {
    now: u64,
}

impl Iterator for Doubling {
    type Item = u64;

    fn next(&mut self) -> Option<u64> {
        let value = self.now;
        self.now = value.checked_mul(2)?;
        Some(value)
    }
}`, rust`let first: Vec<u64> = Doubling { now: 1 }.take(8).collect();
println!("{first:?}");
println!("{:?}", Doubling { now: 1 }.find(|n| *n > 1000));
println!("{}", Doubling { now: 3 }.count());`),
  sandboxSnippets: [
    snippet('Not iterable', fnProgram(rust`// Shows an error: a Box3 isn't an iterator.
struct Box3(i32, i32, i32);`, 'for n in Box3(1, 2, 3) {\n    println!("{n}");\n}')),
    snippet('By hand', program(rust`let mut it = [10, 20].iter();
println!("{:?}", it.next());
println!("{:?}", it.next());
println!("{:?}", it.next());`)),
  ],
  readMore: BOOK('ch13-02-iterators', 'The Rust Book: Iterators'),
  challenges: [
    fnTask('easy', 'Only even ones', {
      prompt: 'Write an iterator `Evens { next: u32, end: u32 }`, which gives `next`, `next + 2` and so on, as long as the value is smaller than `end`.',
      write: 'struct Evens {\n    next: u32,\n    end: u32,\n}\n\nimpl Iterator for Evens {\n    type Item = u32;\n\n    fn next(&mut self) -> Option<u32> {\n        if self.next >= self.end {\n            return None;\n        }\n        let value = self.next;\n        self.next += 2;\n        Some(value)\n    }\n}',
      main: 'for n in (Evens { next: 2, end: 9 }) {\n    println!("{n}");\n}',
      hint: 'Remember the value, move on by 2, and give back what you remembered. A field and a method may have the same name.',
      shows: '2\n4\n6\n8',
      calls: [['Evens { next: 0, end: 5 }.sum::<u32>()', 6], ['Evens { next: 4, end: 4 }.count()', 0]],
    }),
    fnTask('easy', 'For ever and ever', {
      prompt: 'Write the iterator `Blink { on: bool }`, which gives `true`, `false`, `true` … without an end, beginning with the value of `on`.',
      write: 'struct Blink {\n    on: bool,\n}\n\nimpl Iterator for Blink {\n    type Item = bool;\n\n    fn next(&mut self) -> Option<bool> {\n        let now = self.on;\n        self.on = !now;\n        Some(now)\n    }\n}',
      main: 'println!("{:?}", Blink { on: true }.take(3).collect::<Vec<_>>());',
      hint: 'It always gives `Some`, never `None`.',
      shows: '[true, false, true]',
      calls: [['Blink { on: false }.nth(3)', 'Some(true)'], ['Blink { on: true }.take(5).filter(|b| *b).count()', 3]],
    }),
    fnTask('easy', 'Use the presents', {
      prompt: 'The iterator `Odds` gives 1, 3, 5 … for ever. Write `first(n: usize) -> Vec<u32>`, the first `n` of them, and `sum_below(limit: u32) -> u32`, the sum of all below the limit. Use `take` and `take_while`.',
      above: 'struct Odds(u32);\n\nimpl Iterator for Odds {\n    type Item = u32;\n\n    fn next(&mut self) -> Option<u32> {\n        self.0 += 2;\n        Some(self.0 - 2)\n    }\n}',
      write: 'fn first(n: usize) -> Vec<u32> {\n    Odds(1).take(n).collect()\n}\n\nfn sum_below(limit: u32) -> u32 {\n    Odds(1).take_while(|n| *n < limit).sum()\n}',
      main: 'println!("{:?} {}", first(4), sum_below(10));',
      hint: '`Odds(1).take(n).collect()` and `Odds(1).take_while(|n| *n < limit).sum()`.',
      shows: '[1, 3, 5, 7] 25',
      calls: [['first(0).len()', 0], ['sum_below(1)', 0], ['sum_below(100)', 2500]],
    }),
    fnTask('medium', 'Fibonacci', {
      prompt: 'Write the iterator `Fibonacci` with `new() -> Self`: 0, 1, 1, 2, 3, 5 … as `u32`. It ends when the next number doesn\'t fit into a `u32` any more, and never panics.',
      write: 'struct Fibonacci {\n    now: Option<u32>,\n    next: Option<u32>,\n}\n\nimpl Fibonacci {\n    fn new() -> Self {\n        Self { now: Some(0), next: Some(1) }\n    }\n}\n\nimpl Iterator for Fibonacci {\n    type Item = u32;\n\n    fn next(&mut self) -> Option<u32> {\n        let value = self.now?;\n        let sum = self.next.and_then(|n| n.checked_add(value));\n        self.now = self.next;\n        self.next = sum;\n        Some(value)\n    }\n}',
      main: 'println!("{:?}", Fibonacci::new().take(8).collect::<Vec<_>>());\nprintln!("{:?}", Fibonacci::new().last());',
      hint: 'Keep two numbers, the present one and the next one, both as `Option<u32>`. `checked_add` gives `None` if it gets too large. The largest one that fits is 2971215073.',
      shows: '[0, 1, 1, 2, 3, 5, 8, 13]\nSome(2971215073)',
      calls: [['Fibonacci::new().count()', 48], ['Fibonacci::new().find(|n| *n > 100)', 'Some(144)']],
    }),
    fnTask('medium', 'Digit by digit', {
      prompt: 'Write the iterator `Digits(u32)`, which gives the digits of a number, from the back: 507 gives 7, 0, 5. The number 0 has no digits here. Then `digit_sum(n: u32) -> u32`, which uses it.',
      write: 'struct Digits(u32);\n\nimpl Iterator for Digits {\n    type Item = u32;\n\n    fn next(&mut self) -> Option<u32> {\n        if self.0 == 0 {\n            return None;\n        }\n        let digit = self.0 % 10;\n        self.0 /= 10;\n        Some(digit)\n    }\n}\n\nfn digit_sum(n: u32) -> u32 {\n    Digits(n).sum()\n}',
      main: 'println!("{:?} {}", Digits(507).collect::<Vec<_>>(), digit_sum(2026));',
      hint: 'The last digit is `self.0 % 10`. After that, `self.0 /= 10`.',
      shows: '[7, 0, 5] 10',
      calls: [['Digits(0).count()', 0], ['digit_sum(999)', 27], ['Digits(1000).max()', 'Some(1)']],
    }),
    fnTask('medium', 'A deck in a loop', {
      prompt: '`Playlist` is a collection of songs. Give it `iter(&self) -> impl Iterator<Item = &Song>`, and `long(&self, seconds: u32) -> impl Iterator<Item = &Song>`, which gives only songs that are longer than that. (In the second one, the `filter` needs a `move`.)',
      above: '#[derive(Debug)]\nstruct Song {\n    title: &\'static str,\n    seconds: u32,\n}\n\nstruct Playlist {\n    songs: Vec<Song>,\n}',
      write: 'impl Playlist {\n    fn iter(&self) -> impl Iterator<Item = &Song> {\n        self.songs.iter()\n    }\n\n    fn long(&self, seconds: u32) -> impl Iterator<Item = &Song> {\n        self.songs.iter().filter(move |song| song.seconds > seconds)\n    }\n}',
      main: 'let list = Playlist {\n    songs: vec![Song { title: "Tide", seconds: 200 }, Song { title: "Shell", seconds: 90 }, Song { title: "Reef", seconds: 310 }],\n};\nlet total: u32 = list.iter().map(|song| song.seconds).sum();\nprintln!("{total}");\nfor song in list.long(100) {\n    println!("{}", song.title);\n}',
      hint: '`self.songs.iter().filter(move |song| song.seconds > seconds)`',
      shows: '600\nTide\nReef',
      calls: [['Playlist { songs: vec![] }.iter().count()', 0], ['Playlist { songs: vec![Song { title: "a", seconds: 5 }] }.long(5).count()', 0]],
    }),
    fnTask('hard', 'The famous 3n + 1', {
      prompt: 'If a number is even, halve it. If it is odd, take it three times plus 1. You always get to 1 in the end, but nobody can prove it. Write the iterator `Collatz` with `from(n: u64) -> Self`, which gives all numbers up to and including the 1. Then `longest(limit: u64) -> u64`: the start number from 1 to `limit` with the longest way (with a tie, the smallest). For 0, there are no numbers.',
      write: 'struct Collatz {\n    next: Option<u64>,\n}\n\nimpl Collatz {\n    fn from(n: u64) -> Self {\n        Self { next: if n == 0 { None } else { Some(n) } }\n    }\n}\n\nimpl Iterator for Collatz {\n    type Item = u64;\n\n    fn next(&mut self) -> Option<u64> {\n        let n = self.next?;\n        self.next = match n {\n            1 => None,\n            n if n % 2 == 0 => Some(n / 2),\n            n => Some(3 * n + 1),\n        };\n        Some(n)\n    }\n}\n\nfn longest(limit: u64) -> u64 {\n    let mut best = (0, 0);\n    for n in 1..=limit {\n        let steps = Collatz::from(n).count();\n        if steps > best.1 {\n            best = (n, steps);\n        }\n    }\n    best.0\n}',
      main: 'println!("{:?}", Collatz::from(6).collect::<Vec<_>>());\nprintln!("{} {}", longest(10), longest(100));',
      hint: 'Keep the next number as an `Option<u64>`. After the 1, it is `None`.',
      shows: '[6, 3, 10, 5, 16, 8, 4, 2, 1]\n9 97',
      calls: [['Collatz::from(1).count()', 1], ['Collatz::from(0).count()', 0], ['Collatz::from(27).max()', 'Some(9232)']],
    }),
    fnTask('hard', 'Around another one', {
      prompt: 'An iterator can wrap another one. Write `Pairs<I>` with `new(inner: I) -> Self`, which gives two values at a time as a tuple. If one is left over at the end, it is dropped. It works for every iterator: `impl<I: Iterator> Iterator for Pairs<I>` with `type Item = (I::Item, I::Item);`.',
      write: 'struct Pairs<I> {\n    inner: I,\n}\n\nimpl<I> Pairs<I> {\n    fn new(inner: I) -> Self {\n        Self { inner }\n    }\n}\n\nimpl<I: Iterator> Iterator for Pairs<I> {\n    type Item = (I::Item, I::Item);\n\n    fn next(&mut self) -> Option<Self::Item> {\n        let first = self.inner.next()?;\n        let second = self.inner.next()?;\n        Some((first, second))\n    }\n}',
      main: 'println!("{:?}", Pairs::new(1..=5).collect::<Vec<_>>());\nfor (a, b) in Pairs::new("Tina".chars()) {\n    println!("{a}-{b}");\n}',
      hint: 'In `next`, ask the inner one twice, each time with a `?`.',
      shows: '[(1, 2), (3, 4)]\nT-i\nn-a',
      calls: [['Pairs::new([7].iter()).count()', 0], ['Pairs::new(0..100).map(|(a, b)| b - a).sum::<i32>()', 50]],
    }),
    fnTask('expert', 'All prime numbers', {
      prompt: 'Write the iterator `Primes` with `new() -> Self`, which gives 2, 3, 5, 7 … for ever, and remembers the ones it has found. For a new number, only primes up to its root must be tried. Then `factors(n: u32) -> Vec<u32>`, which takes a number apart with it: 60 is 2, 2, 3, 5. For 0 and 1, the list is empty.',
      write: 'struct Primes {\n    found: Vec<u32>,\n}\n\nimpl Primes {\n    fn new() -> Self {\n        Self { found: Vec::new() }\n    }\n}\n\nimpl Iterator for Primes {\n    type Item = u32;\n\n    fn next(&mut self) -> Option<u32> {\n        let mut n = self.found.last().map_or(2, |last| last + 1);\n        while self.found.iter().take_while(|p| **p * **p <= n).any(|p| n % p == 0) {\n            n += 1;\n        }\n        self.found.push(n);\n        Some(n)\n    }\n}\n\nfn factors(n: u32) -> Vec<u32> {\n    let mut rest = n;\n    let mut result = Vec::new();\n    if n < 2 {\n        return result;\n    }\n    for p in Primes::new() {\n        while rest % p == 0 {\n            result.push(p);\n            rest /= p;\n        }\n        if rest == 1 {\n            break;\n        }\n        if p * p > rest {\n            result.push(rest);\n            break;\n        }\n    }\n    result\n}',
      main: 'println!("{:?}", Primes::new().take(8).collect::<Vec<_>>());\nprintln!("{:?} {:?} {:?}", factors(60), factors(97), factors(1));',
      hint: 'Look for the next number that can\'t be divided by any prime found, as long as `p * p <= n`. When taking a number apart, you can stop when `p * p` is larger than the rest: then the rest is a prime itself.',
      shows: '[2, 3, 5, 7, 11, 13, 17, 19]\n[2, 2, 3, 5] [97] []',
      calls: [['Primes::new().nth(99)', 'Some(541)'], ['factors(0).len()', 0], ['factors(1024).len()', 10], ['factors(2 * 10007)', 'vec![2, 10007]']],
    }),
    fnTask('expert', 'A method for all iterators', {
      prompt: 'With a trait of your own, you can give a new method to **every** iterator. Write `trait Every: Iterator + Sized` with `every(self, n: usize) -> EveryNth<Self>`, and `impl<I: Iterator> Every for I {}`. The struct `EveryNth` gives the first value, and then always the `n`-th after it: `(0..10).every(3)` gives 0, 3, 6, 9. An `n` of 0 counts as 1.',
      write: 'struct EveryNth<I> {\n    inner: I,\n    n: usize,\n    first: bool,\n}\n\nimpl<I: Iterator> Iterator for EveryNth<I> {\n    type Item = I::Item;\n\n    fn next(&mut self) -> Option<I::Item> {\n        if self.first {\n            self.first = false;\n            return self.inner.next();\n        }\n        self.inner.nth(self.n - 1)\n    }\n}\n\ntrait Every: Iterator + Sized {\n    fn every(self, n: usize) -> EveryNth<Self> {\n        EveryNth { inner: self, n: n.max(1), first: true }\n    }\n}\n\nimpl<I: Iterator> Every for I {}',
      main: 'println!("{:?}", (0..10).every(3).collect::<Vec<_>>());\nprintln!("{}", "h-e-l-l-o".chars().every(2).collect::<String>());\nprintln!("{}", (1..=100).filter(|n| n % 2 == 0).every(10).count());',
      hint: '`inner.nth(k)` skips `k` values and gives the next one. So for "every third", it is `nth(2)`. Only the very first value comes with `next()`.',
      shows: '[0, 3, 6, 9]\nhello\n5',
      calls: [['(0..3).every(1).count()', 3], ['(0..3).every(0).count()', 3], ['(0..3).every(99).count()', 1], ['(0..0).every(2).count()', 0]],
      tests: [['Doesn\'t use step_by', avoids('step_by')]],
    }),
  ],
  questions: [
    mc('Which method must be written for `Iterator`?', ['next', 'iter', 'for', 'collect'], 0, 'All others come as a present.'),
    mc('What does `next` give when there is nothing left?', ['None', '0', 'It panics', 'Some(0)'], 0, 'Then the `for` loop ends.'),
    mc('Why does `next` need `&mut self`?', ['The iterator must remember how far it is', 'It is faster', 'To change the values', 'It doesn\'t'], 0, 'With each call, it moves on a bit.'),
    mc('What does `type Item = char;` say?', ['The iterator gives values of type char', 'The struct has a field char', 'It has one value', 'It reads characters from the keyboard'], 0, '`next` gives an `Option<char>` then.'),
    mc('May an iterator go on for ever?', ['Yes, values are only worked out when needed', 'No, Rust forbids it', 'Only with numbers', 'Yes, but then the program always hangs'], 0, 'With `take(5)`, you get only five.', gives('10', 'println!("{}", (0..).take(5).sum::<i32>());')),
    mc('What does `(1..).take_while(|n| n * n < 20).count()` give?', ['4', '20', '5', 'It never ends'], 0, '1, 2, 3 and 4.', gives('4', 'println!("{}", (1..).take_while(|n| n * n < 20).count());')),
    mc('What do you give to a collection so that people can walk through it?', ['A method iter()', 'A method for()', 'A public Vec', 'Nothing'], 0, 'For `for x in &thing`, `IntoIterator` for the reference is added.'),
    mc('What does `let value = self.inner.next()?;` do at the end of the inner one?', ['It leaves next with None', 'It panics', 'It begins again', 'It gives 0'], 0, 'So the outer one ends together with the inner one.'),
    qShort('In `impl Iterator for X`, which line says that texts of type `String` come out? Write it whole.', 'type Item = String;', 'Then `next` gives an `Option<String>`.'),
  ],
})
