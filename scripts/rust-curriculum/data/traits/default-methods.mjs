// Traits and generics: Methods as a present. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'default_methods',
  title: 'Methods as a present',
  paragraphs: [
    'A trait may also bring a finished method with it, a **default method**. Whoever has the trait gets it as a present:',
    fnExample(rust`trait Named {
    fn name(&self) -> String;

    fn greet(&self) -> String {
        format!("Hello, {}!", self.name())
    }
}

struct Cat;

struct King;

impl Named for Cat {
    fn name(&self) -> String {
        "Mimi".to_string()
    }
}

impl Named for King {
    fn name(&self) -> String {
        "Rex".to_string()
    }

    fn greet(&self) -> String {
        format!("Your Majesty {}", self.name())
    }
}`, rust`println!("{}", Cat.greet());
println!("{}", King.greet());`),
    'Only `name` must be written. `greet` is there already, and uses `name`. If a type wants to do it in another way, it writes its own version, as the king does.',
    'So a trait can ask for **one small thing** and give many in return. The best example is `Iterator`: you write one method, `next`, and get more than 70.',
    `You can give your own traits to types that aren't yours, such as \`i32\` or \`str\`:\n\n${fnExample(rust`trait Double {
    fn double(&self) -> i32;
}

impl Double for i32 {
    fn double(&self) -> i32 {
        self * 2
    }
}`, rust`let n: i32 = 21;
println!("{}", n.double());`)}`,
    'There is one rule for that: **either the trait or the type must be yours**. You can\'t give somebody else\'s trait to somebody else\'s type. Otherwise two programs could do it in different ways, and nobody would know which one counts.',
    'A trait can also ask for another one: `trait Report: Display` means "whoever wants `Report` needs `Display` first". Then you may use `{self}` in it.',
  ],
  sandboxCode: fnProgram(rust`trait Shout {
    fn shout(&self) -> String;

    fn shout_twice(&self) -> String {
        format!("{0} {0}", self.shout())
    }
}

impl Shout for str {
    fn shout(&self) -> String {
        format!("{}!", self.to_uppercase())
    }
}`, rust`println!("{}", "hello".shout());
println!("{}", "crab".shout_twice());`),
  sandboxSnippets: [
    snippet('Neither is mine', fnProgram(rust`// Shows an error: Display and Vec both belong to somebody else.
use std::fmt;

impl fmt::Display for Vec<i32> {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "a list")
    }
}`, '')),
    snippet('A type of your own around it', fnProgram(rust`use std::fmt;

struct Scores(Vec<i32>);

impl fmt::Display for Scores {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        for n in &self.0 {
            write!(f, "<{n}>")?;
        }
        Ok(())
    }
}`, 'println!("{}", Scores(vec![3, 1, 4]));')),
  ],
  readMore: BOOK('ch10-02-traits', 'The Rust Book: Default Implementations'),
  challenges: [
    fnTask('easy', 'As a present', {
      prompt: 'Add a default method `describe(&self) -> String` to the trait, which gives `cake costs 4`, with name and price of the type.',
      starter: rust`trait Item {
    fn name(&self) -> String;
    fn price(&self) -> u32;
    // Write describe here
}

struct Cake;

impl Item for Cake {
    fn name(&self) -> String {
        "cake".to_string()
    }

    fn price(&self) -> u32 {
        4
    }
}

fn main() {
    println!("{}", Cake.describe());
}`,
      answer: rust`trait Item {
    fn name(&self) -> String;
    fn price(&self) -> u32;

    fn describe(&self) -> String {
        format!("{} costs {}", self.name(), self.price())
    }
}

struct Cake;

impl Item for Cake {
    fn name(&self) -> String {
        "cake".to_string()
    }

    fn price(&self) -> u32 {
        4
    }
}

fn main() {
    println!("{}", Cake.describe());
}`,
      hint: 'A method with a body, in the trait: `format!("{} costs {}", self.name(), self.price())`.',
      shows: 'cake costs 4',
      tests: [['Works for another type', isTrue('{ struct T; impl Item for T { fn name(&self) -> String { "tea".to_string() } fn price(&self) -> u32 { 2 } } T.describe() == "tea costs 2" }')]],
    }),
    fnTask('easy', 'In another way', {
      prompt: 'Give `Sound` to `Cat` and `Lion`. The cat is content with the default. The lion has a sound of its own: `ROAR`.',
      above: 'trait Sound {\n    fn sound(&self) -> String {\n        "meow".to_string()\n    }\n}\n\nstruct Cat;\n\nstruct Lion;',
      write: 'impl Sound for Cat {}\n\nimpl Sound for Lion {\n    fn sound(&self) -> String {\n        "ROAR".to_string()\n    }\n}',
      main: 'println!("{} {}", Cat.sound(), Lion.sound());',
      hint: 'If everything is there as a default, an empty `impl Sound for Cat {}` is enough.',
      shows: 'meow ROAR',
      calls: [['Cat.sound()', '"meow"'], ['Lion.sound()', '"ROAR"']],
    }),
    fnTask('easy', 'A new method for numbers', {
      prompt: 'Write a trait `Even` with `is_even(&self) -> bool`, and give it to `i32`, so that `7.is_even()` works.',
      write: 'trait Even {\n    fn is_even(&self) -> bool;\n}\n\nimpl Even for i32 {\n    fn is_even(&self) -> bool {\n        self % 2 == 0\n    }\n}',
      main: 'println!("{} {}", 7.is_even(), 10.is_even());',
      hint: '`impl Even for i32 { … }`. In it, `self` is the number.',
      shows: 'false true',
      calls: [['0.is_even()', true], ['(-3).is_even()', false]],
    }),
    fnTask('medium', 'One asks, three come', {
      prompt: 'Write the trait `Score` with one method that must be written, `points(&self) -> u32`, and two presents: `stars(&self) -> String`, one `*` for every 10 points, and `passed(&self) -> bool`, from 50 points on. Give it to `Test` and to `Game`, where each win counts 20.',
      above: 'struct Test {\n    points: u32,\n}\n\nstruct Game {\n    wins: u32,\n}',
      write: 'trait Score {\n    fn points(&self) -> u32;\n\n    fn stars(&self) -> String {\n        "*".repeat(self.points() as usize / 10)\n    }\n\n    fn passed(&self) -> bool {\n        self.points() >= 50\n    }\n}\n\nimpl Score for Test {\n    fn points(&self) -> u32 {\n        self.points\n    }\n}\n\nimpl Score for Game {\n    fn points(&self) -> u32 {\n        self.wins * 20\n    }\n}',
      main: 'let (t, g) = (Test { points: 47 }, Game { wins: 3 });\nprintln!("{} {}", t.stars(), t.passed());\nprintln!("{} {}", g.stars(), g.passed());',
      hint: 'The two presents call `self.points()`. They work for every type that has it.',
      shows: '**** false\n****** true',
      calls: [['Test { points: 50 }.passed()', true], ['Game { wins: 0 }.stars()', '""']],
      tests: [['stars is written only once', matches('^(?![\\s\\S]*fn\\s+stars[\\s\\S]*fn\\s+stars)')]],
    }),
    fnTask('medium', 'More for texts', {
      prompt: 'Write a trait `TextTools` for `str` with `vowels(&self) -> usize` (a, e, i, o, u, capital letters as well) and `initial(&self) -> char`, the first letter as a capital one, or `?` for an empty text. A `String` can use it, too.',
      write: "trait TextTools {\n    fn vowels(&self) -> usize;\n    fn initial(&self) -> char;\n}\n\nimpl TextTools for str {\n    fn vowels(&self) -> usize {\n        self.to_lowercase().chars().filter(|c| \"aeiou\".contains(*c)).count()\n    }\n\n    fn initial(&self) -> char {\n        self.chars().next().map_or('?', |c| c.to_ascii_uppercase())\n    }\n}",
      main: 'let name = String::from("ferris");\nprintln!("{} {} {}", "Education".vowels(), name.initial(), "".initial());',
      hint: '`impl TextTools for str`, without the `&`. A `String` becomes a `&str` by itself when you call a method.',
      shows: '5 F ?',
      calls: [['"xyz".vowels()', 0], ["\"Zoe\".initial()", "'Z'"], ['"AEIOU".vowels()', 5]],
    }),
    fnTask('medium', 'First Display, then Report', {
      prompt: 'Write the trait `Boxed: fmt::Display` with the present `boxed(&self) -> String`, which puts whatever `{}` shows into square brackets: `[12:30]`. Give it to `Time`, and, because `i32` has a `Display` already, to `i32` as well.',
      headers: ['std::fmt'],
      above: 'struct Time(u32, u32);\n\nimpl fmt::Display for Time {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        write!(f, "{:02}:{:02}", self.0, self.1)\n    }\n}',
      write: 'trait Boxed: fmt::Display {\n    fn boxed(&self) -> String {\n        format!("[{self}]")\n    }\n}\n\nimpl Boxed for Time {}\n\nimpl Boxed for i32 {}',
      main: 'println!("{} {}", Time(12, 30).boxed(), 7.boxed());',
      hint: '`trait Boxed: fmt::Display { … }`. Now `{self}` works in it. Both `impl` are empty.',
      shows: '[12:30] [7]',
      calls: [['Time(0, 5).boxed()', '"[00:05]"'], ['(-1).boxed()', '"[-1]"']],
    }),
    fnTask('hard', 'Compare by one thing', {
      prompt: 'Write the trait `Ranked` with `rank(&self) -> i32`, and three presents: `beats(&self, other: &Self) -> bool`, `equal_to(&self, other: &Self) -> bool`, and `better(self, other: Self) -> Self`, which gives back the better one (with a tie, the first). The last one needs `where Self: Sized` behind it. Give it to `Card` (ace is 14) and `Medal`.',
      above: '#[derive(Debug, PartialEq)]\nenum Medal {\n    Bronze,\n    Silver,\n    Gold,\n}\n\n#[derive(Debug, PartialEq)]\nenum Card {\n    Number(i32),\n    Ace,\n}',
      write: 'trait Ranked {\n    fn rank(&self) -> i32;\n\n    fn beats(&self, other: &Self) -> bool {\n        self.rank() > other.rank()\n    }\n\n    fn equal_to(&self, other: &Self) -> bool {\n        self.rank() == other.rank()\n    }\n\n    fn better(self, other: Self) -> Self\n    where\n        Self: Sized,\n    {\n        if other.beats(&self) { other } else { self }\n    }\n}\n\nimpl Ranked for Medal {\n    fn rank(&self) -> i32 {\n        match self {\n            Medal::Bronze => 1,\n            Medal::Silver => 2,\n            Medal::Gold => 3,\n        }\n    }\n}\n\nimpl Ranked for Card {\n    fn rank(&self) -> i32 {\n        match self {\n            Card::Number(n) => *n,\n            Card::Ace => 14,\n        }\n    }\n}',
      main: 'println!("{} {}", Medal::Gold.beats(&Medal::Silver), Card::Number(9).beats(&Card::Ace));\nprintln!("{:?} {:?}", Medal::Bronze.better(Medal::Silver), Card::Ace.better(Card::Number(2)));',
      hint: '`fn better(self, other: Self) -> Self where Self: Sized { … }`. In it, you may use `beats`.',
      shows: 'true false\nSilver Ace',
      calls: [['Card::Number(5).equal_to(&Card::Number(5))', true], ['Medal::Gold.better(Medal::Bronze)', 'Medal::Gold'], ['Medal::Gold.beats(&Medal::Gold)', false]],
    }),
    fnTask('hard', 'A list with a name', {
      prompt: 'You can\'t give `Display` to a `Vec`, because neither is yours. So write a type of your own around it: `Names(Vec<String>)` with a `Display`: `nobody`, `Ana`, `Ana and Ben`, `Ana, Ben and Mia`. And a trait `Join` for `[&str]` with `to_names(&self) -> Names`.',
      headers: ['std::fmt'],
      write: 'struct Names(Vec<String>);\n\nimpl fmt::Display for Names {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        match &self.0[..] {\n            [] => write!(f, "nobody"),\n            [one] => write!(f, "{one}"),\n            [rest @ .., last] => write!(f, "{} and {last}", rest.join(", ")),\n        }\n    }\n}\n\ntrait Join {\n    fn to_names(&self) -> Names;\n}\n\nimpl Join for [&str] {\n    fn to_names(&self) -> Names {\n        Names(self.iter().map(|name| name.to_string()).collect())\n    }\n}',
      main: 'println!("{}", ["Ana", "Ben", "Mia"].to_names());\nprintln!("{}", ["Ana"].to_names());\nprintln!("{}", Names(vec![]));',
      hint: 'Match on the slice: `match &self.0[..]` with `[]`, `[one]` and `[rest @ .., last]`.',
      shows: 'Ana, Ben and Mia\nAna\nnobody',
      calls: [['["a", "b"].to_names().to_string()', '"a and b"'], ['["a", "b", "c", "d"].to_names().to_string()', '"a, b, c and d"']],
    }),
    fnTask('expert', 'One recipe, several steps', {
      prompt: 'A trait can fix the **order** of the steps, and each type fills them in. Write the trait `Report` with `title(&self) -> String` and `lines(&self) -> Vec<String>`, both to be written, and with the presents `footer(&self) -> Option<String>`, which gives `None`, and `print(&self) -> String`: the title in capital letters, a line of `=` of the same length, each line with `- ` in front, or `(nothing)` if there are none, and the footer, if there is one. All joined with `\\n`. Give it to `Shopping(Vec<String>)` with the title `Shopping` and no footer, and to `Bill(Vec<(String, u32)>)` with the title `Bill`, lines such as `tea: 3`, and the footer `Total: 7`.',
      write: 'trait Report {\n    fn title(&self) -> String;\n    fn lines(&self) -> Vec<String>;\n\n    fn footer(&self) -> Option<String> {\n        None\n    }\n\n    fn print(&self) -> String {\n        let title = self.title().to_uppercase();\n        let mut parts = vec![title.clone(), "=".repeat(title.chars().count())];\n        let lines = self.lines();\n        if lines.is_empty() {\n            parts.push("(nothing)".to_string());\n        }\n        for line in lines {\n            parts.push(format!("- {line}"));\n        }\n        parts.extend(self.footer());\n        parts.join("\\n")\n    }\n}\n\nstruct Shopping(Vec<String>);\n\nstruct Bill(Vec<(String, u32)>);\n\nimpl Report for Shopping {\n    fn title(&self) -> String {\n        "Shopping".to_string()\n    }\n\n    fn lines(&self) -> Vec<String> {\n        self.0.clone()\n    }\n}\n\nimpl Report for Bill {\n    fn title(&self) -> String {\n        "Bill".to_string()\n    }\n\n    fn lines(&self) -> Vec<String> {\n        self.0.iter().map(|(name, price)| format!("{name}: {price}")).collect()\n    }\n\n    fn footer(&self) -> Option<String> {\n        Some(format!("Total: {}", self.0.iter().map(|item| item.1).sum::<u32>()))\n    }\n}',
      main: 'println!("{}", Shopping(vec![]).print());\nprintln!("{}", Bill(vec![("tea".to_string(), 3), ("cake".to_string(), 4)]).print());',
      hint: 'Write `print` only once, in the trait. An `Option` can be added to a list with `extend`: it brings no value or one.',
      shows: 'SHOPPING\n========\n(nothing)\nBILL\n====\n- tea: 3\n- cake: 4\nTotal: 7',
      calls: [['Shopping(vec!["x".to_string()]).print()', '"SHOPPING\\n========\\n- x"'], ['Bill(vec![]).print()', '"BILL\\n====\\n(nothing)\\nTotal: 0"']],
      tests: [['print is written only once', matches('^(?![\\s\\S]*fn\\s+print[\\s\\S]*fn\\s+print)')]],
    }),
    fnTask('expert', 'Tools for lists', {
      prompt: 'Write the trait `Stats` for `[f64]` with one method to be written, `numbers(&self) -> &[f64]`, and the presents `mean(&self) -> Option<f64>`, `spread(&self) -> Option<f64>` (largest minus smallest), and `above_mean(&self) -> usize`, which counts the values above the average. Give it also to `Diary { temps: Vec<f64> }`. Without values, it is `None` or 0.',
      write: 'trait Stats {\n    fn numbers(&self) -> &[f64];\n\n    fn mean(&self) -> Option<f64> {\n        let numbers = self.numbers();\n        if numbers.is_empty() {\n            return None;\n        }\n        Some(numbers.iter().sum::<f64>() / numbers.len() as f64)\n    }\n\n    fn spread(&self) -> Option<f64> {\n        let first = *self.numbers().first()?;\n        let (mut low, mut high) = (first, first);\n        for &n in self.numbers() {\n            low = low.min(n);\n            high = high.max(n);\n        }\n        Some(high - low)\n    }\n\n    fn above_mean(&self) -> usize {\n        let Some(mean) = self.mean() else {\n            return 0;\n        };\n        self.numbers().iter().filter(|n| **n > mean).count()\n    }\n}\n\nimpl Stats for [f64] {\n    fn numbers(&self) -> &[f64] {\n        self\n    }\n}\n\nstruct Diary {\n    temps: Vec<f64>,\n}\n\nimpl Stats for Diary {\n    fn numbers(&self) -> &[f64] {\n        &self.temps\n    }\n}',
      main: 'let list = [2.0, 4.0, 9.0];\nprintln!("{:?} {:?} {}", list.mean(), list.spread(), list.above_mean());\nlet diary = Diary { temps: vec![] };\nprintln!("{:?} {:?} {}", diary.mean(), diary.spread(), diary.above_mean());',
      hint: 'For `[f64]`, `numbers` simply gives back `self`. All presents work with `self.numbers()`.',
      shows: 'Some(5.0) Some(7.0) 1\nNone None 0',
      calls: [['[-1.5].spread()', 'Some(0.0)'], ['Diary { temps: vec![1.0, 3.0] }.mean()', 'Some(2.0)'], ['[-5.0, -1.0].spread()', 'Some(4.0)']],
    }),
  ],
  questions: [
    mc('What is a default method?', ['A method with a body in the trait', 'The first method', 'A method without self', 'A method that nobody may change'], 0, 'Whoever has the trait gets it as a present.'),
    mc('May a type write its own version of a default method?', ['Yes', 'No', 'Only enums', 'Only with derive'], 0, 'Then its own one counts.', fnGives('2', 'trait T {\n    fn n(&self) -> i32 {\n        1\n    }\n}\n\nstruct S;\n\nimpl T for S {\n    fn n(&self) -> i32 {\n        2\n    }\n}', 'println!("{}", S.n());')),
    mc('All methods of a trait have a default. What is the shortest `impl`?', ['impl T for S {}', 'impl T for S;', 'You need none', 'impl S {}'], 0, 'You must still say that the type has the trait.', fnFails('E0599', 'trait T {\n    fn n(&self) -> i32 {\n        1\n    }\n}\n\nstruct S;', 'println!("{}", S.n());')),
    mc('What must be yours for `impl A for B`?', ['The trait or the type', 'Both', 'Neither', 'Only the type'], 0, 'So two programs can\'t contradict each other.', fnFails('E0117', 'impl std::fmt::Display for Vec<i32> {\n    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {\n        Ok(())\n    }\n}', '')),
    mc('You want a `Display` for a `Vec<i32>`. What is the way out?', ['A struct of your own around the Vec', 'There is none', 'A clone', 'unsafe'], 0, '`struct Scores(Vec<i32>);` is yours.'),
    mc('What does `trait Report: Display` mean?', ['Whoever wants Report needs Display, too', 'Report is a Display', 'Report replaces Display', 'Report shows itself'], 0, 'So the trait may use `{self}`.'),
    mc('Can you add a method to `i32`?', ['Yes, with a trait of your own', 'No, never', 'Yes, with impl i32 { … }', 'Only to String'], 0, 'A plain `impl i32` isn\'t allowed.', fnFails('E0390', 'impl i32 {\n    fn double(self) -> i32 {\n        self * 2\n    }\n}', '')),
    mc('What is the advantage of a trait that asks for one method and gives ten?', ['Little work for each type, and a lot of use', 'The program gets smaller', 'It is faster', 'There is none'], 0, '`Iterator` is the best example.'),
    qShort('Which method must you write yourself for the trait `Iterator`? Write its name only.', 'next', 'All others come as a present.'),
  ],
})
