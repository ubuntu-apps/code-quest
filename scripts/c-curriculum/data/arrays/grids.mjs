// Arrays: Grids, arrays of arrays. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, fnExample, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

const twoLoops = ['Uses a loop inside a loop', matches('\\b(?:for|while)\\s*\\([\\s\\S]*\\b(?:for|while)\\s*\\(')]

export default makeTopic({
  id: 'grids',
  title: 'Grids: rows and columns',
  paragraphs: [
    'A chessboard, a timetable, the pixels of a picture: many things have rows **and** columns. For that you use an array with two sizes.',
    example(c`int seats[2][3] = {
    {1, 0, 1},
    {0, 0, 1}
};
printf("%d\n", seats[1][2]);`),
    '`int seats[2][3]` has 2 rows of 3 columns each. `seats[1][2]` is row 1, column 2: first the row, then the column. Both start at 0. In fact it is an array of arrays: `seats[1]` is the whole second row.',
    'To visit everything, use a loop inside a loop: the outer one for the rows, the inner one for the columns.',
    example(c`int n[2][3] = {{4, 7, 1}, {9, 2, 6}};
for (int row = 0; row < 2; row++) {
    for (int col = 0; col < 3; col++) {
        printf("%3d", n[row][col]);
    }
    printf("\n");
}`),
    'Good names are half the work here. With `row` and `col` you see at once whether something is the wrong way round. Write `n[row][col]`, and never `n[row, col]`.',
    'When you pass a grid to a function, the number of **columns** must be in the parameter. C needs it to know where each row begins. The number of rows may be left out.',
    fnExample(`#define COLS 3

${c`int total(int n[][COLS], int rows) {
    int sum = 0;
    for (int row = 0; row < rows; row++) {
        for (int col = 0; col < COLS; col++) {
            sum += n[row][col];
        }
    }
    return sum;
}`}`, c`int n[2][COLS] = {{4, 7, 1}, {9, 2, 6}};
printf("%d\n", total(n, 2));`),
  ],
  sandboxCode: program(c`char picture[5][8] = {
    {'.', '#', '#', '.', '.', '#', '#', '.'},
    {'#', '#', '#', '#', '#', '#', '#', '#'},
    {'.', '#', '#', '#', '#', '#', '#', '.'},
    {'.', '.', '#', '#', '#', '#', '.', '.'},
    {'.', '.', '.', '#', '#', '.', '.', '.'}
};
for (int row = 0; row < 5; row++) {
    for (int col = 0; col < 8; col++) {
        printf("%c", picture[row][col]);
    }
    printf("\n");
}`),
  sandboxSnippets: [
    snippet('Total of each row', program(c`int sales[3][4] = {{5, 2, 8, 1}, {0, 9, 4, 4}, {7, 7, 1, 3}};
for (int row = 0; row < 3; row++) {
    int total = 0;
    for (int col = 0; col < 4; col++) {
        total += sales[row][col];
    }
    printf("Row %d: %d\n", row, total);
}`)),
    snippet('Fill it', program(c`int table[4][5];
for (int row = 0; row < 4; row++) {
    for (int col = 0; col < 5; col++) {
        table[row][col] = (row + 1) * (col + 1);
    }
}
printf("%d\n", table[3][4]);`)),
    snippet('Turn it on its side', program(c`int n[2][3] = {{1, 2, 3}, {4, 5, 6}};
for (int col = 0; col < 3; col++) {
    for (int row = 0; row < 2; row++) {
        printf("%d ", n[row][col]);
    }
    printf("\n");
}`)),
    snippet('Outside the grid', program(c`// Shows an error: the columns are 0, 1 and 2.
int n[2][3] = {{1, 2, 3}, {4, 5, 6}};
int col = 3;
printf("%d\n", n[0][col]);`)),
  ],
  readMore: CPPREF('language/array', 'cppreference: multidimensional arrays'),
  challenges: [
    inMain('easy', 'One place', {
      prompt: 'Show the value in the last row and the first column.',
      given: c`int n[3][4] = {
    {1, 2, 3, 4},
    {5, 6, 7, 8},
    {9, 10, 11, 12}
};`,
      add: c`printf("%d\n", n[2][0]);`,
      hint: 'First the row, then the column. The last of 3 rows is row 2.',
      shows: '9',
      again: { swap: [['{9, 10, 11, 12}', '{50, 60, 70, 80}']], shows: '50' },
    }),
    inMain('easy', 'Show the grid', {
      prompt: 'Show the grid, each number in 3 places (`%3d`), one row on each line.',
      given: c`int n[2][3] = {{4, 17, 8}, {10, 2, 35}};`,
      add: c`for (int row = 0; row < 2; row++) {
    for (int col = 0; col < 3; col++) {
        printf("%3d", n[row][col]);
    }
    printf("\n");
}`,
      hint: 'The `\\n` comes after the inner loop, inside the outer one.',
      shows: '  4 17  8\n 10  2 35',
      again: { swap: [['{{4, 17, 8}, {10, 2, 35}}', '{{1, 2, 3}, {4, 5, 6}}']], shows: '  1  2  3\n  4  5  6' },
      tests: [twoLoops],
    }),
    inMain('easy', 'Free seats', {
      prompt: 'In a cinema, 0 is a free seat and 1 is taken. Show how many seats are free.',
      given: c`int seats[3][5] = {
    {1, 1, 0, 0, 1},
    {0, 1, 1, 1, 1},
    {0, 0, 0, 1, 0}
};`,
      add: c`int count = 0;
for (int row = 0; row < 3; row++) {
    for (int col = 0; col < 5; col++) {
        if (seats[row][col] == 0) {
            count++;
        }
    }
}
printf("%d\n", count);`,
      hint: 'Go through all rows and columns, and count the zeros.',
      shows: '7',
      again: { swap: [['{0, 1, 1, 1, 1}', '{0, 0, 0, 0, 0}']], shows: '11' },
      tests: [twoLoops],
    }),
    inMain('medium', 'Total of each column', {
      prompt: 'Show the total of each column, on one line with a space after each.',
      given: c`int n[3][4] = {
    {1, 2, 3, 4},
    {10, 20, 30, 40},
    {5, 5, 5, 5}
};`,
      add: c`for (int col = 0; col < 4; col++) {
    int total = 0;
    for (int row = 0; row < 3; row++) {
        total += n[row][col];
    }
    printf("%d ", total);
}
printf("\n");`,
      hint: 'This time the outer loop goes through the columns, and the inner one through the rows. It stays `n[row][col]`.',
      shows: '16 27 38 49',
      again: { swap: [['{5, 5, 5, 5}', '{0, 0, 0, 1}']], shows: '11 22 33 45' },
      tests: [twoLoops],
    }),
    inMain('medium', 'The wrong way round', {
      prompt: 'This program stops with "Outside the array". The row and the column are mixed up. Fix it.',
      starter: c`int n[2][4] = {{3, 1, 4, 1}, {5, 9, 2, 6}};
for (int row = 0; row < 2; row++) {
    for (int col = 0; col < 4; col++) {
        printf("%d ", n[col][row]);
    }
    printf("\n");
}`,
      answer: c`int n[2][4] = {{3, 1, 4, 1}, {5, 9, 2, 6}};
for (int row = 0; row < 2; row++) {
    for (int col = 0; col < 4; col++) {
        printf("%d ", n[row][col]);
    }
    printf("\n");
}`,
      hint: 'First the row, then the column.',
      shows: '3 1 4 1\n5 9 2 6',
      again: { swap: [['{5, 9, 2, 6}', '{0, 0, 0, 7}']], shows: '3 1 4 1\n0 0 0 7' },
    }),
    inMain('medium', 'Checkerboard', {
      prompt: 'Fill the board: `#` where row plus column is even, and `.` elsewhere. The program then shows it.',
      starter: c`char board[4][4];

for (int row = 0; row < 4; row++) {
    for (int col = 0; col < 4; col++) {
        printf("%c", board[row][col]);
    }
    printf("\n");
}`,
      answer: c`char board[4][4];
for (int row = 0; row < 4; row++) {
    for (int col = 0; col < 4; col++) {
        board[row][col] = (row + col) % 2 == 0 ? '#' : '.';
    }
}
for (int row = 0; row < 4; row++) {
    for (int col = 0; col < 4; col++) {
        printf("%c", board[row][col]);
    }
    printf("\n");
}`,
      hint: 'Use two loops above the others: `board[row][col] = (row + col) % 2 == 0 ? \'#\' : \'.\';`',
      shows: '#.#.\n.#.#\n#.#.\n.#.#',
      again: { swap: [['printf("%c", board[row][col]);', 'printf("%c%c", board[row][col], board[col][row]);']], shows: '##..##..\n..##..##\n##..##..\n..##..##' },
    }),
    fnTask('hard', 'The best row', {
      prompt: 'Write a function `best_row` that takes a grid with `COLS` columns and its number of rows. It returns the index of the row with the highest total. When two are equal, the first one counts.',
      above: '#define COLS 3',
      write: c`int best_row(int n[][COLS], int rows) {
    int best = 0, highest = 0;
    for (int row = 0; row < rows; row++) {
        int total = 0;
        for (int col = 0; col < COLS; col++) {
            total += n[row][col];
        }
        if (row == 0 || total > highest) {
            highest = total;
            best = row;
        }
    }
    return best;
}`,
      main: c`int points[4][COLS] = {{5, 5, 5}, {9, 0, 9}, {6, 6, 6}, {1, 2, 3}};
printf("%d\n", best_row(points, 4));`,
      hint: 'The parameter is `int n[][COLS]`. Work out the total of each row, and remember the best so far. Totals can be negative.',
      shows: '1',
      calls: [['best_row([1, 1, 1; 2, 2, 2], 2)', 1], ['best_row([-1, -1, -1; -2, -2, -2], 2)', 0], ['best_row([0, 0, 0; 0, 0, 0; 0, 0, 1], 3)', 2]],
    }),
    fnTask('hard', 'Magic square', {
      prompt: 'In a magic square, all rows, all columns and both diagonals have the same total. Write a function `is_magic` for a grid of 3 by 3.',
      headers: ['stdbool.h'],
      write: c`bool is_magic(int n[3][3]) {
    int wanted = n[0][0] + n[1][1] + n[2][2];
    if (n[0][2] + n[1][1] + n[2][0] != wanted) {
        return false;
    }
    for (int i = 0; i < 3; i++) {
        int row = 0, col = 0;
        for (int j = 0; j < 3; j++) {
            row += n[i][j];
            col += n[j][i];
        }
        if (row != wanted || col != wanted) {
            return false;
        }
    }
    return true;
}`,
      main: c`int square[3][3] = {{2, 7, 6}, {9, 5, 1}, {4, 3, 8}};
printf("%s\n", is_magic(square) ? "Magic" : "Not magic");`,
      hint: 'Take the total of one diagonal, `n[0][0] + n[1][1] + n[2][2]`, and compare all the others with it.',
      shows: 'Magic',
      calls: [
        ['is_magic([1, 1, 1; 1, 1, 1; 1, 1, 1])', true],
        ['is_magic([1, 2, 3; 4, 5, 6; 7, 8, 9])', false],
        ['is_magic([2, 7, 6; 9, 5, 1; 4, 8, 3])', false],
        ['is_magic([1, 2, 3; 3, 1, 2; 2, 3, 1])', false],
      ],
    }),
    fnTask('expert', 'Count the mines', {
      prompt: 'In Minesweeper, 1 is a mine. Write a function `mines_around` that takes a grid of `SIZE` by `SIZE`, a row and a column, and returns how many of the 8 places around it have a mine. Never look outside the grid.',
      above: '#define SIZE 4',
      write: c`int mines_around(int mines[SIZE][SIZE], int row, int col) {
    int count = 0;
    for (int r = row - 1; r <= row + 1; r++) {
        for (int c = col - 1; c <= col + 1; c++) {
            if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) {
                continue;
            }
            if (r == row && c == col) {
                continue;
            }
            count += mines[r][c];
        }
    }
    return count;
}`,
      main: c`int mines[SIZE][SIZE] = {
    {0, 1, 0, 0},
    {0, 0, 0, 1},
    {1, 1, 0, 0},
    {0, 0, 0, 0}
};
for (int row = 0; row < SIZE; row++) {
    for (int col = 0; col < SIZE; col++) {
        printf("%d", mines_around(mines, row, col));
    }
    printf("\n");
}`,
      hint: 'Let `r` go from `row - 1` to `row + 1`, and `c` in the same way. Skip places outside the grid, and the place itself.',
      shows: '1021\n3330\n1121\n2210',
      again: { swap: [['{0, 1, 0, 0}', '{1, 1, 1, 1}'], ['{1, 1, 0, 0}', '{0, 0, 0, 0}']], shows: '1232\n2342\n0011\n0000' },
    }),
    fnTask('expert', 'A quarter turn', {
      prompt: 'Write a function `turn` that turns a grid of `SIZE` by `SIZE` a quarter to the right. The result goes into a second grid. The first row becomes the last column.',
      above: `#define SIZE 3

${c`void show(int n[SIZE][SIZE]) {
    for (int row = 0; row < SIZE; row++) {
        for (int col = 0; col < SIZE; col++) {
            printf("%d ", n[row][col]);
        }
        printf("\n");
    }
}`}`,
      write: c`void turn(int from[SIZE][SIZE], int to[SIZE][SIZE]) {
    for (int row = 0; row < SIZE; row++) {
        for (int col = 0; col < SIZE; col++) {
            to[col][SIZE - 1 - row] = from[row][col];
        }
    }
}`,
      main: c`int n[SIZE][SIZE] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
int turned[SIZE][SIZE];
turn(n, turned);
show(turned);`,
      hint: 'Draw it on paper. The value at `[row][col]` goes to `[col][SIZE - 1 - row]`.',
      shows: '7 4 1\n8 5 2\n9 6 3',
      again: { swap: [['{4, 5, 6}', '{0, 0, 0}']], shows: '7 0 1\n8 0 2\n9 0 3' },
    }),
  ],
  questions: [
    mc('How many values does `int n[4][6]` hold?', ['24', '10', '46', '4'], 0,
      '4 rows of 6.', gives('24', c`int n[4][6];
printf("%d\n", (int)(sizeof(n) / sizeof(int)));`)),
    mc('What is `n[2][0]`?', ['The third row, first column', 'The first row, third column', 'The second row, first column', 'Row 2 as a whole'], 0,
      'First the row, then the column, both from 0.'),
    mc('What does this show?\n\n```\nint n[2][2] = {{1, 2}, {3, 4}};\nprintf("%d\\n", n[0][1] + n[1][0]);\n```', ['5', '4', '3', '6'], 0,
      '2 + 3.', gives('5', c`int n[2][2] = {{1, 2}, {3, 4}};
printf("%d\n", n[0][1] + n[1][0]);`)),
    mc('What must you always write in a parameter for a grid?', ['The number of columns', 'The number of rows', 'All the values', 'Nothing, int n is enough'], 0,
      'C needs it to find the start of each row.'),
    mc('Which is the right way to write row 1, column 2?', ['n[1][2]', 'n[1, 2]', 'n[1][0][2]', 'n(1, 2)'], 0,
      '`n[1, 2]` means something else in C, and CodeQuest reports an error.', fails('format specifies type', c`int n[2][3] = {{1, 2, 3}, {4, 5, 6}};
printf("%d\n", n[1, 2]);`)),
    mc('You want the total of each **column**. Which loop is on the outside?', ['The one over the columns', 'The one over the rows', 'It doesn\'t need two', 'Both'], 0,
      'For each column, you go through all the rows.'),
    mc('Which places are on the diagonal from top left to bottom right?', ['Those where row equals column', 'Those in row 0', 'Those where row + col is even', 'Those in the last column'], 0,
      '`n[0][0]`, `n[1][1]`, `n[2][2]` and so on.'),
    mc('What do you check before looking at the neighbours of a place?', ['That they are inside the grid', 'That they aren\'t 0', 'That the grid is square', 'Nothing'], 0,
      'A place at the edge has fewer neighbours.'),
    qShort('A grid has 3 rows and 8 columns. What is the last column index?', '7', 'Columns 0 to 7.'),
  ],
})
