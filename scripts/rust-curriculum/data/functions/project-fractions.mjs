// Functions side quest (hard): Exact fractions. Lesson, Try-it snippets, challenges and quiz.
import { fnGives, fnProgram, fnTask, gives, makeProject, mc, rust, snippet } from '../_builders.mjs'

export default makeProject('hard', {
  id: 'proj_fractions',
  title: 'Exact fractions',
  paragraphs: [
    'Decimal numbers are never quite exact: a third is 0.333… without an end. Write a calculator that works with real fractions:',
    '```text\n1/2 + 1/3\n3/4 * 2/3\n1/2 - 1/2\n5/6 / 5/12\n```',
    '```text\n5/6\n1/2\n0\n2\n```',
    'A fraction is a tuple `(i64, i64)`: top and bottom. The bottom number is always greater than 0, and a minus stands at the top.',
    'Adding: a/b + c/d is (a·d + c·b) / (b·d). Multiplying: (a·c) / (b·d). Dividing is multiplying with the second one turned upside down.',
    'After every step, make the fraction as small as possible with Euclid\'s trick. Otherwise the numbers grow too large very quickly.',
  ],
  sandboxCode: fnProgram(rust`fn divisor(a: i64, b: i64) -> i64 {
    if b == 0 { a } else { divisor(b, a % b) }
}`, 'println!("{}", divisor(18, 24));'),
  sandboxSnippets: [
    snippet('A tuple as a parameter', fnProgram(rust`fn show(f: (i64, i64)) {
    println!("{}/{}", f.0, f.1);
}`, 'show((3, 4));')),
    snippet('Unpacked at once', fnProgram(rust`fn times((a, b): (i64, i64), (c, d): (i64, i64)) -> (i64, i64) {
    (a * c, b * d)
}`, 'println!("{:?}", times((1, 2), (3, 5)));')),
  ],
  challenges: [
    fnTask('easy', 'Euclid\'s trick', {
      prompt: 'Write `divisor(a: i64, b: i64) -> i64`, the largest common divisor. It must also work for a negative `a`, and always give a positive number: `divisor(-18, 24)` is 6.',
      write: 'fn divisor(a: i64, b: i64) -> i64 {\n    if b == 0 { a.abs() } else { divisor(b, a % b) }\n}',
      main: 'println!("{}", divisor(-18, 24));',
      hint: 'If `b` is 0, it is `a.abs()`. Otherwise go on with `b` and `a % b`.',
      shows: '6',
      calls: [['divisor(7, 3)', 1], ['divisor(0, 5)', 5], ['divisor(100, 75)', 25]],
    }),
    fnTask('easy', 'Read a fraction', {
      prompt: 'Write `read(text: &str) -> (i64, i64)`: `"3/4"` is `(3, 4)`, and a whole number such as `"5"` is `(5, 1)`.',
      write: 'fn read(text: &str) -> (i64, i64) {\n    if !text.contains(\'/\') {\n        return (text.parse().unwrap(), 1);\n    }\n    let (top, bottom) = text.split_once(\'/\').unwrap();\n    (top.parse().unwrap(), bottom.parse().unwrap())\n}',
      main: 'println!("{:?} {:?}", read("3/4"), read("5"));',
      hint: 'Without a `/`, the bottom number is 1.',
      shows: '(3, 4) (5, 1)',
      calls: [['read("-7/12")', '(-7, 12)'], ['read("0")', '(0, 1)']],
    }),
    fnTask('medium', 'As small as possible', {
      prompt: '`divisor` is there. Write `reduce(top: i64, bottom: i64) -> (i64, i64)`, which makes the fraction as small as possible. If the bottom number is negative, both signs must change: `reduce(3, -6)` is `(-1, 2)`.',
      above: 'fn divisor(a: i64, b: i64) -> i64 {\n    if b == 0 { a.abs() } else { divisor(b, a % b) }\n}',
      write: 'fn reduce(top: i64, bottom: i64) -> (i64, i64) {\n    let mut d = divisor(top, bottom);\n    if bottom < 0 {\n        d = -d;\n    }\n    (top / d, bottom / d)\n}',
      main: 'println!("{:?}", reduce(18, 24));',
      hint: 'Divide both by the largest common divisor. If the bottom one is negative, divide by minus the divisor.',
      shows: '(3, 4)',
      calls: [['reduce(3, -6)', '(-1, 2)'], ['reduce(0, 9)', '(0, 1)'], ['reduce(-4, -8)', '(1, 2)'], ['reduce(5, 7)', '(5, 7)']],
    }),
    fnTask('medium', 'As a text', {
      prompt: 'Write `show(f: (i64, i64)) -> String`: `(5, 6)` is `5/6`, and if the bottom number is 1, only the top one is shown: `(2, 1)` is `2`.',
      write: 'fn show(f: (i64, i64)) -> String {\n    if f.1 == 1 {\n        f.0.to_string()\n    } else {\n        format!("{}/{}", f.0, f.1)\n    }\n}',
      main: 'println!("{} {}", show((5, 6)), show((2, 1)));',
      hint: '`f.0` is the top number, and `f.1` the bottom one.',
      shows: '5/6 2',
      calls: [['show((-1, 2))', '"-1/2"'], ['show((0, 1))', '"0"']],
    }),
    fnTask('hard', 'Add and multiply', {
      prompt: '`reduce` is there. Write `add` and `multiply`, which each take two fractions and give back one, as small as possible.',
      above: 'fn divisor(a: i64, b: i64) -> i64 {\n    if b == 0 { a.abs() } else { divisor(b, a % b) }\n}\n\nfn reduce(top: i64, bottom: i64) -> (i64, i64) {\n    let d = if bottom < 0 { -divisor(top, bottom) } else { divisor(top, bottom) };\n    (top / d, bottom / d)\n}',
      write: 'fn add(f: (i64, i64), g: (i64, i64)) -> (i64, i64) {\n    reduce(f.0 * g.1 + g.0 * f.1, f.1 * g.1)\n}\n\nfn multiply(f: (i64, i64), g: (i64, i64)) -> (i64, i64) {\n    reduce(f.0 * g.0, f.1 * g.1)\n}',
      main: 'println!("{:?} {:?}", add((1, 2), (1, 3)), multiply((3, 4), (2, 3)));',
      hint: 'The formulas stand in the introduction. Give both numbers to `reduce`.',
      shows: '(5, 6) (1, 2)',
      calls: [['add((1, 2), (-1, 2))', '(0, 1)'], ['add((1, 6), (1, 3))', '(1, 2)'], ['multiply((-1, 2), (4, 1))', '(-2, 1)']],
    }),
    fnTask('expert', 'The fraction calculator', {
      prompt: 'Each line of the input has a fraction, a sign and a fraction, with spaces between them: `1/2 + 1/3`. The signs are `+`, `-`, `*` and `/`. Write `calculate(line: &str) -> String`, which gives the result as a text. For a division by 0, give `Can\'t divide by 0`.',
      headers: ['std::io'],
      write: 'fn divisor(a: i64, b: i64) -> i64 {\n    if b == 0 { a.abs() } else { divisor(b, a % b) }\n}\n\nfn read(text: &str) -> (i64, i64) {\n    if !text.contains(\'/\') {\n        return (text.parse().unwrap(), 1);\n    }\n    let (top, bottom) = text.split_once(\'/\').unwrap();\n    (top.parse().unwrap(), bottom.parse().unwrap())\n}\n\nfn show(top: i64, bottom: i64) -> String {\n    if bottom == 0 {\n        return "Can\'t divide by 0".to_string();\n    }\n    let d = if bottom < 0 { -divisor(top, bottom) } else { divisor(top, bottom) };\n    if bottom / d == 1 {\n        (top / d).to_string()\n    } else {\n        format!("{}/{}", top / d, bottom / d)\n    }\n}\n\nfn calculate(line: &str) -> String {\n    let (first, rest) = line.split_once(\' \').unwrap();\n    let (sign, second) = rest.split_once(\' \').unwrap();\n    let (a, b) = read(first);\n    let (c, d) = read(second);\n    match sign {\n        "+" => show(a * d + c * b, b * d),\n        "-" => show(a * d - c * b, b * d),\n        "*" => show(a * c, b * d),\n        _ => show(a * d, b * c),\n    }\n}',
      main: 'for line in io::stdin().lines() {\n    println!("{}", calculate(line.unwrap().trim()));\n}',
      hint: 'Cut the line twice with `split_once(\' \')`. Dividing is multiplying with the second one upside down, so its top number becomes the bottom one. If that is 0, there is no result.',
      input: '1/2 + 1/3\n3/4 * 2/3\n5/6 / 5/12\n1/2 / 0\n',
      shows: '5/6\n1/2\n2\nCan\'t divide by 0',
      again: { input: '1/2 - 1/2\n1/4 - 3/4\n1 / -2/3\n', shows: '0\n-1/2\n-3/2' },
      calls: [['calculate("7 * 1/7")', '"1"']],
    }),
  ],
  questions: [
    mc('Why use fractions instead of `f64`?', ['They are exact', 'They are shorter', 'They are faster', 'f64 can\'t divide'], 0, 'A third as a decimal number has no end.'),
    mc('What is 1/2 divided by 1/4?', ['2', '1/8', '1/2', '4'], 0, 'Turn the second one upside down, and multiply: 1/2 times 4.'),
    mc('What is the largest common divisor of 18 and 24?', ['6', '2', '72', '3'], 0, 'So 18/24 is the same as 3/4.', fnGives('6', 'fn divisor(a: i64, b: i64) -> i64 {\n    if b == 0 { a } else { divisor(b, a % b) }\n}', 'println!("{}", divisor(18, 24));')),
    mc('`f` is `(3, 4)`. What is `f.1`?', ['4', '3', '3/4', '0.75'], 0, 'The parts are counted from 0.', gives('4', 'let f = (3, 4);\nprintln!("{}", f.1);')),
    mc('Why is every result made as small as possible at once?', ['Otherwise the numbers grow too large quickly', 'Otherwise it is wrong', 'Because it looks nicer in the code', 'Because tuples must be small'], 0, 'With many steps, even an `i64` would be too small.'),
    mc('What must happen to `3/-6`?', ['Both signs change: -1/2', 'Nothing', 'It becomes 1/2', 'It is an error'], 0, 'The minus should always stand at the top.'),
  ],
})
