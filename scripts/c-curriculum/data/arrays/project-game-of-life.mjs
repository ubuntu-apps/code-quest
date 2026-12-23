// Arrays side quest (hard): The Game of Life. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const B = ['stdbool.h']
const size = '#define SIZE 5'
const show = c`void show(int cells[SIZE][SIZE]) {
    for (int row = 0; row < SIZE; row++) {
        for (int col = 0; col < SIZE; col++) {
            printf("%c", cells[row][col] ? '#' : '.');
        }
        printf("\n");
    }
}`
const cellAt = c`int cell_at(int cells[SIZE][SIZE], int row, int col) {
    if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) {
        return 0;
    }
    return cells[row][col];
}`
const neighbours = c`int neighbours(int cells[SIZE][SIZE], int row, int col) {
    int count = 0;
    for (int r = row - 1; r <= row + 1; r++) {
        for (int c = col - 1; c <= col + 1; c++) {
            if (r != row || c != col) {
                count += cell_at(cells, r, c);
            }
        }
    }
    return count;
}`
const lives = c`bool lives_on(bool alive, int around) {
    if (alive) {
        return around == 2 || around == 3;
    }
    return around == 3;
}`
const step = c`void step(int cells[SIZE][SIZE]) {
    int next[SIZE][SIZE];
    for (int row = 0; row < SIZE; row++) {
        for (int col = 0; col < SIZE; col++) {
            next[row][col] = lives_on(cells[row][col], neighbours(cells, row, col));
        }
    }
    for (int row = 0; row < SIZE; row++) {
        for (int col = 0; col < SIZE; col++) {
            cells[row][col] = next[row][col];
        }
    }
}`
const upTo = (...parts) => [size, ...parts].join('\n\n')
const blinker = `int cells[SIZE][SIZE] = {
    {0, 0, 0, 0, 0},
    {0, 0, 1, 0, 0},
    {0, 0, 1, 0, 0},
    {0, 0, 1, 0, 0},
    {0, 0, 0, 0, 0}
};`

