// Collections: Grids: lists in lists. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, example, fails, fnTask, gives, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'grids',
  title: 'Grids: lists in lists',
  paragraphs: [
    'A board, a picture or a seating plan has rows and columns. In Rust, that is a vector of vectors: `Vec<Vec<char>>`.',
    example(rust`let mut board = vec![vec!['.'; 4]; 3];
board[1][2] = '#';
for row in &board {
    let line: String = row.iter().collect();
    println!("{line}");
}`),
    'Read `vec![vec![\'.\'; 4]; 3]` from the inside: a row with 4 dots, and that 3 times. `board[1][2]` is row 1, column 2, both counted from 0. **First the row, then the column.**',
    `From a text to a grid: each line becomes a row.\n\n${example(rust`let text = "#..\n.#.";
let grid: Vec<Vec<char>> = text.lines().map(|line| line.chars().collect()).collect();
println!("{} rows, {} columns", grid.len(), grid[0].len());`)}`,
    'Neighbours are a trap: a `usize` can\'t be negative, so `row - 1` stops the program in row 0. Two ways out:',
    '- calculate with `i32`, and check whether the result is still on the board,\n- or use `checked_sub(1)`, which gives an `Option`.',
    '`grid.get(row)` gives an `Option`, too, and so you never look past the edge.',
    'If all rows have a fixed length known beforehand, an array of arrays, `[[0; 3]; 3]`, is fine as well.',
  ],
  sandboxCode: program(rust`let size = 5;
let mut board = vec![vec!['.'; size]; size];
for i in 0..size {
    board[i][i] = '\\';
    board[i][size - 1 - i] = '/';
}
for row in &board {
    println!("{}", row.iter().collect::<String>());
}`),
  sandboxSnippets: [
    snippet('Outside', program(rust`// Shows an error when it runs: row 3 doesn't exist.
let board = vec![vec![0; 5]; 3];
let row = 3;
println!("{}", board[row][0]);`)),
    snippet('Safe neighbours', program(rust`let board = vec![vec![1, 2, 3], vec![4, 5, 6]];
for (row, column) in [(0, 1), (1, 1), (9, 9)] {
    let value = board.get(row).and_then(|r| r.get(column));
    println!("{value:?}");
}`)),
  ],
  readMore: BOOK('ch08-01-vectors', 'The Rust Book: Vectors'),
  challenges: [
    fnTask('easy', 'An empty board', {
      prompt: 'Write `board(rows: usize, columns: usize) -> Vec<Vec<char>>`, which gives a board full of dots.',
      write: "fn board(rows: usize, columns: usize) -> Vec<Vec<char>> {\n    vec![vec!['.'; columns]; rows]\n}",
      main: 'for row in board(2, 5) {\n    println!("{}", row.iter().collect::<String>());\n}',
      hint: "From the inside: `vec!['.'; columns]` is one row.",
      shows: '.....\n.....',
      calls: [['board(3, 1).len()', 3], ['board(3, 1)[0].len()', 1]],
    }),
    fnTask('easy', 'Sum of each row', {
      prompt: 'Write `row_sums(grid: &[Vec<i32>]) -> Vec<i32>`, which gives the sum of each row.',
      write: 'fn row_sums(grid: &[Vec<i32>]) -> Vec<i32> {\n    let mut result = Vec::new();\n    for row in grid {\n        let mut sum = 0;\n        for n in row {\n            sum += n;\n        }\n        result.push(sum);\n    }\n    result\n}',
      main: 'println!("{:?}", row_sums(&[vec![1, 2, 3], vec![10, 20]]));',
      hint: 'A loop in a loop. The sum begins with 0 for each row.',
      shows: '[6, 30]',
      calls: [['row_sums(&[]).len()', 0], ['row_sums(&[vec![], vec![-1]])', 'vec![0, -1]']],
    }),
    fnTask('easy', 'Count the trees', {
      prompt: 'Write `count(grid: &[Vec<char>], wanted: char) -> i32`, which counts how often a character is on the map.',
      write: 'fn count(grid: &[Vec<char>], wanted: char) -> i32 {\n    let mut n = 0;\n    for row in grid {\n        for &place in row {\n            if place == wanted {\n                n += 1;\n            }\n        }\n    }\n    n\n}',
      main: "let map = vec![vec!['T', '.', 'T'], vec!['.', '.', 'T']];\nprintln!(\"{} {}\", count(&map, 'T'), count(&map, 'x'));",
      hint: '`for &place in row` gives you the characters themselves.',
      shows: '3 0',
      calls: [["count(&[], 'a')", 0], ["count(&[vec!['a'], vec!['a']], 'a')", 2]],
    }),
    fnTask('medium', 'From text to grid', {
      prompt: 'Write `parse(text: &str) -> Vec<Vec<i32>>`, which makes a grid of numbers out of a text. Each line is a row, with spaces between the numbers.',
      write: 'fn parse(text: &str) -> Vec<Vec<i32>> {\n    let mut grid = Vec::new();\n    for line in text.lines() {\n        let mut row = Vec::new();\n        for word in line.split_whitespace() {\n            row.push(word.parse().unwrap());\n        }\n        grid.push(row);\n    }\n    grid\n}',
      main: 'let grid = parse("1 2 3\\n40 50 60");\nprintln!("{} {:?}", grid[1][2], grid);',
      hint: 'For each line a new row, and at the end of the line, push the row into the grid.',
      shows: '60 [[1, 2, 3], [40, 50, 60]]',
      calls: [['parse("").len()', 0], ['parse("-7")', 'vec![vec![-7]]']],
    }),
    fnTask('medium', 'Turned on its side', {
      prompt: 'Write `transpose(grid: &[Vec<i32>]) -> Vec<Vec<i32>>`, which makes the rows into columns. All rows are of the same length, and there is at least one.',
      write: 'fn transpose(grid: &[Vec<i32>]) -> Vec<Vec<i32>> {\n    let mut result = Vec::new();\n    for column in 0..grid[0].len() {\n        let mut row = Vec::new();\n        for line in grid {\n            row.push(line[column]);\n        }\n        result.push(row);\n    }\n    result\n}',
      main: 'println!("{:?}", transpose(&[vec![1, 2, 3], vec![4, 5, 6]]));',
      hint: 'The outer loop goes over the columns, `0..grid[0].len()`, and the inner one over the rows.',
      shows: '[[1, 4], [2, 5], [3, 6]]',
      calls: [['transpose(&[vec![7]])', 'vec![vec![7]]'], ['transpose(&[vec![1], vec![2]])', 'vec![vec![1, 2]]']],
    }),
    fnTask('medium', 'A frame', {
      prompt: 'Write `frame(rows: usize, columns: usize) -> String`, which draws a frame of `#` with dots inside. The lines are joined with `\\n`. Both numbers are at least 1.',
      write: "fn frame(rows: usize, columns: usize) -> String {\n    let mut lines = Vec::new();\n    for r in 0..rows {\n        let mut line = String::new();\n        for c in 0..columns {\n            let edge = r == 0 || c == 0 || r == rows - 1 || c == columns - 1;\n            line.push(if edge { '#' } else { '.' });\n        }\n        lines.push(line);\n    }\n    lines.join(\"\\n\")\n}",
      main: 'println!("{}", frame(4, 6));',
      hint: 'A place is at the edge if it is in the first or last row, or in the first or last column.',
      shows: '######\n#....#\n#....#\n######',
      calls: [['frame(1, 1)', '"#"'], ['frame(3, 3)', '"###\\n#.#\\n###"']],
    }),
    fnTask('hard', 'How many mines around?', {
      prompt: 'Write `mines_around(grid: &[Vec<char>], row: usize, column: usize) -> i32`, which counts the `*` on the eight places around. Places outside of the board don\'t count, and neither does the place itself.',
      write: "fn mines_around(grid: &[Vec<char>], row: usize, column: usize) -> i32 {\n    let mut count = 0;\n    for r in row.saturating_sub(1)..=row + 1 {\n        for c in column.saturating_sub(1)..=column + 1 {\n            if (r, c) == (row, column) {\n                continue;\n            }\n            if r < grid.len() && c < grid[r].len() && grid[r][c] == '*' {\n                count += 1;\n            }\n        }\n    }\n    count\n}",
      main: "let grid = vec![vec!['*', '.', '.'], vec!['.', '*', '*'], vec!['.', '.', '.']];\nprintln!(\"{} {} {}\", mines_around(&grid, 0, 1), mines_around(&grid, 2, 0), mines_around(&grid, 1, 1));",
      hint: '`row.saturating_sub(1)` gives 0 instead of a number below 0. Check the other edge with `r < grid.len()`.',
      shows: '3 1 2',
      calls: [["mines_around(&[vec!['*']], 0, 0)", 0], ["mines_around(&[vec!['*', '*'], vec!['*', '.']], 1, 1)", 3]],
    }),
    fnTask('hard', 'Three in a row', {
      prompt: 'Write `winner(board: &[Vec<char>]) -> Option<char>` for tic-tac-toe on a 3 by 3 board with `X`, `O` and `.`. Three of the same in a row, a column or a diagonal win.',
      write: "fn winner(board: &[Vec<char>]) -> Option<char> {\n    let mut lines = vec![[(0, 0), (1, 1), (2, 2)], [(0, 2), (1, 1), (2, 0)]];\n    for i in 0..3 {\n        lines.push([(i, 0), (i, 1), (i, 2)]);\n        lines.push([(0, i), (1, i), (2, i)]);\n    }\n    for [a, b, c] in lines {\n        let sign = board[a.0][a.1];\n        if sign != '.' && sign == board[b.0][b.1] && sign == board[c.0][c.1] {\n            return Some(sign);\n        }\n    }\n    None\n}",
      main: "let board = vec![vec!['X', 'O', 'O'], vec!['.', 'X', 'O'], vec!['.', '.', 'X']];\nprintln!(\"{:?}\", winner(&board));",
      hint: 'There are eight lines. Make a list of them, each with three places. Three dots don\'t win.',
      shows: "Some('X')",
      calls: [["winner(&vec![vec!['.'; 3]; 3])", 'None'], ["winner(&[vec!['O', 'X', '.'], vec!['O', 'X', '.'], vec!['O', '.', 'X']])", "Some('O')"], ["winner(&[vec!['.', '.', 'O'], vec!['.', 'O', '.'], vec!['O', 'X', 'X']])", "Some('O')"], ["winner(&[vec!['O', 'O', 'X'], vec!['X', 'X', 'X'], vec!['O', '.', '.']])", "Some('X')"]],
    }),
    fnTask('expert', 'Fill it with colour', {
      prompt: 'Like the paint bucket in a drawing program: write `fill(grid: &mut Vec<Vec<char>>, row: usize, column: usize, color: char)`. It paints the place and all places that hang together with it above, below, left and right, and that have the same colour as the first one.',
      write: "fn fill(grid: &mut Vec<Vec<char>>, row: usize, column: usize, color: char) {\n    let old = grid[row][column];\n    if old == color {\n        return;\n    }\n    let mut to_do = vec![(row, column)];\n    while let Some((r, c)) = to_do.pop() {\n        if r >= grid.len() || c >= grid[r].len() || grid[r][c] != old {\n            continue;\n        }\n        grid[r][c] = color;\n        to_do.push((r + 1, c));\n        to_do.push((r, c + 1));\n        if r > 0 {\n            to_do.push((r - 1, c));\n        }\n        if c > 0 {\n            to_do.push((r, c - 1));\n        }\n    }\n}",
      main: "let mut grid: Vec<Vec<char>> = \"..#.\\n.#..\\n#...\".lines().map(|l| l.chars().collect()).collect();\nfill(&mut grid, 0, 0, 'o');\nfor row in &grid {\n    println!(\"{}\", row.iter().collect::<String>());\n}",
      hint: 'Keep a list of places that are still to do. Take one out, check it, paint it, and add its four neighbours. If the new colour is the old one, there is nothing to do, or it would never end.',
      shows: 'oo#.\no#..\n#...',
      tests: [after("let mut g = vec![vec!['a', 'a'], vec!['a', 'b']]", "fill(&mut g, 0, 1, 'c')", "g == [['c', 'c'], ['c', 'b']]"), after("let mut g = vec![vec!['a', 'a']]", "fill(&mut g, 0, 0, 'a')", "g == [['a', 'a']]")],
    }),
    fnTask('expert', 'The real game of life', {
      prompt: 'Write `step(grid: &[Vec<bool>]) -> Vec<Vec<bool>>`. A living cell stays alive with 2 or 3 living neighbours out of the eight around it. A dead one comes to life with exactly 3. All others are dead. `main` shows a "blinker", which turns with every step.',
      write: "fn neighbours(grid: &[Vec<bool>], row: usize, column: usize) -> i32 {\n    let mut count = 0;\n    for r in row.saturating_sub(1)..=row + 1 {\n        for c in column.saturating_sub(1)..=column + 1 {\n            if (r, c) != (row, column) && r < grid.len() && c < grid[r].len() && grid[r][c] {\n                count += 1;\n            }\n        }\n    }\n    count\n}\n\nfn step(grid: &[Vec<bool>]) -> Vec<Vec<bool>> {\n    let mut next = grid.to_vec();\n    for r in 0..grid.len() {\n        for c in 0..grid[r].len() {\n            next[r][c] = matches!((grid[r][c], neighbours(grid, r, c)), (true, 2) | (_, 3));\n        }\n    }\n    next\n}",
      main: "let mut grid = vec![vec![false; 5]; 3];\nfor c in 1..4 {\n    grid[1][c] = true;\n}\nfor _ in 0..3 {\n    for row in &grid {\n        println!(\"{}\", row.iter().map(|alive| if *alive { '#' } else { '.' }).collect::<String>());\n    }\n    println!();\n    grid = step(&grid);\n}",
      hint: 'A helper that counts the neighbours. All cells change at the same time, so read from the old grid and write into a new one: `grid.to_vec()`.',
      shows: '.....\n.###.\n.....\n\n..#..\n..#..\n..#..\n\n.....\n.###.\n.....',
      calls: [['step(&[vec![true]])', 'vec![vec![false]]'], ['step(&vec![vec![true; 2]; 2])', 'vec![vec![true; 2]; 2]']],
    }),
  ],
  questions: [
    mc('What is `grid[2][5]`?', ['Row 2, column 5', 'Column 2, row 5', 'The sum of row 2 and 5', 'Two values'], 0, 'First the row, and both are counted from 0.'),
    mc('What does `vec![vec![0; 4]; 2]` make?', ['2 rows with 4 zeros each', '4 rows with 2 zeros each', '8 zeros in one row', '2 rows with 0 and 4'], 0, 'From the inside to the outside.', gives('[[0, 0, 0, 0], [0, 0, 0, 0]]', 'println!("{:?}", vec![vec![0; 4]; 2]);')),
    mc('What happens with `row - 1` if `row` is a `usize` with 0?', ['The program stops', 'It is -1', 'It is 0', 'It is the last row'], 0, 'A `usize` can\'t be negative.', fails('attempt to subtract with overflow', 'let mut row: usize = 0;\nfor _ in 0..1 {\n    row = row - 1;\n}\nprintln!("{row}");')),
    mc('What does `0usize.saturating_sub(1)` give?', ['0', '-1', 'None', 'The program stops'], 0, 'It stops at the smallest number there is.', gives('0', 'println!("{}", 0usize.saturating_sub(1));')),
    mc('And `0usize.checked_sub(1)`?', ['None', '0', '-1', 'Some(0)'], 0, 'An `Option`, so you see that it isn\'t possible.', gives('None', 'println!("{:?}", 0usize.checked_sub(1));')),
    mc('How many columns does `grid` have?', ['grid[0].len()', 'grid.len()', 'grid.columns()', 'len(grid[0])'], 0, '`grid.len()` is the number of rows.', gives('3', 'let grid = vec![vec![0; 3]; 2];\nprintln!("{}", grid[0].len());')),
    mc('Why does the game of life need a second grid?', ['All cells must look at the old state', 'It is faster', 'A grid can\'t be changed', 'For the colours'], 0, 'Otherwise some would see neighbours that have already changed.'),
    mc('How does a row of `char` become a text?', ['row.iter().collect::<String>()', 'row.to_string()', 'String(row)', 'row + ""'], 0, '`collect` gathers the characters into a `String`.', gives('ab', "let row = vec!['a', 'b'];\nprintln!(\"{}\", row.iter().collect::<String>());")),
    qShort('A board has 3 rows. What is the number of the last row?', '2', 'Counted from 0.'),
  ],
})
