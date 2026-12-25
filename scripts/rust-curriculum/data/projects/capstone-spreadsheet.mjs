// Capstone projects: A spreadsheet of your own. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, code, fnFails, fnProgram, fnTask, gives, isTrue, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

const PLACE_TYPE = '/// Column and row, both from 0: A1 is (0, 0), and B3 is (1, 2)\ntype Place = (usize, usize);'
const PLACE = rust`fn place(text: &str) -> Option<Place> {
    let letter = text.chars().next().filter(|c| c.is_ascii_uppercase())?;
    let digits = &text[1..];
    if !digits.chars().all(|c| c.is_ascii_digit()) {
        return None;
    }
    let row = digits.parse::<usize>().ok().filter(|row| (1..=99).contains(row))?;
    Some(((letter as u8 - b'A') as usize, row - 1))
}`
const NAME = rust`fn name((column, row): Place) -> String {
    format!("{}{}", (b'A' + column as u8) as char, row + 1)
}`
const SHOW = rust`fn show(value: &Result<f64, String>) -> String {
    match value {
        Ok(n) => format!("{n:.2}").trim_end_matches('0').trim_end_matches('.').to_string(),
        Err(reason) => format!("#{reason}"),
    }
}`
const TOKEN = rust`#[derive(Debug, Clone, PartialEq)]
enum Token {
    Number(f64),
    Name(String),
    Sign(char),
}`
const TOKENS = rust`fn tokens(text: &str) -> Result<Vec<Token>, String> {
    let mut list = Vec::new();
    let mut signs = text.chars().peekable();
    while let Some(c) = signs.next() {
        if c.is_ascii_digit() {
            let mut number = c.to_string();
            while let Some(c) = signs.next_if(|c| c.is_ascii_digit() || *c == '.') {
                number.push(c);
            }
            let value = number.parse::<f64>().map_err(|_| format!("{number} is no number"))?;
            list.push(Token::Number(value));
        } else if c.is_ascii_alphabetic() {
            let mut name = c.to_string();
            while let Some(c) = signs.next_if(|c| c.is_ascii_alphanumeric()) {
                name.push(c);
            }
            list.push(Token::Name(name));
        } else if "+-*/():".contains(c) {
            list.push(Token::Sign(c));
        } else if c != ' ' {
            return Err(format!("unknown sign {c}"));
        }
    }
    Ok(list)
}`
const EXPR = rust`#[derive(Debug, Clone, PartialEq)]
enum Expr {
    Number(f64),
    Cell(Place),
    Sum(Place, Place),
    Op(Box<Expr>, char, Box<Expr>),
}

fn op(left: Expr, sign: char, right: Expr) -> Expr {
    Expr::Op(Box::new(left), sign, Box::new(right))
}`
const EVAL = rust`fn eval(expr: &Expr, value_of: &dyn Fn(Place) -> Result<f64, String>) -> Result<f64, String> {
    match expr {
        Expr::Number(n) => Ok(*n),
        Expr::Cell(place) => value_of(*place),
        Expr::Sum((left, top), (right, bottom)) => {
            let mut sum = 0.0;
            for column in *left..=*right {
                for row in *top..=*bottom {
                    sum += value_of((column, row))?;
                }
            }
            Ok(sum)
        }
        Expr::Op(left, sign, right) => {
            let (a, b) = (eval(left, value_of)?, eval(right, value_of)?);
            match sign {
                '+' => Ok(a + b),
                '-' => Ok(a - b),
                '*' => Ok(a * b),
                _ if b == 0.0 => Err("division by 0".to_string()),
                _ => Ok(a / b),
            }
        }
    }
}`
const TABLE = rust`fn table(rows: &[Vec<String>]) -> String {
    let columns = rows.iter().map(|row| row.len()).max().unwrap_or(0);
    let widths: Vec<usize> = (0..columns)
        .map(|c| rows.iter().filter_map(|row| row.get(c)).map(|text| text.chars().count()).max().unwrap_or(0))
        .collect();
    let lines: Vec<String> = rows
        .iter()
        .map(|row| {
            let cells: Vec<String> = widths.iter().enumerate().map(|(c, width)| format!("{:>width$}", row.get(c).map_or("", |text| text))).collect();
            cells.join(" | ")
        })
        .collect();
    lines.join("\n")
}`
const REST = rust`/// What is still to be read
type Rest = Peekable<IntoIter<Token>>;

/// Takes the next token, which must be this sign
fn expect(rest: &mut Rest, sign: char) -> Result<(), String> {
    match rest.next() {
        Some(Token::Sign(c)) if c == sign => Ok(()),
        _ => Err(format!("{sign} is missing")),
    }
}`
const PARSE = rust`fn corner(rest: &mut Rest) -> Result<Place, String> {
    match rest.next() {
        Some(Token::Name(name)) => place(&name).ok_or(format!("no cell {name}")),
        _ => Err("a cell is missing".to_string()),
    }
}

fn value(rest: &mut Rest) -> Result<Expr, String> {
    match rest.next() {
        Some(Token::Number(n)) => Ok(Expr::Number(n)),
        Some(Token::Sign('-')) => Ok(op(Expr::Number(0.0), '-', value(rest)?)),
        Some(Token::Sign('(')) => {
            let inner = sum(rest)?;
            expect(rest, ')')?;
            Ok(inner)
        }
        Some(Token::Name(name)) if name == "SUM" => {
            expect(rest, '(')?;
            let from = corner(rest)?;
            expect(rest, ':')?;
            let to = corner(rest)?;
            expect(rest, ')')?;
            Ok(Expr::Sum(from, to))
        }
        Some(Token::Name(name)) => place(&name).map(Expr::Cell).ok_or(format!("no cell {name}")),
        _ => Err("a value is missing".to_string()),
    }
}

/// Parts with one of two signs between them, from left to right
fn chain(rest: &mut Rest, signs: [char; 2], part: fn(&mut Rest) -> Result<Expr, String>) -> Result<Expr, String> {
    let mut left = part(rest)?;
    while let Some(Token::Sign(sign)) = rest.next_if(|token| matches!(token, Token::Sign(c) if signs.contains(c))) {
        left = op(left, sign, part(rest)?);
    }
    Ok(left)
}

fn product(rest: &mut Rest) -> Result<Expr, String> {
    chain(rest, ['*', '/'], value)
}

fn sum(rest: &mut Rest) -> Result<Expr, String> {
    chain(rest, ['+', '-'], product)
}

fn parse(text: &str) -> Result<Expr, String> {
    let mut rest = tokens(text)?.into_iter().peekable();
    let expr = sum(&mut rest)?;
    match rest.next() {
        None => Ok(expr),
        Some(_) => Err("too much at the end".to_string()),
    }
}`
const CELL = rust`#[derive(Debug, Clone, PartialEq)]
enum Cell {
    Number(f64),
    Text(String),
    Formula(Expr),
    Wrong(String),
}

#[derive(Default)]
struct Sheet {
    cells: HashMap<Place, Cell>,
}`
const SHEET = rust`impl Sheet {
    fn set(&mut self, place: Place, text: &str) {
        let cell = if text.is_empty() {
            self.cells.remove(&place);
            return;
        } else if let Some(formula) = text.strip_prefix('=') {
            parse(formula).map_or_else(Cell::Wrong, Cell::Formula)
        } else {
            text.parse::<f64>().map_or_else(|_| Cell::Text(text.to_string()), Cell::Number)
        };
        self.cells.insert(place, cell);
    }

    fn value(&self, place: Place) -> Result<f64, String> {
        self.follow(place, &[])
    }

    /// The path holds all cells on the way here. If one comes again, it is a circle.
    fn follow(&self, place: Place, path: &[Place]) -> Result<f64, String> {
        if path.contains(&place) {
            return Err("circle".to_string());
        }
        match self.cells.get(&place) {
            None => Ok(0.0),
            Some(Cell::Number(n)) => Ok(*n),
            Some(Cell::Text(_)) => Err("text".to_string()),
            Some(Cell::Wrong(reason)) => Err(reason.clone()),
            Some(Cell::Formula(expr)) => {
                let path = [path, &[place]].concat();
                eval(expr, &|next| self.follow(next, &path))
            }
        }
    }
}`
const USE = ['std::iter::Peekable', 'std::vec::IntoIter']
const join = (...parts) => parts.join('\n\n')

