// Arrays side quest (medium): Noughts and crosses. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const B = ['stdbool.h']
const show = c`void show(char board[3][3]) {
    for (int row = 0; row < 3; row++) {
        for (int col = 0; col < 3; col++) {
            printf("%c", board[row][col]);
        }
        printf("\n");
    }
}`
const clear = c`void clear(char board[3][3]) {
    for (int row = 0; row < 3; row++) {
        for (int col = 0; col < 3; col++) {
            board[row][col] = '.';
        }
    }
}`
const place = c`bool place(char board[3][3], int row, int col, char player) {
    if (row < 0 || row > 2 || col < 0 || col > 2) {
        return false;
    }
    if (board[row][col] != '.') {
        return false;
    }
    board[row][col] = player;
    return true;
}`
const wins = c`bool wins(char board[3][3], char player) {
    for (int i = 0; i < 3; i++) {
        if (board[i][0] == player && board[i][1] == player && board[i][2] == player) {
            return true;
        }
        if (board[0][i] == player && board[1][i] == player && board[2][i] == player) {
            return true;
        }
    }
    if (board[1][1] != player) {
        return false;
    }
    return (board[0][0] == player && board[2][2] == player) || (board[0][2] == player && board[2][0] == player);
}`
const full = c`bool full(char board[3][3]) {
    for (int row = 0; row < 3; row++) {
        for (int col = 0; col < 3; col++) {
            if (board[row][col] == '.') {
                return false;
            }
        }
    }
    return true;
}`
const b = (rows) => `c[${rows.map((r) => [...r].map((s) => `'${s}'`).join(', ')).join('; ')}]`

