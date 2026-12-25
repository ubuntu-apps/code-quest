// Text and vectors: Grids. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, exampleWith, fails, fnGives, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const V = ['vector']
const VS = ['string', 'vector']
const GRID = 'std::vector<std::vector<int>>'
export default makeTopic({
  id: 'grids',
  title: 'Grids',
  paragraphs: [
    'A game board, a timetable, the pixels of a picture: these are tables with rows and columns. In C++ you build one as a vector whose values are vectors: `std::vector<std::vector<int>>`.',
    exampleWith(V, cpp`std::vector<std::vector<int>> grid = {
    {1, 2, 3},
    {4, 5, 6},
};
std::cout << grid[1][2] << "\n";
std::cout << grid.size() << " rows, " << grid[0].size() << " columns\n";`),
    'First comes the row, then the column: `grid[row][column]`. Both start at 0. `grid[1]` alone is the whole second row, and it is a vector itself.',
    'Two nested loops visit every cell:',
    exampleWith(V, cpp`std::vector<std::vector<int>> grid = {{1, 2}, {3, 4}};
for (const std::vector<int>& row : grid) {
    for (int n : row) {
        std::cout << n << " ";
    }
    std::cout << "\n";
}`),
    'An empty board of a certain size is made in one line. Read it from the inside: a row is 4 zeros, and there are 3 of them. `std::vector<std::vector<int>> board(3, std::vector<int>(4, 0));`',
    'For boards made of letters, a vector of texts is enough: in `std::vector<std::string> map`, `map[1][2]` is a single `char`.',
    'Before you look at a neighbour, ask whether it exists. At the edge, `row - 1` or `column + 1` lies outside. A small function `inside(grid, row, column)` keeps this in one place.',
  ],
  sandboxCode: programWith(VS, cpp`std::vector<std::string> map = {
    "#####",
    "#.x.#",
    "#####",
};
map[1][3] = 'o';
for (const std::string& row : map) {
    std::cout << row << "\n";
}`),
  sandboxSnippets: [
    snippet('A times table', programWith(['iomanip', 'vector'], cpp`std::vector<std::vector<int>> table(5, std::vector<int>(5, 0));
for (int r = 0; r < 5; r++) {
    for (int c = 0; c < 5; c++) {
        table[r][c] = (r + 1) * (c + 1);
    }
}
for (const std::vector<int>& row : table) {
    for (int n : row) {
        std::cout << std::setw(4) << n;
    }
    std::cout << "\n";
}`)),
    snippet('Rows of different length', programWith(V, cpp`std::vector<std::vector<int>> marks = {{8, 9}, {10}, {}};
for (const std::vector<int>& row : marks) {
    std::cout << row.size() << "\n";
}`)),
    snippet('Over the edge', programWith(V, cpp`// Shows an error: there is no row 2.
std::vector<std::vector<int>> grid = {{1, 2}, {3, 4}};
std::cout << grid[2][0] << "\n";`)),
  ],
  readMore: CPPREF('container/vector', 'cppreference: std::vector'),
  challenges: [
    inMain('easy', 'Row and column', {
      prompt: 'Show the value in the second row, third column. Then set the very first cell to 0 and show it, on the next line.',
      headers: V,
      given: cpp`std::vector<std::vector<int>> grid = {
    {8, 1, 6},
    {3, 5, 7},
};`,
      add: cpp`std::cout << grid[1][2] << "\n";
grid[0][0] = 0;
std::cout << grid[0][0] << "\n";`,
      hint: 'Both indexes start at 0: `grid[1][2]`.',
      shows: '7\n0',
      again: { swap: [['{3, 5, 7}', '{3, 5, 9}']], shows: '9\n0' },
    }),
    inMain('easy', 'Show the board', {
      prompt: 'Show the grid row by row, with a space after each value.',
      headers: V,
      given: cpp`std::vector<std::vector<int>> grid = {{1, 2, 3}, {4, 5, 6}};`,
      add: cpp`for (const std::vector<int>& row : grid) {
    for (int n : row) {
        std::cout << n << " ";
    }
    std::cout << "\n";
}`,
      hint: 'The outer loop takes a `const std::vector<int>& row`, the inner one an `int`.',
      shows: '1 2 3\n4 5 6',
      again: { swap: [['{{1, 2, 3}, {4, 5, 6}}', '{{7}, {8}, {9}}']], shows: '7\n8\n9' },
    }),
    fnTask('easy', 'An empty board', {
      prompt: 'Write `make_board`, which takes a number of rows and columns and returns a board of texts that are filled with dots: 2 rows and 3 columns give {"...", "..."}.',
      headers: VS,
      write: cpp`std::vector<std::string> make_board(int rows, int columns) {
    return std::vector<std::string>(rows, std::string(columns, '.'));
}`,
      main: cpp`for (const std::string& row : make_board(2, 3)) {
    std::cout << row << "\n";
}`,
      hint: 'One row is `std::string(columns, \'.\')`. You need `rows` of them.',
      shows: '...\n...',
      calls: [['make_board(4, 1).size()', 4], ['make_board(1, 5)[0]', '"....."'], ['make_board(0, 5).empty()', true]],
    }),
    fnTask('medium', 'The sum of each row', {
      prompt: 'Write `row_sums`, which returns a vector with the sum of each row. The rows may have different lengths.',
      headers: V,
      write: cpp`std::vector<int> row_sums(const std::vector<std::vector<int>>& grid) {
    std::vector<int> sums;
    for (const std::vector<int>& row : grid) {
        int sum = 0;
        for (int n : row) {
            sum += n;
        }
        sums.push_back(sum);
    }
    return sums;
}`,
      main: cpp`for (int sum : row_sums({{1, 2, 3}, {4, 5, 6}})) {
    std::cout << sum << "\n";
}`,
      hint: 'The sum starts again at 0 for every row, so it belongs in the outer loop.',
      shows: '6\n15',
      calls: [['row_sums({{5}, {}, {1, 1}})', 'std::vector<int>{5, 0, 2}'], ['row_sums({}).empty()', true]],
    }),
    fnTask('medium', 'One column', {
      prompt: 'Write `column_sum`, which returns the sum of one column. All rows are equally long, and the column exists.',
      headers: V,
      write: cpp`int column_sum(const std::vector<std::vector<int>>& grid, int column) {
    int sum = 0;
    for (const std::vector<int>& row : grid) {
        sum += row[column];
    }
    return sum;
}`,
      main: cpp`std::cout << column_sum({{1, 2, 3}, {4, 5, 6}}, 1) << "\n";`,
      hint: 'One loop is enough: from each row, take `row[column]`.',
      shows: '7',
      calls: [['column_sum({{1, 2}, {3, 4}, {5, 6}}, 0)', 9], ['column_sum({{7}}, 0)', 7]],
    }),
    fnTask('medium', 'Is it on the board?', {
      prompt: 'Write `inside`, which returns whether a row and a column exist on a board of texts. Both may be negative or too large. All rows are equally long.',
      headers: VS,
      write: cpp`bool inside(const std::vector<std::string>& board, int row, int column) {
    return row >= 0 && row < static_cast<int>(board.size())
        && column >= 0 && column < static_cast<int>(board[row].size());
}`,
      main: cpp`std::cout << std::boolalpha << inside({"...", "..."}, 1, 2) << " " << inside({"...", "..."}, 2, 0) << "\n";`,
      hint: 'Four questions with `&&`. Check the row first. Only then may you ask for `board[row].size()`.',
      shows: 'true false',
      calls: [['inside({"ab"}, 0, -1)', false], ['inside({"ab"}, -1, 0)', false], ['inside({"ab"}, 0, 2)', false], ['inside({}, 0, 0)', false], ['inside({"ab"}, 0, 0)', true]],
    }),
    fnTask('hard', 'Turned on its side', {
      prompt: 'Write `transpose`, which makes columns out of rows: {{1, 2, 3}, {4, 5, 6}} becomes {{1, 4}, {2, 5}, {3, 6}}. The grid has at least one row, and all rows are equally long.',
      headers: V,
      write: cpp`std::vector<std::vector<int>> transpose(const std::vector<std::vector<int>>& grid) {
    std::vector<std::vector<int>> result(grid[0].size(), std::vector<int>(grid.size(), 0));
    for (std::size_t r = 0; r < grid.size(); r++) {
        for (std::size_t c = 0; c < grid[r].size(); c++) {
            result[c][r] = grid[r][c];
        }
    }
    return result;
}`,
      main: cpp`for (const std::vector<int>& row : transpose({{1, 2, 3}, {4, 5, 6}})) {
    for (int n : row) {
        std::cout << n << " ";
    }
    std::cout << "\n";
}`,
      hint: 'Make a result with `grid[0].size()` rows of `grid.size()` zeros. Then `result[c][r] = grid[r][c];`.',
      shows: '1 4\n2 5\n3 6',
      calls: [['transpose({{1, 2}, {3, 4}})', `${GRID}{{1, 3}, {2, 4}}`], ['transpose({{7}})', `${GRID}{{7}}`]],
    }),
    fnTask('hard', 'How many neighbours?', {
      prompt: 'In a board of texts, `*` is a mine. Write `mines_around`, which counts the mines in the up to 8 cells around a place. The place itself doesn\'t count. `inside` is ready.',
      headers: VS,
      above: cpp`bool inside(const std::vector<std::string>& board, int row, int column) {
    return row >= 0 && row < static_cast<int>(board.size())
        && column >= 0 && column < static_cast<int>(board[row].size());
}`,
      write: cpp`int mines_around(const std::vector<std::string>& board, int row, int column) {
    int count = 0;
    for (int r = row - 1; r <= row + 1; r++) {
        for (int c = column - 1; c <= column + 1; c++) {
            bool same = r == row && c == column;
            if (!same && inside(board, r, c) && board[r][c] == '*') {
                count++;
            }
        }
    }
    return count;
}`,
      main: cpp`std::vector<std::string> board = {
    "*..",
    ".*.",
    "..*",
};
std::cout << mines_around(board, 0, 1) << " " << mines_around(board, 1, 1) << "\n";`,
      hint: 'Loop over the rows from `row - 1` to `row + 1` and the same for the columns. Ask `inside` before you look at a cell.',
      shows: '2 2',
      calls: [['mines_around({"*"}, 0, 0)', 0], ['mines_around({"***", "*.*", "***"}, 1, 1)', 8], ['mines_around({"..", ".*"}, 0, 0)', 1]],
    }),
    fnTask('expert', 'The magic square', {
      prompt: 'In a magic square, all rows, all columns and both diagonals have the same sum. Write `is_magic` for a square grid with at least one row.',
      headers: V,
      write: cpp`bool is_magic(const std::vector<std::vector<int>>& grid) {
    std::size_t size = grid.size();
    int wanted = 0, down = 0, up = 0;
    for (int n : grid[0]) {
        wanted += n;
    }
    for (std::size_t i = 0; i < size; i++) {
        int row = 0, column = 0;
        for (std::size_t j = 0; j < size; j++) {
            row += grid[i][j];
            column += grid[j][i];
        }
        if (row != wanted || column != wanted) {
            return false;
        }
        down += grid[i][i];
        up += grid[i][size - 1 - i];
    }
    return down == wanted && up == wanted;
}`,
      main: cpp`std::cout << std::boolalpha << is_magic({{8, 1, 6}, {3, 5, 7}, {4, 9, 2}}) << "\n";`,
      hint: 'The first row tells the wanted sum. One pair of loops can add up row `i` with `grid[i][j]` and column `i` with `grid[j][i]`. The diagonals are `grid[i][i]` and `grid[i][size - 1 - i]`.',
      shows: 'true',
      calls: [['is_magic({{5}})', true], ['is_magic({{1, 2}, {2, 1}})', false], ['is_magic({{8, 1, 6}, {3, 5, 7}, {4, 9, 3}})', false], ['is_magic({{1, 1}, {1, 1}})', true]],
    }),
    fnTask('expert', 'Paint the area', {
      prompt: 'Write `fill`, the paint bucket of a drawing program. It changes the caller\'s board: from a place on, every `.` that hangs together (up, down, left, right) becomes `o`. A place outside or one that isn\'t `.` changes nothing. Recursion makes this short.',
      headers: VS,
      write: cpp`void fill(std::vector<std::string>& board, int row, int column) {
    if (row < 0 || row >= static_cast<int>(board.size())
        || column < 0 || column >= static_cast<int>(board[row].size())
        || board[row][column] != '.') {
        return;
    }
    board[row][column] = 'o';
    fill(board, row - 1, column);
    fill(board, row + 1, column);
    fill(board, row, column - 1);
    fill(board, row, column + 1);
}`,
      main: cpp`std::vector<std::string> board = {
    "..#.",
    ".##.",
    "....",
    "###.",
};
board[2][1] = '#';
fill(board, 0, 0);
for (const std::string& row : board) {
    std::cout << row << "\n";
}`,
      hint: 'Base case: outside, or not a `.`. Otherwise paint the cell, then call `fill` for the four neighbours.',
      shows: 'oo#.\no##.\no#..\n###.',
      tests: [after('std::vector<std::string> b = {"...", "...", "..."}', 'fill(b, 1, 1)', 'b[0] == "ooo" && b[2] == "ooo"'), after('std::vector<std::string> b = {"#."}', 'fill(b, 0, 0); fill(b, 5, -3)', 'b[0] == "#."')],
    }),
  ],
  questions: [
    mc('What does `grid[2][0]` mean?', ['Third row, first column', 'Second row, first column', 'First row, third column', 'Row 2, column 1'], 0, 'The row first, and both start at 0.'),
    mc('What does this show?\n```\nstd::vector<std::vector<int>> g = {{1, 2}, {3, 4}, {5, 6}};\nstd::cout << g.size() << g[0].size();\n```', ['32', '23', '6', '33'], 0, 'Three rows with two columns each.', gives('32', cpp`std::vector<std::vector<int>> g = {{1, 2}, {3, 4}, {5, 6}};
std::cout << g.size() << g[0].size();`, V)),
    mc('What type does `grid[1]` have in a `std::vector<std::vector<int>>`?', ['std::vector<int>', 'int', 'std::vector<std::vector<int>>', 'char'], 0, 'It is a whole row.'),
    mc('What does `std::vector<std::vector<int>> b(2, std::vector<int>(5, 0));` make?', ['2 rows with 5 zeros each', '5 rows with 2 zeros each', 'Two numbers, 5 and 0', '10 rows'], 0, 'Read it from the inside.', gives('2 5', cpp`std::vector<std::vector<int>> b(2, std::vector<int>(5, 0));
std::cout << b.size() << " " << b[0].size();`, V)),
    mc('How many neighbours has a corner cell, counting diagonal ones?', ['3', '8', '5', '4'], 0, 'The others would be outside the board.'),
    mc('What is `map[0][1]` in `std::vector<std::string> map = {"ab", "cd"};`?', ["'b'", "'a'", "'c'", '"ab"'], 0, 'Row 0 is "ab", and its index 1 is b.', gives('b', cpp`std::vector<std::string> map = {"ab", "cd"};
std::cout << map[0][1];`, VS)),
    mc('Why check the row before the column in `inside`?', ['board[row] must exist before you ask for its size', 'It is faster', 'It makes no difference', 'Columns are always right'], 0, '`&&` stops at the first "no".', fails('library', cpp`std::vector<std::string> b = {"ab"};
std::cout << b[1].size();`, VS)),
    mc('Which loop variable walks along one row?', ['The inner one, for the columns', 'The outer one', 'Both at the same time', 'Neither'], 0, 'For each row, the inner loop goes through all columns.'),
    qShort('How many cells does a grid with 4 rows and 6 columns have?', '24', '4 * 6.', fnGives('24', 'void nothing() {}', 'std::cout << 4 * 6;')),
  ],
})