export default makeProject('hard', {
  id: 'proj_game_of_life',
  title: 'The Game of Life',
  paragraphs: [
    'In 1970 the mathematician John Conway invented a game without players. It is a grid of cells that are alive or dead. Simple rules decide what comes next, and surprising patterns appear.',
    'Each cell has up to 8 neighbours. A living cell with 2 or 3 living neighbours lives on; with fewer or more, it dies. A dead cell with exactly 3 living neighbours comes to life.',
    '```text\n.....        .....\n..#..        .....\n..#..   ->   .###.\n..#..        .....\n.....        .....\n```',
    'Three cells in a row turn from standing to lying and back again, forever. This is called a blinker.',
    'There is one trap. All cells change **at the same moment**. If you change the grid while you are still counting neighbours, the counts go wrong. So put the next generation in a second grid, and copy it back at the end.',
    'Cells outside the grid count as dead. In the grid, 1 is alive and 0 is dead. When shown, `#` is alive and `.` is dead.',
  ],
  sandboxCode: fnProgram(upTo(show, cellAt, neighbours, lives, step), `${blinker}
for (int i = 0; i < 3; i++) {
    show(cells);
    printf("\\n");
    step(cells);
}`, B),
  sandboxSnippets: [
    snippet('A glider', fnProgram(upTo(show, cellAt, neighbours, lives, step).replace('SIZE 5', 'SIZE 8'), c`int cells[SIZE][SIZE] = {{0, 1, 0}, {0, 0, 1}, {1, 1, 1}};
for (int i = 0; i < 9; i += 4) {
    show(cells);
    printf("\n");
    for (int j = 0; j < 4; j++) {
        step(cells);
    }
}`, B)),
    snippet('The rules', fnProgram(lives, c`for (int around = 0; around <= 8; around++) {
    printf("%d around: alive -> %d, dead -> %d\n", around, lives_on(true, around), lives_on(false, around));
}`, B)),
  ],
  challenges: [
    fnTask('easy', 'Show the cells', {
      prompt: 'Write a function `show` that shows the grid: `#` for a living cell and `.` for a dead one.',
      above: size,
      write: show,
      main: `${blinker}
show(cells);`,
      hint: 'Choose the character with `? :`: `cells[row][col] ? \'#\' : \'.\'`.',
      shows: '.....\n..#..\n..#..\n..#..\n.....',
      again: { swap: [['{0, 0, 0, 0, 0}', '{1, 0, 0, 0, 1}']], shows: '#...#\n..#..\n..#..\n..#..\n.....' },
    }),
    fnTask('easy', 'The rules', {
      prompt: 'Write a function `lives_on` that takes whether a cell is alive and how many living neighbours it has. It returns whether the cell is alive in the next generation.',
      headers: B,
      write: lives,
      main: c`printf("%d %d %d\n", lives_on(true, 1), lives_on(true, 2), lives_on(false, 3));`,
      hint: 'Alive: 2 or 3 neighbours. Dead: exactly 3.',
      shows: '0 1 1',
      calls: [['lives_on(true, 3)', true], ['lives_on(true, 4)', false], ['lives_on(false, 2)', false], ['lives_on(true, 0)', false], ['lives_on(false, 4)', false]],
    }),
    fnTask('medium', 'Safe at the edge', {
      prompt: 'Write a function `cell_at` that takes the grid, a row and a column, and returns the cell there. For a place outside the grid it returns 0.',
      above: size,
      write: cellAt,
      main: `${blinker}
printf("%d %d %d\\n", cell_at(cells, 1, 2), cell_at(cells, 0, 0), cell_at(cells, -1, 5));`,
      hint: 'Check both numbers first: at least 0 and below `SIZE`.',
      shows: '1 0 0',
      calls: ['4, 4', '5, 0', '0, -1', '0, 5', '-1, 0'].map((at, i) => [`cell_at([1, 1, 1, 1, 1; 1, 1, 1, 1, 1; 1, 1, 1, 1, 1; 1, 1, 1, 1, 1; 1, 1, 1, 1, 1], ${at})`, i === 0 ? 1 : 0]),
    }),
    fnTask('medium', 'Count the neighbours', {
      prompt: 'Write a function `neighbours` that returns how many of the 8 cells around a place are alive. Use `cell_at`, so you don\'t have to think about the edge.',
      above: upTo(cellAt),
      write: neighbours,
      main: `${blinker}
for (int row = 0; row < SIZE; row++) {
    for (int col = 0; col < SIZE; col++) {
        printf("%d", neighbours(cells, row, col));
    }
    printf("\\n");
}`,
      hint: 'Go from `row - 1` to `row + 1` and from `col - 1` to `col + 1`, and leave out the cell itself.',
      shows: '01110\n02120\n03230\n02120\n01110',
      again: { swap: [['{0, 0, 0, 0, 0}', '{1, 1, 0, 0, 0}']], shows: '12210\n24220\n03230\n02120\n01110' },
    }),
    fnTask('hard', 'One generation', {
      prompt: 'Write a function `step` that changes the grid into the next generation. Work it out in a second grid first, and then copy that back.',
      headers: B,
      above: upTo(show, cellAt, neighbours, lives),
      write: step,
      main: `${blinker}
step(cells);
show(cells);`,
      hint: 'For each cell: `next[row][col] = lives_on(cells[row][col], neighbours(cells, row, col));`. After both loops, copy `next` to `cells`.',
      shows: '.....\n.....\n.###.\n.....\n.....',
      again: { swap: [['    step(cells);\n    show', '    step(cells);\n    step(cells);\n    show']], shows: '.....\n..#..\n..#..\n..#..\n.....' },
    }),
    fnTask('expert', 'How does it end?', {
      prompt: 'Read a grid of 5 by 5 numbers (0 or 1). Let it live for at most 20 generations, but stop as soon as nothing changes any more. Show the last grid, and then `Still after 1` with the number of generations it took to come to rest, or `Never still`. For this to work, let `step` return whether anything changed.\n\nFor three cells in an L shape, the fourth comes to life and then nothing changes: `Still after 1`.',
      starter: fnProgram(upTo(show, cellAt, neighbours, lives, '// Write step here. It returns whether anything changed.'), c`int cells[SIZE][SIZE] = {0};
// Read the grid, let it live, and show how it ends`, B),
      answer: fnProgram(upTo(show, cellAt, neighbours, lives, c`bool step(int cells[SIZE][SIZE]) {
    int next[SIZE][SIZE];
    bool changed = false;
    for (int row = 0; row < SIZE; row++) {
        for (int col = 0; col < SIZE; col++) {
            next[row][col] = lives_on(cells[row][col], neighbours(cells, row, col));
        }
    }
    for (int row = 0; row < SIZE; row++) {
        for (int col = 0; col < SIZE; col++) {
            if (cells[row][col] != next[row][col]) {
                changed = true;
            }
            cells[row][col] = next[row][col];
        }
    }
    return changed;
}`), c`int cells[SIZE][SIZE] = {0};
for (int row = 0; row < SIZE; row++) {
    for (int col = 0; col < SIZE; col++) {
        scanf("%d", &cells[row][col]);
    }
}
int generations = 0;
while (generations < 20 && step(cells)) {
    generations++;
}
show(cells);
if (generations < 20) {
    printf("Still after %d\n", generations);
} else {
    printf("Never still\n");
}`, B),
      hint: 'In `step`, compare the old and new cell while you copy. In `main`: `while (generations < 20 && step(cells))`, and count.',
      input: '0 0 0 0 0\n0 1 1 0 0\n0 1 0 0 0\n0 0 0 0 0\n0 0 0 0 0\n',
      shows: '.....\n.##..\n.##..\n.....\n.....\nStill after 1',
      again: [
        { input: '0 0 0 0 0\n0 0 1 0 0\n0 0 1 0 0\n0 0 1 0 0\n0 0 0 0 0\n', shows: '.....\n..#..\n..#..\n..#..\n.....\nNever still' },
        { input: '1 0 0 0 0\n0 1 0 0 0\n0 0 1 0 0\n0 0 0 0 0\n0 0 0 0 0\n', shows: '.....\n.....\n.....\n.....\n.....\nStill after 2' },
      ],
    }),
  ],
  questions: [
    mc('Why does `step` need a second grid?', ['All cells change at the same moment', 'The first one is const', 'It is faster', 'A grid can\'t be read twice'], 0,
      'Otherwise you would count neighbours that already belong to the next generation.'),
    mc('A living cell has 4 living neighbours. What happens?', ['It dies', 'It lives on', 'It splits', 'It depends on the row'], 0,
      'Only 2 or 3 keep it alive.', fnGives('0', lives, c`printf("%d\n", lives_on(true, 4));`, B)),
    mc('A dead cell comes to life with exactly how many living neighbours?', ['3', '2', '2 or 3', '8'], 0,
      'Not more and not fewer.', fnGives('1 0', lives, c`printf("%d %d\n", lives_on(false, 3), lives_on(false, 2));`, B)),
    mc('What is `cell_at` good for?', ['The other functions needn\'t think about the edge', 'It makes cells live', 'It copies the grid', 'It shows a cell'], 0,
      'Outside the grid, it simply gives 0.'),
    mc('How many neighbours does a cell in a corner have inside the grid?', ['3', '8', '5', '2'], 0,
      'The other 5 are outside.'),
    mc('Why can\'t you write `cells = next;`?', ['Arrays can\'t be copied with =', 'next is too small', 'The names differ', 'cells is const'], 0,
      'Copy cell by cell in two loops.'),
  ],
})