export default makeTopic({
  id: 'capstone_spreadsheet',
  title: 'A spreadsheet of your own',
  paragraphs: [
    'In this quest, there are no new rules of Rust. You put together what you know, and build whole programs. The first one is a small **spreadsheet**, like Excel or LibreOffice Calc: cells with numbers, texts and formulas such as `=A1*2+SUM(B1:B9)`.',
    'It looks like a lot of work. So we do what programmers do: cut it into parts, which can be tried out one by one.',
    '1. **Names:** `B3` is a column and a row.\n2. **Cutting up:** `A1*2` becomes three pieces, called tokens.\n3. **A tree:** out of the pieces grows an `Expr`, which knows that `*` comes before `+`.\n4. **Working it out:** a function walks through the tree.\n5. **The sheet:** cells look up other cells, and circles are noticed.\n6. **Drawing** the table.',
    `The heart is this type. A formula is a number, a cell, a sum of a range, or two formulas with a sign in between:\n\n${code(rust`enum Expr {
    Number(f64),
    Cell(Place),
    Sum(Place, Place),
    Op(Box<Expr>, char, Box<Expr>),
}`)}`,
    'Because an `Expr` contains further ones, they need a `Box`: otherwise it would be endlessly large. `A1*2+5` becomes `Op(Op(Cell A1, *, 2), +, 5)`. What stands deeper in the tree is worked out first.',
    'Everything that can go wrong is a `Result`. A cell with a mistake shows the reason, such as `#division by 0`, and all others go on working. That is how real spreadsheets do it, too.',
    'Each challenge gives you the solved parts from before. So you can do them in any order, and if you are stuck, just go on with another one.',
  ],
  sandboxCode: fnProgram(join(PLACE_TYPE, EXPR, EVAL), rust`// =A1*2+5, with 10 in A1
let formula = op(op(Expr::Cell((0, 0)), '*', Expr::Number(2.0)), '+', Expr::Number(5.0));
let cells = |place| if place == (0, 0) { Ok(10.0) } else { Ok(0.0) };
println!("{formula:?}");
println!("{:?}", eval(&formula, &cells));`),
  sandboxSnippets: [
    snippet('Without a Box', fnProgram(rust`// Shows an error: a formula inside a formula inside a formula …
enum Expr {
    Number(f64),
    Op(Expr, char, Expr),
}`, 'let _n = Expr::Number(1.0);')),
    snippet('Peek and take', program(rust`let mut signs = "123+4".chars().peekable();
let mut number = String::new();
while let Some(c) = signs.next_if(|c| c.is_ascii_digit()) {
    number.push(c);
}
println!("{number}, and then {:?}", signs.next());`)),
  ],
  readMore: BOOK('ch15-01-box', 'The Rust Book: Using Box to Point to Data'),
  challenges: [
    fnTask('easy', 'Where is B3?', {
      prompt: 'Write `place(text: &str) -> Option<Place>`. A name is **one** capital letter from A to Z, and a row from 1 to 99. Everything else gives `None`: `b3`, `B`, `B0`, `B100`, `B+3`.',
      above: PLACE_TYPE,
      write: PLACE,
      main: 'println!("{:?} {:?} {:?}", place("A1"), place("B3"), place("b3"));',
      hint: 'If the first character is from A to Z, it has exactly one byte, so `&text[1..]` is safe. A `parse` alone would accept `+3`.',
      shows: 'Some((0, 0)) Some((1, 2)) None',
      calls: [['place("Z99")', 'Some((25, 98))'], ['place("")', 'None'], ['place("B")', 'None'], ['place("B0")', 'None'], ['place("B100")', 'None'], ['place("B+3")', 'None'], ['place("AB1")', 'None'], ['place("é1")', 'None']],
    }),
    fnTask('easy', 'And back to the name', {
      prompt: 'Write `name(place: Place) -> String`, the way back: `(1, 2)` is `B3`.',
      above: PLACE_TYPE,
      write: NAME,
      main: 'println!("{} {}", name((0, 0)), name((1, 2)));',
      hint: "The letter is `(b'A' + column as u8) as char`.",
      shows: 'A1 B3',
      calls: [['name((25, 98))', '"Z99"'], ['name((2, 9))', '"C10"']],
    }),
    fnTask('easy', 'What a cell shows', {
      prompt: 'Write `show(value: &Result<f64, String>) -> String`. A number is shown with at most 2 decimal places, and without zeros at the end: `3`, `2.5`, `0.33`, `100`. A mistake gets a `#` in front: `#division by 0`.',
      write: SHOW,
      main: 'println!("{} {} {} {}", show(&Ok(3.0)), show(&Ok(2.5)), show(&Ok(1.0 / 3.0)), show(&Ok(100.0)));\nprintln!("{}", show(&Err("division by 0".to_string())));',
      hint: 'First `format!("{n:.2}")`, and then take away zeros at the end with `trim_end_matches(\'0\')`, and the point.',
      shows: '3 2.5 0.33 100\n#division by 0',
      calls: [['show(&Ok(0.0))', '"0"'], ['show(&Ok(-20.5))', '"-20.5"'], ['show(&Ok(1000.0))', '"1000"']],
    }),
    fnTask('medium', 'Cut into pieces', {
      prompt: 'Write `tokens(text: &str) -> Result<Vec<Token>, String>`. A number begins with a digit, and consists of digits and points. A name begins with a letter, followed by letters and digits. The signs are `+ - * / ( ) :`. Spaces are skipped. Everything else is a mistake: `unknown sign ?`, or, for `1.2.3`, `1.2.3 is no number`.',
      above: TOKEN,
      write: TOKENS,
      main: 'println!("{:?}", tokens("A1*2.5"));\nprintln!("{:?} {:?}", tokens("2 ? 3"), tokens("1.2.3"));',
      hint: 'With `chars().peekable()`, you can go on taking characters with `next_if(…)`, as long as they fit.',
      shows: 'Ok([Name("A1"), Sign(\'*\'), Number(2.5)])\nErr("unknown sign ?") Err("1.2.3 is no number")',
      calls: [['tokens("").unwrap().len()', 0], ['tokens("SUM(A1:B20)").unwrap().len()', 6], ["tokens(\" 12 -x\").unwrap()", "vec![Token::Number(12.0), Token::Sign('-'), Token::Name(\"x\".to_string())]"]],
    }),
    fnTask('medium', 'Walk through the tree', {
      prompt: 'Write `eval(expr: &Expr, value_of: &dyn Fn(Place) -> Result<f64, String>) -> Result<f64, String>`. `value_of` says what is in a cell. `Sum(from, to)` adds up all cells from the top left corner to the bottom right one, both included. Dividing by 0 is the mistake `division by 0`. The first mistake ends everything.',
      above: join(PLACE_TYPE, EXPR),
      write: EVAL,
      main: "let cells = |(column, row): Place| Ok((column * 10 + row) as f64);\nprintln!(\"{:?}\", eval(&op(Expr::Cell((1, 2)), '*', Expr::Number(2.0)), &cells));\nprintln!(\"{:?}\", eval(&Expr::Sum((0, 1), (1, 2)), &cells));\nprintln!(\"{:?}\", eval(&op(Expr::Number(1.0), '/', Expr::Cell((0, 0))), &cells));",
      hint: 'One arm for each kind. For `Op`, `eval` calls itself for both sides, each with a `?`.',
      shows: 'Ok(24.0)\nOk(26.0)\nErr("division by 0")',
      calls: [["eval(&op(Expr::Number(7.0), '-', op(Expr::Number(3.0), '-', Expr::Number(1.0))), &|_| Ok(0.0))", 'Ok(5.0)'], ['eval(&Expr::Sum((0, 0), (0, 5)), &|p| if p.1 == 3 { Err("text".to_string()) } else { Ok(1.0) })', 'Err("text".to_string())'], ['eval(&Expr::Sum((2, 2), (2, 2)), &|_| Ok(4.0))', 'Ok(4.0)']],
    }),
    fnTask('medium', 'Draw the table', {
      prompt: 'Write `table(rows: &[Vec<String>]) -> String`. Each column is as wide as its longest text, and the texts stand on the right side of it. Between the columns there is a space, a `|` and a space. Rows may have different lengths: what is missing is empty.',
      write: TABLE,
      main: 'let row = |text: &str| text.split(\',\').map(String::from).collect::<Vec<_>>();\nprintln!("{}", table(&[row("name,price"), row("tea,3"), row("cake,4.5")]));',
      hint: 'First the width of each column. Then `format!("{:>width$}", text)` fills up on the left.',
      shows: 'name | price\n tea |     3\ncake |   4.5',
      calls: [['table(&[])', '""'], ['table(&[vec!["a".to_string()], vec!["bb".to_string(), "é".to_string()]])', '" a |  \\nbb | é"']],
    }),
    fnTask('hard', 'Copy a formula', {
      prompt: 'If you copy `A1*2` one row further down, it becomes `A2*2`. Write `copied(formula: &str, columns: i32, rows: i32) -> Result<String, String>`, which moves all cells in a formula. Names that aren\'t cells, such as `SUM`, stay. The result has no spaces. If a cell would lie outside of A to Z or 1 to 99, it is a mistake: `A1 would leave the sheet`.',
      above: join(PLACE_TYPE, TOKEN, PLACE, NAME, TOKENS),
      write: rust`fn copied(formula: &str, columns: i32, rows: i32) -> Result<String, String> {
    let mut result = String::new();
    for token in tokens(formula)? {
        match token {
            Token::Number(n) => result.push_str(&n.to_string()),
            Token::Sign(c) => result.push(c),
            Token::Name(text) => match place(&text) {
                None => result.push_str(&text),
                Some((column, row)) => {
                    let (column, row) = (column as i32 + columns, row as i32 + rows);
                    if !(0..26).contains(&column) || !(0..99).contains(&row) {
                        return Err(format!("{text} would leave the sheet"));
                    }
                    result.push_str(&name((column as usize, row as usize)));
                }
            },
        }
    }
    Ok(result)
}`,
      main: 'println!("{:?}", copied("A1 * 2", 0, 1));\nprintln!("{:?}", copied("SUM(B1:B9)/C3", 1, 0));\nprintln!("{:?}", copied("B2-A1", -1, 0));',
      hint: 'You needn\'t build a tree for that: go through the tokens, change only the cells, and put everything together again.',
      shows: 'Ok("A2*2")\nOk("SUM(C1:C9)/D3")\nErr("A1 would leave the sheet")',
      calls: [['copied("1.5+x", 3, 3)', 'Ok("1.5+x".to_string())'], ['copied("Z99", 0, 1).is_err()', true], ['copied("Z98", 0, 1)', 'Ok("Z99".to_string())'], ['copied("Y1", 2, 0).is_err()', true], ['copied("?", 0, 0).is_err()', true]],
    }),
    fnTask('hard', 'Grow the tree', {
      prompt: 'Write `parse(text: &str) -> Result<Expr, String>`, which makes a tree out of a formula. `*` and `/` come before `+` and `-`, equal ones go from left to right, and brackets come first. `-x` becomes `0 - x`. `SUM(A1:B9)` becomes a `Sum`. If something is missing, wrong or too much, it is a mistake with a text of your choice.',
      headers: USE,
      above: join(PLACE_TYPE, TOKEN, EXPR, PLACE, TOKENS, REST),
      write: PARSE,
      main: 'println!("{:?}", parse("1+A2*3"));\nprintln!("{:?}", parse("SUM(A1:B2)"));\nfor text in ["1+", "(1", "2 3", "sea", "SUM(A1)"] {\n    println!("{}", parse(text).is_err());\n}',
      hint: 'Three stages, each a function of its own: `sum` puts `product`s together with + and -, `product` puts `value`s together with * and /, and `value` is a number, a cell, a minus, a `SUM`, or a bracket, in which it begins again with `sum`.',
      shows: "Ok(Op(Number(1.0), '+', Op(Cell((0, 1)), '*', Number(3.0))))\nOk(Sum((0, 0), (1, 1)))\ntrue\ntrue\ntrue\ntrue\ntrue",
      calls: [
        ['parse("5-2-1")', "Ok(op(op(Expr::Number(5.0), '-', Expr::Number(2.0)), '-', Expr::Number(1.0)))"],
        ['parse("(1+2)*3")', "Ok(op(op(Expr::Number(1.0), '+', Expr::Number(2.0)), '*', Expr::Number(3.0)))"],
        ['parse("-4")', "Ok(op(Expr::Number(0.0), '-', Expr::Number(4.0)))"],
        ['parse("").is_err()', true],
        ['parse("1)").is_err()', true],
        ['parse("SUM(A1:B2").is_err()', true],
        ['parse("8/2*3")', "Ok(op(op(Expr::Number(8.0), '/', Expr::Number(2.0)), '*', Expr::Number(3.0)))"],
      ],
    }),
    fnTask('expert', 'Cells that look at cells', {
      prompt: 'Write two methods for `Sheet`. `set(&mut self, place: Place, text: &str)`: an empty text clears the cell, a text with `=` in front is a formula (if `parse` fails, it is `Wrong` with the reason), a text that can be read as a number is a `Number`, and everything else is a `Text`. `value(&self, place: Place) -> Result<f64, String>`: an empty cell counts as 0, a text is the mistake `text`, and a formula is worked out. If a cell needs itself, directly or by way of others, it is the mistake `circle`.',
      headers: ['std::collections::HashMap', ...USE],
      above: join(PLACE_TYPE, TOKEN, EXPR, PLACE, TOKENS, REST, PARSE, EVAL, CELL),
      write: SHEET,
      main: 'let mut sheet = Sheet::default();\nfor (name, text) in [("A1", "20"), ("A2", "1.5"), ("A3", "=A1*A2"), ("B1", "=SUM(A1:A3)"), ("B2", "tea"), ("B3", "=B2+1"), ("C1", "=C2"), ("C2", "=1+C1")] {\n    sheet.set(place(name).unwrap(), text);\n}\nfor name in ["A3", "B1", "B3", "C1", "D9"] {\n    println!("{name} {:?}", sheet.value(place(name).unwrap()));\n}',
      hint: 'A helper `follow(&self, place, path: &[Place])` carries along which cells you have come through. If the next one is among them, it is a circle. Pass `&|next| self.follow(next, &path)` to `eval`.',
      shows: 'A3 Ok(30.0)\nB1 Ok(51.5)\nB3 Err("text")\nC1 Err("circle")\nD9 Ok(0.0)',
      tests: [
        after('let mut s = Sheet::default(); s.set((0, 0), "5"); s.set((0, 1), "=A1+A1")', 's.set((0, 0), "7")', 's.value((0, 1)) == Ok(14.0)'),
        after('let mut s = Sheet::default(); s.set((0, 0), "5")', 's.set((0, 0), "")', 's.value((0, 0)) == Ok(0.0)'),
        ['Itself', isTrue('{ let mut s = Sheet::default(); s.set((0, 0), "=SUM(A1:A2)"); s.value((0, 0)) == Err("circle".to_string()) }')],
        ['The same cell twice is no circle', isTrue('{ let mut s = Sheet::default(); s.set((0, 0), "2"); s.set((1, 0), "=A1"); s.set((2, 0), "=A1*B1+B1"); s.value((2, 0)) == Ok(6.0) }')],
        ['A broken formula', isTrue('{ let mut s = Sheet::default(); s.set((0, 0), "=1+"); s.value((0, 0)).is_err() }')],
      ],
    }),
    fnTask('expert', 'The finished spreadsheet', {
      prompt: 'Now it comes alive. Each line of the input is a command. `A1 20` writes into a cell (everything after the first space, without spaces around it), and `A1` alone clears it. `show` draws the table, from A1 to the last row and column in use: texts as they are, and everything else with `show(…)`. `copy A3 B3` copies a cell, and moves the cells in its formula along. For this, keep the original texts. A mistake in the command or while copying gives `what?`. An empty table is an empty line.',
      headers: ['std::collections::HashMap', 'std::io', ...USE],
      starter: fnProgram(join(PLACE_TYPE, TOKEN, EXPR, PLACE, NAME, SHOW, TOKENS, REST, PARSE, EVAL, TABLE, CELL, SHEET), 'for line in io::stdin().lines() {\n    let line = line.unwrap();\n    // your turn\n}', ['std::collections::HashMap', 'std::io', ...USE]),
      answer: fnProgram(join(PLACE_TYPE, TOKEN, EXPR, PLACE, NAME, SHOW, TOKENS, REST, PARSE, EVAL, TABLE, CELL, SHEET, rust`#[derive(Default)]
struct App {
    sheet: Sheet,
    texts: HashMap<Place, String>,
}

impl App {
    fn write(&mut self, place: Place, text: &str) {
        self.sheet.set(place, text);
        if text.is_empty() {
            self.texts.remove(&place);
        } else {
            self.texts.insert(place, text.to_string());
        }
    }

    fn draw(&self) -> String {
        let columns = self.texts.keys().map(|place| place.0 + 1).max().unwrap_or(0);
        let rows = self.texts.keys().map(|place| place.1 + 1).max().unwrap_or(0);
        let shown = |place: Place| match self.sheet.cells.get(&place) {
            None => String::new(),
            Some(Cell::Text(text)) => text.clone(),
            _ => show(&self.sheet.value(place)),
        };
        let lines: Vec<Vec<String>> = (0..rows).map(|row| (0..columns).map(|column| shown((column, row))).collect()).collect();
        table(&lines)
    }

    fn copy(&mut self, from: Place, to: Place) -> Option<()> {
        let text = self.texts.get(&from).cloned().unwrap_or_default();
        let new = match text.strip_prefix('=') {
            None => text,
            Some(formula) => {
                let mut new = String::from("=");
                for token in tokens(formula).ok()? {
                    match token {
                        Token::Number(n) => new.push_str(&n.to_string()),
                        Token::Sign(c) => new.push(c),
                        Token::Name(text) => match place(&text) {
                            None => new.push_str(&text),
                            Some((column, row)) => {
                                let moved = ((column + to.0).checked_sub(from.0)?, (row + to.1).checked_sub(from.1)?);
                                if moved.0 > 25 || moved.1 > 98 {
                                    return None;
                                }
                                new.push_str(&name(moved));
                            }
                        },
                    }
                }
                new
            }
        };
        self.write(to, &new);
        Some(())
    }

    fn run(&mut self, line: &str) -> Option<()> {
        let (first, rest) = line.split_once(' ').unwrap_or((line, ""));
        match first {
            "show" => println!("{}", self.draw()),
            "copy" => {
                let (from, to) = rest.split_once(' ')?;
                self.copy(place(from)?, place(to)?)?;
            }
            _ => self.write(place(first)?, rest.trim()),
        }
        Some(())
    }
}`), rust`let mut app = App::default();
for line in io::stdin().lines() {
    if app.run(&line.unwrap()).is_none() {
        println!("what?");
    }
}`, ['std::collections::HashMap', 'std::io', ...USE]),
      hint: 'Beside the `Sheet`, keep a `HashMap<Place, String>` with the texts as they were typed. You can take over `copied` from the challenge "Copy a formula". The largest column and row come from the keys of the map.',
      input: 'A1 item\nB1 price\nA2 tea\nB2 3\nA3 cake\nB3 4.5\nA4 all\nB4 =SUM(B2:B3)\nC2 =B2*2\ncopy C2 C3\nshow\nB2 tea\ndance\nshow\n',
      shows: 'item | price |\n tea |     3 | 6\ncake |   4.5 | 9\n all |   7.5 |\nwhat?\nitem | price |\n tea |   tea | #text\ncake |   4.5 |     9\n all | #text |',
      again: [{ input: 'show\nA1 5\nB2 =A1+1\ncopy B2 A1\ncopy B2 C3\nshow\nB2\nC3\nshow\n', shows: '\nwhat?\n5 |   |\n  | 6 |\n  |   | 7\n5' }],
    }),
  ],
  questions: [
    mc('Why does `Expr::Op` hold a `Box<Expr>`, and not simply an `Expr`?', ['Otherwise its size would be endless', 'A Box is faster', 'So that it can be shown', 'Because of the char'], 0, 'A `Box` always has the size of one pointer.', fnFails('E0072', 'enum Expr {\n    Number(f64),\n    Op(Expr, char, Expr),\n}', '')),
    mc('What are tokens?', ['The smallest pieces of a formula: numbers, names and signs', 'Secret keys', 'The cells', 'Mistakes in a formula'], 0, 'Only then does a tree grow out of them.'),
    mc('How does the parser know that `*` comes before `+`?', ['A sum consists of products', 'It sorts the signs', 'It works from right to left', 'There is a rule in Rust for it'], 0, 'So the product stands deeper in the tree, and is worked out first.'),
    mc('What happens in `value` when an opening bracket comes?', ['It begins again with a whole sum', 'It skips the bracket', 'It stops', 'It looks for the last bracket'], 0, 'In a bracket, everything is allowed that is allowed outside, too.'),
    mc('How does the sheet notice a circle?', ['It remembers all cells on the way, and looks whether one comes again', 'It counts up to 1,000', 'It sorts the cells', 'Rust notices that'], 0, 'Without that, it would call itself until the memory is used up.'),
    mc('Why does `eval` get a function `value_of`, and not the sheet?', ['It can be tried out without a sheet', 'Sheets can\'t be passed', 'It is faster', 'It needs no Result then'], 0, 'In the test, a small closure is enough.'),
    mc('One cell has a mistake. What happens to the others?', ['Only those that need it show the mistake, too', 'The program stops', 'All become 0', 'All show the mistake'], 0, 'With `?`, the mistake is passed on to whoever asked for the value.'),
    mc('What does `signs.next_if(|c| c.is_ascii_digit())` do if a letter comes next?', ['It gives None, and the letter stays there', 'It takes the letter', 'It panics', 'It skips the letter'], 0, 'So the next part of the program can deal with it.', gives("None Some('x')", 'let mut s = "x1".chars().peekable();\nlet a = s.next_if(|c| c.is_ascii_digit());\nprintln!("{a:?} {:?}", s.next());')),
    qShort('What does `=2+3*4` give in your spreadsheet?', '14', 'First 3 * 4, then 2 more.', gives('14', 'println!("{}", 2 + 3 * 4);')),
  ],
})
