// Structs and enums side quest (easy): A virtual pet. Lesson, Try-it snippets, challenges and quiz.
import { after, fnProgram, fnTask, gives, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('easy', {
  id: 'proj_pet',
  title: 'A virtual pet',
  paragraphs: [
    'Build a small crab that lives in your program. It has a name, and two values from 0 to 10: how hungry it is, and how happy.',
    '```text\nfeed\nplay\nwait\n```',
    '```text\nFerris: hunger 2, joy 5, content\nFerris: hunger 3, joy 8, happy\nFerris: hunger 5, joy 7, happy\n```',
    'Everything that belongs to the crab goes into a struct `Pet`, and everything it can do into its methods.',
    'How it feels is an enum `Mood`, which is worked out from the two values. Don\'t store it: what can be worked out can\'t go out of date.',
  ],
  sandboxCode: fnProgram(rust`struct Pet {
    name: String,
    hunger: i32,
}

impl Pet {
    fn feed(&mut self) {
        self.hunger = (self.hunger - 3).max(0);
    }
}`, rust`let mut pet = Pet { name: String::from("Ferris"), hunger: 5 };
pet.feed();
println!("{}: {}", pet.name, pet.hunger);`),
  sandboxSnippets: [
    snippet('Between two limits', program(rust`for n in [-3, 5, 14] {
    println!("{}", n.clamp(0, 10));
}`)),
  ],
  challenges: [
    fnTask('easy', 'Hello, crab', {
      prompt: 'Write a struct `Pet` with `name: String`, `hunger: i32` and `joy: i32`, and `Pet::new(name: &str) -> Self`. A new pet has a hunger of 5 and a joy of 5.',
      write: 'struct Pet {\n    name: String,\n    hunger: i32,\n    joy: i32,\n}\n\nimpl Pet {\n    fn new(name: &str) -> Self {\n        Self { name: name.to_string(), hunger: 5, joy: 5 }\n    }\n}',
      main: 'let pet = Pet::new("Ferris");\nprintln!("{} {} {}", pet.name, pet.hunger, pet.joy);',
      hint: 'First the struct, and then `impl Pet` with `new`.',
      shows: 'Ferris 5 5',
      again: { swap: [['"Ferris"', '"Pinchy"']], shows: 'Pinchy 5 5' },
    }),
    fnTask('easy', 'Feed and play', {
      prompt: 'Write `feed(&mut self)`, which takes 3 away from the hunger, and `play(&mut self)`, which adds 3 to the joy and 1 to the hunger. Both values always stay from 0 to 10.',
      above: 'struct Pet {\n    hunger: i32,\n    joy: i32,\n}',
      write: 'impl Pet {\n    fn feed(&mut self) {\n        self.hunger = (self.hunger - 3).max(0);\n    }\n\n    fn play(&mut self) {\n        self.joy = (self.joy + 3).min(10);\n        self.hunger = (self.hunger + 1).min(10);\n    }\n}',
      main: 'let mut pet = Pet { hunger: 5, joy: 5 };\npet.feed();\npet.play();\nprintln!("{} {}", pet.hunger, pet.joy);',
      hint: '`max(0)` and `min(10)`, or `clamp(0, 10)`.',
      shows: '3 8',
      tests: [after('let mut p = Pet { hunger: 1, joy: 9 }', 'p.feed()', 'p.hunger == 0 && p.joy == 9'), after('let mut p = Pet { hunger: 10, joy: 9 }', 'p.play()', 'p.hunger == 10 && p.joy == 10')],
    }),
    fnTask('medium', 'How does it feel?', {
      prompt: 'Write an enum `Mood` with `Hungry`, `Sad`, `Happy` and `Content`, and the method `mood(&self) -> Mood`. From a hunger of 8 on, it is hungry, whatever else is the case. Otherwise it is sad with a joy of 2 or less, happy from 7 on, and content in between.',
      above: 'struct Pet {\n    hunger: i32,\n    joy: i32,\n}',
      write: '#[derive(Debug, PartialEq)]\nenum Mood {\n    Hungry,\n    Sad,\n    Happy,\n    Content,\n}\n\nimpl Pet {\n    fn mood(&self) -> Mood {\n        match (self.hunger, self.joy) {\n            (8.., _) => Mood::Hungry,\n            (_, ..=2) => Mood::Sad,\n            (_, 7..) => Mood::Happy,\n            _ => Mood::Content,\n        }\n    }\n}',
      main: 'println!("{:?} {:?}", Pet { hunger: 9, joy: 9 }.mood(), Pet { hunger: 1, joy: 1 }.mood());\nprintln!("{:?} {:?}", Pet { hunger: 7, joy: 7 }.mood(), Pet { hunger: 1, joy: 5 }.mood());',
      hint: 'A chain of `if`, or a `match` on the pair, with `8..` for "8 or more" and `..=2` for "2 or less". To be shown, `Mood` needs `Debug`.',
      shows: 'Hungry Sad\nHappy Content',
      again: { swap: [['hunger: 7, joy: 7', 'hunger: 7, joy: 6'], ['hunger: 1, joy: 5', 'hunger: 8, joy: 0']], shows: 'Hungry Sad\nContent Hungry' },
    }),
    fnTask('medium', 'Time goes by', {
      prompt: 'Write `wait(&mut self, hours: i32)`. In **every** hour, the hunger rises by 2, up to 10. If it is at 10 after that, the joy falls by 2, otherwise by 1, but not below 0.',
      above: 'struct Pet {\n    hunger: i32,\n    joy: i32,\n}',
      write: 'impl Pet {\n    fn wait(&mut self, hours: i32) {\n        for _ in 0..hours {\n            self.hunger = (self.hunger + 2).min(10);\n            let loss = if self.hunger == 10 { 2 } else { 1 };\n            self.joy = (self.joy - loss).max(0);\n        }\n    }\n}',
      main: 'let mut pet = Pet { hunger: 5, joy: 9 };\npet.wait(4);\nprintln!("{} {}", pet.hunger, pet.joy);',
      hint: 'A loop over the hours. In each round: first the hunger, and then the joy.',
      shows: '10 3',
      tests: [after('let mut p = Pet { hunger: 0, joy: 5 }', 'p.wait(0)', 'p.hunger == 0 && p.joy == 5'), after('let mut p = Pet { hunger: 9, joy: 1 }', 'p.wait(1)', 'p.hunger == 10 && p.joy == 0'), after('let mut p = Pet { hunger: 0, joy: 5 }', 'p.wait(2)', 'p.hunger == 4 && p.joy == 3')],
    }),
    fnTask('hard', 'Commands as an enum', {
      prompt: 'Write an enum `Action` with `Feed`, `Play` and `Wait(i32)`, and `parse(line: &str) -> Option<Action>`: `feed`, `play`, `wait` (1 hour) and `wait 5`. Everything else, `wait x` as well, gives `None`.',
      write: '#[derive(Debug, PartialEq)]\nenum Action {\n    Feed,\n    Play,\n    Wait(i32),\n}\n\nfn parse(line: &str) -> Option<Action> {\n    match line.split_once(\' \') {\n        None => match line {\n            "feed" => Some(Action::Feed),\n            "play" => Some(Action::Play),\n            "wait" => Some(Action::Wait(1)),\n            _ => None,\n        },\n        Some(("wait", hours)) => match hours.parse() {\n            Ok(hours) => Some(Action::Wait(hours)),\n            Err(_) => None,\n        },\n        Some(_) => None,\n    }\n}',
      main: 'for line in ["feed", "wait", "wait 5", "wait x", "sing a song"] {\n    println!("{:?}", parse(line));\n}',
      hint: '`line.split_once(\' \')` is `None` for a single word. The number: `match hours.parse()` with `Ok(hours)` and `Err(_)`.',
      shows: 'Some(Feed)\nSome(Wait(1))\nSome(Wait(5))\nNone\nNone',
      calls: [['parse("play")', 'Some(Action::Play)'], ['parse("")', 'None'], ['parse("feed me")', 'None']],
    }),
    fnTask('expert', 'A day with Ferris', {
      prompt: 'Put it together. The pet is called `Ferris` and begins with 5 and 5. Each line of the input is `feed`, `play` or `wait`. For each, show `Ferris: hunger 2, joy 5, content`, and for everything else `Ferris doesn\'t understand sing`.\n\n`feed` takes 3 away from the hunger. `play` adds 3 to the joy and 1 to the hunger. `wait` adds 2 to the hunger and takes 1 away from the joy. The values stay from 0 to 10. The mood: `hungry` from a hunger of 8 on, otherwise `sad` with a joy of 2 or less, `happy` from 7 on, and otherwise `content`.',
      headers: ['std::io'],
      write: 'struct Pet {\n    hunger: i32,\n    joy: i32,\n}\n\nimpl Pet {\n    fn new() -> Self {\n        Self { hunger: 5, joy: 5 }\n    }\n\n    fn change(&mut self, hunger: i32, joy: i32) {\n        self.hunger = (self.hunger + hunger).clamp(0, 10);\n        self.joy = (self.joy + joy).clamp(0, 10);\n    }\n\n    fn act(&mut self, action: &str) -> bool {\n        match action {\n            "feed" => self.change(-3, 0),\n            "play" => self.change(1, 3),\n            "wait" => self.change(2, -1),\n            _ => return false,\n        }\n        true\n    }\n\n    fn mood(&self) -> &\'static str {\n        match (self.hunger, self.joy) {\n            (8.., _) => "hungry",\n            (_, ..=2) => "sad",\n            (_, 7..) => "happy",\n            _ => "content",\n        }\n    }\n}',
      main: 'let mut pet = Pet::new();\nfor line in io::stdin().lines() {\n    let line = line.unwrap();\n    if pet.act(line.trim()) {\n        println!("Ferris: hunger {}, joy {}, {}", pet.hunger, pet.joy, pet.mood());\n    } else {\n        println!("Ferris doesn\'t understand {}", line.trim());\n    }\n}',
      hint: '`main` calls `Pet::new()`, `pet.act(action) -> bool` and `pet.mood()`. One helper method that changes both values and keeps them from 0 to 10 saves a lot of writing.',
      input: 'feed\nplay\nwait\nsing\n',
      shows: 'Ferris: hunger 2, joy 5, content\nFerris: hunger 3, joy 8, happy\nFerris: hunger 5, joy 7, happy\nFerris doesn\'t understand sing',
      again: { input: 'wait\nwait\nwait\nfeed\nfeed\n', shows: 'Ferris: hunger 7, joy 4, content\nFerris: hunger 9, joy 3, hungry\nFerris: hunger 10, joy 2, hungry\nFerris: hunger 7, joy 2, sad\nFerris: hunger 4, joy 2, sad' },
    }),
  ],
  questions: [
    mc('Why isn\'t the mood stored in the struct?', ['It can be worked out, so it is never out of date', 'Enums can\'t be fields', 'It would take too much memory', 'It is a secret'], 0, 'Otherwise you would have to remember to update it after every change.'),
    mc('Why do `feed` and `play` need `&mut self`?', ['They change the values of the pet', 'They show something', 'They are short', 'They don\'t need it'], 0, 'With `&self`, they could only look.'),
    mc('What does `(n - 3).max(0)` give for n = 1?', ['0', '-2', '1', '3'], 0, '-2 is smaller than 0, so it is 0.', gives('0', 'let n: i32 = 1;\nprintln!("{}", (n - 3).max(0));')),
    mc('What does the pattern `8..` fit?', ['8 and everything above', 'Only 8', 'Everything below 8', 'Eight values'], 0, 'And `..=2` fits 2 and everything below.', gives('yes', 'match 12 {\n    8.. => println!("yes"),\n    _ => println!("no"),\n}')),
    mc('What should `parse` give for a word it doesn\'t know?', ['None', 'Action::Feed', 'A panic', 'An empty text'], 0, 'Then the caller decides what to do about it.'),
    mc('Why is a helper such as `change(hunger, joy)` good?', ['The limits stand in one place only', 'It makes the pet happier', 'It is needed by Rust', 'It isn\'t'], 0, 'If they change one day, you change one line.'),
  ],
})
