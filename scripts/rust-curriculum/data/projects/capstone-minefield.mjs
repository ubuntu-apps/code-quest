// Capstone projects: The minefield. Lesson, Try-it snippets, challenges and quiz.
import { code, fnProgram, fnTask, gives, isTrue, makeTopic, mc, program, qShort, rust, snippet, STD } from '../_builders.mjs'

const TYPES = rust`#[derive(Debug, Clone, Copy, PartialEq, Default)]
enum State {
    #[default]
    Hidden,
    Flagged,
    Open,
}

#[derive(Debug, Clone, Copy, Default)]
struct Cell {
    mine: bool,
    state: State,
}

#[derive(Debug, Clone, Default)]
struct Field {
    width: usize,
    height: usize,
    /// Row by row: the cell (x, y) is number y * width + x
    cells: Vec<Cell>,
}`
const READ = rust`fn read(text: &str) -> Field {
    let lines: Vec<&str> = text.lines().collect();
    let cells = lines.iter().flat_map(|line| line.chars()).map(|c| Cell { mine: c == '*', ..Default::default() }).collect();
    Field { width: lines.first().map_or(0, |line| line.chars().count()), height: lines.len(), cells }
}`
const NEIGHBOURS = rust`impl Field {
    fn neighbours(&self, x: usize, y: usize) -> Vec<(usize, usize)> {
        let mut list = Vec::new();
        for ny in y.saturating_sub(1)..(y + 2).min(self.height) {
            for nx in x.saturating_sub(1)..(x + 2).min(self.width) {
                if (nx, ny) != (x, y) {
                    list.push((nx, ny));
                }
            }
        }
        list
    }
}`
const AROUND = rust`impl Field {
    fn cell(&self, x: usize, y: usize) -> &Cell {
        &self.cells[y * self.width + x]
    }

    fn mines_around(&self, x: usize, y: usize) -> usize {
        self.neighbours(x, y).iter().filter(|(nx, ny)| self.cell(*nx, *ny).mine).count()
    }
}`
const DRAW = rust`impl Field {
    fn sign(&self, x: usize, y: usize) -> char {
        let cell = self.cell(x, y);
        match (cell.state, self.mines_around(x, y)) {
            (State::Hidden, _) => '#',
            (State::Flagged, _) => 'F',
            (State::Open, _) if cell.mine => '*',
            (State::Open, 0) => '.',
            (State::Open, n) => char::from_digit(n as u32, 10).unwrap(),
        }
    }

    fn draw(&self) -> String {
        let lines: Vec<String> = (0..self.height).map(|y| (0..self.width).map(|x| self.sign(x, y)).collect()).collect();
        lines.join("\n")
    }
}`
const FLAG = rust`impl Field {
    fn flag(&mut self, x: usize, y: usize) -> bool {
        let state = &mut self.cells[y * self.width + x].state;
        *state = match state {
            State::Hidden => State::Flagged,
            State::Flagged => State::Hidden,
            State::Open => return false,
        };
        true
    }

    fn left(&self) -> i32 {
        let mines = self.cells.iter().filter(|cell| cell.mine).count();
        let flags = self.cells.iter().filter(|cell| cell.state == State::Flagged).count();
        mines as i32 - flags as i32
    }
}`
const OPEN = rust`impl Field {
    fn open(&mut self, x: usize, y: usize) -> usize {
        let mut todo = vec![(x, y)];
        let mut count = 0;
        while let Some((x, y)) = todo.pop() {
            let cell = &mut self.cells[y * self.width + x];
            if cell.state != State::Hidden {
                continue;
            }
            cell.state = State::Open;
            count += 1;
            if !cell.mine && self.mines_around(x, y) == 0 {
                todo.extend(self.neighbours(x, y));
            }
        }
        count
    }
}`
const OUTCOME = rust`#[derive(Debug, Clone, Copy, PartialEq)]
enum Outcome {
    Playing,
    Won,
    Lost,
}`
const END = rust`impl Field {
    fn outcome(&self) -> Outcome {
        let open = |cell: &Cell| cell.state == State::Open;
        if self.cells.iter().any(|cell| cell.mine && open(cell)) {
            Outcome::Lost
        } else if self.cells.iter().all(|cell| cell.mine || open(cell)) {
            Outcome::Won
        } else {
            Outcome::Playing
        }
    }

    fn open_around(&mut self, x: usize, y: usize) -> usize {
        let around = self.neighbours(x, y);
        let flags = around.iter().filter(|(x, y)| self.cell(*x, *y).state == State::Flagged).count();
        if self.cell(x, y).state != State::Open || flags != self.mines_around(x, y) {
            return 0;
        }
        around.into_iter().map(|(x, y)| self.open(x, y)).sum()
    }
}`
const DICE = rust`struct Dice(u32);

impl Dice {
    fn next(&mut self, limit: usize) -> usize {
        self.0 = self.0.wrapping_mul(1_103_515_245).wrapping_add(12_345);
        (self.0 >> 16) as usize % limit
    }
}`
const SAFE = rust`fn safe(view: &[Vec<char>]) -> Vec<(usize, usize)> {
    let around = |x: usize, y: usize| {
        let mut list = Vec::new();
        for ny in y.saturating_sub(1)..(y + 2).min(view.len()) {
            for nx in x.saturating_sub(1)..(x + 2).min(view[ny].len()) {
                if view[ny][nx] == '#' {
                    list.push((nx, ny));
                }
            }
        }
        list
    };
    let (mut mines, mut free) = (BTreeSet::new(), BTreeSet::new());
    loop {
        let before = mines.len() + free.len();
        for (y, row) in view.iter().enumerate() {
            for (x, sign) in row.iter().enumerate() {
                let Some(number) = sign.to_digit(10) else {
                    continue;
                };
                let unknown: Vec<(usize, usize)> = around(x, y).into_iter().filter(|(x, y)| !free.contains(&(*y, *x))).collect();
                let known = unknown.iter().filter(|(x, y)| mines.contains(&(*y, *x))).count();
                if unknown.len() == number as usize {
                    mines.extend(unknown.iter().map(|(x, y)| (*y, *x)));
                } else if known == number as usize {
                    free.extend(unknown.iter().map(|(x, y)| (*y, *x)).filter(|place| !mines.contains(place)));
                }
            }
        }
        if mines.len() + free.len() == before {
            return free.into_iter().map(|(y, x)| (x, y)).collect();
        }
    }
}`
const join = (...parts) => parts.join('\n\n')
const SMALL = 'let mut field = read("*...\\n....\\n...*");'

