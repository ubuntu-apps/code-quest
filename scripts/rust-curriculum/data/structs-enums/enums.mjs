// Structs and enums: Enums: one of several. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'enums',
  title: 'Enums: one of several',
  paragraphs: [
    'A struct says: this **and** that. An **enum** says: this **or** that. A traffic light is red, yellow or green, and nothing else:',
    fnExample(rust`enum Light {
    Red,
    Yellow,
    Green,
}

fn may_drive(light: Light) -> bool {
    match light {
        Light::Green => true,
        Light::Red | Light::Yellow => false,
    }
}`, rust`println!("{}", may_drive(Light::Green));`),
    'The possible values are called **variants**. You write them with the name of the type and two colons: `Light::Red`.',
    'Why not simply use a text such as `"red"`? Because then `"rde"` would be possible as well, and nobody would notice. With an enum, a wrong value can\'t even be written.',
    'And there is something better still: `match` must handle **every** variant. If you add `Light::Off` one day, Rust shows you all the places where you have to think about it. So don\'t use `_` with your own enums if you can avoid it.',
    `Enums can have methods, too, and a \`derive\`. For \`==\`, you need \`PartialEq\`, and small enums are usually \`Clone, Copy\` as well:\n\n${fnExample(rust`#[derive(Debug, Clone, Copy, PartialEq)]
enum Direction {
    North,
    East,
    South,
    West,
}

impl Direction {
    fn right(self) -> Self {
        match self {
            Direction::North => Direction::East,
            Direction::East => Direction::South,
            Direction::South => Direction::West,
            Direction::West => Direction::North,
        }
    }
}`, rust`let d = Direction::West;
println!("{:?} -> {:?}", d, d.right());`)}`,
    'With `use Direction::*;`, you may leave out the name in front.',
  ],
  sandboxCode: fnProgram(rust`#[derive(Debug, Clone, Copy, PartialEq)]
enum Size {
    Small,
    Medium,
    Large,
}

fn price(size: Size) -> i32 {
    match size {
        Size::Small => 2,
        Size::Medium => 3,
        Size::Large => 4,
    }
}`, rust`for size in [Size::Small, Size::Medium, Size::Large] {
    println!("{size:?}: {}", price(size));
}`),
  sandboxSnippets: [
    snippet('One forgotten', fnProgram(rust`// Shows an error: the match doesn't handle Off.
enum Light {
    On,
    Off,
}

fn text(light: Light) -> &'static str {
    match light {
        Light::On => "on",
    }
}`, 'println!("{}", text(Light::Off));')),
    snippet('Numbers behind them', fnProgram(rust`#[derive(Clone, Copy)]
enum Coin {
    Ten = 10,
    Fifty = 50,
}`, 'println!("{}", Coin::Ten as i32 + Coin::Fifty as i32);')),
  ],
  readMore: BOOK('ch06-01-defining-an-enum', 'The Rust Book: Defining an Enum'),
  challenges: [
    fnTask('easy', 'Your first enum', {
      prompt: 'Write an enum `Season` with `Spring`, `Summer`, `Autumn` and `Winter`, that can be shown with `{:?}`.',
      write: '#[derive(Debug)]\nenum Season {\n    Spring,\n    Summer,\n    Autumn,\n    Winter,\n}',
      main: 'println!("{:?}, {:?}", Season::Spring, Season::Winter);\nprintln!("{:?}, {:?}", Season::Summer, Season::Autumn);',
      hint: '`#[derive(Debug)]` above, and in the brackets the four names with commas.',
      shows: 'Spring, Winter\nSummer, Autumn',
      again: { swap: [['Season::Spring, Season::Winter', 'Season::Autumn, Season::Autumn']], shows: 'Autumn, Autumn\nSummer, Autumn' },
    }),
    fnTask('easy', 'What do you do at the light?', {
      prompt: 'Write `action(light: Light) -> &\'static str`: `stop` for red, `wait` for yellow, `go` for green.',
      above: 'enum Light {\n    Red,\n    Yellow,\n    Green,\n}',
      write: 'fn action(light: Light) -> &\'static str {\n    match light {\n        Light::Red => "stop",\n        Light::Yellow => "wait",\n        Light::Green => "go",\n    }\n}',
      main: 'println!("{}", action(Light::Red));',
      hint: 'A `match` with an arm for each of the three.',
      shows: 'stop',
      calls: [['action(Light::Yellow)', '"wait"'], ['action(Light::Green)', '"go"']],
    }),
    fnTask('easy', 'A new day', {
      prompt: 'Somebody added `Sunday`, and now the `match` isn\'t complete any more. Add the missing case: on Sunday, the shop is open for 0 hours.',
      starter: fnProgram('enum Day {\n    Weekday,\n    Saturday,\n    Sunday,\n}\n\nfn hours(day: Day) -> i32 {\n    match day {\n        Day::Weekday => 10,\n        Day::Saturday => 6,\n    }\n}', 'println!("{}", hours(Day::Weekday) * 5 + hours(Day::Saturday) + hours(Day::Sunday));'),
      answer: fnProgram('enum Day {\n    Weekday,\n    Saturday,\n    Sunday,\n}\n\nfn hours(day: Day) -> i32 {\n    match day {\n        Day::Weekday => 10,\n        Day::Saturday => 6,\n        Day::Sunday => 0,\n    }\n}', 'println!("{}", hours(Day::Weekday) * 5 + hours(Day::Saturday) + hours(Day::Sunday));'),
      hint: 'One more arm: `Day::Sunday => 0,`.',
      shows: '56',
      calls: [['hours(Day::Sunday)', 0], ['hours(Day::Saturday)', 6]],
      tests: [['Without a catch-all', matches('^(?![\\s\\S]*_\\s*=>)')]],
    }),
    fnTask('medium', 'Turn right', {
      prompt: 'Write the methods `right(self) -> Self`, which turns by a quarter, and `back(self) -> Self`, which turns round completely. `back` should use `right`.',
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nenum Direction {\n    North,\n    East,\n    South,\n    West,\n}',
      write: 'impl Direction {\n    fn right(self) -> Self {\n        match self {\n            Direction::North => Direction::East,\n            Direction::East => Direction::South,\n            Direction::South => Direction::West,\n            Direction::West => Direction::North,\n        }\n    }\n\n    fn back(self) -> Self {\n        self.right().right()\n    }\n}',
      main: 'println!("{:?} {:?}", Direction::North.right(), Direction::East.back());',
      hint: 'Turning round is turning right twice: `self.right().right()`.',
      shows: 'East West',
      calls: [['Direction::West.right()', 'Direction::North'], ['Direction::South.right()', 'Direction::West'], ['Direction::North.back()', 'Direction::South'], ['Direction::East.right()', 'Direction::South']],
    }),
    fnTask('medium', 'From a text', {
      prompt: 'Write `Size::parse(text: &str) -> Size`: `s` is `Small`, `l` is `Large`, and everything else is `Medium`. Capital letters are allowed, too.',
      above: '#[derive(Debug, PartialEq)]\nenum Size {\n    Small,\n    Medium,\n    Large,\n}',
      write: 'impl Size {\n    fn parse(text: &str) -> Size {\n        match text.to_lowercase().as_str() {\n            "s" => Size::Small,\n            "l" => Size::Large,\n            _ => Size::Medium,\n        }\n    }\n}',
      main: 'println!("{:?} {:?}", Size::parse("S"), Size::parse("m"));',
      hint: '`match text.to_lowercase().as_str()`, because a `String` can\'t be matched with text in quotes directly. For any text that may be typed in, a `_` is right.',
      shows: 'Small Medium',
      calls: [['Size::parse("L")', 'Size::Large'], ['Size::parse("s")', 'Size::Small'], ['Size::parse("")', 'Size::Medium']],
    }),
    fnTask('medium', 'Coins with a value', {
      prompt: 'Write the method `cents(self) -> i32` for `Coin`, and `total(coins: &[Coin]) -> i32`.',
      above: '#[derive(Clone, Copy)]\nenum Coin {\n    Ten,\n    Twenty,\n    Fifty,\n    Euro,\n}',
      write: 'impl Coin {\n    fn cents(self) -> i32 {\n        match self {\n            Coin::Ten => 10,\n            Coin::Twenty => 20,\n            Coin::Fifty => 50,\n            Coin::Euro => 100,\n        }\n    }\n}\n\nfn total(coins: &[Coin]) -> i32 {\n    let mut sum = 0;\n    for coin in coins {\n        sum += coin.cents();\n    }\n    sum\n}',
      main: 'println!("{}", total(&[Coin::Euro, Coin::Fifty, Coin::Ten]));',
      hint: 'In the loop, `coin.cents()` works although `coin` is a reference, because the enum is `Copy`.',
      shows: '160',
      calls: [['total(&[])', 0], ['total(&[Coin::Twenty, Coin::Twenty])', 40]],
    }),
    fnTask('hard', 'Rock, paper, scissors', {
      prompt: 'Write an enum `Hand` with `Rock`, `Paper` and `Scissors`, an enum `Outcome` with `Win`, `Lose` and `Draw`, and `play(me: Hand, you: Hand) -> Outcome`. Rock beats scissors, scissors beat paper, and paper beats rock.',
      write: '#[derive(Debug, Clone, Copy, PartialEq)]\nenum Hand {\n    Rock,\n    Paper,\n    Scissors,\n}\n\n#[derive(Debug, PartialEq)]\nenum Outcome {\n    Win,\n    Lose,\n    Draw,\n}\n\nfn play(me: Hand, you: Hand) -> Outcome {\n    if me == you {\n        return Outcome::Draw;\n    }\n    match (me, you) {\n        (Hand::Rock, Hand::Scissors) | (Hand::Scissors, Hand::Paper) | (Hand::Paper, Hand::Rock) => Outcome::Win,\n        _ => Outcome::Lose,\n    }\n}',
      main: 'println!("{:?}", play(Hand::Rock, Hand::Scissors));\nprintln!("{:?}", play(Hand::Rock, Hand::Paper));\nprintln!("{:?}", play(Hand::Paper, Hand::Paper));',
      hint: 'Match on the pair `(me, you)`. There are three ways to win. For `==`, `Hand` needs `PartialEq`, and to be shown, `Outcome` needs `Debug`.',
      shows: 'Win\nLose\nDraw',
      again: { swap: [['Hand::Rock, Hand::Scissors', 'Hand::Scissors, Hand::Rock'], ['Hand::Rock, Hand::Paper', 'Hand::Paper, Hand::Rock']], shows: 'Lose\nWin\nDraw' },
      tests: [['Scissors beat paper', isTrue('matches!(play(Hand::Scissors, Hand::Paper), Outcome::Win)')], ['Paper loses to scissors', isTrue('matches!(play(Hand::Paper, Hand::Scissors), Outcome::Lose)')]],
    }),
    fnTask('hard', 'The order counts', {
      prompt: 'With `PartialOrd`, variants are compared by their order. Write an enum `Level` with `Low`, `Middle` and `High`, and `highest(levels: &[Level]) -> Level`, which gives the highest one of a list. For an empty list, it is `Low`.',
      write: '#[derive(Debug, Clone, Copy, PartialEq, PartialOrd)]\nenum Level {\n    Low,\n    Middle,\n    High,\n}\n\nfn highest(levels: &[Level]) -> Level {\n    let mut best = Level::Low;\n    for &level in levels {\n        if level > best {\n            best = level;\n        }\n    }\n    best\n}',
      main: 'println!("{:?}", highest(&[Level::Low, Level::Middle, Level::Low]));',
      hint: 'The `derive` needs `Debug, Clone, Copy, PartialEq, PartialOrd`. Then `level > best` works.',
      shows: 'Middle',
      calls: [['highest(&[])', 'Level::Low'], ['highest(&[Level::High, Level::Low])', 'Level::High']],
    }),
    fnTask('expert', 'A traffic light that runs', {
      prompt: 'Write for `Light`: `next(self) -> Self` (red, red-yellow, green, yellow, and red again) and `seconds(self) -> i32` (30, 2, 25 and 3). And `state_after(seconds: i32) -> Light`, which says what the light shows after that many seconds, if it begins with red.',
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nenum Light {\n    Red,\n    RedYellow,\n    Green,\n    Yellow,\n}',
      write: 'impl Light {\n    fn next(self) -> Self {\n        match self {\n            Light::Red => Light::RedYellow,\n            Light::RedYellow => Light::Green,\n            Light::Green => Light::Yellow,\n            Light::Yellow => Light::Red,\n        }\n    }\n\n    fn seconds(self) -> i32 {\n        match self {\n            Light::Red => 30,\n            Light::RedYellow => 2,\n            Light::Green => 25,\n            Light::Yellow => 3,\n        }\n    }\n}\n\nfn state_after(seconds: i32) -> Light {\n    let mut light = Light::Red;\n    let mut left = seconds % 60;\n    while left >= light.seconds() {\n        left -= light.seconds();\n        light = light.next();\n    }\n    light\n}',
      main: 'for s in [0, 29, 30, 31, 32, 57, 60] {\n    println!("{s}: {:?}", state_after(s));\n}',
      hint: 'All four together take 60 seconds, so `seconds % 60` is enough. Then go on with `next()` as long as the time covers the whole phase.',
      shows: '0: Red\n29: Red\n30: RedYellow\n31: RedYellow\n32: Green\n57: Yellow\n60: Red',
      calls: [['state_after(59)', 'Light::Yellow'], ['state_after(6000)', 'Light::Red'], ['state_after(56)', 'Light::Green']],
    }),
    fnTask('expert', 'A robot on a grid', {
      prompt: 'A robot stands at (0, 0) and looks north. `F` is a step forward, `L` a quarter to the left, `R` one to the right. Write `walk(path: &str) -> (i32, i32)` with an enum for the direction. North makes y larger, and east makes x larger.',
      write: '#[derive(Clone, Copy)]\nenum Direction {\n    North,\n    East,\n    South,\n    West,\n}\n\nimpl Direction {\n    fn right(self) -> Self {\n        match self {\n            Direction::North => Direction::East,\n            Direction::East => Direction::South,\n            Direction::South => Direction::West,\n            Direction::West => Direction::North,\n        }\n    }\n\n    fn step(self) -> (i32, i32) {\n        match self {\n            Direction::North => (0, 1),\n            Direction::East => (1, 0),\n            Direction::South => (0, -1),\n            Direction::West => (-1, 0),\n        }\n    }\n}\n\nfn walk(path: &str) -> (i32, i32) {\n    let (mut x, mut y) = (0, 0);\n    let mut direction = Direction::North;\n    for command in path.chars() {\n        match command {\n            \'R\' => direction = direction.right(),\n            \'L\' => direction = direction.right().right().right(),\n            _ => {\n                let (dx, dy) = direction.step();\n                x += dx;\n                y += dy;\n            }\n        }\n    }\n    (x, y)\n}',
      main: 'println!("{:?}", walk("FFRFFFRF"));',
      hint: 'Two small methods help: one that turns right, and one that gives the step as `(dx, dy)`. Turning left is turning right three times.',
      shows: '(3, 1)',
      calls: [['walk("")', '(0, 0)'], ['walk("LFLF")', '(-1, -1)'], ['walk("FFLLFF")', '(0, 0)'], ['walk("RRRRF")', '(0, 1)']],
    }),
  ],
  questions: [
    mc('What does an enum describe?', ['One of several possibilities', 'Several values at once', 'A list of numbers', 'A function'], 0, 'A struct says "and", an enum says "or".'),
    mc('How do you write the variant `Red` of `Light`?', ['Light::Red', 'Light.Red', '"Red"', 'Red.Light'], 0, 'With two colons.'),
    mc('What happens if a `match` forgets a variant?', ['The program isn\'t compiled', 'Nothing happens in that case', 'The first arm is taken', 'The program stops when it runs'], 0, 'Rust names the missing one.', fnFails('E0004', 'enum L {\n    On,\n    Off,\n}', 'match L::On {\n    L::On => {}\n}')),
    mc('Why is `_` in a `match` over your own enum not so good?', ['A new variant would silently land there', 'It is slower', 'It isn\'t allowed', 'It takes more memory'], 0, 'Without it, Rust reminds you of every place.'),
    mc('What is the advantage over a text such as `"red"`?', ['A wrong value can\'t be written', 'Enums are longer', 'Texts can\'t be compared', 'There is none'], 0, '`"rde"` would be compiled, `Light::Rde` isn\'t.', fnFails('E0599', 'enum L {\n    Red,\n}', 'let l = L::Rde;')),
    mc('What do you need for `light == Light::Red`?', ['#[derive(PartialEq)]', '#[derive(Debug)]', 'Nothing', 'a match'], 0, 'Without it, only `match` works.', fnFails('E0369', 'enum L {\n    Red,\n}', 'println!("{}", L::Red == L::Red);')),
    mc('What do you call `Red`, `Yellow` and `Green` in `enum Light`?', ['Variants', 'Fields', 'Methods', 'Arms'], 0, 'Fields belong to structs, and arms to a `match`.'),
    mc('What does `matches!(light, Light::Red)` give?', ['true or false', 'The light', 'A text', 'Nothing'], 0, 'It is a short question, also without `PartialEq`.', fnGives('true', 'enum L {\n    Red,\n    Green,\n}', 'println!("{}", matches!(L::Red, L::Red));')),
    qShort('Which word begins the definition of a type that is one of several possibilities?', 'enum', 'From "enumeration".'),
  ],
})
