// Text and vectors side quest (hard): Three in a row. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnProgram, fnTask, gives, makeProject, mc, snippet } from '../_builders.mjs'

const VS = ['string', 'vector']
const SHOW = cpp`void show(const std::vector<std::string>& board) {
    for (const std::string& row : board) {
        std::cout << row << "\n";
    }
}`
const PLACE = cpp`bool place(std::vector<std::string>& board, int row, int column, char player) {
    if (row < 0 || row > 2 || column < 0 || column > 2 || board[row][column] != '.') {
        return false;
    }
    board[row][column] = player;
    return true;
}`
const WINS = cpp`bool wins(const std::vector<std::string>& b, char p) {
    for (int i = 0; i < 3; i++) {
        if (b[i][0] == p && b[i][1] == p && b[i][2] == p) {
            return true;
        }
        if (b[0][i] == p && b[1][i] == p && b[2][i] == p) {
            return true;
        }
    }
    return (b[0][0] == p && b[1][1] == p && b[2][2] == p)
        || (b[0][2] == p && b[1][1] == p && b[2][0] == p);
}`
const FULL = cpp`bool is_full(const std::vector<std::string>& board) {
    for (const std::string& row : board) {
        if (row.find('.') != std::string::npos) {
            return false;
        }
    }
    return true;
}`
export default makeProject('hard', {
  id: 'proj_tictactoe',
  title: 'Three in a row',
  paragraphs: [
    'Two players, `X` and `O`, take turns on a board of 3 by 3. Who first has three in a row, in a column or on a diagonal, wins.',
    '```text\nXO.\n.X.\nO.X\nX wins\n```',
    'The board is a `std::vector<std::string>` with three rows of three characters. A dot is a free cell.',
    'The game needs a few clear questions: Is this move allowed? Has somebody won? Is the board full? Each of them becomes a function, and the game itself is then only a short loop.',
    'The last part is a small artificial player: it looks for a move that wins at once, and otherwise for one that stops the other player.',
  ],
  sandboxCode: fnProgram(SHOW, cpp`std::vector<std::string> board = {"...", "...", "..."};
board[1][1] = 'X';
board[0][2] = 'O';
show(board);`, VS),
  sandboxSnippets: [
    snippet('Whose turn is it?', fnProgram(cpp`char other(char player) {
    return player == 'X' ? 'O' : 'X';
}`, cpp`char player = 'X';
for (int turn = 1; turn <= 4; turn++) {
    std::cout << turn << ": " << player << "\n";
    player = other(player);
}`)),
  ],
  challenges: [
    fnTask('easy', 'A move', {
      prompt: 'Write `place`, which sets a player\'s letter on the board and returns `true`. If the cell doesn\'t exist or isn\'t free (a dot), it changes nothing and returns `false`. Rows and columns go from 0 to 2.',
      headers: VS,
      write: PLACE,
      main: cpp`std::vector<std::string> board = {"...", "...", "..."};
std::cout << std::boolalpha << place(board, 1, 1, 'X') << " " << place(board, 1, 1, 'O') << " " << board[1] << "\n";`,
      hint: 'First everything that isn\'t allowed, with `||` between. Check the numbers before you look at the cell.',
      shows: 'true false .X.',
      tests: [after('std::vector<std::string> b = {"...", "...", "..."}', "bool ok = place(b, 3, 0, 'X')", '!ok'), after('std::vector<std::string> b = {"...", "...", "..."}', "bool ok = place(b, 0, -1, 'X')", '!ok'), after('std::vector<std::string> b = {"...", "...", "..."}', "bool ok = place(b, 2, 0, 'O')", 'ok && b[2] == "O.."')],
    }),
    fnTask('easy', 'Is the board full?', {
      prompt: 'Write `is_full`, which returns whether no dot is left on the board.',
      headers: VS,
      write: FULL,
      main: cpp`std::cout << std::boolalpha << is_full({"XOX", "OXO", "OX."}) << "\n";`,
      hint: 'One dot is enough for "no". `row.find(\'.\')` tells you if a row has one.',
      shows: 'false',
      calls: [['is_full({"XOX", "OXO", "OXO"})', true], ['is_full({".OX", "OXO", "OXO"})', false]],
    }),
    fnTask('medium', 'Has somebody won?', {
      prompt: 'Write `wins`, which returns whether a player has three in a row, in a column or on one of the two diagonals.',
      headers: VS,
      write: WINS,
      main: cpp`std::cout << std::boolalpha << wins({"XO.", ".X.", "O.X"}, 'X') << " " << wins({"XO.", ".X.", "O.X"}, 'O') << "\n";`,
      hint: 'One loop from 0 to 2 checks row `i` and column `i`. The diagonals are [0][0], [1][1], [2][2] and [0][2], [1][1], [2][0].',
      shows: 'true false',
      calls: [["wins({\"OOO\", \"XX.\", \"X..\"}, 'O')", true], ["wins({\"XO.\", \"XO.\", \".O.\"}, 'O')", true], ["wins({\"..O\", \".O.\", \"O..\"}, 'O')", true], ["wins({\"...\", \"...\", \"...\"}, 'X')", false], ["wins({\"XX.\", \"..X\", \"X..\"}, 'X')", false]],
    }),
    fnTask('medium', 'What is the state?', {
      prompt: 'Write `state`, which returns `"X wins"`, `"O wins"`, `"draw"` (full, and nobody has won) or `"open"`. `wins` and `is_full` are ready.',
      headers: VS,
      above: `${WINS}\n\n${FULL}`,
      write: cpp`std::string state(const std::vector<std::string>& board) {
    if (wins(board, 'X')) {
        return "X wins";
    }
    if (wins(board, 'O')) {
        return "O wins";
    }
    return is_full(board) ? "draw" : "open";
}`,
      main: cpp`std::cout << state({"XO.", ".X.", "O.X"}) << "\n";`,
      hint: 'Ask for the winners first: the last move can fill the board and win at the same time.',
      shows: 'X wins',
      calls: [['state({"...", "...", "..."})', '"open"'], ['state({"XOX", "XOO", "OXX"})', '"draw"'], ['state({"OOO", "XXO", "XOX"})', '"O wins"']],
    }),
    fnTask('hard', 'The whole game', {
      prompt: 'Read moves (row and column, 0 to 2) until the input or the game ends. X begins. For a move that isn\'t allowed, show `not allowed`, and the same player tries again. At the end, show the board and then `X wins`, `O wins`, `draw`, or `open` if the input ended early. All the pieces are ready.',
      headers: VS,
      starter: fnProgram(`${SHOW}\n\n${PLACE}\n\n${WINS}\n\n${FULL}`, cpp`std::vector<std::string> board = {"...", "...", "..."};
char player = 'X';
`, VS),
      answer: fnProgram(`${SHOW}\n\n${PLACE}\n\n${WINS}\n\n${FULL}`, cpp`std::vector<std::string> board = {"...", "...", "..."};
char player = 'X';
std::string result = "open";
int row = 0, column = 0;
while (result == "open" && std::cin >> row >> column) {
    if (!place(board, row, column, player)) {
        std::cout << "not allowed\n";
        continue;
    }
    if (wins(board, player)) {
        result = std::string(1, player) + " wins";
    } else if (is_full(board)) {
        result = "draw";
    }
    player = player == 'X' ? 'O' : 'X';
}
show(board);
std::cout << result << "\n";`, VS),
      hint: 'The loop goes on while the result is still "open" and there is a move to read. Only the player who has just moved can have won. `std::string(1, player)` makes a text of a `char`.',
      input: '1 1\n1 1\n0 1\n0 0\n2 0\n2 2\n0 2\n',
      shows: 'not allowed\nXO.\n.X.\nO.X\nX wins',
      again: [{ input: '0 0\n5 5\n', shows: 'not allowed\nX..\n...\n...\nopen' }, { input: '0 0 0 1 0 2 1 1 1 0 1 2 2 1 2 0 2 2\n', shows: 'XOX\nXOO\nOXX\ndraw' }],
    }),
    fnTask('expert', 'A clever opponent', {
      prompt: 'Write `best_move`, which finds a move for a player and returns it as row * 3 + column: first a move that wins at once, otherwise one with which the other player would win at once (so block it), otherwise the first free cell. If the board is full, return -1. If several fit, take the first. `wins` is ready.',
      headers: VS,
      above: WINS,
      write: cpp`int winning_move(std::vector<std::string> board, char player) {
    for (int i = 0; i < 9; i++) {
        char& cell = board[i / 3][i % 3];
        if (cell == '.') {
            cell = player;
            if (wins(board, player)) {
                return i;
            }
            cell = '.';
        }
    }
    return -1;
}

int best_move(const std::vector<std::string>& board, char player) {
    int move = winning_move(board, player);
    if (move == -1) {
        move = winning_move(board, player == 'X' ? 'O' : 'X');
    }
    for (int i = 0; i < 9 && move == -1; i++) {
        if (board[i / 3][i % 3] == '.') {
            move = i;
        }
    }
    return move;
}`,
      main: cpp`std::cout << best_move({"XX.", "OO.", "..."}, 'O') << "\n";
std::cout << best_move({"XX.", "O..", "..."}, 'O') << "\n";`,
      hint: 'Make a helper `winning_move(board, player)` that works on a copy: try each free cell, ask `wins`, and take the letter back. Call it for the player, and then for the other one. Cell `i` is `board[i / 3][i % 3]`.',
      shows: '5\n2',
      calls: [["best_move({\"...\", \"...\", \"...\"}, 'X')", 0], ["best_move({\"XOX\", \"XOO\", \"OXX\"}, 'X')", -1], ["best_move({\"X..\", \".O.\", \"...\"}, 'X')", 1], ["best_move({\"O..\", \".X.\", \"..O\"}, 'O')", 1]],
    }),
  ],
  questions: [
    mc('How is the board kept?', ['As a vector of three texts with three characters each', 'As nine variables', 'As one number', 'As a function'], 0, '`board[row][column]` is one cell.'),
    mc('How many ways are there to win?', ['8: three rows, three columns, two diagonals', '6', '9', '3'], 0, 'The loop checks six of them, and the diagonals are extra.'),
    mc('Why ask for a winner before asking whether the board is full?', ['The last move can win and fill the board at once', 'It is shorter', 'A full board has no winner', 'It makes no difference'], 0, 'Otherwise such a win would be called a draw.'),
    mc('Which cell is number 5, counted as row * 3 + column?', ['Row 1, column 2', 'Row 2, column 1', 'Row 1, column 1', 'Row 5, column 0'], 0, '5 / 3 is 1, and 5 % 3 is 2.', gives('12', 'std::cout << 5 / 3 << 5 % 3;')),
    mc('Why does `winning_move` take the board by copy?', ['It tries moves, and the real board must stay as it is', 'Boards can\'t be references', 'To be faster', 'It is a mistake'], 0, 'It may play on its copy as it likes.'),
    mc('What does the player do after a move that isn\'t allowed?', ['Try again', 'Lose', 'Skip a turn', 'Start a new game'], 0, '`continue` goes on before the players change.'),
  ],
})