export default makeProject('medium', {
  id: 'proj_noughts',
  title: 'Noughts and crosses',
  paragraphs: [
    'Build the game noughts and crosses (tic-tac-toe). Two players take turns to put an `X` or an `O` on a board of 3 by 3. Who has three in a row wins.',
    'The board is a grid of characters: `char board[3][3]`. A dot is a free place. Because arrays aren\'t copied, functions can change the board of `main` directly.',
    '```text\nX.O\nOX.\n..X\n```',
    'Here X has won, with the diagonal.',
    'You need a function that puts a sign on the board and refuses a wrong move, one that finds out whether a player has won, and one that sees whether the board is full.',
    'In the last challenge, `main` reads the moves from the input: a row and a column, both from 0 to 2. X always begins.',
  ],
  sandboxCode: fnProgram(show, c`char board[3][3] = {
    {'X', '.', 'O'},
    {'O', 'X', '.'},
    {'.', '.', 'X'}
};
show(board);`),
  sandboxSnippets: [
    snippet('Taking turns', fnProgram(`${show}\n\n${clear}`, c`char board[3][3];
char player = 'X';
clear(board);
for (int i = 0; i < 3; i++) {
    board[i][1] = player;
    player = player == 'X' ? 'O' : 'X';
}
show(board);`)),
    snippet('Three in a row', fnProgram('// The middle row belongs to O', c`char board[3][3] = {{'X', '.', 'X'}, {'O', 'O', 'O'}, {'.', 'X', '.'}};
for (int row = 0; row < 3; row++) {
    if (board[row][0] == 'O' && board[row][1] == 'O' && board[row][2] == 'O') {
        printf("O has row %d\n", row);
    }
}`)),
  ],
  challenges: [
    fnTask('easy', 'Show the board', {
      prompt: 'Write a function `show` that takes the board and shows it, one row on each line.',
      write: show,
      main: c`char board[3][3] = {{'X', '.', 'O'}, {'.', 'X', '.'}, {'.', '.', 'O'}};
show(board);`,
      hint: 'The parameter is `char board[3][3]`. Show each place with `%c`, and a `\\n` after each row.',
      shows: 'X.O\n.X.\n..O',
      again: { swap: [["{'.', '.', 'O'}", "{'O', 'O', 'X'}"]], shows: 'X.O\n.X.\nOOX' },
    }),
    fnTask('easy', 'An empty board', {
      prompt: 'Write a function `clear` that puts a dot in every place of the board.',
      above: show,
      write: clear,
      main: c`char board[3][3] = {{'X', 'O', 'X'}, {'O', 'X', 'O'}, {'X', 'O', 'X'}};
clear(board);
board[1][1] = 'X';
show(board);`,
      hint: 'Two loops, and `board[row][col] = \'.\';`.',
      shows: '...\n.X.\n...',
      again: { swap: [["board[1][1] = 'X'", "board[2][0] = 'O'"]], shows: '...\n...\nO..' },
    }),
    fnTask('medium', 'Make a move', {
      prompt: 'Write a function `place` that takes the board, a row, a column and a player. If the place is on the board and free, it puts the sign there and returns `true`. Otherwise it changes nothing and returns `false`.',
      headers: B,
      above: show,
      write: place,
      main: c`char board[3][3] = {{'.', '.', '.'}, {'.', 'O', '.'}, {'.', '.', '.'}};
printf("%d\n", place(board, 0, 2, 'X'));
printf("%d\n", place(board, 1, 1, 'X'));
show(board);`,
      hint: 'First check that the row and column are from 0 to 2. Only then may you look at `board[row][col]`.',
      shows: '1\n0\n..X\n.O.\n...',
      calls: [[`place(${b(['...', '...', '...'])}, 3, 0, 'X')`, false], [`place(${b(['...', '...', '...'])}, 0, -1, 'X')`, false], [`place(${b(['XO.', '...', '...'])}, 0, 2, 'O')`, true]],
    }),
    fnTask('medium', 'Is it full?', {
      prompt: 'Write a function `full` that returns whether there is no free place (a dot) left.',
      headers: B,
      write: full,
      main: c`char board[3][3] = {{'X', 'O', 'X'}, {'X', 'O', '.'}, {'O', 'X', 'X'}};
printf("%s\n", full(board) ? "Full" : "Go on");`,
      hint: 'Return `false` as soon as you see a dot.',
      shows: 'Go on',
      calls: [[`full(${b(['XOX', 'XOO', 'OXX'])})`, true], [`full(${b(['XOX', 'XOO', 'OX.'])})`, false], [`full(${b(['.OX', 'XOO', 'OXX'])})`, false]],
    }),
    fnTask('hard', 'Three in a row', {
      prompt: 'Write a function `wins` that takes the board and a player, and returns whether that player has a whole row, a whole column or a diagonal.',
      headers: B,
      write: wins,
      main: c`char board[3][3] = {{'X', '.', 'O'}, {'O', 'X', '.'}, {'.', '.', 'X'}};
printf("%d %d\n", wins(board, 'X'), wins(board, 'O'));`,
      hint: 'In one loop with `i` from 0 to 2 you can check row `i` and column `i`. The two diagonals come after it.',
      shows: '1 0',
      calls: [
        [`wins(${b(['OOO', 'XX.', 'X..'])}, 'O')`, true],
        [`wins(${b(['OOX', '.OX', '..X'])}, 'X')`, true],
        [`wins(${b(['..X', '.X.', 'X..'])}, 'X')`, true],
        [`wins(${b(['XX.', 'OO.', '...'])}, 'X')`, false],
        [`wins(${b(['XOX', 'XOO', 'OXX'])}, 'O')`, false],
        [`wins(${b(['X..', '...', 'X.X'])}, 'X')`, false],
      ],
    }),
    fnTask('expert', 'The whole game', {
      prompt: 'Read moves (a row and a column) until someone wins or the board is full. X begins. For a move that isn\'t allowed, show `Not allowed`; the same player goes again. At the end show the board, and `X wins`, `O wins` or `Draw`. For the input `0 0  1 0  0 1  1 1  0 2`:\n\n```text\nXXX\nOO.\n...\nX wins\n```',
      starter: fnProgram([show, clear, place, wins, full].join('\n\n'), c`char board[3][3];
char player = 'X';
int row = 0, col = 0;
clear(board);
// Read the moves and play the game`, B),
      answer: fnProgram([show, clear, place, wins, full].join('\n\n'), c`char board[3][3];
char player = 'X';
int row = 0, col = 0;
clear(board);
while (scanf("%d %d", &row, &col) == 2) {
    if (!place(board, row, col, player)) {
        printf("Not allowed\n");
        continue;
    }
    if (wins(board, player)) {
        show(board);
        printf("%c wins\n", player);
        break;
    }
    if (full(board)) {
        show(board);
        printf("Draw\n");
        break;
    }
    player = player == 'X' ? 'O' : 'X';
}`, B),
      hint: 'In each round: read, `place`, check `wins`, check `full`, and only then change the player. With `continue`, the same player goes again.',
      input: '0 0  1 0  0 1  1 1  0 2\n',
      shows: 'XXX\nOO.\n...\nX wins',
      again: [
        { input: '0 0  0 0  1 1  5 5  0 1  0 2  2 1  2 0\n', shows: 'Not allowed\nNot allowed\nXXO\n.O.\nOX.\nO wins' },
        { input: '0 0 0 1 0 2 1 1 1 0 1 2 2 1 2 0 2 2\n', shows: 'XOX\nXOO\nOXX\nDraw' },
      ],
    }),
  ],
  questions: [
    mc('How can `place` change the board of `main`?', ['Arrays aren\'t copied', 'The board is global', 'It returns the board', 'It uses static'], 0,
      'The function works with the same board.'),
    mc('Why check the row and column before looking at `board[row][col]`?', ['A place outside the board doesn\'t exist', 'It is faster', 'To count the moves', 'To find the winner'], 0,
      'Otherwise you read some other piece of memory.'),
    mc('How many ways are there to have three in a row?', ['8', '6', '3', '9'], 0,
      '3 rows, 3 columns and 2 diagonals.'),
    mc('What does `player == \'X\' ? \'O\' : \'X\'` give when `player` is `\'O\'`?', ['X', 'O', '1', '0'], 0,
      'The condition is false, so you get the last value.', fnGives('X', c`char other(char player) {
    return player == 'X' ? 'O' : 'X';
}`, c`printf("%c\n", other('O'));`)),
    mc('Why check for a winner before checking whether the board is full?', ['The last move can also win', 'It is shorter', 'full changes the board', 'It doesn\'t matter'], 0,
      'Otherwise a win with the ninth move would be called a draw.'),
    mc('Who must be checked after a move?', ['Only the player who just moved', 'Both players', 'Only X', 'The next player'], 0,
      'The other one can\'t win by it.'),
  ],
})
