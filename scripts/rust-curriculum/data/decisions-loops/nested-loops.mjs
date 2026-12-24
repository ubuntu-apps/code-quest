// Decisions and loops: Loops inside loops. Lesson, Try-it snippets, challenges and quiz.
import { BOOK, example, gives, inMain, makeTopic, mc, program, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'nested_loops',
  title: 'Loops inside loops',
  paragraphs: [
    'A loop can stand inside another one. For **each** round of the outer loop, the inner loop runs from beginning to end.',
    example(rust`for row in 1..=3 {
    for column in 1..=5 {
        print!("{:4}", row * column);
    }
    println!();
}`),
    'The outer loop makes the rows, and the inner one what stands in a row. After the inner loop comes `println!();`, which ends the line. If you forget it, everything stands in one line.',
    `The inner loop may use the variable of the outer one. So each row can have its own length:\n\n${example(rust`for row in 1..=4 {
    for _ in 0..row {
        print!("#");
    }
    println!();
}`)}`,
    'For rows of the same sign, `"#".repeat(row)` is shorter. Use what is easier to read.',
    `\`break\` leaves only the loop it stands in. To leave the outer one as well, give it a **label**. It begins with a \`'\` and ends with a colon:\n\n${example(rust`'search: for a in 1..=20 {
    for b in 1..=20 {
        if a * b == 91 {
            println!("{a} x {b}");
            break 'search;
        }
    }
}`)}`,
    'Two loops with 1000 rounds each make a million rounds. If something is slow, look at the inner loop first.',
  ],
  sandboxCode: program(rust`for row in 0..4 {
    for column in 0..8 {
        if (row + column) % 2 == 0 {
            print!("#");
        } else {
            print!(".");
        }
    }
    println!();
}`),
  sandboxSnippets: [
    snippet('Order of the rounds', program(rust`for a in 1..=2 {
    for b in 1..=3 {
        println!("a = {a}, b = {b}");
    }
}`)),
    snippet('Pairs', program(rust`// Each pair only once: b begins after a.
for a in 1..=4 {
    for b in a + 1..=4 {
        print!("{a}-{b} ");
    }
}
println!();`)),
    snippet('Label', program(rust`'rows: for row in 1..=5 {
    for column in 1..=5 {
        if row * column > 8 {
            break 'rows;
        }
        print!("{} ", row * column);
    }
}
println!();`)),
  ],
  readMore: BOOK('ch03-05-control-flow', 'The Rust Book: Control Flow'),
  challenges: [
    inMain('easy', 'A field of dots', {
      prompt: 'Show `rows` rows with `columns` dots each:\n\n```text\n.....\n.....\n```',
      given: rust`let rows = 2;
let columns = 5;`,
      add: rust`for _ in 0..rows {
    for _ in 0..columns {
        print!(".");
    }
    println!();
}`,
      hint: 'The inner loop shows the dots with `print!`. After it, `println!();` ends the row.',
      shows: '.....\n.....',
      again: { swap: [['rows = 2', 'rows = 3'], ['columns = 5', 'columns = 1']], shows: '.\n.\n.' },
    }),
    inMain('easy', 'Growing stairs', {
      prompt: 'Show stairs with `height` steps. In each row stand the numbers from 1 to the row\'s number:\n\n```text\n1\n12\n123\n```',
      given: rust`let height = 3;`,
      add: rust`for row in 1..=height {
    for n in 1..=row {
        print!("{n}");
    }
    println!();
}`,
      hint: 'The inner loop goes from 1 to `row`.',
      shows: '1\n12\n123',
      again: { swap: [['height = 3', 'height = 5']], shows: '1\n12\n123\n1234\n12345' },
    }),
    inMain('easy', 'Everything in one line', {
      prompt: 'This should show 2 rows of `abc`, but everything is in one line. Put the missing line in the right place.',
      starter: rust`let rows = 2;
for _ in 0..rows {
    for letter in "abc".chars() {
        print!("{letter}");
    }
}`,
      answer: rust`let rows = 2;
for _ in 0..rows {
    for letter in "abc".chars() {
        print!("{letter}");
    }
    println!();
}`,
      hint: '`println!();` belongs after the inner loop, but still inside the outer one.',
      shows: 'abc\nabc',
      again: { swap: [['rows = 2', 'rows = 4']], shows: 'abc\nabc\nabc\nabc' },
    }),
    inMain('medium', 'The times table square', {
      prompt: 'Show the times table up to `n`, with each number in 4 places:\n\n```text\n   1   2   3\n   2   4   6\n   3   6   9\n```',
      given: rust`let n = 3;`,
      add: rust`for row in 1..=n {
    for column in 1..=n {
        print!("{:4}", row * column);
    }
    println!();
}`,
      hint: '`{:4}` makes each number 4 places wide.',
      shows: '   1   2   3\n   2   4   6\n   3   6   9',
      again: { swap: [['n = 3', 'n = 4']], shows: '   1   2   3   4\n   2   4   6   8\n   3   6   9  12\n   4   8  12  16' },
    }),
    inMain('medium', 'A chessboard', {
      prompt: 'Show a board with `size` rows and columns. `#` and `.` take turns, and the top left is `#`:\n\n```text\n#.#.\n.#.#\n#.#.\n.#.#\n```',
      given: rust`let size = 4;`,
      add: rust`for row in 0..size {
    for column in 0..size {
        if (row + column) % 2 == 0 {
            print!("#");
        } else {
            print!(".");
        }
    }
    println!();
}`,
      hint: 'Add row and column. If the sum is even, it is a `#`.',
      shows: '#.#.\n.#.#\n#.#.\n.#.#',
      again: { swap: [['size = 4', 'size = 3']], shows: '#.#\n.#.\n#.#' },
    }),
    inMain('medium', 'Everybody shakes hands', {
      prompt: 'Everybody shakes hands with everybody else once. Show all pairs of numbers from 1 to `people`, one in each line, such as `1-2`, and at the end how many there were: `6 in all`.',
      given: rust`let people = 4;`,
      add: rust`let mut count = 0;
for a in 1..=people {
    for b in a + 1..=people {
        println!("{a}-{b}");
        count += 1;
    }
}
println!("{count} in all");`,
      hint: 'So that no pair comes twice, the second number begins at `a + 1`.',
      shows: '1-2\n1-3\n1-4\n2-3\n2-4\n3-4\n6 in all',
      again: { swap: [['people = 4', 'people = 2']], shows: '1-2\n1 in all' },
    }),
    inMain('hard', 'A frame', {
      prompt: 'Show a frame of `#` with dots inside:\n\n```text\n######\n#....#\n#....#\n######\n```',
      given: rust`let width = 6;
let height = 4;`,
      add: rust`for y in 1..=height {
    for x in 1..=width {
        if y == 1 || y == height || x == 1 || x == width {
            print!("#");
        } else {
            print!(".");
        }
    }
    println!();
}`,
      hint: 'A place belongs to the frame if it is in the first or last row, or in the first or last column.',
      shows: '######\n#....#\n#....#\n######',
      again: { swap: [['width = 6', 'width = 3'], ['height = 4', 'height = 3']], shows: '###\n#.#\n###' },
    }),
    inMain('hard', 'A tree', {
      prompt: 'Show a tree with `height` rows. The first row has one star, and each further row two more:\n\n```text\n   *\n  ***\n *****\n*******\n```',
      given: rust`let height = 4;`,
      add: rust`for row in 1..=height {
    println!("{}{}", " ".repeat(height - row), "*".repeat(2 * row - 1));
}`,
      hint: 'In row `row`, there are `height - row` spaces and then `2 * row - 1` stars. `repeat` does both.',
      shows: '   *\n  ***\n *****\n*******',
      again: { swap: [['height = 4', 'height = 2']], shows: ' *\n***' },
    }),
    inMain('expert', 'Ways to pay', {
      prompt: 'In how many ways can you pay `amount` cents with coins of 10, 5 and 1? For 12, there are `4`: 10+1+1, 5+5+1+1, 5 and seven 1s, and twelve 1s.',
      given: rust`let amount = 12;`,
      add: rust`let mut ways = 0;
for tens in 0..=amount / 10 {
    let rest = amount - tens * 10;
    for _ in 0..=rest / 5 {
        ways += 1;
    }
}
println!("{ways}");`,
      hint: 'Try every number of tens, and for each every number of fives that still fits. The rest is paid with ones, and for that there is only one way.',
      shows: '4',
      again: [{ swap: [['amount = 12', 'amount = 4']], shows: '1' }, { swap: [['amount = 12', 'amount = 100']], shows: '121' }],
    }),
    inMain('expert', 'The first pair', {
      prompt: 'Find the first two whole numbers `a` and `b` (with `a` at most `b`, and the smallest `a`) so that `a` times `a` plus `b` times `b` is `wanted`. Show only this one pair: `3 and 11`. If there is none, show `none`.',
      given: rust`let wanted = 130;`,
      add: rust`let mut found = false;
'search: for a in 1..=wanted {
    for b in a..=wanted {
        if a * a + b * b == wanted {
            println!("{a} and {b}");
            found = true;
            break 'search;
        }
    }
}
if !found {
    println!("none");
}`,
      hint: 'There is a second pair, 7 and 9, so you must leave **both** loops: with a label such as `\'search`.',
      shows: '3 and 11',
      again: [{ swap: [['wanted = 130', 'wanted = 50']], shows: '1 and 7' }, { swap: [['wanted = 130', 'wanted = 7']], shows: 'none' }],
    }),
  ],
  questions: [
    mc('How often does the inner part run?\n```\nfor a in 0..3 {\n    for b in 0..4 {\n        // here\n    }\n}\n```', ['12 times', '7 times', '4 times', '3 times'], 0, '3 rounds with 4 rounds each.', gives('12', rust`let mut n = 0;
for _ in 0..3 {
    for _ in 0..4 {
        n += 1;
    }
}
println!("{n}");`)),
    mc('What does this show?\n```\nfor a in 1..=2 {\n    for b in 1..=2 {\n        print!("{a}{b} ");\n    }\n}\n```', ['11 12 21 22', '11 21 12 22', '11 22', '12 12'], 0, 'The inner loop runs through completely before `a` goes on.', gives('11 12 21 22', rust`for a in 1..=2 {
    for b in 1..=2 {
        print!("{a}{b} ");
    }
}`)),
    mc('Where does the `println!();` that ends a row belong?', ['After the inner loop, inside the outer one', 'Inside the inner loop', 'After the outer loop', 'Before the outer loop'], 0, 'Then it runs once for each row.'),
    mc('Which loop does a plain `break` leave?', ['The one it stands in', 'All loops', 'The outer one', 'None'], 0, 'For the outer one, you need a label.', gives('1 1', rust`for _ in 0..2 {
    for b in 1..5 {
        print!("{b} ");
        break;
    }
}`)),
    mc('How do you write a label?', ['\'outer: for …', 'outer: for …', '#outer for …', 'for outer …'], 0, 'With a single quote in front and a colon behind.', gives('done', rust`'outer: for _ in 0..3 {
    for _ in 0..3 {
        break 'outer;
    }
}
println!("done");`)),
    mc('What does this show?\n```\nfor r in 1..=3 {\n    print!("{} ", "x".repeat(r));\n}\n```', ['x xx xxx', 'xxx xxx xxx', 'x x x', 'xxxxxx'], 0, 'Each time one `x` more.', gives('x xx xxx', rust`for r in 1..=3 {
    print!("{} ", "x".repeat(r));
}`)),
    mc('Pairs without repeating any: if `a` goes from 1 to `n`, where does `b` begin?', ['At a + 1', 'At 1', 'At a', 'At n'], 0, 'With `a`, everybody would also pair up with themselves.'),
    mc('Two loops with 1000 rounds each, one inside the other. How many rounds in all?', ['A million', '2000', '1000', '1001'], 0, '1000 times 1000.'),
    qShort('How often does the inner part of `for a in 0..5 { for b in 0..2 { … } }` run? Write the number.', '10', '5 times 2.'),
  ],
})