export default makeTopic({
  id: 'capstone_minefield',
  title: 'The minefield',
  paragraphs: [
    'You know this game: a field full of hidden cells, and under some of them there is a mine. If you open a cell without one, a number says how many mines there are around it. If you open a mine, you have lost.',
    'What does the program have to remember? For each cell, whether there is a mine in it, and whether it is hidden, flagged or open. Those are three states, of which always exactly one is true. So it is an `enum`, and not three `bool`s:',
    code(TYPES),
    'The field is one long `Vec`, row by row. The cell in column `x` and row `y` is number `y * width + x`. That is simpler and faster than a `Vec` of `Vec`s.',
    'The number around a cell isn\'t saved, because it can be worked out from the mines. What isn\'t there twice can\'t contradict itself.',
    'The most exciting part: if a cell with 0 is opened, all neighbours open by themselves, and if there is a 0 among them, it goes on from there. You don\'t need a function that calls itself for this. A list of cells that are still **to do** is enough: take one, open it, and put its neighbours on the list, until it is empty.',
    'In the end, you write a helper that finds safe cells just by thinking. It sees only what a player sees, too.',
    'You can write several `impl Field { … }` blocks. So each challenge adds one, and the earlier ones are there already.',
  ],
  sandboxCode: fnProgram(join(TYPES, READ, NEIGHBOURS, AROUND, DRAW, OPEN), `${SMALL}\nprintln!("{}\\n", field.draw());\nprintln!("{} opened", field.open(2, 0));\nprintln!("{}", field.draw());`),
  sandboxSnippets: [
    snippet('A default for an enum', fnProgram(rust`#[derive(Debug, Default)]
enum Light {
    #[default]
    Red,
    Green,
}`, 'let light = Light::default();\nprintln!("{light:?} {:?}", Light::Green);')),
    snippet('Below zero', program(rust`// Shows an error when it runs: a usize can't be negative.
let x: usize = "0".parse().unwrap();
println!("{}", x - 1);`)),
    snippet('Safe at the edge', program(rust`let (x, width) = (0usize, 5);
let from = x.saturating_sub(1);
let to = (x + 2).min(width);
println!("{:?}", (from..to).collect::<Vec<_>>());`)),
  ],
  readMore: STD('primitive.usize', 'Rust reference: usize, with saturating_sub'),
  challenges: [
    fnTask('easy', 'Read the field', {
      prompt: 'Write `read(text: &str) -> Field`. Each line is a row, a `*` is a mine, and everything else is free. All cells are hidden at the beginning. All lines have the same length.',
      above: TYPES,
      write: READ,
      main: 'let field = read("*..\\n..*");\nprintln!("{} x {}", field.width, field.height);\nprintln!("{}", field.cells.iter().filter(|cell| cell.mine).count());',
      hint: '`Cell { mine: c == \'*\', state: State::Hidden }` for each character. `flat_map` puts all rows into one list.',
      shows: '3 x 2\n2',
      calls: [['read("").cells.len()', 0], ['read("").width', 0], ['read("..\\n.*").cells[3].mine', true], ['read("..\\n.*").cells[2].mine', false], ['read("*").cells[0].state', 'State::Hidden']],
    }),
    fnTask('easy', 'All neighbours', {
      prompt: 'Write the method `neighbours(&self, x: usize, y: usize) -> Vec<(usize, usize)>`: all up to 8 cells around, row by row, from left to right. At the edge, there are fewer.',
      above: join(TYPES, READ),
      write: NEIGHBOURS,
      main: 'let field = read("...\\n...\\n...");\nprintln!("{:?}", field.neighbours(0, 0));\nprintln!("{} {}", field.neighbours(1, 1).len(), field.neighbours(2, 1).len());',
      hint: 'Two loops, from `x.saturating_sub(1)` up to `(x + 2).min(self.width)`, and the same for `y`. Leave out the cell itself.',
      shows: '[(1, 0), (0, 1), (1, 1)]\n8 5',
      calls: [['read(".").neighbours(0, 0).len()', 0], ['read("...").neighbours(1, 0)', 'vec![(0, 0), (2, 0)]'], ['read("..\\n..\\n..").neighbours(1, 2)', 'vec![(0, 1), (1, 1), (0, 2)]']],
    }),
    fnTask('easy', 'How many mines?', {
      prompt: 'Write two methods: `cell(&self, x: usize, y: usize) -> &Cell`, and `mines_around(&self, x: usize, y: usize) -> usize`, which counts the mines among the neighbours (not in the cell itself).',
      above: join(TYPES, READ, NEIGHBOURS),
      write: AROUND,
      main: 'let field = read("*.*\\n...\\n..*");\nprintln!("{} {} {}", field.mines_around(1, 0), field.mines_around(1, 1), field.mines_around(0, 2));\nprintln!("{}", field.cell(2, 0).mine);',
      hint: 'The cell is `&self.cells[y * self.width + x]`.',
      shows: '2 3 0\ntrue',
      calls: [['read("*").mines_around(0, 0)', 0], ['read("***\\n***\\n***").mines_around(1, 1)', 8], ['read("..*\\n...").cell(2, 1).mine', false]],
    }),
    fnTask('medium', 'Draw the field', {
      prompt: 'Write `draw(&self) -> String`, all rows with a break in between. A hidden cell is `#`, a flagged one `F`, an open mine `*`, an open cell without mines around it `.`, and otherwise the number.',
      above: join(TYPES, READ, NEIGHBOURS, AROUND),
      write: DRAW,
      main: 'let mut field = read("*.\\n..\\n..");\nfield.cells[0].state = State::Flagged;\nfield.cells[1].state = State::Open;\nfield.cells[4].state = State::Open;\nprintln!("{}", field.draw());',
      hint: 'A `match` over the pair `(cell.state, self.mines_around(x, y))` says it all.',
      shows: 'F1\n##\n.#',
      calls: [['read("*.\\n..").draw()', '"##\\n##"']],
      tests: [['An open mine', isTrue('{ let mut f = read("*"); f.cells[0].state = State::Open; f.draw() == "*" }')]],
    }),
    fnTask('medium', 'Little flags', {
      prompt: 'Write `flag(&mut self, x: usize, y: usize) -> bool`: a hidden cell gets a flag, and a flagged one loses it. An open one stays as it is, and only then is the answer `false`. And `left(&self) -> i32`: the number of mines minus the number of flags, which may also be negative.',
      above: join(TYPES, READ),
      write: FLAG,
      main: 'let mut field = read("*.*");\nprintln!("{} {} {}", field.left(), field.flag(0, 0), field.left());\nprintln!("{} {}", field.flag(0, 0), field.left());',
      hint: '`let state = &mut self.cells[…].state;`, and then a `match` that gives the new state.',
      shows: '2 true 1\ntrue 2',
      tests: [
        ['More flags than mines', isTrue('{ let mut f = read(".."); f.flag(0, 0); f.flag(1, 0); f.left() == -2 }')],
        ['An open one', isTrue('{ let mut f = read(".*"); f.cells[0].state = State::Open; !f.flag(0, 0) && f.cells[0].state == State::Open && f.left() == 1 }')],
      ],
    }),
    fnTask('medium', 'Scatter the mines', {
      prompt: 'Write `scatter(width: usize, height: usize, mines: usize, first: (usize, usize), dice: &mut Dice) -> Field`. It makes a field with exactly `mines` mines in random places. The cell that was opened `first`, and its neighbours, stay free, so that nobody loses with the first click. If there isn\'t enough room, put in as many as fit.',
      above: join(TYPES, DICE, NEIGHBOURS),
      write: rust`fn scatter(width: usize, height: usize, mines: usize, first: (usize, usize), dice: &mut Dice) -> Field {
    let mut field = Field { width, height, cells: vec![Cell::default(); width * height] };
    let mut free = field.neighbours(first.0, first.1);
    free.push(first);
    let mut places: Vec<usize> = (0..width * height).filter(|i| !free.contains(&(i % width, i / width))).collect();
    for _ in 0..mines.min(places.len()) {
        let place = places.swap_remove(dice.next(places.len()));
        field.cells[place].mine = true;
    }
    field
}`,
      main: 'let field = scatter(9, 9, 10, (4, 4), &mut Dice(3));\nprintln!("{}", field.cells.iter().filter(|cell| cell.mine).count());\nprintln!("{}", field.neighbours(4, 4).iter().any(|(x, y)| field.cells[y * 9 + x].mine));',
      hint: 'Make a list of all places that are allowed. Take a random one out of it, again and again: `places.swap_remove(dice.next(places.len()))`. So no place is drawn twice.',
      shows: '10\nfalse',
      tests: [
        ['Too many mines', isTrue('{ let f = scatter(4, 1, 99, (0, 0), &mut Dice(1)); f.cells.iter().map(|c| c.mine).collect::<Vec<_>>() == [false, false, true, true] }')],
        ['Another start, another field', isTrue('{ let m = |n| scatter(9, 9, 10, (0, 0), &mut Dice(n)).cells.iter().map(|c| c.mine).collect::<Vec<_>>(); m(1) != m(2) || m(1) != m(3) }')],
        ['Everything is hidden', isTrue('scatter(3, 3, 1, (0, 0), &mut Dice(1)).cells.iter().all(|c| c.state == State::Hidden)')],
        ['Always the right number', isTrue('(1..50).all(|n| scatter(6, 5, 12, (5, 4), &mut Dice(n)).cells.iter().filter(|c| c.mine).count() == 12)')],
      ],
    }),
    fnTask('hard', 'Open sesame', {
      prompt: 'Write `open(&mut self, x: usize, y: usize) -> usize`, which opens a cell and says how many were opened. If there is no mine in it and none around it, all neighbours are opened as well, and so on. Flagged and open cells are never opened. Think of large fields: a function that calls itself could use up the memory for calls.',
      above: join(TYPES, READ, NEIGHBOURS, AROUND, DRAW),
      write: OPEN,
      main: `${SMALL}\nprintln!("{}", field.open(1, 1));\nprintln!("{}\\n", field.draw());\nprintln!("{}", field.open(3, 0));\nprintln!("{}", field.draw());`,
      hint: 'A `Vec` with the cells still to do. Take one with `pop`. If it is hidden, open it, and if the number is 0, put all neighbours on the list.',
      shows: '1\n####\n#1##\n####\n\n5\n#1..\n#111\n####',
      tests: [
        ['A mine', isTrue('{ let mut f = read("*."); f.open(0, 0) == 1 && f.draw() == "*#" }')],
        ['A flag stays', isTrue('{ let mut f = read("...."); f.cells[2].state = State::Flagged; f.open(0, 0) == 2 && f.draw() == "..F#" }')],
        ['Twice', isTrue('{ let mut f = read("..\\n.."); f.open(0, 0) == 4 && f.open(1, 1) == 0 }')],
        ['A large field', isTrue('{ let mut f = Field { width: 300, height: 300, cells: vec![Cell::default(); 90_000] }; f.open(150, 150) == 90_000 }')],
      ],
    }),
    fnTask('hard', 'Won or lost?', {
      prompt: 'Write `outcome(&self) -> Outcome`: `Lost` if a mine is open, `Won` if all cells without a mine are open (flags don\'t matter), and otherwise `Playing`. And `open_around(&mut self, x: usize, y: usize) -> usize`, the quick way for experts: if the cell is open, and there are just as many flags around it as mines, all its other neighbours are opened. If the flags are wrong, that can go badly wrong.',
      above: join(TYPES, OUTCOME, READ, NEIGHBOURS, AROUND, DRAW, OPEN),
      write: END,
      main: 'let mut field = read("*..\\n...\\n..*");\nfield.open(1, 1);\nfield.cells[0].state = State::Flagged;\nprintln!("{} {:?}", field.open_around(1, 1), field.outcome());\nfield.cells[8].state = State::Flagged;\nprintln!("{} {:?}", field.open_around(1, 1), field.outcome());\nprintln!("{}", field.draw());',
      hint: 'Ask for `Lost` first. For `open_around`: get the neighbours, count the flags, and then add up what `open` gives for each neighbour. It skips the flagged ones itself.',
      shows: '0 Playing\n6 Won\nF1.\n121\n.1F',
      tests: [
        ['A wrong flag', isTrue('{ let mut f = read("*..\\n..."); f.open(1, 0); f.cells[2].state = State::Flagged; f.open_around(1, 0) > 0 && f.outcome() == Outcome::Lost }')],
        ['Not for a hidden one', isTrue('read("...").open_around(1, 0) == 0')],
        ['Only mines', isTrue('read("**").outcome() == Outcome::Won')],
      ],
    }),
    fnTask('expert', 'The thinker', {
      prompt: 'Write `safe(view: &[Vec<char>]) -> Vec<(usize, usize)>`, a helper that sees only what the player sees: `#` for hidden, `.` for an open cell without mines around it, and digits. It gives all hidden cells that are **certainly** free, as `(x, y)`, sorted by rows. Two rules are enough, again and again, until nothing new comes: if a number is as large as the number of hidden neighbours that aren\'t known to be free, they are all mines. If a number is reached by the known mines already, all its other hidden neighbours are free.',
      headers: ['std::collections::BTreeSet'],
      write: SAFE,
      main: 'let view = |text: &str| text.lines().map(|line| line.chars().collect()).collect::<Vec<Vec<char>>>();\nprintln!("{:?}", safe(&view("#1##\\n11##")));\nprintln!("{:?}", safe(&view("#1#1#1#1")));\nprintln!("{:?}", safe(&view("1#\\n##")));',
      hint: 'Two sets: known mines and known free cells. Go over all numbers, add to both sets, and begin again as long as one of them has grown. If you put `(y, x)` into a `BTreeSet`, it is sorted by rows.',
      shows: '[(2, 0), (2, 1)]\n[(0, 0), (4, 0)]\n[]',
      calls: [['safe(&[])', 'vec![]'], ["safe(&[vec!['#', '#']])", 'vec![]'], ["safe(&[vec!['1', '#', '1', '#']])", 'vec![(3, 0)]']],
    }),
    fnTask('expert', 'Play!', {
      prompt: 'The whole game. The input begins with the field (`*` and `.`). After an empty line come moves: `open 2 0`, `flag 0 0`, `around 1 1`. After each move, show the field. A wrong line, or a cell outside of the field, gives only `what?`. As soon as the game is over, show `You have won!` or `Boom!` after the field, and ignore the rest. If the moves end before, show `3 mines left`, with `left()`.',
      headers: ['std::io'],
      starter: fnProgram(join(TYPES, OUTCOME, READ, NEIGHBOURS, AROUND, DRAW, FLAG, OPEN, END), 'let text = io::read_to_string(io::stdin()).unwrap();\nlet (field, moves) = text.split_once("\\n\\n").unwrap_or((&text, ""));\nlet mut field = read(field);\n// your turn', ['std::io']),
      answer: fnProgram(join(TYPES, OUTCOME, READ, NEIGHBOURS, AROUND, DRAW, FLAG, OPEN, END, rust`fn play(field: &mut Field, line: &str) -> Option<()> {
    let words: Vec<&str> = line.split(' ').collect();
    let [action, x, y] = words[..] else {
        return None;
    };
    let x = x.parse().ok().filter(|x| *x < field.width)?;
    let y = y.parse().ok().filter(|y| *y < field.height)?;
    match action {
        "open" => _ = field.open(x, y),
        "flag" => _ = field.flag(x, y),
        "around" => _ = field.open_around(x, y),
        _ => return None,
    }
    Some(())
}`), rust`let text = io::read_to_string(io::stdin()).unwrap();
let (field, moves) = text.split_once("\n\n").unwrap_or((&text, ""));
let mut field = read(field);
for line in moves.lines() {
    if play(&mut field, line).is_none() {
        println!("what?");
        continue;
    }
    println!("{}", field.draw());
    match field.outcome() {
        Outcome::Playing => {}
        Outcome::Won => {
            println!("You have won!");
            return;
        }
        Outcome::Lost => {
            println!("Boom!");
            return;
        }
    }
}
println!("{} mines left", field.left());`, ['std::io']),
      hint: 'A function that carries out one line and gives an `Option<()>` makes `?` possible for everything that can be wrong. In `main`, a `return` ends the program.',
      input: '*..\n...\n..*\n\nflag 0 0\nopen 1 1\nopen 9 9\nflag 2 2\naround 1 1\nopen 0 0\n',
      shows: 'F##\n###\n###\nF##\n#2#\n###\nwhat?\nF##\n#2#\n##F\nF1.\n121\n.1F\nYou have won!',
      again: [{ input: '*.\n..\n\nopen 1 1\njump\nopen 0 0\nopen 0 1\n', shows: '##\n#1\nwhat?\n*#\n#1\nBoom!' }, { input: '**..\n\nopen 3 0\nflag 0 0\n', shows: '##1.\nYou have won!' }, { input: '*..\n*..\n\nflag 0 0\nopen 1 0\n', shows: 'F##\n###\nF2#\n###\n1 mines left' }],
    }),
  ],
  questions: [
    mc('Why is the state of a cell an `enum`, and not three `bool`s?', ['Exactly one of them is true, always', 'Enums are faster', 'There are no bools in a struct', 'So that it can be shown'], 0, 'With three `bool`s, a cell could be open and flagged at the same time.'),
    mc('Which number does the cell (x, y) have in the long list?', ['y * width + x', 'x * width + y', 'x + y', 'x * y'], 0, 'First `y` whole rows, and then `x` cells more.'),
    mc('What does `0usize.saturating_sub(1)` give?', ['0', '-1', 'It panics', '4294967295'], 0, 'It stops at the edge, just what we need for neighbours.', gives('0', 'println!("{}", 0usize.saturating_sub(1));')),
    mc('Why doesn\'t the program save the numbers of mines around?', ['They can be worked out, so they can never be wrong', 'There is no room', 'They are secret', 'They are saved'], 0, 'What is there only once can\'t contradict itself.'),
    mc('Why is a list of cells to do better here than a function that calls itself?', ['Many thousand calls inside each other could use up the memory for calls', 'Functions can\'t call themselves', 'A list is shorter', 'It isn\'t'], 0, 'A `Vec` can grow as long as there is memory at all.'),
    mc('How does `open` make sure that it ends?', ['It only opens hidden cells, and there are fewer of them each time', 'It counts up to 100', 'By a timer', 'By luck'], 0, 'Each cell is opened at most once.'),
    mc('Why does the thinker get the drawn field, and not the `Field`?', ['So it can\'t look at the mines', 'It is faster', 'Texts are safer', 'A Field can\'t be passed'], 0, 'What a function doesn\'t get, it can\'t misuse.'),
    mc('A 2 has exactly two hidden neighbours. What does the player know?', ['Both are mines', 'Both are free', 'One is a mine', 'Nothing'], 0, 'The two mines must be somewhere.'),
    qShort('How many neighbours does a cell have in the corner of a large field?', '3', 'At the edge there are 5, and in the middle 8.'),
  ],
})
