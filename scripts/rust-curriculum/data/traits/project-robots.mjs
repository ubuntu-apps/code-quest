// Traits and generics side quest (hard): Robot arena. Lesson, Try-it snippets, challenges and quiz.
import { after, fnExample, fnProgram, fnTask, gives, isTrue, makeProject, mc, rust } from '../_builders.mjs'

export default makeProject('hard', {
  id: 'proj_robots',
  title: 'Robot arena',
  paragraphs: [
    'Robots run around on a field and collect coins. Each kind thinks in its own way, but the arena treats all of them alike: it asks each one in turn, "what do you do?".',
    fnExample(rust`#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
struct Place {
    x: i32,
    y: i32,
}

#[derive(Debug, Clone, Copy, PartialEq)]
enum Move {
    Left,
    Right,
    Up,
    Down,
    Stay,
}

trait Brain {
    fn decide(&mut self, me: Place, coins: &[Place]) -> Move;
}

struct Lazy;

impl Brain for Lazy {
    fn decide(&mut self, _me: Place, _coins: &[Place]) -> Move {
        Move::Stay
    }
}`, 'println!("{:?}", Lazy.decide(Place { x: 0, y: 0 }, &[]));'),
    '`x` goes to the right, and `y` goes down, as on a screen.',
    'Nearly everything from this quest is needed: a trait, boxes with different brains, `+` for places, an order for the winners, and an iterator for the rounds.',
    'Real games and simulations are built just like this. A new brain can be plugged in without touching the arena.',
  ],
  sandboxCode: fnProgram(rust`#[derive(Debug, Clone, Copy, PartialEq)]
struct Place {
    x: i32,
    y: i32,
}

impl Place {
    fn way_to(self, other: Place) -> i32 {
        (self.x - other.x).abs() + (self.y - other.y).abs()
    }
}`, rust`let me = Place { x: 1, y: 1 };
let coins = [Place { x: 5, y: 5 }, Place { x: 2, y: 3 }];
let next = coins.iter().min_by_key(|coin| me.way_to(**coin));
println!("{next:?}");`),
  challenges: [
    fnTask('easy', 'One step', {
      prompt: 'Give `Place` a `+ Move`, which gives the new place. `y` gets larger when going down.',
      headers: ['std::ops::Add'],
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nstruct Place {\n    x: i32,\n    y: i32,\n}\n\n#[derive(Debug, Clone, Copy, PartialEq)]\nenum Move {\n    Left,\n    Right,\n    Up,\n    Down,\n    Stay,\n}',
      write: 'impl Add<Move> for Place {\n    type Output = Place;\n\n    fn add(self, step: Move) -> Place {\n        let (dx, dy) = match step {\n            Move::Left => (-1, 0),\n            Move::Right => (1, 0),\n            Move::Up => (0, -1),\n            Move::Down => (0, 1),\n            Move::Stay => (0, 0),\n        };\n        Place { x: self.x + dx, y: self.y + dy }\n    }\n}',
      main: 'let start = Place { x: 2, y: 2 };\nprintln!("{:?}", start + Move::Right + Move::Down + Move::Down);',
      hint: '`impl Add<Move> for Place`, and in it a `match` that gives a pair `(dx, dy)`.',
      shows: 'Place { x: 3, y: 4 }',
      calls: [['Place { x: 0, y: 0 } + Move::Left', 'Place { x: -1, y: 0 }'], ['Place { x: 0, y: 0 } + Move::Up', 'Place { x: 0, y: -1 }'], ['Place { x: 5, y: 6 } + Move::Stay', 'Place { x: 5, y: 6 }']],
    }),
    fnTask('easy', 'A simple brain', {
      prompt: 'Write two brains. `Lazy` always stays. `Turner` goes right, down, left, up, right … in turn, beginning with right. `Turner::new()` makes one.',
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nenum Move {\n    Left,\n    Right,\n    Up,\n    Down,\n    Stay,\n}\n\ntrait Brain {\n    fn decide(&mut self) -> Move;\n}',
      write: 'struct Lazy;\n\nstruct Turner {\n    turn: usize,\n}\n\nimpl Turner {\n    fn new() -> Self {\n        Self { turn: 0 }\n    }\n}\n\nimpl Brain for Lazy {\n    fn decide(&mut self) -> Move {\n        Move::Stay\n    }\n}\n\nimpl Brain for Turner {\n    fn decide(&mut self) -> Move {\n        let step = [Move::Right, Move::Down, Move::Left, Move::Up][self.turn];\n        self.turn = (self.turn + 1) % 4;\n        step\n    }\n}',
      main: 'let mut brains: Vec<Box<dyn Brain>> = vec![Box::new(Lazy), Box::new(Turner::new())];\nfor _ in 0..3 {\n    for brain in brains.iter_mut() {\n        println!("{:?}", brain.decide());\n    }\n}',
      hint: 'The turner needs a number from 0 to 3: `self.turn = (self.turn + 1) % 4`.',
      shows: 'Stay\nRight\nStay\nDown\nStay\nLeft',
      tests: [after('let mut t = Turner::new()', 't.decide()', 't.decide() == Move::Down')],
    }),
    fnTask('medium', 'To the nearest coin', {
      prompt: 'Write the brain `Greedy`: it goes to the nearest coin, counted in steps (with a tie, the first one in the list). First it goes left or right until `x` is right, and then up or down. Without coins, it stays.',
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nstruct Place {\n    x: i32,\n    y: i32,\n}\n\n#[derive(Debug, Clone, Copy, PartialEq)]\nenum Move {\n    Left,\n    Right,\n    Up,\n    Down,\n    Stay,\n}\n\ntrait Brain {\n    fn decide(&mut self, me: Place, coins: &[Place]) -> Move;\n}\n\nstruct Greedy;',
      write: 'impl Brain for Greedy {\n    fn decide(&mut self, me: Place, coins: &[Place]) -> Move {\n        let way = |coin: &&Place| (coin.x - me.x).abs() + (coin.y - me.y).abs();\n        let Some(goal) = coins.iter().min_by_key(way) else {\n            return Move::Stay;\n        };\n        if goal.x < me.x {\n            Move::Left\n        } else if goal.x > me.x {\n            Move::Right\n        } else if goal.y < me.y {\n            Move::Up\n        } else if goal.y > me.y {\n            Move::Down\n        } else {\n            Move::Stay\n        }\n    }\n}',
      main: 'let me = Place { x: 3, y: 3 };\nlet coins = [Place { x: 9, y: 9 }, Place { x: 3, y: 1 }];\nprintln!("{:?} {:?}", Greedy.decide(me, &coins), Greedy.decide(me, &coins[..1]));\nprintln!("{:?}", Greedy.decide(me, &[]));',
      hint: 'The number of steps is `(coin.x - me.x).abs() + (coin.y - me.y).abs()`. `min_by_key` gives the first one with a tie.',
      shows: 'Up Right\nStay',
      calls: [['Greedy.decide(Place { x: 5, y: 0 }, &[Place { x: 4, y: 4 }])', 'Move::Left'], ['Greedy.decide(Place { x: 0, y: 0 }, &[Place { x: 0, y: 2 }, Place { x: 2, y: 0 }])', 'Move::Down'], ['Greedy.decide(Place { x: 1, y: 1 }, &[Place { x: 1, y: 1 }])', 'Move::Stay']],
    }),
    fnTask('medium', 'The winners', {
      prompt: 'Write an order for `Score`, so that `sort()` puts the best first: most coins first, then fewest steps, and then by name. Then `podium(scores: Vec<Score>) -> Vec<String>`, the names of the first three.',
      headers: ['std::cmp::Ordering'],
      above: '#[derive(Debug, Clone, PartialEq, Eq)]\nstruct Score {\n    name: String,\n    coins: u32,\n    steps: u32,\n}\n\nfn score(name: &str, coins: u32, steps: u32) -> Score {\n    Score { name: name.to_string(), coins, steps }\n}',
      write: 'impl Ord for Score {\n    fn cmp(&self, other: &Self) -> Ordering {\n        let coins = other.coins.cmp(&self.coins);\n        coins.then(self.steps.cmp(&other.steps)).then(self.name.cmp(&other.name))\n    }\n}\n\nimpl PartialOrd for Score {\n    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {\n        Some(self.cmp(other))\n    }\n}\n\nfn podium(mut scores: Vec<Score>) -> Vec<String> {\n    scores.sort();\n    scores.into_iter().take(3).map(|score| score.name).collect()\n}',
      main: 'let scores = vec![score("Rusty", 3, 40), score("Bolt", 5, 70), score("Ada", 3, 40), score("Zip", 3, 20)];\nprintln!("{:?}", podium(scores));',
      hint: 'For "most first", compare `other` with `self`. Then two times `.then(…)`.',
      shows: '["Bolt", "Zip", "Ada"]',
      calls: [['podium(vec![])', 'Vec::<String>::new()'], ['score("a", 1, 1) < score("b", 1, 1)', true], ['score("a", 0, 0) < score("b", 1, 99)', false]],
    }),
    fnTask('hard', 'The arena', {
      prompt: 'Write `Arena` with `new(size: i32, coins: Vec<Place>) -> Self`, `add(&mut self, start: Place, brain: Box<dyn Brain>)` and `round(&mut self) -> usize`. In a round, each robot in turn decides and moves. A step out of the field (x and y are from 0 to `size - 1`) doesn\'t happen. If a coin lies on the new place, the robot gets it, and it is gone from the field. The result is the number of coins that are left. And `coins_of(&self, robot: usize) -> u32`.',
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nstruct Place {\n    x: i32,\n    y: i32,\n}\n\n#[derive(Debug, Clone, Copy, PartialEq)]\nenum Move {\n    Left,\n    Right,\n    Down,\n}\n\nimpl Place {\n    fn step(self, step: Move) -> Place {\n        match step {\n            Move::Left => Place { x: self.x - 1, ..self },\n            Move::Right => Place { x: self.x + 1, ..self },\n            Move::Down => Place { y: self.y + 1, ..self },\n        }\n    }\n}\n\ntrait Brain {\n    fn decide(&mut self, me: Place, coins: &[Place]) -> Move;\n}\n\nstruct Always(Move);\n\nimpl Brain for Always {\n    fn decide(&mut self, _me: Place, _coins: &[Place]) -> Move {\n        self.0\n    }\n}',
      write: 'struct Robot {\n    place: Place,\n    coins: u32,\n    brain: Box<dyn Brain>,\n}\n\nstruct Arena {\n    size: i32,\n    coins: Vec<Place>,\n    robots: Vec<Robot>,\n}\n\nimpl Arena {\n    fn new(size: i32, coins: Vec<Place>) -> Self {\n        Self { size, coins, robots: Vec::new() }\n    }\n\n    fn add(&mut self, start: Place, brain: Box<dyn Brain>) {\n        self.robots.push(Robot { place: start, coins: 0, brain });\n    }\n\n    fn round(&mut self) -> usize {\n        let field = 0..self.size;\n        for robot in &mut self.robots {\n            let step = robot.brain.decide(robot.place, &self.coins);\n            let next = robot.place.step(step);\n            if field.contains(&next.x) && field.contains(&next.y) {\n                robot.place = next;\n            }\n            if let Some(i) = self.coins.iter().position(|coin| *coin == robot.place) {\n                self.coins.remove(i);\n                robot.coins += 1;\n            }\n        }\n        self.coins.len()\n    }\n\n    fn coins_of(&self, robot: usize) -> u32 {\n        self.robots[robot].coins\n    }\n}',
      main: 'let mut arena = Arena::new(3, vec![Place { x: 1, y: 0 }, Place { x: 2, y: 0 }, Place { x: 0, y: 2 }]);\narena.add(Place { x: 0, y: 0 }, Box::new(Always(Move::Right)));\narena.add(Place { x: 0, y: 0 }, Box::new(Always(Move::Down)));\nfor _ in 0..4 {\n    print!("{} ", arena.round());\n}\nprintln!("{} {}", arena.coins_of(0), arena.coins_of(1));',
      hint: 'A struct `Robot` with place, coins and brain. `for robot in &mut self.robots` borrows only this field, so you can still use `self.coins` in the loop.',
      shows: '2 0 0 0 2 1',
      tests: [['Two want the same coin', isTrue('{ let mut a = Arena::new(5, vec![Place { x: 2, y: 0 }]); a.add(Place { x: 1, y: 0 }, Box::new(Always(Move::Right))); a.add(Place { x: 3, y: 0 }, Box::new(Always(Move::Left))); a.round() == 0 && a.coins_of(0) == 1 && a.coins_of(1) == 0 }')], ['Stays on the field', isTrue('{ let mut a = Arena::new(1, vec![]); a.add(Place { x: 0, y: 0 }, Box::new(Always(Move::Left))); a.round() == 0 }')]],
    }),
    fnTask('expert', 'The tournament', {
      prompt: 'Read a field from the input: `.` is empty, `o` a coin, and letters are robots: `G` goes to the nearest coin, as in the third challenge, `R` runs to the right until it meets the edge, then to the left, and so on (at the edge, it turns around and moves in the same round, if there is room). Play until all coins are gone, but at most 20 rounds. In each round, the robots move in the order in which they stand in the input, line by line. They may share a place. Show `After 3 rounds`, and then the robots, the best first: `G 2`. With the same number of coins, the order of the input stays.',
      headers: ['std::io'],
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nstruct Place {\n    x: i32,\n    y: i32,\n}\n\ntrait Brain {\n    fn decide(&mut self, me: Place, coins: &[Place], width: i32) -> (i32, i32);\n}',
      write: "struct Greedy;\n\nstruct Runner {\n    direction: i32,\n}\n\nimpl Brain for Greedy {\n    fn decide(&mut self, me: Place, coins: &[Place], _width: i32) -> (i32, i32) {\n        let way = |coin: &&Place| (coin.x - me.x).abs() + (coin.y - me.y).abs();\n        match coins.iter().min_by_key(way) {\n            Some(goal) if goal.x != me.x => ((goal.x - me.x).signum(), 0),\n            Some(goal) => (0, (goal.y - me.y).signum()),\n            None => (0, 0),\n        }\n    }\n}\n\nimpl Brain for Runner {\n    fn decide(&mut self, me: Place, _coins: &[Place], width: i32) -> (i32, i32) {\n        if !(0..width).contains(&(me.x + self.direction)) {\n            self.direction = -self.direction;\n        }\n        if (0..width).contains(&(me.x + self.direction)) { (self.direction, 0) } else { (0, 0) }\n    }\n}\n\nstruct Robot {\n    name: char,\n    place: Place,\n    coins: u32,\n    brain: Box<dyn Brain>,\n}\n\nstruct Arena {\n    width: i32,\n    coins: Vec<Place>,\n    robots: Vec<Robot>,\n}\n\nfn read(text: &str) -> Arena {\n    let mut arena = Arena { width: 0, coins: Vec::new(), robots: Vec::new() };\n    for (y, line) in text.lines().enumerate() {\n        arena.width = arena.width.max(line.chars().count() as i32);\n        for (x, name) in line.chars().enumerate() {\n            let place = Place { x: x as i32, y: y as i32 };\n            let brain: Box<dyn Brain> = match name {\n                'o' => {\n                    arena.coins.push(place);\n                    continue;\n                }\n                'G' => Box::new(Greedy),\n                'R' => Box::new(Runner { direction: 1 }),\n                _ => continue,\n            };\n            arena.robots.push(Robot { name, place, coins: 0, brain });\n        }\n    }\n    arena\n}\n\nfn play(arena: &mut Arena) -> u32 {\n    for round in 0..20 {\n        if arena.coins.is_empty() {\n            return round;\n        }\n        for robot in &mut arena.robots {\n            let (dx, dy) = robot.brain.decide(robot.place, &arena.coins, arena.width);\n            robot.place = Place { x: robot.place.x + dx, y: robot.place.y + dy };\n            if let Some(i) = arena.coins.iter().position(|coin| *coin == robot.place) {\n                arena.coins.remove(i);\n                robot.coins += 1;\n            }\n        }\n    }\n    20\n}",
      main: 'let text = io::read_to_string(io::stdin()).unwrap();\nlet mut arena = read(&text);\nlet rounds = play(&mut arena);\nprintln!("After {rounds} rounds");\narena.robots.sort_by(|a, b| b.coins.cmp(&a.coins));\nfor robot in &arena.robots {\n    println!("{} {}", robot.name, robot.coins);\n}',
      hint: '`main` calls `read(text: &str) -> Arena` and `play(arena: &mut Arena) -> u32`, and uses the fields `arena.robots`, `robot.name: char` and `robot.coins: u32`. A step is a pair `(dx, dy)`. `n.signum()` gives -1, 0 or 1.',
      input: 'R..o\n....\nG..o\n',
      shows: 'After 3 rounds\nR 1\nG 1',
      again: [{ input: 'oR.\n..G\n..o\n', shows: 'After 3 rounds\nR 1\nG 1' }, { input: 'R\no\n', shows: 'After 20 rounds\nR 0' }, { input: 'G.oo.R\n', shows: 'After 2 rounds\nG 1\nR 1' }],
    }),
  ],
  questions: [
    mc('Why does the arena keep `Box<dyn Brain>`, and not one type?', ['Robots with different brains are in one list', 'A brain is too large for memory', 'Boxes are faster', 'Because of the coins'], 0, 'The arena only knows the trait.'),
    mc('Why does `decide` get `&[Place]`, and not a `Vec<Place>`?', ['The brain only looks at the coins', 'Vectors can\'t be passed', 'So it can take coins away', 'It is shorter'], 0, 'A brain can\'t cheat like that: it can\'t change the coins.'),
    mc('What does `(-7i32).signum()` give?', ['-1', '7', '1', '0'], 0, 'Only the direction: -1, 0 or 1.', gives('-1', 'println!("{}", (-7i32).signum());')),
    mc('What does `min_by_key` give if two coins are equally near?', ['The first one', 'The last one', 'Both', 'None'], 0, '`max_by_key`, in contrast, gives the last one.', gives('Some((1, 0))', 'println!("{:?}", [(1, 0), (1, 5)].iter().min_by_key(|p| p.0));')),
    mc('What is the advantage of a trait for the brains?', ['New kinds can be added without changing the arena', 'The robots become smarter', 'The program needs no memory', 'There are fewer types'], 0, 'That is how plug-ins work.'),
    mc('`sort_by` keeps values that are equal in their old order. What is that called?', ['The sorting is stable', 'The sorting is lazy', 'The sorting is generic', 'The sorting is safe'], 0, 'So the order of the input stays with a tie.'),
  ],
})
