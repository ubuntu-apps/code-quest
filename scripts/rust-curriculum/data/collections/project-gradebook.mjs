// Collections side quest (medium): The gradebook. Lesson, Try-it snippets, challenges and quiz.
import { fnExample, fnTask, gives, isTrue, makeProject, mc, program, programWith, rust, snippet } from '../_builders.mjs'

export default makeProject('medium', {
  id: 'proj_gradebook',
  title: 'The gradebook',
  paragraphs: [
    'A teacher types in lines with a name, a subject and points. Your program makes a report out of them:',
    '```text\nMia maths 80\nAna maths 90\nAna art 70\n```',
    '```text\nAna   80.0  B\nMia   80.0  B\n```',
    'For each student, there are several subjects, and for each subject several results. That is a map of maps of lists. Looks terrible? With a name of its own, it is quite readable:',
    fnExample(rust`use std::collections::BTreeMap;

type Results = BTreeMap<String, BTreeMap<String, Vec<i32>>>;`, rust`let mut results: Results = BTreeMap::new();
results.entry("Ana".to_string()).or_default().entry("maths".to_string()).or_default().push(90);
println!("{results:?}");`),
    'Because it is a `BTreeMap`, everything is sorted by itself.',
    '| Average | Grade |\n| --- | --- |\n| 90 or more | A |\n| 80 or more | B |\n| 70 or more | C |\n| less | D |',
  ],
  sandboxCode: programWith(['std::collections::BTreeMap'], rust`let mut points: BTreeMap<&str, Vec<i32>> = BTreeMap::new();
for (name, p) in [("Mia", 80), ("Ana", 90), ("Ana", 70)] {
    points.entry(name).or_default().push(p);
}
for (name, list) in &points {
    let sum: i32 = list.iter().sum();
    println!("{name}: {:.1}", sum as f64 / list.len() as f64);
}`),
  sandboxSnippets: [
    snippet('Three words at once', program(rust`let line = "Mia maths 80";
let words: Vec<&str> = line.split_whitespace().collect();
if let [name, subject, points] = words[..] {
    println!("{points} for {name} in {subject}");
}`)),
  ],
  challenges: [
    fnTask('easy', 'The average', {
      prompt: 'Write `average(points: &[i32]) -> f64`. For an empty list, it is 0.',
      write: 'fn average(points: &[i32]) -> f64 {\n    if points.is_empty() {\n        return 0.0;\n    }\n    let mut sum = 0;\n    for p in points {\n        sum += p;\n    }\n    sum as f64 / points.len() as f64\n}',
      main: 'println!("{:.1} {:.1}", average(&[90, 75]), average(&[]));',
      hint: 'Both the sum and the length must become an `f64` before you divide.',
      shows: '82.5 0.0',
      calls: [['average(&[7])', '7.0'], ['average(&[1, 2])', 1.5]],
    }),
    fnTask('easy', 'From points to a grade', {
      prompt: 'Write `grade(average: f64) -> char`, as in the table.',
      write: "fn grade(average: f64) -> char {\n    if average >= 90.0 {\n        'A'\n    } else if average >= 80.0 {\n        'B'\n    } else if average >= 70.0 {\n        'C'\n    } else {\n        'D'\n    }\n}",
      main: 'println!("{} {} {}", grade(95.0), grade(79.5), grade(12.0));',
      hint: 'Begin with the best grade, and then go down with `else if`.',
      shows: 'A C D',
      calls: [['grade(90.0)', "'A'"], ['grade(80.0)', "'B'"], ['grade(89.5)', "'B'"], ['grade(70.0)', "'C'"], ['grade(69.5)', "'D'"]],
    }),
    fnTask('medium', 'Read one line', {
      prompt: 'Write `read(line: &str) -> Option<(String, String, i32)>`, which takes a line such as `Mia maths 80` apart. If there aren\'t exactly three words, or the points aren\'t a number from 0 to 100, it is `None`.',
      write: 'fn read(line: &str) -> Option<(String, String, i32)> {\n    let words: Vec<&str> = line.split_whitespace().collect();\n    let [name, subject, points] = words[..] else {\n        return None;\n    };\n    match points.parse() {\n        Ok(p @ 0..=100) => Some((name.to_string(), subject.to_string(), p)),\n        _ => None,\n    }\n}',
      main: 'for line in ["Mia maths 80", "Mia maths", "Mia maths 101", "Mia maths x"] {\n    println!("{:?}", read(line));\n}',
      hint: '`let [name, subject, points] = words[..] else { return None; };`, and then a `match` with `Ok(p @ 0..=100)`.',
      shows: 'Some(("Mia", "maths", 80))\nNone\nNone\nNone',
      calls: [['read("")', 'None'], ['read("a b 0")', 'Some(("a".to_string(), "b".to_string(), 0))'], ['read("a b 1 2")', 'None'], ['read("a b -1")', 'None']],
    }),
    fnTask('medium', 'Best in each subject', {
      prompt: 'Write `best(results: &[(&str, &str, i32)]) -> BTreeMap<String, (String, i32)>`, which gives for each subject the name with the most points, and the points. The parts of a result are name, subject and points. If two have the same number, the earlier one counts.',
      headers: ['std::collections::BTreeMap'],
      write: 'fn best(results: &[(&str, &str, i32)]) -> BTreeMap<String, (String, i32)> {\n    let mut best: BTreeMap<String, (String, i32)> = BTreeMap::new();\n    for (name, subject, points) in results {\n        match best.get(*subject) {\n            Some((_, most)) if most >= points => {}\n            _ => {\n                best.insert(subject.to_string(), (name.to_string(), *points));\n            }\n        }\n    }\n    best\n}',
      main: 'for (subject, (name, points)) in best(&[("Mia", "maths", 80), ("Ana", "maths", 90), ("Mia", "art", 60)]) {\n    println!("{subject}: {name} with {points}");\n}',
      hint: 'Look up the subject. If there is somebody with at least as many points, nothing happens. Otherwise `insert`.',
      shows: 'art: Mia with 60\nmaths: Ana with 90',
      tests: [['The earlier one of two equal ones', isTrue('best(&[("b", "x", 5), ("a", "x", 5)])["x"].0 == "b"')], ['Nothing in, nothing out', isTrue('best(&[]).is_empty()')]],
    }),
    fnTask('hard', 'The average of the averages', {
      prompt: 'Write `overall(subjects: &BTreeMap<String, Vec<i32>>) -> f64`. Each subject counts the same, no matter how many results it has: first the average of each subject, and then the average of these. Without subjects, it is 0.',
      headers: ['std::collections::BTreeMap'],
      write: 'fn average(points: &[f64]) -> f64 {\n    if points.is_empty() {\n        return 0.0;\n    }\n    points.iter().sum::<f64>() / points.len() as f64\n}\n\nfn overall(subjects: &BTreeMap<String, Vec<i32>>) -> f64 {\n    let mut averages = Vec::new();\n    for points in subjects.values() {\n        let points: Vec<f64> = points.iter().map(|p| *p as f64).collect();\n        averages.push(average(&points));\n    }\n    average(&averages)\n}',
      main: 'let mut subjects = BTreeMap::new();\nsubjects.insert("maths".to_string(), vec![100, 90, 80]);\nsubjects.insert("art".to_string(), vec![60]);\nprintln!("{:.1}", overall(&subjects));',
      hint: 'Collect the averages of the subjects in a list, and then take the average of that list.',
      shows: '75.0',
      calls: [['overall(&BTreeMap::new())', '0.0'], ['overall(&BTreeMap::from([("a".to_string(), vec![1, 2])]))', 1.5]],
    }),
    fnTask('expert', 'The report', {
      prompt: 'Read lines such as `Mia maths 80` from the input. For a line that isn\'t right (not three words, or points that aren\'t from 0 to 100), show `Skipped: …` with the line at once. At the end, show one line for each student, sorted by the alphabet: the name, filled up to the longest name, two spaces, the average of the subject averages with one decimal place, filled up to 5 places on the left, two spaces, and the grade: A from 90 on, B from 80, C from 70, and otherwise D. If there are no results at all, show `No results`.',
      headers: ['std::collections::BTreeMap', 'std::io'],
      write: 'type Results = BTreeMap<String, BTreeMap<String, Vec<f64>>>;\n\nfn average(points: &[f64]) -> f64 {\n    points.iter().sum::<f64>() / points.len() as f64\n}\n\nfn grade(average: f64) -> char {\n    match average {\n        90.0.. => \'A\',\n        80.0.. => \'B\',\n        70.0.. => \'C\',\n        _ => \'D\',\n    }\n}\n\nfn add(results: &mut Results, line: &str) -> bool {\n    let words: Vec<&str> = line.split_whitespace().collect();\n    let [name, subject, points] = words[..] else {\n        return false;\n    };\n    let Ok(points @ 0..=100) = points.parse::<i32>() else {\n        return false;\n    };\n    let subjects = results.entry(name.to_string()).or_default();\n    subjects.entry(subject.to_string()).or_default().push(points as f64);\n    true\n}\n\nfn report(results: &Results) {\n    if results.is_empty() {\n        println!("No results");\n    }\n    let mut width = 0;\n    for name in results.keys() {\n        width = width.max(name.chars().count());\n    }\n    for (name, subjects) in results {\n        let averages: Vec<f64> = subjects.values().map(|points| average(points)).collect();\n        let overall = average(&averages);\n        println!("{name:<width$}  {overall:>5.1}  {}", grade(overall));\n    }\n}',
      main: 'let mut results = BTreeMap::new();\nfor line in io::stdin().lines() {\n    let line = line.unwrap();\n    if !add(&mut results, &line) {\n        println!("Skipped: {line}");\n    }\n}\nreport(&results);',
      hint: '`main` calls `add(&mut results, &line) -> bool` and `report(&results)`. The map: `BTreeMap<String, BTreeMap<String, Vec<f64>>>`. The width: `{name:<width$}`, and the average: `{overall:>5.1}`.',
      input: 'Mia maths 80\nAna maths 90\nMaximilian art 100\nMia art\nAna art 70\n',
      shows: 'Skipped: Mia art\nAna          80.0  B\nMaximilian  100.0  A\nMia          80.0  B',
      again: [{ input: 'Bo art 101\n', shows: 'Skipped: Bo art 101\nNo results' }, { input: 'Bo art 50\nBo art 100\nBo gym 65\n', shows: 'Bo   70.0  C' }],
    }),
  ],
  questions: [
    mc('What does `map.entry(k).or_default()` give for a new key?', ['A reference to a fresh, empty value', 'None', 'An error', 'The key'], 0, 'For a list, it is an empty one, into which you can `push` at once.'),
    mc('A map of maps: how do you reach the list for `"Ana"` and `"art"`?', ['results["Ana"]["art"]', 'results["Ana", "art"]', 'results["art"]["Ana"]', 'results.Ana.art'], 0, 'First the outer key, then the inner one.'),
    mc('Why is the average of the averages used, and not simply of all points?', ['So that each subject counts the same', 'It is faster', 'It is always the same anyway', 'Because of the decimal places'], 0, 'Otherwise a subject with ten tests would count ten times.'),
    mc('What does `{x:>7.1}` do with 80.26?', ['It shows one decimal place, 7 places wide', 'It shows 7 decimal places', 'It shows 80', 'It shows 71 places'], 0, 'With spaces on the left.', gives('80.3|', 'let x = 80.26;\nprintln!("{x:>7.1}|");')),
    mc('Why would you write `type Results = …`?', ['The long type has a readable name', 'It makes the program faster', 'It checks the points', 'It sorts the map'], 0, 'You write it once, and use the short name everywhere.'),
    mc('One line of the input is wrong. What should the program do?', ['Say which one, and go on', 'Stop at once', 'Count it as 0 points', 'Leave it out silently'], 0, 'So the teacher can correct it, and the others aren\'t lost.'),
  ],
})
