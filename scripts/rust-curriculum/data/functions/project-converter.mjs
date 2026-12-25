// Functions side quest (easy): A unit converter. Lesson, Try-it snippets, challenges and quiz.
import { fnProgram, fnTask, gives, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('easy', {
  id: 'proj_converter',
  title: 'A unit converter',
  paragraphs: [
    'Build a converter that understands lines such as these:',
    '```text\n5 km mi\n100 f c\n2 ft cm\n```',
    '```text\n5.00 km = 3.11 mi\n100.00 f = 37.78 c\n2.00 ft = 60.96 cm\n```',
    'For lengths, there is a trick. Instead of writing a function for every pair, turn everything into metres first, and then from metres into the unit you want.',
    'These are the units, in metres: `cm` 0.01, `m` 1, `km` 1000, `ft` (foot) 0.3048, `mi` (mile) 1609.344.',
    'Temperatures are special, because they don\'t begin at the same zero: Fahrenheit is Celsius times 1.8 plus 32.',
  ],
  sandboxCode: fnProgram(rust`fn to_metres(value: f64, unit: &str) -> f64 {
    match unit {
        "km" => value * 1000.0,
        _ => value,
    }
}`, 'println!("{}", to_metres(5.0, "km"));'),
  sandboxSnippets: [
    snippet('Three parts of a line', program(rust`let line = "5 km mi";
let (value, units) = line.split_once(' ').unwrap();
let (from, to) = units.split_once(' ').unwrap();
println!("[{value}] [{from}] [{to}]");`)),
  ],
  challenges: [
    fnTask('easy', 'Kilometres and miles', {
      prompt: 'Write `to_miles(km: f64) -> f64` and `to_km(miles: f64) -> f64`. One mile is 1.609344 km.',
      write: 'fn to_miles(km: f64) -> f64 {\n    km / 1.609344\n}\n\nfn to_km(miles: f64) -> f64 {\n    miles * 1.609344\n}',
      main: 'println!("{:.2} {:.2}", to_miles(5.0), to_km(26.2));',
      hint: 'One divides, the other multiplies.',
      shows: '3.11 42.16',
      calls: [['to_miles(4.02336)', 2.5], ['to_km(0.5)', 0.804672]],
    }),
    fnTask('easy', 'Temperatures', {
      prompt: 'Write `to_f(c: f64) -> f64` (times 1.8, plus 32) and `to_c(f: f64) -> f64`, which is exactly the other way round.',
      write: 'fn to_f(c: f64) -> f64 {\n    c * 1.8 + 32.0\n}\n\nfn to_c(f: f64) -> f64 {\n    (f - 32.0) / 1.8\n}',
      main: 'println!("{:.1} {:.1}", to_f(21.5), to_c(100.0));',
      hint: 'The other way round means: first take 32 away, and then divide by 1.8.',
      shows: '70.7 37.8',
      calls: [['to_f(0.5)', 32.9], ['to_c(32.9)', 0.5]],
    }),
    fnTask('medium', 'How many metres?', {
      prompt: 'Write `metres(unit: &str) -> f64`, which says how many metres one unit is: `cm` 0.01, `m` 1, `km` 1000, `ft` 0.3048, `mi` 1609.344. For everything else, give back 0.',
      write: 'fn metres(unit: &str) -> f64 {\n    match unit {\n        "cm" => 0.01,\n        "m" => 1.0,\n        "km" => 1000.0,\n        "ft" => 0.3048,\n        "mi" => 1609.344,\n        _ => 0.0,\n    }\n}',
      main: 'println!("{} {}", metres("km"), metres("ft"));',
      hint: 'A `match` on the text. All arms must give an `f64`.',
      shows: '1000 0.3048',
      calls: [['metres("cm")', 0.01], ['metres("mi")', 1609.344], ['metres("m")', '1.0'], ['metres("apple")', '0.0']],
    }),
    fnTask('medium', 'From any to any', {
      prompt: '`metres` is there. Write `convert(value: f64, from: &str, to: &str) -> f64`, which converts a length from any unit to any other.',
      above: 'fn metres(unit: &str) -> f64 {\n    match unit {\n        "cm" => 0.01,\n        "m" => 1.0,\n        "km" => 1000.0,\n        "ft" => 0.3048,\n        "mi" => 1609.344,\n        _ => 0.0,\n    }\n}',
      write: 'fn convert(value: f64, from: &str, to: &str) -> f64 {\n    value * metres(from) / metres(to)\n}',
      main: 'println!("{:.2}", convert(5.0, "km", "mi"));',
      hint: 'First into metres: times `metres(from)`. Then out of metres: divided by `metres(to)`.',
      shows: '3.11',
      calls: [['convert(2.0, "ft", "cm")', 60.96], ['convert(1.5, "km", "km")', 1.5], ['convert(250.0, "cm", "m")', 2.5]],
    }),
    fnTask('hard', 'One text for each answer', {
      prompt: 'Write `answer(value: f64, from: &str, result: f64, to: &str) -> String`, which gives `5.00 km = 3.11 mi`, with two decimals. If `result` isn\'t a real number, give `Can\'t convert km to c`. You can ask with `result.is_finite()`: dividing by 0.0 gives something that isn\'t finite.',
      write: 'fn answer(value: f64, from: &str, result: f64, to: &str) -> String {\n    if result.is_finite() {\n        format!("{value:.2} {from} = {result:.2} {to}")\n    } else {\n        format!("Can\'t convert {from} to {to}")\n    }\n}',
      main: 'println!("{}", answer(5.0, "km", 3.106856, "mi"));\nprintln!("{}", answer(5.0, "km", 5.0 / 0.0, "c"));',
      hint: 'Two `format!`, one in each part of an `if`.',
      shows: '5.00 km = 3.11 mi\nCan\'t convert km to c',
      calls: [['answer(1.0, "m", 100.0, "cm")', '"1.00 m = 100.00 cm"']],
    }),
    fnTask('expert', 'The converter', {
      prompt: 'Now the whole program. Each line of the input has a value and two units. Show the answer for each, with two decimals. `c` and `f` are temperatures. If a unit isn\'t known, or a length and a temperature are mixed, show `Can\'t convert km to c`.',
      headers: ['std::io'],
      write: 'fn metres(unit: &str) -> f64 {\n    match unit {\n        "cm" => 0.01,\n        "m" => 1.0,\n        "km" => 1000.0,\n        "ft" => 0.3048,\n        "mi" => 1609.344,\n        _ => 0.0,\n    }\n}\n\nfn show(value: f64, from: &str, to: &str) {\n    let result = match (from, to) {\n        ("c", "f") => value * 1.8 + 32.0,\n        ("f", "c") => (value - 32.0) / 1.8,\n        _ if metres(from) > 0.0 && metres(to) > 0.0 => value * metres(from) / metres(to),\n        _ => {\n            println!("Can\'t convert {from} to {to}");\n            return;\n        }\n    };\n    println!("{value:.2} {from} = {result:.2} {to}");\n}',
      main: 'for line in io::stdin().lines() {\n    let line = line.unwrap();\n    let (value, units) = line.trim().split_once(\' \').unwrap();\n    let (from, to) = units.split_once(\' \').unwrap();\n    show(value.parse().unwrap(), from, to);\n}',
      hint: '`main` calls `show(value: f64, from: &str, to: &str)`. Match on the pair `(from, to)`: the two temperatures first, then lengths if both units are known, and then the rest.',
      input: '5 km mi\n100 f c\n3 km c\n',
      shows: '5.00 km = 3.11 mi\n100.00 f = 37.78 c\nCan\'t convert km to c',
      again: { input: '2 ft cm\n-40 c f\n1 apple m\n', shows: '2.00 ft = 60.96 cm\n-40.00 c = -40.00 f\nCan\'t convert apple to m' },
    }),
  ],
  questions: [
    mc('Why go through metres?', ['One number for each unit is enough', 'Metres are more exact', 'Rust only knows metres', 'It is faster'], 0, 'With 5 units, there would be 20 pairs.'),
    mc('What is the opposite of "times 1.8, plus 32"?', ['Minus 32, then divided by 1.8', 'Divided by 1.8, then minus 32', 'Times 1.8, minus 32', 'Plus 32, then divided by 1.8'], 0, 'Go back step by step, the last one first.', gives('10', 'println!("{}", (50.0 - 32.0) / 1.8);')),
    mc('What does `5.0 / 0.0` give in Rust?', ['inf (infinity)', 'The program stops', '0', '5'], 0, 'Only whole numbers stop the program here. `is_finite()` asks about it.', gives('inf', 'println!("{}", 5.0 / 0.0);')),
    mc('What fits `_ if a > 0.0`?', ['Everything, if the condition is true', 'Only numbers above 0', 'Nothing', 'Only a'], 0, '`_` fits always, and the guard decides.', gives('yes', 'let a = 1.0;\nmatch "x" {\n    _ if a > 0.0 => println!("yes"),\n    _ => println!("no"),\n}')),
    mc('What does `"5 km mi".split_once(\' \').unwrap()` give?', ['("5", "km mi")', '("5 km", "mi")', '("5", "km", "mi")', '"5"'], 0, 'It cuts only at the first space.', gives('("5", "km mi")', 'println!("{:?}", "5 km mi".split_once(\' \').unwrap());')),
    mc('You want to add yards (0.9144 m). What must you change?', ['One more line in metres', 'A new function for every unit', 'Everything', 'Only main'], 0, 'That is what good functions are for.'),
  ],
})
