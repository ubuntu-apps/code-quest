// Closures, iterators and tests: Tests that prove it. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fnExample, fnProgram, fnTask, makeTopic, matches, mc, panics, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'testing',
  title: 'Tests that prove it',
  paragraphs: [
    'How do you know that your function is right? And still right after you have changed it next week? With **tests**: small functions that call your code and check the result.',
    'In Rust, they are built in. In a real project, it looks like this:',
    '```rust\nfn double(n: i32) -> i32 {\n    n * 2\n}\n\n#[cfg(test)]\nmod tests {\n    use super::*;\n\n    #[test]\n    fn doubles_a_number() {\n        assert_eq!(double(4), 8);\n    }\n\n    #[test]\n    fn keeps_zero() {\n        assert_eq!(double(0), 0);\n    }\n}\n```',
    'With `cargo test`, all functions marked `#[test]` are run, and you see which ones passed. A test has passed if it doesn\'t panic. `#[cfg(test)]` says: only compile this for tests. And `use super::*;` brings in everything from outside.',
    'You know `assert!`, `assert_eq!` and `assert_ne!` from quest 3. A text at the end helps with searching: `assert_eq!(f(2), 4, "with two");`.',
    'Here in the browser, there is no `cargo test`. So we call the checks ourselves. But the thinking is the same, and that is what matters.',
    '**What makes a good test?** It has a name that says what is right. It checks one thing. And it **fails if the code is wrong**. That sounds simple, but many tests can\'t fail at all.',
    `In this lesson, you turn the tables: you get right **and** broken functions, and your checks have to tell them apart.\n\n${fnExample(rust`fn double_works(double: fn(i32) -> i32) -> bool {
    double(0) == 0 && double(4) == 8 && double(-3) == -6
}`, rust`println!("{}", double_works(|n| n * 2));
println!("{}", double_works(|n| n + n.abs()));
println!("{}", double_works(|n| n * n));`)}`,
    'The second one is only wrong with negative numbers. Without the third check, nobody would have noticed.',
  ],
  sandboxCode: fnProgram(rust`fn larger(a: i32, b: i32) -> i32 {
    if a > b { a } else { b }
}

fn takes_the_larger_one() {
    assert_eq!(larger(3, 5), 5);
    assert_eq!(larger(5, 3), 5);
}

fn works_with_negative_numbers() {
    assert_eq!(larger(-3, -5), -3);
}`, rust`takes_the_larger_one();
works_with_negative_numbers();
println!("2 tests passed");`),
  sandboxSnippets: [
    snippet('A test that finds something', fnProgram(rust`// Shows an error when it runs: the test has found the mistake.
fn is_even(n: i32) -> bool {
    n % 2 != 1
}

fn knows_odd_negative_numbers() {
    assert!(!is_even(-3), "-3 is odd");
}`, 'knows_odd_negative_numbers();')),
    snippet('As in a real project', fnProgram(rust`fn double(n: i32) -> i32 {
    n * 2
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn doubles_a_number() {
        assert_eq!(double(4), 8);
    }
}`, 'println!("The tests are only compiled for cargo test. {}", double(2));')),
  ],
  readMore: BOOK('ch11-01-writing-tests', 'The Rust Book: How to Write Tests'),
  challenges: [
    fnTask('easy', 'Is it really the absolute value?', {
      prompt: 'Write `abs_works(f: fn(i32) -> i32) -> bool`, which gives `true` only if `f` gives the absolute value: `f(5)` is 5, and `f(-5)` is 5, too. Which third value is worth a check?',
      write: 'fn abs_works(f: fn(i32) -> i32) -> bool {\n    f(5) == 5 && f(-5) == 5 && f(0) == 0\n}',
      main: 'println!("{} {}", abs_works(i32::abs), abs_works(|n| n));',
      hint: 'Three calls, joined with `&&`: positive, negative and 0.',
      shows: 'true false',
      calls: [['abs_works(|n| if n < 0 { -n } else { n })', true], ['abs_works(|n| -n)', false], ['abs_works(|n| if n < 0 { -n } else if n == 0 { 1 } else { n })', false], ['abs_works(|_| 5)', false]],
    }),
    fnTask('easy', 'Repair the function', {
      prompt: 'The tests are right, but the function isn\'t. Read which one fails, and repair `leap_year`: every 4th year, but not the hundreds, except every 400th.',
      starter: fnProgram('fn leap_year(year: u32) -> bool {\n    year % 4 == 0\n}\n\nfn normal_years() {\n    assert!(leap_year(2024), "2024 is one");\n    assert!(!leap_year(2025), "2025 is none");\n}\n\nfn hundreds() {\n    assert!(!leap_year(1900), "1900 was none");\n    assert!(leap_year(2000), "2000 was one");\n}', 'normal_years();\nhundreds();\nprintln!("all tests passed");'),
      answer: fnProgram('fn leap_year(year: u32) -> bool {\n    year % 4 == 0 && year % 100 != 0 || year % 400 == 0\n}\n\nfn normal_years() {\n    assert!(leap_year(2024), "2024 is one");\n    assert!(!leap_year(2025), "2025 is none");\n}\n\nfn hundreds() {\n    assert!(!leap_year(1900), "1900 was none");\n    assert!(leap_year(2000), "2000 was one");\n}', 'normal_years();\nhundreds();\nprintln!("all tests passed");'),
      hint: '`year % 4 == 0 && year % 100 != 0 || year % 400 == 0`',
      shows: 'all tests passed',
      calls: [['leap_year(2100)', false], ['leap_year(2400)', true], ['leap_year(1996)', true], ['leap_year(1999)', false]],
      typedOk: true,
    }),
    fnTask('easy', 'A test with a message', {
      prompt: 'Write the test `shouts()`, which checks with `assert_eq!` that `shout("hi")` is `HI!`, and that `shout("")` is `!`. If something is wrong, it panics.',
      above: 'fn shout(text: &str) -> String {\n    format!("{}!", text.to_uppercase())\n}',
      write: 'fn shouts() {\n    assert_eq!(shout("hi"), "HI!");\n    assert_eq!(shout(""), "!", "with an empty text");\n}',
      main: 'shouts();\nprintln!("passed");',
      hint: '`assert_eq!(shout("hi"), "HI!");` You can compare a `String` with a `&str`.',
      shows: 'passed',
      again: { swap: [['println!("passed")', 'println!("fine")']], shows: 'fine' },
      tests: [['Two checks', matches('(assert_eq!\\s*\\(\\s*shout[\\s\\S]*){2}')]],
    }),
    fnTask('medium', 'Find all broken ones', {
      prompt: 'Write `max_works(f: fn(&[i32]) -> Option<i32>) -> bool` for a function that should give the largest number of a list. Think of: an empty list, only negative numbers, and the largest one at the beginning, in the middle and at the end.',
      write: 'fn max_works(f: fn(&[i32]) -> Option<i32>) -> bool {\n    f(&[]) == None\n        && f(&[7]) == Some(7)\n        && f(&[-5, -2, -9]) == Some(-2)\n        && f(&[9, 1, 2]) == Some(9)\n        && f(&[1, 2, 9]) == Some(9)\n}',
      main: 'println!("{}", max_works(|list| list.iter().max().copied()));\nprintln!("{}", max_works(|list| list.last().copied()));',
      hint: 'One call for each case, all joined with `&&`. Many broken versions begin with 0 as the best one, and so fail with negative numbers.',
      shows: 'true\nfalse',
      calls: [
        ['max_works(|l| l.first().copied())', false],
        ['max_works(|l| Some(l.iter().fold(0, |a, b| a.max(*b))))', false],
        ['max_works(|l| if l.is_empty() { None } else { Some(l.iter().fold(0, |a, b| a.max(*b))) })', false],
        ['max_works(|l| l.iter().skip(1).max().copied())', false],
        ['max_works(|l| l.iter().take(l.len().saturating_sub(1)).max().copied())', false],
      ],
    }),
    fnTask('medium', 'A table of cases', {
      prompt: 'Many similar checks belong in a table. Write `failures(f: fn(i32) -> String) -> Vec<String>`, which checks Fizz Buzz: 1 gives `1`, 3 `Fizz`, 5 `Buzz`, 15 `FizzBuzz`, 30 `FizzBuzz` and 98 `98`. For each wrong one, give `3: wanted Fizz, got 3`.',
      write: 'fn failures(f: fn(i32) -> String) -> Vec<String> {\n    let cases = [(1, "1"), (3, "Fizz"), (5, "Buzz"), (15, "FizzBuzz"), (30, "FizzBuzz"), (98, "98")];\n    let mut problems = Vec::new();\n    for (n, wanted) in cases {\n        let got = f(n);\n        if got != wanted {\n            problems.push(format!("{n}: wanted {wanted}, got {got}"));\n        }\n    }\n    problems\n}',
      main: 'let broken = |n: i32| if n % 3 == 0 { "Fizz".to_string() } else if n % 5 == 0 { "Buzz".to_string() } else { n.to_string() };\nprintln!("{}", failures(broken).join("\\n"));',
      hint: 'A list of pairs `(1, "1"), (3, "Fizz") …`, and a loop over it.',
      shows: '15: wanted FizzBuzz, got Fizz\n30: wanted FizzBuzz, got Fizz',
      calls: [['failures(|n| match (n % 3, n % 5) { (0, 0) => "FizzBuzz".into(), (0, _) => "Fizz".into(), (_, 0) => "Buzz".into(), _ => n.to_string() }).len()', 0], ['failures(|_| "1".to_string()).len()', 5], ['failures(|n| n.to_string())[0]', '"3: wanted Fizz, got 3"']],
    }),
    fnTask('medium', 'First the test, then the code', {
      prompt: 'Here, the tests are there first, and tell you what `slug` should do. Write it, so that they all pass. That is called "test-driven".',
      write: "fn slug(title: &str) -> String {\n    let clean: String = title.to_lowercase().chars().map(|c| if c.is_ascii_alphanumeric() { c } else { ' ' }).collect();\n    clean.split_whitespace().collect::<Vec<_>>().join(\"-\")\n}",
      above: '// makes the last part of a web address out of a title',
      main: 'assert_eq!(slug("Hello World"), "hello-world");\nassert_eq!(slug("Rust 2024!"), "rust-2024", "signs go away");\nassert_eq!(slug("  a   b "), "a-b", "only one line between words");\nassert_eq!(slug("C++ & Rust"), "c-rust", "signs separate words");\nassert_eq!(slug("?!"), "", "nothing is left");\nprintln!("{}", slug("5 tips: how-to"));',
      hint: 'Turn everything that isn\'t a letter or a digit into a space. Then `split_whitespace()` and `join("-")`.',
      shows: '5-tips-how-to',
      calls: [['slug("")', '""'], ['slug("a.b")', '"a-b"'], ['slug("--X--")', '"x"']],
    }),
    fnTask('hard', 'Test for a panic', {
      prompt: 'Some code **should** panic. In a real project, you write `#[should_panic]`. Here, `std::panic::catch_unwind` doesn\'t work, so it is better to write functions that can be tested. Split `Account::pay_out`: write `check(balance: i32, amount: i32) -> Result<(), &\'static str>` with all rules (`amount must be positive`, `not enough money`), and let `pay_out` stop with `expect` if `check` fails.',
      above: 'struct Account {\n    balance: i32,\n}',
      write: 'fn check(balance: i32, amount: i32) -> Result<(), &\'static str> {\n    if amount <= 0 {\n        Err("amount must be positive")\n    } else if amount > balance {\n        Err("not enough money")\n    } else {\n        Ok(())\n    }\n}\n\nimpl Account {\n    fn pay_out(&mut self, amount: i32) {\n        check(self.balance, amount).expect("pay_out is not allowed");\n        self.balance -= amount;\n    }\n}',
      main: 'println!("{:?} {:?} {:?}", check(10, 5), check(10, 0), check(10, 11));\nlet mut account = Account { balance: 10 };\naccount.pay_out(10);\nprintln!("{}", account.balance);',
      hint: '`check(self.balance, amount).expect("pay_out is not allowed");`',
      shows: 'Ok(()) Err("amount must be positive") Err("not enough money")\n0',
      calls: [['check(5, 5)', 'Ok(())'], ['check(0, -1)', 'Err("amount must be positive")']],
      tests: [panics('Account { balance: 1 }.pay_out(2)'), panics('Account { balance: 1 }.pay_out(-1)')],
    }),
    fnTask('hard', 'Without a clock', {
      prompt: 'This function is hard to test, because it depends on the time and on chance. Make it testable: write `greeting(hour: u32, pick: impl Fn(usize) -> usize) -> String`. Before 12 it is `Good morning`, before 18 `Good afternoon`, and otherwise `Good evening`. Then comes `, ` and one of the names `captain`, `sailor`, `crab`: `pick(3)` says which. If `pick` gives too large a number, take the last one.',
      write: 'fn greeting(hour: u32, pick: impl Fn(usize) -> usize) -> String {\n    let names = ["captain", "sailor", "crab"];\n    let name = names[pick(names.len()).min(names.len() - 1)];\n    let time = match hour {\n        0..12 => "morning",\n        12..18 => "afternoon",\n        _ => "evening",\n    };\n    format!("Good {time}, {name}")\n}',
      main: 'println!("{}", greeting(8, |_| 0));\nprintln!("{}", greeting(12, |n| n - 1));\nprintln!("{}", greeting(18, |_| 1));',
      hint: 'What is uncertain (time, chance, files) comes in from outside. In a test, you then pass something fixed.',
      shows: 'Good morning, captain\nGood afternoon, crab\nGood evening, sailor',
      calls: [['greeting(0, |_| 99)', '"Good morning, crab"'], ['greeting(17, |_| 0)', '"Good afternoon, captain"'], ['greeting(11, |n| if n == 3 { 1 } else { 0 })', '"Good morning, sailor"']],
    }),
    fnTask('expert', 'Is it a sorting function?', {
      prompt: 'Write `sorts(f: fn(&mut Vec<i32>)) -> bool`, which finds broken sorting functions. A result is right if it is in order, **and** if it still has exactly the same values as before. Try it with several lists: empty, sorted, the wrong way round, with doubles, and with negative numbers. For "the same values", compare with a sorted copy.',
      write: 'fn sorts(f: fn(&mut Vec<i32>)) -> bool {\n    let cases = [vec![], vec![1], vec![1, 2, 3], vec![3, 2, 1], vec![2, 1, 2, 1, 2], vec![0, -5, 4, -5, 100, 7]];\n    cases.iter().all(|case| {\n        let mut wanted = case.clone();\n        wanted.sort();\n        let mut got = case.clone();\n        f(&mut got);\n        got == wanted\n    })\n}',
      main: 'println!("{}", sorts(|v| v.sort()));\nprintln!("{}", sorts(|v| v.reverse()));\nprintln!("{}", sorts(|v| v.clear()));',
      hint: 'A list of cases, and for each: a sorted copy as the wanted result, another copy for `f`, and then compare.',
      shows: 'true\nfalse\nfalse',
      calls: [
        ['sorts(|v| { v.sort(); v.dedup() })', false],
        ['sorts(|v| v.sort_by(|a, b| b.cmp(a)))', false],
        ['sorts(|v| v.sort_by_key(|n| n.abs()))', false],
        ['sorts(|_| {})', false],
        ['sorts(|v| for i in 1..v.len() { if v[i - 1] > v[i] { v.swap(i - 1, i) } })', false],
        ['sorts(|v| v.sort_unstable())', true],
      ],
    }),
    fnTask('expert', 'Test runner', {
      prompt: 'Write your own `cargo test`: `run(tests: &[(&str, fn() -> Result<(), String>)], filter: &str) -> String`. Run only tests whose names contain `filter`. For each, there is a line: `test adds ... ok`, or `test divides ... FAILED`. Then, for each failed one, `divides: wanted 2, got 3`, and at the end `1 passed, 1 failed, 0 skipped`. All joined with `\\n`. And the macro-like helper `same<T: PartialEq + Debug>(got: T, wanted: T) -> Result<(), String>`, with the message `wanted 2, got 3`.',
      headers: ['std::fmt::Debug'],
      write: 'fn same<T: PartialEq + Debug>(got: T, wanted: T) -> Result<(), String> {\n    if got == wanted { Ok(()) } else { Err(format!("wanted {wanted:?}, got {got:?}")) }\n}\n\nfn run(tests: &[(&str, fn() -> Result<(), String>)], filter: &str) -> String {\n    let mut lines = Vec::new();\n    let mut failures = Vec::new();\n    let mut passed = 0;\n    let mut skipped = 0;\n    for (name, test) in tests {\n        if !name.contains(filter) {\n            skipped += 1;\n            continue;\n        }\n        match test() {\n            Ok(()) => {\n                passed += 1;\n                lines.push(format!("test {name} ... ok"));\n            }\n            Err(reason) => {\n                lines.push(format!("test {name} ... FAILED"));\n                failures.push(format!("{name}: {reason}"));\n            }\n        }\n    }\n    let failed = failures.len();\n    lines.extend(failures);\n    lines.push(format!("{passed} passed, {failed} failed, {skipped} skipped"));\n    lines.join("\\n")\n}',
      main: 'let tests: &[(&str, fn() -> Result<(), String>)] = &[\n    ("adds", || same(1 + 1, 2)),\n    ("divides", || same(7 / 2, 4)),\n    ("shouts", || same("a".to_uppercase(), "A".to_string())),\n];\nprintln!("{}", run(tests, ""));\nprintln!("{}", run(tests, "shout"));',
      hint: 'Two lists: the lines and the failures. At the end, put the failures behind the lines with `extend`.',
      shows: 'test adds ... ok\ntest divides ... FAILED\ntest shouts ... ok\ndivides: wanted 4, got 3\n2 passed, 1 failed, 0 skipped\ntest shouts ... ok\n1 passed, 0 failed, 2 skipped',
      calls: [['run(&[], "")', '"0 passed, 0 failed, 0 skipped"'], ['same("a", "b")', 'Err("wanted \\"b\\", got \\"a\\"".to_string())']],
    }),
  ],
  questions: [
    mc('When has a Rust test passed?', ['When it doesn\'t panic', 'When it shows "ok"', 'When it gives true', 'When it is fast'], 0, '`assert_eq!` panics if something is wrong.'),
    mc('What stands before a test function?', ['#[test]', '#[derive(Test)]', 'test!', 'pub'], 0, '`cargo test` finds it by that.'),
    mc('What does `#[cfg(test)]` do?', ['The code is only compiled for tests', 'It runs the tests at once', 'It hides mistakes', 'It makes tests faster'], 0, 'So the finished program doesn\'t get larger.'),
    mc('What is `use super::*;` for in the module `tests`?', ['It brings in the functions from outside', 'It makes the tests super fast', 'It imports the standard library', 'It is needed for assert!'], 0, '`super` is the module around it.'),
    mc('A test that can\'t fail is …', ['useless', 'the best test', 'especially safe', 'faster'], 0, 'Break your code on purpose once, and see whether the test notices.'),
    mc('Which list is best for testing a function that finds the largest number?', ['[-5, -2, -9]', '[1, 2, 3]', '[5]', '[1, 1, 1]'], 0, 'It catches everybody who begins with 0 as the best one, or takes the last one.'),
    mc('Why is a function with a clock inside hard to test?', ['It gives something else each time', 'Clocks are slow', 'Rust has no clock', 'It isn\'t'], 0, 'Let the time come in as a parameter.'),
    mc('What does "test-driven" mean?', ['First the test, then the code', 'The code drives the test', 'Tests run all the time', 'Somebody else writes the tests'], 0, 'Then you know exactly when you are finished.'),
    qShort('Which command runs all tests of a project? Write two words.', 'cargo test', 'And with a word behind it, only tests with this word in the name.'),
  ],
})
