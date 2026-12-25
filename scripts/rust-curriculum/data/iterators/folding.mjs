// Closures, iterators and tests: Many values become one. Lesson, Try-it snippets, challenges and quiz.
import { avoids, example, fnTask, gives, makeTopic, matches, mc, program, qShort, rust, snippet, STD, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'folding',
  title: 'Many values become one',
  paragraphs: [
    'At the end of a chain, you often want a single answer: how many, how much, which one, are there any at all? For that, there are finished methods:',
    '| Method | Gives |\n| --- | --- |\n| `count()` | how many |\n| `sum()`, `product()` | everything added or multiplied |\n| `min()`, `max()` | the smallest, the largest, as an `Option` |\n| `min_by_key(…)`, `max_by_key(…)` | the one with the smallest or largest key |\n| `any(…)`, `all(…)` | is it true for one? For all? |\n| `find(…)` | the first that fits, as an `Option` |\n| `position(…)` | its place |',
    example(rust`let words = ["sea", "crab", "octopus"];
println!("{:?}", words.iter().max_by_key(|w| w.len()));
println!("{}", words.iter().any(|w| w.starts_with('c')));
println!("{:?}", words.iter().find(|w| w.contains('t')));
println!("{:?}", words.iter().position(|w| *w == "crab"));
println!("{}", words.iter().map(|w| w.len()).sum::<usize>());`),
    '`any`, `all` and `find` stop as soon as the answer is clear. The rest isn\'t looked at any more.',
    `If nothing finished fits, there is \`fold\`, the most general one. It gets a start value, and a closure that works the next value into the result so far:\n\n${example(rust`let text = ["one", "two", "three"].iter().fold(String::new(), |so_far, word| so_far + word + ".");
println!("{text}");

let largest = [3, 9, 4].iter().fold(0, |best, n| if *n > best { *n } else { best });
println!("{largest}");`)}`,
    'Read it like this: at first `so_far` is empty. Then comes "one", and the result is "one.". It is the next `so_far`, and so on.',
    'If the closure gets long, an ordinary `for` loop is easier to read. Nobody gets a prize for the longest chain.',
    '`try_fold` can stop early with `None` or `Err`: very handy together with `checked_add`.',
  ],
  sandboxCode: program(rust`let numbers = [4, 8, 15, 16, 23, 42];
println!("{}", numbers.iter().sum::<i32>());
println!("{:?} {:?}", numbers.iter().min(), numbers.iter().max());
println!("{}", numbers.iter().all(|n| *n > 0));
println!("{:?}", numbers.iter().find(|n| **n % 5 == 0));
println!("{}", numbers.iter().fold(0, |n, digit| n * 10 + digit % 10));
println!("{:?}", numbers.iter().try_fold(0i32, |sum, n| sum.checked_add(*n)));`),
  sandboxSnippets: [
    snippet('Which type of sum?', program(rust`// Shows an error: sum could give many types.
let total = [1, 2, 3].iter().sum();
println!("{total}");`)),
    snippet('Of nothing at all', program(rust`let empty: [i32; 0] = [];
println!("{:?} {}", empty.iter().max(), empty.iter().sum::<i32>());
println!("{} {}", empty.iter().all(|n| *n > 5), empty.iter().any(|n| *n > 5));`)),
  ],
  readMore: STD('iter/trait.Iterator', 'Rust reference: Iterator'),
  challenges: [
    fnTask('easy', 'All of them even?', {
      prompt: 'Write `all_even(list: &[i32]) -> bool` and `has_zero(list: &[i32]) -> bool`, with `all` and `any`.',
      write: 'fn all_even(list: &[i32]) -> bool {\n    list.iter().all(|n| n % 2 == 0)\n}\n\nfn has_zero(list: &[i32]) -> bool {\n    list.iter().any(|n| *n == 0)\n}',
      main: 'println!("{} {}", all_even(&[2, 4]), all_even(&[2, 3]));\nprintln!("{} {}", has_zero(&[1, 0]), has_zero(&[1]));',
      hint: '`list.iter().all(|n| n % 2 == 0)`',
      shows: 'true false\ntrue false',
      calls: [['all_even(&[])', true], ['has_zero(&[])', false]],
    }),
    fnTask('easy', 'Total length', {
      prompt: 'Write `letters(words: &[&str]) -> usize`, the number of characters of all words together. Use `map` and `sum`.',
      write: 'fn letters(words: &[&str]) -> usize {\n    words.iter().map(|word| word.chars().count()).sum()\n}',
      main: 'println!("{}", letters(&["sea", "crab"]));',
      hint: '`words.iter().map(|word| word.chars().count()).sum()`',
      shows: '7',
      calls: [['letters(&[])', 0], ['letters(&["é", ""])', 1]],
      tests: [['Uses sum', matches('\\.sum(::<\\w+>)?\\(\\)')]],
    }),
    fnTask('easy', 'The first long one', {
      prompt: 'Write `first_long<\'a>(words: &[&\'a str], min: usize) -> Option<&\'a str>`, which gives the first word with at least `min` bytes. Use `find`.',
      write: "fn first_long<'a>(words: &[&'a str], min: usize) -> Option<&'a str> {\n    words.iter().copied().find(|word| word.len() >= min)\n}",
      main: 'println!("{:?} {:?}", first_long(&["sea", "crab", "whale"], 4), first_long(&["sea"], 9));',
      hint: '`words.iter().copied().find(|word| word.len() >= min)`',
      shows: 'Some("crab") None',
      calls: [['first_long(&[], 0)', 'None'], ['first_long(&["", "a"], 0)', 'Some("")']],
    }),
    fnTask('medium', 'The best student', {
      prompt: 'Write `best(results: &[(&str, Vec<u32>)]) -> Option<String>`, the name with the largest sum of points. With a tie, `max_by_key` gives the last one, and that is fine here.',
      write: 'fn best(results: &[(&str, Vec<u32>)]) -> Option<String> {\n    results.iter().max_by_key(|r| r.1.iter().sum::<u32>()).map(|r| r.0.to_string())\n}',
      main: 'println!("{:?}", best(&[("Ana", vec![5, 9]), ("Ben", vec![20]), ("Mia", vec![])]));',
      hint: 'The key is `r.1.iter().sum::<u32>()`. After that, a `map` on the `Option`.',
      shows: 'Some("Ben")',
      calls: [['best(&[])', 'None'], ['best(&[("x", vec![])])', 'Some("x".to_string())'], ['best(&[("a", vec![1]), ("b", vec![1])])', 'Some("b".to_string())']],
    }),
    fnTask('medium', 'From digits to a number', {
      prompt: 'Write `number(digits: &[u32]) -> u32`, which makes 507 out of `[5, 0, 7]`. Use `fold`: the result so far times 10, plus the next digit.',
      write: 'fn number(digits: &[u32]) -> u32 {\n    digits.iter().fold(0, |n, digit| n * 10 + digit)\n}',
      main: 'println!("{} {}", number(&[5, 0, 7]), number(&[0, 0, 1]));',
      hint: '`digits.iter().fold(0, |n, digit| …)`',
      shows: '507 1',
      calls: [['number(&[])', 0], ['number(&[9, 9])', 99]],
      tests: [['Uses fold', uses('.fold(')]],
    }),
    fnTask('medium', 'How high does it get?', {
      prompt: 'A lift moves by `[3, -1, 4, -10]` floors, one after the other, beginning at 0. Write `highest(moves: &[i32]) -> i32`, the highest floor that it reaches (at least 0). Use `fold` with a pair: `(now, best)`.',
      write: 'fn highest(moves: &[i32]) -> i32 {\n    let (_, best) = moves.iter().fold((0, 0), |(now, best), step| {\n        let now = now + step;\n        (now, now.max(best))\n    });\n    best\n}',
      main: 'println!("{}", highest(&[3, -1, 4, -10]));',
      hint: 'The start value is `(0, 0)`. The closure gives a new pair: `(now, best.max(now))`.',
      shows: '6',
      calls: [['highest(&[-1, -2])', 0], ['highest(&[])', 0], ['highest(&[1, 1, -5, 9])', 6]],
      tests: [['Uses fold', uses('.fold(')]],
    }),
    fnTask('hard', 'Count everything', {
      prompt: 'Write `histogram(text: &str) -> BTreeMap<char, usize>`, which counts the letters (small, nothing but letters) with a single `fold` over a map. And `most(text: &str) -> Option<char>`, the most frequent letter, with a tie the first in the alphabet.',
      headers: ['std::cmp::Reverse', 'std::collections::BTreeMap'],
      write: 'fn histogram(text: &str) -> BTreeMap<char, usize> {\n    text.to_lowercase().chars().filter(|c| c.is_alphabetic()).fold(BTreeMap::new(), |mut counts, c| {\n        *counts.entry(c).or_insert(0) += 1;\n        counts\n    })\n}\n\nfn most(text: &str) -> Option<char> {\n    histogram(text).into_iter().max_by_key(|(c, n)| (*n, Reverse(*c))).map(|(c, _)| c)\n}',
      main: 'println!("{:?}", histogram("Abba!"));\nprintln!("{:?} {:?}", most("hello all"), most("..."));',
      hint: 'The closure gets the map as `mut counts`, changes it, and gives it back. For the tie: `max_by_key` with the key `(n, Reverse(c))`.',
      shows: "{'a': 2, 'b': 2}\nSome('l') None",
      calls: [["most(\"ba\")", "Some('a')"], ['histogram("").len()', 0]],
      tests: [['Uses fold', uses('.fold(')]],
    }),
    fnTask('hard', 'Stop in time', {
      prompt: 'Write `total(prices: &[u32]) -> Option<u32>`, the sum, or `None` if it doesn\'t fit into a `u32`, and `first_debt(moves: &[i32]) -> Option<usize>`, the place at which the sum so far is negative for the first time. Use `try_fold` for the first one.',
      write: 'fn total(prices: &[u32]) -> Option<u32> {\n    prices.iter().try_fold(0u32, |sum, price| sum.checked_add(*price))\n}\n\nfn first_debt(moves: &[i32]) -> Option<usize> {\n    let mut balance = 0;\n    moves.iter().position(|step| {\n        balance += step;\n        balance < 0\n    })\n}',
      main: 'println!("{:?} {:?}", total(&[5, 7]), total(&[u32::MAX, 1]));\nprintln!("{:?} {:?}", first_debt(&[5, -3, -3, 9]), first_debt(&[1, -1]));',
      hint: '`try_fold(0u32, |sum, price| sum.checked_add(*price))`. For the second one: `position` with a closure that changes a `balance`.',
      shows: 'Some(12) None\nSome(2) None',
      calls: [['total(&[])', 'Some(0)'], ['first_debt(&[-1])', 'Some(0)'], ['first_debt(&[])', 'None']],
      tests: [['Uses try_fold', uses('try_fold(')]],
    }),
    fnTask('expert', 'All in one go', {
      prompt: 'Write `summary(values: impl Iterator<Item = f64>) -> Option<Summary>` with the fields `count: usize`, `min`, `max`, `mean` and `spread: f64`, the mean squared distance from the average. The iterator can be walked through only **once**, and must not be collected. A trick: keep the count, the sum and the sum of the squares. The spread is the mean of the squares minus the square of the mean.',
      write: '#[derive(Debug, PartialEq)]\nstruct Summary {\n    count: usize,\n    min: f64,\n    max: f64,\n    mean: f64,\n    spread: f64,\n}\n\nfn summary(values: impl Iterator<Item = f64>) -> Option<Summary> {\n    let start = (0, f64::INFINITY, f64::NEG_INFINITY, 0.0, 0.0);\n    let (count, min, max, sum, squares) = values.fold(start, |(count, min, max, sum, squares), x| {\n        (count + 1, x.min(min), x.max(max), sum + x, squares + x * x)\n    });\n    if count == 0 {\n        return None;\n    }\n    let n = count as f64;\n    let mean = sum / n;\n    Some(Summary { count, min, max, mean, spread: squares / n - mean * mean })\n}',
      main: 'println!("{:?}", summary([2.0, 4.0, 4.0, 6.0].into_iter()));\nprintln!("{:?}", summary(std::iter::empty()));',
      hint: 'A `fold` with a tuple of five values. For the smallest one, begin with `f64::INFINITY`, and for the largest with `f64::NEG_INFINITY`.',
      shows: 'Some(Summary { count: 4, min: 2.0, max: 6.0, mean: 4.0, spread: 2.0 })\nNone',
      calls: [['summary([5.0].into_iter()).unwrap().spread', '0.0'], ['summary([-1.0, 1.0].into_iter()).unwrap().min', '-1.0']],
      tests: [['Collects nothing', avoids('collect')]],
    }),
    fnTask('expert', 'Is it written well?', {
      prompt: 'Write `check(text: &str) -> Result<(), usize>`, which checks with `try_fold` whether the brackets `()`, `[]` and `{}` fit together. The start value is an empty stack. The error is the number of the first character (from 0) that doesn\'t fit. If something is still open at the end, it is the length of the text in characters.',
      write: "fn check(text: &str) -> Result<(), usize> {\n    let stack = text.chars().enumerate().try_fold(Vec::new(), |mut stack, (i, sign)| {\n        match sign {\n            '(' => stack.push(')'),\n            '[' => stack.push(']'),\n            '{' => stack.push('}'),\n            ')' | ']' | '}' if stack.pop() != Some(sign) => return Err(i),\n            _ => {}\n        }\n        Ok(stack)\n    })?;\n    if stack.is_empty() { Ok(()) } else { Err(text.chars().count()) }\n}",
      main: 'for text in ["f(a[1]) { }", "(]", "é)", "((x)"] {\n    println!("{:?}", check(text));\n}',
      hint: 'Push the bracket that you **expect** as the closing one. For a closing one, it must be equal to `stack.pop()`. The closure gives `Ok(stack)` or `Err(i)`, and behind the `try_fold` you may write a `?`.',
      shows: 'Ok(())\nErr(1)\nErr(1)\nErr(4)',
      calls: [['check("")', 'Ok(())'], ['check("}")', 'Err(0)'], ['check("([{}])")', 'Ok(())'], ['check("[(])")', 'Err(2)']],
      tests: [['Uses try_fold', uses('try_fold(')]],
    }),
  ],
  questions: [
    mc('What does `[3, 4].iter().fold(10, |a, n| a + n)` give?', ['17', '7', '10', '12'], 0, '10 + 3 + 4', gives('17', 'println!("{}", [3, 4].iter().fold(10, |a, n| a + n));')),
    mc('Why does `max()` give an `Option`?', ['The iterator may be empty', 'There may be two largest ones', 'It may be negative', 'Because of the speed'], 0, 'Then there is no largest one, and it is `None`.'),
    mc('What does `all(…)` give for an empty list?', ['true', 'false', 'None', 'It panics'], 0, 'There is nothing that breaks the rule. `any` gives `false`.', gives('true false', 'let e: [i32; 0] = [];\nprintln!("{} {}", e.iter().all(|n| *n > 5), e.iter().any(|n| *n > 5));')),
    mc('`any` finds a fitting value at the second of a million places. What happens then?', ['It stops at once', 'It goes on to the end', 'It begins again', 'It panics'], 0, 'The answer is clear.'),
    mc('What is the difference between `find` and `position`?', ['find gives the value, position its place', 'find is slower', 'position gives the last one', 'There is none'], 0, 'Both give an `Option`.', gives('Some(8) Some(1)', 'let v = [5, 8];\nprintln!("{:?} {:?}", v.iter().find(|n| **n > 6), v.iter().position(|n| *n > 6));')),
    mc('What does the first parameter of the closure of `fold` hold?', ['The result so far', 'The next value', 'The place', 'The length'], 0, 'The second one is the next value.'),
    mc('When is a `for` loop better than a `fold`?', ['When the closure gets long and hard to read', 'Always', 'Never', 'With numbers'], 0, 'Readable code is worth more than short code.'),
    mc('What does `try_fold` add to `fold`?', ['It can stop early with None or Err', 'It tries several start values', 'It never fails', 'It sorts first'], 0, 'For example if a sum gets too large.', gives('None', 'println!("{:?}", [i32::MAX, 1].iter().try_fold(0i32, |s, n| s.checked_add(*n)));')),
    qShort('Which method says how many values an iterator still gives? Write its name only.', 'count', 'It uses the iterator up.'),
  ],
})
