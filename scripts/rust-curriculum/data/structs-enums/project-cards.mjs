// Structs and enums side quest (medium): Playing cards. Lesson, Try-it snippets, challenges and quiz.
import { fnGives, fnProgram, fnTask, gives, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('medium', {
  id: 'proj_cards',
  title: 'Playing cards',
  paragraphs: [
    'A card has a suit (clubs, diamonds, hearts, spades) and a rank (2 to 10, jack, queen, king, ace). That is made for enums and structs.',
    'In the input, a card is written shortly: `QH` is the queen of hearts, `10S` the ten of spades, and `AC` the ace of clubs.',
    'You will build a game in which two players each put down a card, and then one in which a hand is worth points, as in Blackjack.',
    '| Card | Points |\n| --- | --- |\n| 2 to 10 | their number |\n| jack, queen, king | 10 |\n| ace | 11, or 1 if 11 would be too much |',
    'Everything that isn\'t a card, such as `1H` or `QX`, must be recognised. For that, there is `Option`.',
  ],
  sandboxCode: fnProgram(rust`#[derive(Debug, Clone, Copy, PartialEq)]
enum Suit {
    Clubs,
    Diamonds,
    Hearts,
    Spades,
}`, rust`for suit in [Suit::Clubs, Suit::Diamonds, Suit::Hearts, Suit::Spades] {
    print!("{suit:?} ");
}
println!();`),
  sandboxSnippets: [
    snippet('Cut off the last letter', program(rust`let text = "10S";
let (rank, suit) = text.split_at(text.len() - 1);
println!("{rank} | {suit}");`)),
  ],
  challenges: [
    fnTask('easy', 'Red or black?', {
      prompt: 'Write the method `is_red(self) -> bool` for `Suit`. Diamonds and hearts are red.',
      above: '#[derive(Clone, Copy)]\nenum Suit {\n    Clubs,\n    Diamonds,\n    Hearts,\n    Spades,\n}',
      write: 'impl Suit {\n    fn is_red(self) -> bool {\n        match self {\n            Suit::Diamonds | Suit::Hearts => true,\n            Suit::Clubs | Suit::Spades => false,\n        }\n    }\n}',
      main: 'println!("{} {}", Suit::Hearts.is_red(), Suit::Spades.is_red());',
      hint: 'A `match` with two arms, or `matches!(self, Suit::Diamonds | Suit::Hearts)`.',
      shows: 'true false',
      calls: [['Suit::Diamonds.is_red()', true], ['Suit::Clubs.is_red()', false]],
    }),
    fnTask('easy', 'From a letter', {
      prompt: 'Write `Suit::parse(letter: &str) -> Option<Suit>`: `C`, `D`, `H` or `S`. Everything else is `None`.',
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nenum Suit {\n    Clubs,\n    Diamonds,\n    Hearts,\n    Spades,\n}',
      write: 'impl Suit {\n    fn parse(letter: &str) -> Option<Suit> {\n        match letter {\n            "C" => Some(Suit::Clubs),\n            "D" => Some(Suit::Diamonds),\n            "H" => Some(Suit::Hearts),\n            "S" => Some(Suit::Spades),\n            _ => None,\n        }\n    }\n}',
      main: 'println!("{:?} {:?}", Suit::parse("H"), Suit::parse("X"));',
      hint: '`"C" => Some(Suit::Clubs)` and so on, and `_ => None` at the end.',
      shows: 'Some(Hearts) None',
      calls: [['Suit::parse("C")', 'Some(Suit::Clubs)'], ['Suit::parse("D")', 'Some(Suit::Diamonds)'], ['Suit::parse("S")', 'Some(Suit::Spades)'], ['Suit::parse("")', 'None']],
    }),
    fnTask('medium', 'The rank', {
      prompt: 'Write an enum `Rank` with `Number(i32)`, `Jack`, `Queen`, `King` and `Ace`, and `Rank::parse(text: &str) -> Option<Rank>`: `2` to `10`, `J`, `Q`, `K` and `A`. A `1` or an `11` doesn\'t exist.',
      write: '#[derive(Debug, Clone, Copy, PartialEq)]\nenum Rank {\n    Number(i32),\n    Jack,\n    Queen,\n    King,\n    Ace,\n}\n\nimpl Rank {\n    fn parse(text: &str) -> Option<Rank> {\n        match text {\n            "J" => Some(Rank::Jack),\n            "Q" => Some(Rank::Queen),\n            "K" => Some(Rank::King),\n            "A" => Some(Rank::Ace),\n            _ => match text.parse() {\n                Ok(n @ 2..=10) => Some(Rank::Number(n)),\n                _ => None,\n            },\n        }\n    }\n}',
      main: 'for text in ["7", "10", "Q", "1", "x"] {\n    println!("{:?}", Rank::parse(text));\n}',
      hint: 'For the numbers: `match text.parse() { Ok(n @ 2..=10) => Some(Rank::Number(n)), _ => None }`.',
      shows: 'Some(Number(7))\nSome(Number(10))\nSome(Queen)\nNone\nNone',
      again: { swap: [['"7", "10", "Q", "1", "x"', '"2", "J", "K", "A", "11"']], shows: 'Some(Number(2))\nSome(Jack)\nSome(King)\nSome(Ace)\nNone' },
    }),
    fnTask('medium', 'Which card wins?', {
      prompt: 'Write the method `beats(&self, other: &Card) -> bool`. The higher value wins. If both are the same, the suit decides: clubs, diamonds, hearts, spades, with spades as the highest.',
      above: '#[derive(Clone, Copy, PartialEq, PartialOrd)]\nenum Suit {\n    Clubs,\n    Diamonds,\n    Hearts,\n    Spades,\n}\n\nstruct Card {\n    value: i32,\n    suit: Suit,\n}',
      write: 'impl Card {\n    fn beats(&self, other: &Card) -> bool {\n        if self.value == other.value {\n            self.suit > other.suit\n        } else {\n            self.value > other.value\n        }\n    }\n}',
      main: 'let a = Card { value: 12, suit: Suit::Clubs };\nlet b = Card { value: 12, suit: Suit::Hearts };\nprintln!("{} {}", a.beats(&b), b.beats(&a));',
      hint: 'Thanks to `PartialOrd`, suits can be compared with `>`, in the order in which they are written down.',
      shows: 'false true',
      calls: [['Card { value: 3, suit: Suit::Clubs }.beats(&Card { value: 2, suit: Suit::Spades })', true], ['Card { value: 3, suit: Suit::Clubs }.beats(&Card { value: 3, suit: Suit::Clubs })', false]],
    }),
    fnTask('hard', 'Points of a hand', {
      prompt: 'Write `points(hand: &[Rank]) -> i32`. Numbers count as they are, jack, queen and king 10, and an ace 11. As long as it is more than 21, an ace counts only 1 instead.',
      above: '#[derive(Clone, Copy)]\nenum Rank {\n    Number(i32),\n    Jack,\n    Queen,\n    King,\n    Ace,\n}',
      write: 'fn points(hand: &[Rank]) -> i32 {\n    let mut sum = 0;\n    let mut aces = 0;\n    for rank in hand {\n        sum += match rank {\n            Rank::Number(n) => *n,\n            Rank::Jack | Rank::Queen | Rank::King => 10,\n            Rank::Ace => {\n                aces += 1;\n                11\n            }\n        };\n    }\n    while sum > 21 && aces > 0 {\n        sum -= 10;\n        aces -= 1;\n    }\n    sum\n}',
      main: 'println!("{}", points(&[Rank::Ace, Rank::King]));\nprintln!("{}", points(&[Rank::Ace, Rank::Ace, Rank::Number(9)]));',
      hint: 'Count every ace as 11 first, and count how many there are. Then take 10 away for one ace after the other, as long as it is needed.',
      shows: '21\n21',
      calls: [['points(&[])', 0], ['points(&[Rank::King, Rank::Queen, Rank::Jack])', 30], ['points(&[Rank::Ace, Rank::King, Rank::Queen])', 21], ['points(&[Rank::Ace, Rank::Ace])', 12]],
    }),
    fnTask('expert', 'At the table', {
      prompt: 'Each line of the input is a hand, with spaces between the cards: `AH KS`. Show the points for each, such as `21 points`, and with more than 21 `24 points, too many`. If two cards make exactly 21, show `Blackjack!`. If something isn\'t a card, show `1H isn\'t a card`, and nothing else for that line.',
      headers: ['std::io'],
      write: 'fn value(card: &str) -> Option<i32> {\n    if !card.is_ascii() || card.len() < 2 {\n        return None;\n    }\n    let (rank, suit) = card.split_at(card.len() - 1);\n    if !matches!(suit, "C" | "D" | "H" | "S") {\n        return None;\n    }\n    match rank {\n        "J" | "Q" | "K" => Some(10),\n        "A" => Some(11),\n        _ => match rank.parse() {\n            Ok(n @ 2..=10) => Some(n),\n            _ => None,\n        },\n    }\n}\n\nfn judge(line: &str) -> String {\n    let mut sum = 0;\n    let mut aces = 0;\n    let mut cards = 0;\n    for card in line.split_whitespace() {\n        let Some(points) = value(card) else {\n            return format!("{card} isn\'t a card");\n        };\n        if points == 11 {\n            aces += 1;\n        }\n        sum += points;\n        cards += 1;\n    }\n    while sum > 21 && aces > 0 {\n        sum -= 10;\n        aces -= 1;\n    }\n    match (sum, cards) {\n        (21, 2) => "Blackjack!".to_string(),\n        (22.., _) => format!("{sum} points, too many"),\n        _ => format!("{sum} points"),\n    }\n}',
      main: 'for line in io::stdin().lines() {\n    println!("{}", judge(&line.unwrap()));\n}',
      hint: '`main` calls `judge(line: &str) -> String`. A helper `value(card: &str) -> Option<i32>` checks one card. With `let Some(points) = value(card) else { return … };`, you leave as soon as something is wrong.',
      input: 'AH KS\n10S 5D 9C\nQH 1H\n7C 7D 7H\n',
      shows: 'Blackjack!\n24 points, too many\n1H isn\'t a card\n21 points',
      again: { input: 'AH AS 9D\n2X\n5C\n', shows: '21 points\n2X isn\'t a card\n5 points' },
    }),
  ],
  questions: [
    mc('Why is an enum better for the suit than a letter?', ['There are only the four that really exist', 'Letters can\'t be compared', 'It is shorter', 'Letters are slower'], 0, 'An `X` can\'t get any further than `parse`.'),
    mc('How are `Clubs` and `Spades` compared with `PartialOrd`?', ['By their order in the enum', 'By the alphabet', 'By their length', 'Not at all'], 0, 'What stands further down is greater.', fnGives('true', '#[derive(PartialEq, PartialOrd)]\nenum S {\n    Clubs,\n    Spades,\n}', 'println!("{}", S::Clubs < S::Spades);')),
    mc('What does `"10S".split_at(2)` give?', ['("10", "S")', '("1", "0S")', '["10", "S"]', '"10"'], 0, 'It cuts at a place, here after two bytes.', gives('("10", "S")', 'println!("{:?}", "10S".split_at(2));')),
    mc('A hand has an ace and two kings. How many points is that?', ['21', '31', '22', '11'], 0, 'The ace counts 1, because 31 would be too much.'),
    mc('Which type does `Rank::parse` give back, and why?', ['Option<Rank>, because the text may be wrong', 'Rank, because it always works', 'bool, because it is a question', 'String, because it is text'], 0, 'Whoever calls it must think about `None`.'),
    mc('What does `matches!(suit, "C" | "D")` ask?', ['Is it one of the two?', 'Is it both at once?', 'Are the two the same?', 'Does the suit exist?'], 0, 'The `|` means "or" in a pattern.', gives('true', 'let suit = "D";\nprintln!("{}", matches!(suit, "C" | "D"));')),
  ],
})
