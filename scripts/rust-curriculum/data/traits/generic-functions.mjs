// Traits and generics: One function for many types. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'generic_functions',
  title: 'One function for many types',
  paragraphs: [
    'Imagine that you need the first two values of a list swapped, once for numbers and once for texts. Would you write it twice? No. You write it once, with a **placeholder** for the type:',
    fnExample(rust`fn swapped<T>(pair: (T, T)) -> (T, T) {
    (pair.1, pair.0)
}`, rust`println!("{:?}", swapped((1, 2)));
println!("{:?}", swapped(("a", "b")));`),
    'The `<T>` behind the name says: "`T` stands for some type". In the first call, `T` is `i32`, in the second `&str`. Rust finds that out itself. Functions like this are called **generic**.',
    'Inside, you know nothing about `T`. So you can only do what works for **every** type: take it and hand it on. If you want to compare it, show it or copy it, you must ask for the ability:',
    fnExample(rust`fn largest<T: PartialOrd + Copy>(list: &[T]) -> Option<T> {
    let mut best = *list.first()?;
    for &x in list {
        if x > best {
            best = x;
        }
    }
    Some(best)
}`, rust`println!("{:?}", largest(&[3, 9, 4]));
println!("{:?}", largest(&[2.5, 1.5]));
println!("{:?}", largest(&['c', 'x', 'a']));`),
    '| You need | Ask for |\n| --- | --- |\n| `==` | `PartialEq` |\n| `<`, `>` | `PartialOrd` |\n| sort, `max`, `min` | `Ord` |\n| a copy just by `=` | `Copy` |\n| `clone()` | `Clone` |\n| `{}` / `{:?}` | `Display` / `Debug` |\n| the empty value | `Default` |',
    'With many conditions, `where` is easier to read: `fn f<T>(x: T) where T: Display + Clone { … }`.',
    'Is it slow? No. When compiling, Rust makes a version of its own for each type that you use. So it is as fast as if you had written it by hand.',
  ],
  sandboxCode: fnProgram(rust`fn repeat<T: Clone>(x: T, times: usize) -> Vec<T> {
    let mut list = Vec::new();
    for _ in 0..times {
        list.push(x.clone());
    }
    list
}`, rust`println!("{:?}", repeat("ha", 3));
println!("{:?}", repeat(7, 2));
println!("{:?}", repeat(vec![1, 2], 2));`),
  sandboxSnippets: [
    snippet('Too little known', fnProgram(rust`// Shows an error: not every type can be compared with >.
fn larger<T>(a: T, b: T) -> T {
    if a > b { a } else { b }
}`, 'println!("{}", larger(1, 2));')),
    snippet('Two types', fnProgram(rust`fn pair_up<A, B>(a: A, b: B) -> (B, A) {
    (b, a)
}`, 'println!("{:?}", pair_up(1, "one"));')),
  ],
  readMore: BOOK('ch10-01-syntax', 'The Rust Book: Generic Data Types'),
  challenges: [
    fnTask('easy', 'The last one', {
      prompt: 'Write `last<T>(list: &[T]) -> Option<&T>`, which gives a reference to the last value of any list. Don\'t use the finished `last()`.',
      write: 'fn last<T>(list: &[T]) -> Option<&T> {\n    let place = list.len().checked_sub(1)?;\n    Some(&list[place])\n}',
      main: 'println!("{:?} {:?}", last(&[1, 2, 3]), last(&["a"]));',
      hint: 'The body is the same as for numbers. `list.get(list.len().wrapping_sub(1))` works, too.',
      shows: 'Some(3) Some("a")',
      calls: [['last::<i32>(&[])', 'None'], ["last(&['x', 'y'])", "Some(&'y')"]],
      tests: [['Works without last()', avoids('.last()')]],
    }),
    fnTask('easy', 'How often?', {
      prompt: 'Write `count<T: PartialEq>(list: &[T], wanted: &T) -> usize`, which counts how often a value is in a list.',
      write: 'fn count<T: PartialEq>(list: &[T], wanted: &T) -> usize {\n    let mut n = 0;\n    for x in list {\n        if x == wanted {\n            n += 1;\n        }\n    }\n    n\n}',
      main: 'println!("{} {}", count(&[1, 2, 1], &1), count(&["a", "b"], &"c"));',
      hint: 'For `==`, `PartialEq` is needed. It is in the first line already.',
      shows: '2 0',
      calls: [['count(&[true, true], &true)', 2], ['count(&[], &5)', 0]],
    }),
    fnTask('easy', 'What is missing?', {
      prompt: 'This function doesn\'t compile, because `T` isn\'t able to do something. Add the condition, so that it shows `9 b`.',
      starter: fnProgram('fn larger<T>(a: T, b: T) -> T {\n    if a > b { a } else { b }\n}', 'println!("{} {}", larger(4, 9), larger("a", "b"));'),
      answer: fnProgram('fn larger<T: PartialOrd>(a: T, b: T) -> T {\n    if a > b { a } else { b }\n}', 'println!("{} {}", larger(4, 9), larger("a", "b"));'),
      hint: 'The `>` belongs to `PartialOrd`: `<T: PartialOrd>`.',
      shows: '9 b',
      calls: [['larger(2.5_f64, 1.5)', 2.5], ["larger('x', 'y')", "'y'"]],
    }),
    fnTask('medium', 'The smallest and the largest', {
      prompt: 'Write `range<T>(list: &[T]) -> Option<(T, T)>`, which gives the smallest and the largest value. Which two abilities does `T` need?',
      write: 'fn range<T: PartialOrd + Copy>(list: &[T]) -> Option<(T, T)> {\n    let first = *list.first()?;\n    let (mut low, mut high) = (first, first);\n    for &x in list {\n        if x < low {\n            low = x;\n        }\n        if x > high {\n            high = x;\n        }\n    }\n    Some((low, high))\n}',
      main: 'println!("{:?} {:?}", range(&[5, 2, 9]), range(&[1.5, 0.5]));',
      hint: '`PartialOrd` for `<`, and `Copy` to take a value out of the slice.',
      shows: 'Some((2, 9)) Some((0.5, 1.5))',
      calls: [['range::<i32>(&[])', 'None'], ["range(&['q', 'c'])", "Some(('c', 'q'))"], ['range(&[7])', 'Some((7, 7))']],
    }),
    fnTask('medium', 'No doubles, for all', {
      prompt: 'Write `unique<T>(list: Vec<T>) -> Vec<T>`, which keeps each value only once, in the order in which they first appear. Only `PartialEq` may be needed, so no `clone`.',
      write: 'fn unique<T: PartialEq>(list: Vec<T>) -> Vec<T> {\n    let mut result = Vec::new();\n    for x in list {\n        if !result.contains(&x) {\n            result.push(x);\n        }\n    }\n    result\n}',
      main: 'println!("{:?} {:?}", unique(vec![3, 1, 3]), unique(vec!["b", "a", "b"]));',
      hint: 'The function owns the list. So `for x in list` gives you each value itself, and it can move into the new one.',
      shows: '[3, 1] ["b", "a"]',
      calls: [['unique(vec![1.5, 1.5])', 'vec![1.5]'], ['unique(Vec::<i32>::new()).len()', 0]],
      tests: [['Without a copy', matches('^(?![\\s\\S]*(Clone|Copy|clone\\())')]],
    }),
    fnTask('medium', 'Two placeholders', {
      prompt: 'Write `zip_up<A, B>(a: Vec<A>, b: Vec<B>) -> Vec<(A, B)>`, which makes pairs out of two lists. It stops at the end of the shorter one. Don\'t use `zip`.',
      write: 'fn zip_up<A, B>(a: Vec<A>, b: Vec<B>) -> Vec<(A, B)> {\n    let mut result = Vec::new();\n    let mut b = b.into_iter();\n    for x in a {\n        match b.next() {\n            Some(y) => result.push((x, y)),\n            None => break,\n        }\n    }\n    result\n}',
      main: 'println!("{:?}", zip_up(vec![1, 2, 3], vec!["one", "two"]));',
      hint: '`let mut b = b.into_iter();`, and in the loop over `a`, `b.next()` gives the partner as an `Option`.',
      shows: '[(1, "one"), (2, "two")]',
      calls: [["zip_up(vec!['a'], vec![1, 2])", "vec![('a', 1)]"], ['zip_up(Vec::<i32>::new(), vec![1]).len()', 0]],
      tests: [['Works without zip', avoids('.zip(')]],
    }),
    fnTask('hard', 'Group them', {
      prompt: 'Write `group<K, V>(pairs: Vec<(K, V)>) -> BTreeMap<K, Vec<V>>`, which collects all values that belong to the same key. The keys of a `BTreeMap` need `Ord`.',
      headers: ['std::collections::BTreeMap'],
      write: 'fn group<K: Ord, V>(pairs: Vec<(K, V)>) -> BTreeMap<K, Vec<V>> {\n    let mut groups = BTreeMap::new();\n    for (key, value) in pairs {\n        groups.entry(key).or_insert_with(Vec::new).push(value);\n    }\n    groups\n}',
      main: 'println!("{:?}", group(vec![("b", 1), ("a", 2), ("b", 3)]));\nprintln!("{:?}", group(vec![(true, \'x\')]));',
      hint: '`groups.entry(key).or_default().push(value);`. Only the key needs an ability.',
      shows: '{"a": [2], "b": [1, 3]}\n{true: [\'x\']}',
      calls: [['group::<i32, i32>(vec![]).len()', 0], ['group(vec![(1, 1.5), (1, 2.5)])[&1].len()', 2]],
    }),
    fnTask('hard', 'Sort anything', {
      prompt: 'Write `sort<T: PartialOrd>(list: &mut [T])`, which sorts any list, without the finished `sort`. Insertion sort: take each value and swap it to the left, as long as its left neighbour is larger. It must work for a list of `String`, too, which can\'t be copied.',
      write: 'fn sort<T: PartialOrd>(list: &mut [T]) {\n    for i in 1..list.len() {\n        let mut place = i;\n        while place > 0 && list[place - 1] > list[place] {\n            list.swap(place - 1, place);\n            place -= 1;\n        }\n    }\n}',
      main: 'let mut names = vec!["Mia".to_string(), "Ana".to_string(), "Ben".to_string()];\nsort(&mut names);\nlet mut numbers = [3.5, -1.0, 2.0];\nsort(&mut numbers);\nprintln!("{names:?} {numbers:?}");',
      hint: '`list.swap(a, b)` works for every type, because nothing is copied.',
      shows: '["Ana", "Ben", "Mia"] [-1.0, 2.0, 3.5]',
      tests: [after('let mut l = [3, 1, 2, 1]', 'sort(&mut l)', 'l == [1, 1, 2, 3]'), after('let mut l: [i32; 0] = []', 'sort(&mut l)', 'l.is_empty()'), ['Works without sort', avoids('.sort')]],
    }),
    fnTask('expert', 'Read any type', {
      prompt: '`parse` works for every type with the trait `FromStr`. Write `read_all<T: FromStr>(text: &str) -> Result<Vec<T>, String>`, which reads all words as a `T`. The first one that doesn\'t fit gives `cannot read x`. `main` chooses the type with `read_all::<i32>(…)`. And `sum_all<T>(list: &[T]) -> T` for everything that has `Copy`, `Default` and `Add<Output = T>`.',
      headers: ['std::ops::Add', 'std::str::FromStr'],
      write: 'fn read_all<T: FromStr>(text: &str) -> Result<Vec<T>, String> {\n    let mut result = Vec::new();\n    for word in text.split_whitespace() {\n        match word.parse() {\n            Ok(value) => result.push(value),\n            Err(_) => return Err(format!("cannot read {word}")),\n        }\n    }\n    Ok(result)\n}\n\nfn sum_all<T: Copy + Default + Add<Output = T>>(list: &[T]) -> T {\n    let mut sum = T::default();\n    for &x in list {\n        sum = sum + x;\n    }\n    sum\n}',
      main: 'println!("{:?}", read_all::<i32>("1 2 3"));\nprintln!("{:?}", read_all::<f64>("1 2.5"));\nprintln!("{:?}", read_all::<bool>("true maybe"));\nprintln!("{} {}", sum_all(&[1, 2, 3]), sum_all(&[0.5, 1.0]));',
      hint: '`T::default()` is the empty value, so 0 for numbers. With `Add`, only `a + b` works, and `+=` doesn\'t.',
      shows: 'Ok([1, 2, 3])\nOk([1.0, 2.5])\nErr("cannot read maybe")\n6 1.5',
      calls: [["read_all::<char>(\"a b\")", "Ok(vec!['a', 'b'])"], ['read_all::<u8>("300")', 'Err("cannot read 300".to_string())'], ['sum_all::<i32>(&[])', 0]],
    }),
    fnTask('expert', 'Search in halves, for all', {
      prompt: 'Write `insert_place<T: PartialOrd>(sorted: &[T], x: &T) -> usize`, which finds the place where `x` belongs in a sorted list, **behind** all equal ones, by halving. Then `merge<T: PartialOrd>(a: Vec<T>, b: Vec<T>) -> Vec<T>`, which puts all values of `b` into `a` with it. Without `clone`, `sort` and `binary_search`.',
      write: 'fn insert_place<T: PartialOrd>(sorted: &[T], x: &T) -> usize {\n    let (mut low, mut high) = (0, sorted.len());\n    while low < high {\n        let middle = low + (high - low) / 2;\n        if sorted[middle] <= *x {\n            low = middle + 1;\n        } else {\n            high = middle;\n        }\n    }\n    low\n}\n\nfn merge<T: PartialOrd>(mut a: Vec<T>, b: Vec<T>) -> Vec<T> {\n    for x in b {\n        let place = insert_place(&a, &x);\n        a.insert(place, x);\n    }\n    a\n}',
      main: 'println!("{} {} {}", insert_place(&[1, 3, 3, 5], &3), insert_place(&[1, 3], &0), insert_place(&["a"], &"b"));\nprintln!("{:?}", merge(vec![1, 4, 9], vec![7, 0, 4]));',
      hint: 'If the middle one is not larger than `x`, `x` belongs further to the right. At the end, `low` is the place.',
      shows: '3 0 1\n[0, 1, 4, 4, 7, 9]',
      calls: [['insert_place(&[], &5)', 0], ['merge(vec!["b".to_string()], vec!["a".to_string()])', 'vec!["a".to_string(), "b".to_string()]'], ['merge(vec![1.5], vec![]).len()', 1]],
      tests: [['Without clone, sort and binary_search', matches('^(?![\\s\\S]*(clone\\(|\\.sort|binary_search|partition_point))')]],
    }),
  ],
  questions: [
    mc('What does the `T` in `fn first<T>(list: &[T])` stand for?', ['Any type', 'A trait', 'The type Text', 'true'], 0, 'Rust finds out which one with each call.'),
    mc('What can you do with a value of type `T`, if there is no condition?', ['Only move it on', 'Compare it', 'Show it', 'Add it'], 0, 'Nothing is known about it.', fnFails('E0277', 'fn f<T>(x: T) {\n    println!("{x}");\n}', 'f(1);')),
    mc('Which ability do you need for `a > b`?', ['PartialOrd', 'PartialEq', 'Display', 'Copy'], 0, '`<T: PartialOrd>`', fnFails('E0369', 'fn f<T>(a: T, b: T) -> bool {\n    a > b\n}', 'f(1, 2);')),
    mc('Are generic functions slower?', ['No, Rust makes a version for each type', 'Yes, much slower', 'Only for numbers', 'Only the first time'], 0, 'That happens when compiling.'),
    mc('What does `T::default()` give for `i32`?', ['0', 'None', '1', 'An error'], 0, '`T` needs the ability `Default` for that.', fnGives('0', 'fn f<T: Default>() -> T {\n    T::default()\n}', 'println!("{}", f::<i32>());')),
    mc('What does `read_all::<f64>("1 2")` say with `::<f64>`?', ['T should be f64 here', 'The result is 64', 'Read 64 values', 'Compare with f64'], 0, 'It is needed if Rust can\'t find it out itself.'),
    mc('What is the same as `fn f<T: Display + Clone>(x: T)`?', ['fn f<T>(x: T) where T: Display + Clone', 'fn f(x: Display, Clone)', 'fn f<Display, Clone>(x: T)', 'fn f(x: T)'], 0, 'With many conditions, `where` is easier to read.'),
    mc('What does `swapped(("a", 1))` do for `fn swapped<T>(pair: (T, T))`?', ['It isn\'t compiled: both must be of the same type', 'It gives (1, "a")', 'It panics', 'It gives ("a", 1)'], 0, 'For two types, you need two placeholders.', fnFails('E0308', 'fn swapped<T>(p: (T, T)) -> (T, T) {\n    (p.1, p.0)\n}', 'swapped(("a", 1));')),
    qShort('What do you call functions with a placeholder for a type? One word.', 'generic', 'Between angle brackets stand the placeholders.'),
  ],
})
