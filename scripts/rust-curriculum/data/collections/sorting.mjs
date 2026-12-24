// Collections: Sorting and searching. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, example, fails, fnProgram, fnTask, gives, inMain, makeTopic, mc, program, qShort, rust, snippet, STD } from '../_builders.mjs'

export default makeTopic({
  id: 'sorting',
  title: 'Sorting and searching',
  paragraphs: [
    '`sort()` sorts a vector in place: numbers by size, texts by the alphabet. It must be `mut`:',
    example(rust`let mut numbers = vec![5, 1, 4];
numbers.sort();
println!("{numbers:?}");
numbers.reverse();
println!("{numbers:?}");`),
    `Often you want to sort **by something**: players by points, words by length. \`sort_by_key\` takes a tiny function that says what counts:\n\n${example(rust`let mut words = vec!["sugar", "tea", "milk"];
words.sort_by_key(|word| word.len());
println!("{words:?}");`)}`,
    'From large to small? Wrap it in `Reverse`: `sort_by_key(|p| std::cmp::Reverse(p.points))`. And with a tuple, you sort by two things: `(p.team, p.name)`.',
    'Values that count the same keep their order. Programmers call that a **stable** sort.',
    'Decimal numbers have no complete order, because `f64` knows a value called `NaN`, "not a number". So `sort()` isn\'t allowed for them. Use `sort_by(|a, b| a.total_cmp(b))`.',
    'Capital letters come before all small ones. If that shouldn\'t matter, sort by `w.to_lowercase()`.',
    'In a **sorted** list, `binary_search(&5)` finds a value very quickly. It gives `Ok(place)`, or `Err(place)` with the place where it would belong. `dedup()` removes equal neighbours, so after sorting, all doubles.',
  ],
  sandboxCode: fnProgram(rust`#[derive(Debug)]
struct Player {
    name: &'static str,
    points: i32,
}`, rust`let mut players = vec![
    Player { name: "Ana", points: 72 },
    Player { name: "Ben", points: 90 },
    Player { name: "Mia", points: 81 },
];
players.sort_by_key(|p| std::cmp::Reverse(p.points));
for p in &players {
    println!("{} {}", p.name, p.points);
}`),
  sandboxSnippets: [
    snippet('Decimals', program(rust`// Shows an error: f64 has no complete order.
let mut v = vec![2.5, 1.5];
v.sort();`)),
    snippet('Capital letters first', program(rust`let mut v = vec!["pear", "Zoo", "apple"];
v.sort();
println!("{v:?}");
v.sort_by_key(|w| w.to_lowercase());
println!("{v:?}");`)),
    snippet('Sorted without doubles', program(rust`let mut v = vec![3, 1, 3, 2, 1];
v.sort();
v.dedup();
println!("{v:?}");`)),
  ],
  readMore: STD('primitive.slice', 'Rust reference: slices'),
  challenges: [
    inMain('easy', 'In order', {
      prompt: 'Sort the numbers, and show the list, and then the smallest and the largest: `[1, 4, 5, 9] from 1 to 9`.',
      starter: 'let numbers = vec![5, 9, 1, 4];\n',
      answer: 'let mut numbers = vec![5, 9, 1, 4];\nnumbers.sort();\nprintln!("{numbers:?} from {} to {}", numbers[0], numbers[numbers.len() - 1]);',
      hint: '`let mut`, and then `numbers.sort();`. After that, the smallest one is at place 0.',
      shows: '[1, 4, 5, 9] from 1 to 9',
      again: { swap: [['vec![5, 9, 1, 4]', 'vec![2, -2]']], shows: '[-2, 2] from -2 to 2' },
    }),
    fnTask('easy', 'By length', {
      prompt: 'Write `by_length(words: &mut Vec<&str>)`, which sorts words from short to long.',
      write: 'fn by_length(words: &mut Vec<&str>) {\n    words.sort_by_key(|word| word.chars().count());\n}',
      main: 'let mut words = vec!["sugar", "tea", "milk"];\nby_length(&mut words);\nprintln!("{words:?}");',
      hint: '`words.sort_by_key(|word| word.chars().count());`',
      shows: '["tea", "milk", "sugar"]',
      tests: [after('let mut w = vec!["bb", "a", "aa", ""]', 'by_length(&mut w)', 'w == ["", "a", "bb", "aa"]')],
    }),
    fnTask('easy', 'The best three', {
      prompt: 'Write `top_three(points: &[i32]) -> Vec<i32>`, which gives the three highest results, the best one first. If there are fewer, it gives all of them. The list you get must not change.',
      write: 'fn top_three(points: &[i32]) -> Vec<i32> {\n    let mut sorted = points.to_vec();\n    sorted.sort();\n    sorted.reverse();\n    sorted.truncate(3);\n    sorted\n}',
      main: 'println!("{:?}", top_three(&[40, 90, 72, 55, 90]));',
      hint: '`points.to_vec()` makes a list of your own. Sort it, turn it round, and cut it with `truncate(3)`.',
      shows: '[90, 90, 72]',
      calls: [['top_three(&[1, 2])', 'vec![2, 1]'], ['top_three(&[]).len()', 0]],
    }),
    fnTask('medium', 'The table', {
      prompt: 'Write `rank(teams: &mut Vec<Team>)`, which sorts by points, from high to low. If two are the same, the name decides, by the alphabet.',
      above: '#[derive(Debug)]\nstruct Team {\n    name: String,\n    points: i32,\n}\n\nfn team(name: &str, points: i32) -> Team {\n    Team { name: name.to_string(), points }\n}',
      write: 'fn rank(teams: &mut Vec<Team>) {\n    teams.sort_by_key(|t| (std::cmp::Reverse(t.points), t.name.clone()));\n}',
      main: 'let mut teams = vec![team("Reds", 10), team("Crabs", 14), team("Blues", 10)];\nrank(&mut teams);\nfor t in &teams {\n    println!("{} {}", t.name, t.points);\n}',
      hint: 'Sort by a tuple: `(std::cmp::Reverse(t.points), t.name.clone())`. Or sort twice, first by the name and then by the points, because the sort is stable.',
      shows: 'Crabs 14\nBlues 10\nReds 10',
      again: { swap: [['team("Reds", 10)', 'team("Reds", 20)']], shows: 'Reds 20\nCrabs 14\nBlues 10' },
    }),
    fnTask('medium', 'The middle value', {
      prompt: 'Write `median(values: &[f64]) -> Option<f64>`: the value in the middle of the sorted list. With an even number of values, it is the average of the two in the middle. Without values, it is `None`.',
      write: 'fn median(values: &[f64]) -> Option<f64> {\n    if values.is_empty() {\n        return None;\n    }\n    let mut sorted = values.to_vec();\n    sorted.sort_by(|a, b| a.total_cmp(b));\n    let middle = sorted.len() / 2;\n    if sorted.len() % 2 == 1 {\n        Some(sorted[middle])\n    } else {\n        Some((sorted[middle - 1] + sorted[middle]) / 2.0)\n    }\n}',
      main: 'println!("{:?} {:?}", median(&[9.0, 1.5, 4.0]), median(&[4.0, 1.0, 3.0, 2.0]));',
      hint: 'Decimals are sorted with `sort_by(|a, b| a.total_cmp(b))`.',
      shows: 'Some(4.0) Some(2.5)',
      calls: [['median(&[])', 'None'], ['median(&[7.5])', 'Some(7.5)'], ['median(&[10.0, 2.0])', 'Some(6.0)']],
    }),
    fnTask('medium', 'All different words', {
      prompt: 'Write `vocabulary(text: &str) -> Vec<String>`, which gives all different words of a text in small letters, sorted by the alphabet.',
      write: 'fn vocabulary(text: &str) -> Vec<String> {\n    let mut words = Vec::new();\n    for word in text.split_whitespace() {\n        words.push(word.to_lowercase());\n    }\n    words.sort();\n    words.dedup();\n    words\n}',
      main: 'println!("{:?}", vocabulary("The cat and the dog and The bird"));',
      hint: 'Collect, sort, and then `dedup()`. Only after sorting are the doubles next to each other.',
      shows: '["and", "bird", "cat", "dog", "the"]',
      calls: [['vocabulary("").len()', 0], ['vocabulary("B a b A")', 'vec!["a".to_string(), "b".to_string()]']],
    }),
    fnTask('hard', 'Keep it sorted', {
      prompt: 'Write `insert_sorted(list: &mut Vec<i32>, value: i32)`, which puts the value into a sorted list at the right place, so that it stays sorted. Use `binary_search`, and don\'t sort again.',
      write: 'fn insert_sorted(list: &mut Vec<i32>, value: i32) {\n    let place = match list.binary_search(&value) {\n        Ok(place) => place,\n        Err(place) => place,\n    };\n    list.insert(place, value);\n}',
      main: 'let mut list = Vec::new();\nfor value in [5, 2, 9, 5, 1] {\n    insert_sorted(&mut list, value);\n}\nprintln!("{list:?}");',
      hint: 'Both `Ok(place)` and `Err(place)` give a place that fits. `list.insert(place, value)` puts it there.',
      shows: '[1, 2, 5, 5, 9]',
      tests: [after('let mut l = vec![1, 3]', 'insert_sorted(&mut l, 2)', 'l == [1, 2, 3]'), after('let mut l = vec![1, 3]', 'insert_sorted(&mut l, 7)', 'l == [1, 3, 7]'), ['Doesn\'t sort again', avoids('.sort')]],
    }),
    fnTask('hard', 'Your own sort', {
      prompt: 'Write `my_sort(list: &mut [i32])` without `sort`: find the smallest number and swap it to the front. Then find the smallest one of the rest, and so on. This is called selection sort.',
      write: 'fn my_sort(list: &mut [i32]) {\n    for start in 0..list.len() {\n        let mut smallest = start;\n        for i in start + 1..list.len() {\n            if list[i] < list[smallest] {\n                smallest = i;\n            }\n        }\n        list.swap(start, smallest);\n    }\n}',
      main: 'let mut list = vec![5, 9, 1, 4];\nmy_sort(&mut list);\nprintln!("{list:?}");',
      hint: 'Two loops: the outer one for the place to fill, the inner one searches for the smallest from there on. Then `list.swap(start, smallest);`.',
      shows: '[1, 4, 5, 9]',
      tests: [after('let mut l = vec![3, 3, 1, 2, -8]', 'my_sort(&mut l)', 'l == [-8, 1, 2, 3, 3]'), after('let mut l: Vec<i32> = vec![]', 'my_sort(&mut l)', 'l.is_empty()'), ['Works without sort', avoids('.sort')]],
    }),
    fnTask('expert', 'As many films as possible', {
      prompt: 'Each film has a start and an end. You want to see as many as possible, one after the other. The next one may begin at the moment when the last one ends. Write `most_films(films: &[(i32, i32)]) -> usize`. The trick: always take the film that **ends** first.',
      write: 'fn most_films(films: &[(i32, i32)]) -> usize {\n    let mut films = films.to_vec();\n    films.sort_by_key(|film| film.1);\n    let mut count = 0;\n    let mut free_from = i32::MIN;\n    for (start, end) in films {\n        if start >= free_from {\n            count += 1;\n            free_from = end;\n        }\n    }\n    count\n}',
      main: 'println!("{}", most_films(&[(10, 12), (11, 13), (12, 14), (9, 15), (14, 15)]));',
      hint: 'Sort by the end: `sort_by_key(|film| film.1)`. Then take each one that begins when you are free.',
      shows: '3',
      calls: [['most_films(&[])', 0], ['most_films(&[(1, 9), (2, 3), (4, 5)])', 2], ['most_films(&[(1, 5), (1, 5)])', 1]],
    }),
    fnTask('expert', 'Files in the right order', {
      prompt: 'Computers often sort `file10` before `file2`. Write `natural(names: &mut Vec<String>)`, which sorts names by their word first and then by their number: `file2`, `file10`, `image1`. Every name has small letters, and then a number.',
      write: 'fn natural(names: &mut Vec<String>) {\n    names.sort_by_key(|name| {\n        let word = name.trim_end_matches(|sign: char| sign.is_ascii_digit());\n        let number: u32 = name[word.len()..].parse().unwrap();\n        (word.to_string(), number)\n    });\n}',
      main: 'let mut names = vec!["file10".to_string(), "image1".to_string(), "file2".to_string()];\nnatural(&mut names);\nprintln!("{names:?}");',
      hint: 'Sort by a tuple `(word, number)`. The function in `sort_by_key` may have several lines in curly brackets. `name.trim_end_matches(|sign: char| sign.is_ascii_digit())` gives the word.',
      shows: '["file2", "file10", "image1"]',
      tests: [after('let mut n = vec!["b1".to_string(), "a100".to_string(), "a20".to_string(), "a3".to_string()]', 'natural(&mut n)', 'n == ["a3", "a20", "a100", "b1"]')],
    }),
  ],
  questions: [
    mc('What does `v.sort()` do?', ['It sorts the vector itself', 'It gives back a new, sorted vector', 'It shows the values sorted', 'It says whether it is sorted'], 0, 'So the vector must be `mut`.', gives('[1, 2, 3]', 'let mut v = vec![3, 1, 2];\nv.sort();\nprintln!("{v:?}");')),
    mc('Why can\'t a `Vec<f64>` be sorted with `sort()`?', ['f64 has a value that can\'t be compared: NaN', 'Decimals are too long', 'f64 is always sorted', 'It can'], 0, 'Use `sort_by(|a, b| a.total_cmp(b))`.', fails('E0277', 'let mut v = vec![2.5, 1.5];\nv.sort();')),
    mc('How do you sort words by their length?', ['words.sort_by_key(|w| w.len())', 'words.sort(len)', 'words.len().sort()', 'words.sort_length()'], 0, 'The tiny function says what counts.', gives('["a", "ccc"]', 'let mut w = vec!["ccc", "a"];\nw.sort_by_key(|w| w.len());\nprintln!("{w:?}");')),
    mc('What does `dedup()` remove?', ['Equal values that are next to each other', 'All doubles, wherever they are', 'The smallest value', 'Empty values'], 0, 'So sort first.', gives('[1, 2, 1]', 'let mut v = vec![1, 1, 2, 1];\nv.dedup();\nprintln!("{v:?}");')),
    mc('What must be true before `binary_search`?', ['The list must be sorted', 'The list must have an even length', 'The value must be in it', 'The list must be mut'], 0, 'Otherwise it may look in the wrong half.'),
    mc('What does `[1, 3, 5].binary_search(&4)` give?', ['Err(2)', 'None', 'Ok(2)', '-1'], 0, 'It isn\'t there, but it would belong at place 2.', gives('Err(2)', 'println!("{:?}", [1, 3, 5].binary_search(&4));')),
    mc('What does "stable" mean for a sort?', ['Equal values keep their order', 'It never fails', 'It is always the same speed', 'The list can\'t be changed after it'], 0, 'So you can sort by the second thing first, and then by the first.'),
    mc('What comes first after `sort()`: `"apple"` or `"Zoo"`?', ['"Zoo"', '"apple"', 'The shorter one', 'It is an error'], 0, 'All capital letters come before the small ones.', gives('["Zoo", "apple"]', 'let mut v = vec!["apple", "Zoo"];\nv.sort();\nprintln!("{v:?}");')),
    qShort('Which method turns the order of a vector round? Write its name only.', 'reverse', 'After `sort()`, the largest is then at the front.'),
  ],
})
