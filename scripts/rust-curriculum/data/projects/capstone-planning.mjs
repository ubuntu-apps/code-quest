// Capstone projects: Plan your own project. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, code, filesTask, fnProgram, fnTask, isTrue, makeTopic, matches, mc, program, qShort, rust, snippet } from '../_builders.mjs'

const CARD = rust`#[derive(Debug, Clone, PartialEq)]
struct Card {
    front: String,
    back: String,
    /// From 1 (new, or forgotten) to 5 (known well)
    level: u32,
    /// The day on which it is asked again
    due: u32,
}`
const NEW = rust`fn card(front: &str, back: &str, level: u32, due: u32) -> Card {
    Card { front: front.to_string(), back: back.to_string(), level, due }
}`
const TO_LINE = rust`fn to_line(card: &Card) -> String {
    format!("{};{};{};{}", card.front, card.back, card.level, card.due)
}`
const PAUSE = rust`fn pause(level: u32) -> u32 {
    2u32.pow(level.saturating_sub(1))
}`
const DUE = rust`fn due(cards: &[Card], today: u32) -> Vec<&Card> {
    let mut list: Vec<&Card> = cards.iter().filter(|card| card.due <= today).collect();
    list.sort_by_key(|card| (card.level, card.due));
    list
}`
const PARSE = rust`fn from_line(line: &str) -> Result<Card, String> {
    let parts: Vec<&str> = line.split(';').map(|part| part.trim()).collect();
    let [front, back, level, due] = parts[..] else {
        return Err(format!("4 parts are needed, not {}", parts.len()));
    };
    if front.is_empty() || back.is_empty() {
        return Err("a side is empty".to_string());
    }
    let number = |text: &str| text.parse::<u32>().map_err(|_| format!("{text} is no number"));
    let level = number(level)?;
    if !(1..=5).contains(&level) {
        return Err(format!("there is no level {level}"));
    }
    Ok(card(front, back, level, number(due)?))
}`
const ANSWER = rust`impl Card {
    fn answer(&mut self, given: &str, today: u32) -> bool {
        let right = given.trim().to_lowercase() == self.back.to_lowercase();
        self.level = if right { (self.level + 1).min(5) } else { 1 };
        self.due = today + pause(self.level);
        right
    }
}`
const LOAD = rust`fn load(text: &str) -> (Vec<Card>, Vec<String>) {
    let (mut cards, mut problems) = (Vec::new(), Vec::new());
    for (i, line) in text.lines().enumerate() {
        if line.trim().is_empty() {
            continue;
        }
        match from_line(line) {
            Ok(card) => cards.push(card),
            Err(reason) => problems.push(format!("line {}: {reason}", i + 1)),
        }
    }
    (cards, problems)
}`
const join = (...parts) => parts.join('\n\n')

export default makeTopic({
  id: 'capstone_planning',
  title: 'Plan your own project',
  paragraphs: [
    'You have built a spreadsheet, a game, and a computer with a compiler. The next program should be **yours**: something that you would like to have. This last project shows how to get from an idea to a program that works. As an example, we take a trainer for vocabulary.',
    '**1. Say in three sentences what it does.** "I have cards with a word on the front and its translation on the back. The program asks me the ones whose turn it is today. What I know comes back later and later, and what I have forgotten comes back tomorrow." Everything else waits. A small program that is finished is worth more than a large one that isn\'t.',
    `**2. Think about the data.** What does the program have to remember? Here it is a list of cards:\n\n${code(CARD)}`,
    '**3. Write small functions**, and try out each at once. **4. Test them**, above all at the edges: no cards at all, the highest level, today and tomorrow. **5. Think about what can go wrong**, and choose: `Option`, `Result`, or a panic? **6. Tidy up**: when a file gets long, make several out of it.',
    'Choose the simplest tool that does the job. A struct and a few functions are often enough. Traits, generics and `Rc` come when you really need them. And if the compiler complains about a borrow, a `clone()` is fine for the beginning.',
    'On your own computer, you need Rust itself. You get it from [rustup.rs](https://rustup.rs). With it comes `cargo`, your best helper:\n\n| Command | What it does |\n| --- | --- |\n| `cargo new trainer` | makes a new project |\n| `cargo run` | compiles and runs it |\n| `cargo test` | runs all tests |\n| `cargo clippy` | gives tips for better code |\n| `cargo fmt` | tidies up the spaces |\n| `cargo add rand` | adds a library of others, a crate |\n| `cargo build --release` | makes a fast version to pass on |',
    'To keep something for the next time, a program writes it into a file. `std::fs::read_to_string("cards.txt")` reads one, and `std::fs::write("cards.txt", text)` writes one. Both give a `Result`, because a file can be missing. Here in the browser, there are no files, but the rest of the program doesn\'t notice: it only works with a text.',
    'And when you get stuck? Make the problem smaller, until something works. Then add one thing after the other. The messages of the compiler are on your side, too: read them from the top, one at a time.',
  ],
  sandboxCode: fnProgram(join(CARD, NEW, DUE), rust`let cards = [card("sea", "more", 1, 3), card("crab", "rak", 4, 9), card("ship", "brod", 2, 2)];
for today in [1, 3, 9] {
    let words: Vec<&str> = due(&cards, today).iter().map(|card| card.front.as_str()).collect();
    println!("day {today}: {words:?}");
}`),
  sandboxSnippets: [
    snippet('What goes wrong', fnProgram(join(CARD, NEW, PARSE), rust`for line in ["sea;more;1;3", "sea;more", ";more;1;3", "sea;more;9;3", "sea;more;1;soon"] {
    match from_line(line) {
        Ok(card) => println!("{card:?}"),
        Err(reason) => println!("{line} -> {reason}"),
    }
}`)),
    snippet('A file that is missing', program(rust`// There are no files in the browser, so this always takes the second way.
let text = std::fs::read_to_string("cards.txt").unwrap_or_default();
println!("{} characters read", text.len());`)),
  ],
  readMore: BOOK('ch01-03-hello-cargo', 'The Rust Book: Hello, Cargo!'),
  challenges: [
    fnTask('easy', 'A card as a line', {
      prompt: 'Write `to_line(card: &Card) -> String`, for saving: `sea;more;1;3`.',
      above: join(CARD, NEW),
      write: TO_LINE,
      main: 'println!("{}", to_line(&card("sea", "more", 1, 3)));',
      hint: '`format!("{};{};{};{}", …)`',
      shows: 'sea;more;1;3',
      calls: [['to_line(&card("a b", "c", 5, 100))', '"a b;c;5;100"']],
    }),
    fnTask('easy', 'How long is the pause?', {
      prompt: 'Write `pause(level: u32) -> u32`, the number of days until a card comes again: 1 day for level 1, 2 for level 2, then 4, 8 and 16.',
      write: PAUSE,
      main: 'println!("{:?}", (1..=5).map(pause).collect::<Vec<_>>());',
      hint: 'Each time twice as many: `2u32.pow(level - 1)`. A `match` is fine, too.',
      shows: '[1, 2, 4, 8, 16]',
      calls: [['pause(1)', 1], ['pause(5)', 16]],
    }),
    fnTask('easy', 'Whose turn is it?', {
      prompt: 'Write `due(cards: &[Card], today: u32) -> Vec<&Card>`: all cards whose day is today or was before, the lowest level first. With equal levels, the one that has waited longer comes first.',
      above: join(CARD, NEW),
      write: DUE,
      main: 'let cards = [card("ship", "brod", 2, 2), card("crab", "rak", 1, 4), card("fish", "riba", 1, 9), card("sea", "more", 1, 3)];\nfor card in due(&cards, 4) {\n    println!("{} {}", card.front, card.level);\n}',
      hint: '`filter` and `collect`, and then `sort_by_key(|card| (card.level, card.due))`.',
      shows: 'sea 1\ncrab 1\nship 2',
      calls: [['due(&[], 5).len()', 0], ['due(&[card("a", "b", 1, 6)], 5).len()', 0], ['due(&[card("a", "b", 1, 5)], 5).len()', 1]],
    }),
    fnTask('medium', 'From a line to a card', {
      prompt: 'Write `from_line(line: &str) -> Result<Card, String>`, the way back. Spaces around the parts are removed. These are the mistakes: `4 parts are needed, not 2`, `a side is empty`, `x is no number` (for level or day), and `there is no level 6`.',
      above: join(CARD, NEW, TO_LINE),
      write: PARSE,
      main: 'println!("{:?}", from_line("sea; more ;1;3"));\nfor line in ["sea;more", ";more;1;3", "sea;more;one;3", "sea;more;6;3"] {\n    println!("{}", from_line(line).unwrap_err());\n}',
      hint: '`let [front, back, level, due] = parts[..] else { … };` A small closure for reading a number saves you from writing the same thing twice.',
      shows: 'Ok(Card { front: "sea", back: "more", level: 1, due: 3 })\n4 parts are needed, not 2\na side is empty\none is no number\nthere is no level 6',
      calls: [['from_line(&to_line(&card("a", "b", 5, 0)))', 'Ok(card("a", "b", 5, 0))'], ['from_line("a;b;0;1").is_err()', true], ['from_line("a;b;1;-1").is_err()', true], ['from_line("a;b;1;2;3").is_err()', true], ['from_line("a; ;1;2").is_err()', true]],
    }),
    fnTask('medium', 'Right or wrong?', {
      prompt: 'Write the method `answer(&mut self, given: &str, today: u32) -> bool`. An answer is right if it is the back, no matter whether letters are capital, and without the spaces around it. Then the level goes up by 1, but not above 5. If it is wrong, it goes back to 1. In both cases, the card comes again after the pause of its **new** level.',
      above: join(CARD, NEW, PAUSE),
      write: ANSWER,
      main: 'let mut sea = card("sea", "more", 2, 10);\nprintln!("{} {:?}", sea.answer(" More ", 10), sea);\nprintln!("{} {:?}", sea.answer("mor", 14), sea);',
      hint: 'First compare, then set the level, and then `self.due = today + pause(self.level)`.',
      shows: 'true Card { front: "sea", back: "more", level: 3, due: 14 }\nfalse Card { front: "sea", back: "more", level: 1, due: 15 }',
      tests: [after('let mut c = card("a", "É", 5, 1)', 'c.answer("é", 20)', 'c.level == 5 && c.due == 36'), ['An empty answer', isTrue('!card("a", "b", 1, 1).answer("", 1)')]],
    }),
    fnTask('medium', 'Load, and be kind', {
      prompt: 'Write `load(text: &str) -> (Vec<Card>, Vec<String>)`. One broken line shouldn\'t spoil everything: give all good cards, and a list of problems such as `line 3: a side is empty`. Empty lines are skipped, but count.',
      above: join(CARD, NEW, PARSE),
      write: LOAD,
      main: 'let (cards, problems) = load("sea;more;1;3\\n\\nship\\ncrab;rak;2;x\\nfish;riba;1;1");\nprintln!("{} cards", cards.len());\nprintln!("{}", problems.join("\\n"));',
      hint: 'A loop over `text.lines().enumerate()`, with a `match` on `from_line(line)`.',
      shows: '2 cards\nline 3: 4 parts are needed, not 1\nline 4: x is no number',
      calls: [['load("").0.len()', 0], ['load("\\n  \\n").1.len()', 0], ['load("a;b;1;1").0', 'vec![card("a", "b", 1, 1)]']],
    }),
    fnTask('hard', 'Test it yourself', {
      prompt: 'Someone else has written `answer`, in five versions. Only the first one is right. Write `is_right(f: fn(&mut Card, &str, u32) -> bool) -> bool`, which tests a version, and gives `true` only if everything is right. Think of the edges: capital letters, spaces, level 5, a wrong answer, and the day.',
      above: join(CARD, NEW, PAUSE, ANSWER, rust`fn version1(card: &mut Card, given: &str, today: u32) -> bool {
    card.answer(given, today)
}

/// Goes up above level 5
fn version2(card: &mut Card, given: &str, today: u32) -> bool {
    let level = card.level;
    let right = card.answer(given, today);
    if right {
        card.level = level + 1;
        card.due = today + pause(card.level);
    }
    right
}

/// Goes only one level down
fn version3(card: &mut Card, given: &str, today: u32) -> bool {
    let level = card.level;
    let right = card.answer(given, today);
    if !right {
        card.level = level.max(2) - 1;
        card.due = today + pause(card.level);
    }
    right
}

/// Counts from the day on which the card was due
fn version4(card: &mut Card, given: &str, today: u32) -> bool {
    let before = card.due;
    let right = card.answer(given, today);
    card.due = before + pause(card.level);
    right
}

/// Doesn't like spaces
fn version5(card: &mut Card, given: &str, today: u32) -> bool {
    let given = if given.trim() == given { given } else { "?" };
    card.answer(given, today)
}`),
      write: rust`fn is_right(f: fn(&mut Card, &str, u32) -> bool) -> bool {
    // level before, answer, right?, level after, due
    let cases = [
        (1, "more", true, 2, 12),
        (3, "MORE", true, 4, 18),
        (2, " more ", true, 3, 14),
        (5, "more", true, 5, 26),
        (4, "moon", false, 1, 11),
        (1, "", false, 1, 11),
        (5, "mor", false, 1, 11),
    ];
    cases.iter().all(|(level, given, right, after, due)| {
        let mut sea = card("sea", "more", *level, 7);
        f(&mut sea, given, 10) == *right && sea == card("sea", "more", *after, *due)
    })
}`,
      main: 'for version in [version1, version2, version3, version4, version5] {\n    println!("{}", is_right(version));\n}',
      hint: 'A table of cases: the level before, the answer, and what should come out. The day of the card should be another one than today.',
      shows: 'true\nfalse\nfalse\nfalse\nfalse',
      tests: [
        ['It finds one that is always right', isTrue('!is_right(|c, _, today| { let back = c.back.clone(); c.answer(&back, today) })')],
        ['It finds one that forgets capital letters', isTrue('!is_right(|c, given, today| { let g = if given.to_lowercase() == given { given } else { "?" }; c.answer(g, today) })')],
        ['It finds one that never says the day', isTrue('!is_right(|c, given, today| { let r = c.answer(given, today); c.due = 0; r })')],
      ],
      typedOk: true,
    }),
    fnTask('hard', 'What is coming up?', {
      prompt: 'Write `plan(cards: &[Card], today: u32) -> String`. It shows for today and the next 6 days how many cards are due, one line for each day: `day 10 ###`. Cards that should have come earlier count for today. Days without a card have only the word and the number, without a space at the end. Below stands the summary: `5 cards, 2 known well` (level 5). For one card, it is `1 card`.',
      above: join(CARD, NEW),
      write: rust`fn plan(cards: &[Card], today: u32) -> String {
    let mut lines: Vec<String> = (today..today + 7)
        .map(|day| {
            let count = cards.iter().filter(|card| card.due.max(today) == day).count();
            format!("day {day} {}", "#".repeat(count)).trim_end().to_string()
        })
        .collect();
    let known = cards.iter().filter(|card| card.level == 5).count();
    let word = if cards.len() == 1 { "card" } else { "cards" };
    lines.push(format!("{} {word}, {known} known well", cards.len()));
    lines.join("\n")
}`,
      main: 'let cards = [card("a", "b", 1, 3), card("c", "d", 5, 10), card("e", "f", 2, 12), card("g", "h", 5, 40)];\nprintln!("{}", plan(&cards, 10));',
      hint: '`card.due.max(today)` moves everything that is late to today. `"#".repeat(count)` makes the bar.',
      shows: 'day 10 ##\nday 11\nday 12 #\nday 13\nday 14\nday 15\nday 16\n4 cards, 2 known well',
      calls: [['plan(&[], 1).lines().last().unwrap()', '"0 cards, 0 known well"'], ['plan(&[card("a", "b", 5, 7)], 1)', '"day 1\\nday 2\\nday 3\\nday 4\\nday 5\\nday 6\\nday 7 #\\n1 card, 1 known well"']],
    }),
    fnTask('expert', 'The first version', {
      prompt: 'Put it together to a program that somebody can use. The first line of the input is the day of today. Then come commands: `add sea = more` makes a new card (level 1, due today). `learn` asks all cards that are due, one after the other: it shows `sea?`, and the **next line** of the input is the answer. After that it shows `right`, or `wrong: more`. If nothing is due, it shows `nothing to do`. `next` begins a new day, and shows `day 6`. `save` shows all cards as lines. Unknown commands give `Sorry, I don\'t know that.`, and so does an `add` without two sides. Empty lines do nothing.',
      headers: ['std::io'],
      starter: fnProgram(join(CARD, NEW, TO_LINE, PAUSE, ANSWER), 'let text = io::read_to_string(io::stdin()).unwrap();\nlet mut lines = text.lines();\nlet mut today: u32 = lines.next().unwrap().trim().parse().unwrap();\nlet mut cards: Vec<Card> = Vec::new();\n// your turn', ['std::io']),
      answer: fnProgram(join(CARD, NEW, TO_LINE, PAUSE, ANSWER, rust`fn new_card(sides: &str, today: u32) -> Option<Card> {
    let (front, back) = sides.split_once('=')?;
    let (front, back) = (front.trim(), back.trim());
    if front.is_empty() || back.is_empty() { None } else { Some(card(front, back, 1, today)) }
}

fn learn<'a>(cards: &mut [Card], today: u32, answers: &mut impl Iterator<Item = &'a str>) {
    let mut asked: Vec<&mut Card> = cards.iter_mut().filter(|card| card.due <= today).collect();
    asked.sort_by_key(|card| (card.level, card.due));
    if asked.is_empty() {
        println!("nothing to do");
    }
    for card in asked {
        println!("{}?", card.front);
        if card.answer(answers.next().unwrap_or(""), today) {
            println!("right");
        } else {
            println!("wrong: {}", card.back);
        }
    }
}`), rust`let text = io::read_to_string(io::stdin()).unwrap();
let mut lines = text.lines();
let mut today: u32 = lines.next().unwrap().trim().parse().unwrap();
let mut cards: Vec<Card> = Vec::new();
while let Some(line) = lines.next() {
    match line.trim().split_once(' ').unwrap_or((line.trim(), "")) {
        ("", _) => {}
        ("add", sides) => match new_card(sides, today) {
            Some(card) => cards.push(card),
            None => println!("Sorry, I don't know that."),
        },
        ("learn", "") => learn(&mut cards, today, &mut lines),
        ("next", "") => {
            today += 1;
            println!("day {today}");
        }
        ("save", "") => cards.iter().for_each(|card| println!("{}", to_line(card))),
        _ => println!("Sorry, I don't know that."),
    }
}`, ['std::io']),
      hint: 'Use `while let Some(line) = lines.next()`, and not `for`: so `learn` can take further lines itself. Cards are asked in the same order as in "Whose turn is it?": lowest level first, then the longest wait. `iter_mut().filter(…)` gives you a list of `&mut Card`.',
      input: '5\nadd sea = more\nadd ship = brod\nlearn\nMore\nboat\nlearn\ndance\nadd fish\n\nnext\nlearn\nbrod\nsave\n',
      shows: "sea?\nright\nship?\nwrong: brod\nnothing to do\nSorry, I don't know that.\nSorry, I don't know that.\nday 6\nship?\nright\nsea;more;2;7\nship;brod;2;8",
      again: [{ input: '1\nlearn\nadd a = b\nadd c = d\nlearn\nb\nx\nnext\nnext\nadd e = f\nlearn\nd\nf\nb\nsave\nadd = b\n', shows: "nothing to do\na?\nright\nc?\nwrong: d\nday 2\nday 3\nc?\nright\ne?\nright\na?\nright\na;b;3;7\nc;d;2;5\ne;f;2;5\nSorry, I don't know that." }],
    }),
    filesTask('expert', 'Ready to grow', {
      prompt: 'Now take the program apart into files. `trainer.rs` is a module of its own, and `main.rs` uses it. The type `Trainer` protects the rules, so its fields are private. It can do four things: `Trainer::new()`, `add(&mut self, front: &str, back: &str) -> Result<(), String>` (the mistakes are `a side is empty` and `sea is there already`), `ask(&self) -> Option<&str>`, the front of the card with the lowest level (with a tie, the one that was added first), and `answer(&mut self, given: &str) -> Option<bool>`, which answers just this card: right means one level up, and wrong back to 1. From level 5 on, a card is known, and isn\'t asked any more. `main.rs` holds the tests, and should show `all fine`.',
      files: {
        'trainer.rs': rust`struct Card {
    front: String,
    back: String,
    level: u32,
}

#[derive(Default)]
pub struct Trainer {
    cards: Vec<Card>,
}

impl Trainer {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn add(&mut self, front: &str, back: &str) -> Result<(), String> {
        if front.is_empty() || back.is_empty() {
            return Err("a side is empty".to_string());
        }
        if self.cards.iter().any(|card| card.front == front) {
            return Err(format!("{front} is there already"));
        }
        self.cards.push(Card { front: front.to_string(), back: back.to_string(), level: 1 });
        Ok(())
    }

    /// The place of the card whose turn it is
    fn current(&self) -> Option<usize> {
        (0..self.cards.len()).filter(|i| self.cards[*i].level < 5).min_by_key(|i| self.cards[*i].level)
    }

    pub fn ask(&self) -> Option<&str> {
        self.current().map(|i| self.cards[i].front.as_str())
    }

    pub fn answer(&mut self, given: &str) -> Option<bool> {
        let i = self.current()?;
        let card = &mut self.cards[i];
        let right = card.back == given;
        card.level = if right { card.level + 1 } else { 1 };
        Some(right)
    }
}`,
        'main.rs': rust`mod trainer;
use trainer::Trainer;

fn check(what: &str, fine: bool) {
    if !fine {
        println!("WRONG: {what}");
        std::process::exit(0);
    }
}

fn main() {
    let mut trainer = Trainer::new();
    check("empty", trainer.ask().is_none() && trainer.answer("x").is_none());
    check("add", trainer.add("sea", "more").is_ok() && trainer.add("ship", "brod").is_ok());
    check("twice", trainer.add("sea", "x") == Err("sea is there already".to_string()));
    check("a side is empty", trainer.add("", "x").is_err() && trainer.add("x", "").is_err());
    check("the first one", trainer.ask() == Some("sea"));
    check("right", trainer.answer("more") == Some(true));
    check("then the other", trainer.ask() == Some("ship"));
    check("wrong", trainer.answer("boat") == Some(false) && trainer.ask() == Some("ship"));
    println!("all fine");
}`,
      },
      starter: { 'trainer.rs': '// your turn' },
      hint: 'What others may use gets a `pub`, and the rest stays private: the fields, and a helper that finds the place of the current card. `min_by_key` gives the first one with a tie.',
      shows: 'all fine',
      calls: [
        ['{ let mut t = trainer::Trainer::new(); t.add("a", "b").unwrap(); (0..4).all(|_| t.answer("b") == Some(true)) && t.ask().is_none() }', true],
        ['{ let mut t = trainer::Trainer::new(); t.add("a", "b").unwrap(); t.add("c", "d").unwrap(); t.answer("b"); t.answer("d"); t.ask() == Some("a") }', true],
        ['{ let mut t = trainer::Trainer::new(); t.add("a", "b").unwrap(); t.answer("b"); t.answer("b"); t.answer("x"); (0..4).all(|_| t.answer("b") == Some(true)) && t.answer("b").is_none() }', true],
      ],
      tests: [['The fields are private', matches('^(?![\\s\\S]*pub\\s+(cards|level|front|back)\\s*:)')]],
      typedOk: true,
    }),
  ],
  questions: [
    mc('What comes first in a project of your own?', ['A few sentences about what the program does', 'The fastest algorithm', 'A nice logo', 'The tests of others'], 0, 'If you can\'t say it, you can\'t program it either.'),
    mc('Why should the first version be small?', ['It gets finished, and can grow from there', 'Rust allows only small programs', 'Large programs are forbidden', 'It saves memory'], 0, 'Finished and small is better than large and never finished.'),
    mc('Which command makes a new Rust project called `trainer`?', ['cargo new trainer', 'cargo run trainer', 'rust make trainer', 'cargo add trainer'], 0, 'It makes a folder with a `Cargo.toml` and a `src/main.rs`.'),
    mc('What does `cargo clippy` do?', ['It gives tips for better code', 'It draws a paper clip', 'It makes the program shorter', 'It deletes mistakes'], 0, 'It knows several hundred typical weak points.'),
    mc('What is a crate?', ['A library or program that others can use', 'A mistake', 'A box on the heap', 'A test'], 0, 'With `cargo add`, you bring one into your project. You find them on crates.io.'),
    mc('Why does `std::fs::read_to_string` give a `Result`?', ['The file may be missing', 'Files are always large', 'So that it is faster', 'It gives a String'], 0, 'With `unwrap_or_default()`, a missing file is simply an empty text.'),
    mc('Why is it good that `load` takes a text, and not the name of a file?', ['It can be tested without a file', 'Files are slow', 'Texts are safer', 'It isn\'t'], 0, 'Reading the file stays in one single place.'),
    mc('You are stuck. What helps most?', ['Make the problem smaller, until something works', 'Write everything anew', 'Change several places at once', 'Switch off the compiler'], 0, 'Then add one thing after the other.'),
    qShort('Which command compiles your project and runs it at once? Write two words.', 'cargo run', 'And with `--release`, it gets a lot faster.'),
  ],
})
