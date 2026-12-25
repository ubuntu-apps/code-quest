// Capstone: Four in a row. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnProgram, fnTask, makeTopic, mc, qShort, snippet, throws } from '../_builders.mjs'

const H = ['array', 'stdexcept', 'string', 'vector']
const TYPES = cpp`const int WIDTH = 7, HEIGHT = 6;

enum class Disc { none, red, yellow };

struct Board {
    // cells[0] is the row at the bottom
    std::array<std::array<Disc, WIDTH>, HEIGHT> cells = {};

    Disc at(int x, int y) const {
        return x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT ? cells[y][x] : Disc::none;
    }
};`
const OTHER = cpp`Disc other(Disc d) {
    return d == Disc::red ? Disc::yellow : d == Disc::yellow ? Disc::red : Disc::none;
}`
const SHOW = cpp`std::string show(const Board& b) {
    std::string text;
    for (int y = HEIGHT - 1; y >= 0; y--) {
        for (int x = 0; x < WIDTH; x++) {
            text += b.at(x, y) == Disc::red ? 'R' : b.at(x, y) == Disc::yellow ? 'Y' : '.';
        }
        text += '\n';
    }
    return text;
}`
const OPEN = cpp`std::vector<int> open_columns(const Board& b) {
    std::vector<int> open;
    for (int x = 0; x < WIDTH; x++) {
        if (b.at(x, HEIGHT - 1) == Disc::none) {
            open.push_back(x);
        }
    }
    return open;
}`
const DROP = cpp`Board drop(Board b, int x, Disc d) {
    if (x < 0 || x >= WIDTH) {
        throw std::invalid_argument("no such column");
    }
    for (int y = 0; y < HEIGHT; y++) {
        if (b.at(x, y) == Disc::none) {
            b.cells[y][x] = d;
            return b;
        }
    }
    throw std::invalid_argument("this column is full");
}`
const FOUR = cpp`// Do four equal discs lie in a line from (x, y) in this direction?
bool four_from(const Board& b, int x, int y, int dx, int dy) {
    Disc first = b.at(x, y);
    for (int i = 0; i < 4; i++) {
        if (b.at(x + i * dx, y + i * dy) != first) {
            return false;
        }
    }
    return first != Disc::none;
}`
const WINNER = cpp`Disc winner(const Board& b) {
    for (int y = 0; y < HEIGHT; y++) {
        for (int x = 0; x < WIDTH; x++) {
            if (four_from(b, x, y, 1, 0) || four_from(b, x, y, 0, 1) || four_from(b, x, y, 1, 1) || four_from(b, x, y, 1, -1)) {
                return b.at(x, y);
            }
        }
    }
    return Disc::none;
}`
const PLAY = cpp`// "3 3 4": the columns from 0, red begins
Board play(const std::vector<int>& columns) {
    Board b;
    Disc d = Disc::red;
    for (int x : columns) {
        b = drop(b, x, d);
        d = other(d);
    }
    return b;
}`
const SCORE = cpp`// The more open lines with own discs, the better
int score(const Board& b, Disc me) {
    int sum = 0;
    for (int y = 0; y < HEIGHT; y++) {
        for (int x = 0; x < WIDTH; x++) {
            for (auto [dx, dy] : {std::pair(1, 0), std::pair(0, 1), std::pair(1, 1), std::pair(1, -1)}) {
                int end_x = x + 3 * dx, end_y = y + 3 * dy;
                if (end_x >= WIDTH || end_y >= HEIGHT || end_y < 0) {
                    continue;
                }
                int mine = 0, theirs = 0;
                for (int i = 0; i < 4; i++) {
                    Disc d = b.at(x + i * dx, y + i * dy);
                    mine += d == me;
                    theirs += d == other(me);
                }
                if (theirs == 0) {
                    sum += mine * mine;
                } else if (mine == 0) {
                    sum -= theirs * theirs;
                }
            }
        }
    }
    return sum;
}`
const VALUE = cpp`// How good is the board for the one whose turn it is, if both play well for some moves?
int value(const Board& b, Disc turn, int depth) {
    if (winner(b) == other(turn)) {
        return -10000 - depth;
    }
    std::vector<int> open = open_columns(b);
    if (open.empty()) {
        return 0;
    }
    if (depth == 0) {
        return score(b, turn);
    }
    int best = -100000;
    for (int x : open) {
        best = std::max(best, -value(drop(b, x, turn), other(turn), depth - 1));
    }
    return best;
}`
const CHOOSE = cpp`int choose(const Board& b, Disc me, int depth) {
    int best = -1, best_value = -100000;
    for (int x : {3, 2, 4, 1, 5, 0, 6}) {
        if (b.at(x, HEIGHT - 1) != Disc::none) {
            continue;
        }
        int v = -value(drop(b, x, me), other(me), depth - 1);
        if (v > best_value) {
            best = x;
            best_value = v;
        }
    }
    return best;
}`
const join = (...parts) => parts.join('\n\n')
const BASIC = join(TYPES, OTHER, SHOW, OPEN, DROP, PLAY)
const RULES = join(BASIC, FOUR, WINNER)
const S = ['algorithm', ...H, 'utility']

export default makeTopic({
  id: 'capstone_four',
  title: 'Four in a row',
  paragraphs: [
    'The second project is a game for two, in which one of the two is the **computer**. The players drop red and yellow discs into a board with 7 columns. Each falls down as far as it can. Whoever has four in a row first wins: across, upright, or slanting.',
    '```text\n.......\n.......\n...R...\n..YR...\n..YR.Y.\n.YRRYR.\n```',
    'What does the program have to remember? 6 rows with 7 cells each. The row at the bottom has number 0, because that is where the discs land:',
    `\`\`\`cpp\n${TYPES}\n\`\`\``,
    '`at` may also be asked about places outside of the board, and then answers `none`. This saves a lot of checks when looking for four in a row.',
    '`drop` takes the board **by value** and returns a new one. This is a good trick for the computer player: it can try out any move without spoiling the real board.',
    'And how does the computer think? It asks: "If I play here, what is the best the other can do? And what can I do then?" It looks a few moves ahead, and assumes that the other plays as well as possible. This idea is called **minimax**, and simple chess programs work in just the same way.',
  ],
  sandboxCode: fnProgram(RULES, cpp`Board b = play({3, 2, 3, 2, 3, 4});
std::cout << show(b) << "\n";
b = drop(b, 3, Disc::red);
std::cout << show(b);
std::cout << (winner(b) == Disc::red ? "red wins" : "on it goes") << "\n";`, H),
  sandboxSnippets: [
    snippet('Computer against computer', fnProgram(join(RULES, SCORE, VALUE, CHOOSE), cpp`Board b;
Disc turn = Disc::red;
// Red looks 2 moves ahead, yellow only 1.
while (winner(b) == Disc::none && !open_columns(b).empty()) {
    b = drop(b, choose(b, turn, turn == Disc::red ? 2 : 1), turn);
    turn = other(turn);
}
std::cout << show(b) << (winner(b) == Disc::red ? "red" : winner(b) == Disc::yellow ? "yellow" : "nobody") << " wins\n";`, S)),
  ],
  readMore: { label: 'Wikipedia: Minimax', url: 'https://en.wikipedia.org/wiki/Minimax', source: 'en.wikipedia.org' },
  challenges: [
    fnTask('easy', 'The other one', {
      prompt: 'Write `other`, which returns the other player: yellow for red, red for yellow, and `none` for `none`.',
      headers: H,
      above: TYPES,
      write: OTHER,
      main: 'std::cout << std::boolalpha << (other(Disc::red) == Disc::yellow) << " " << (other(Disc::none) == Disc::none) << "\\n";',
      hint: 'Two comparisons, and otherwise `Disc::none`.',
      shows: 'true true',
      calls: [['other(Disc::yellow) == Disc::red', true]],
      typedOk: true,
    }),
    fnTask('easy', 'Draw the board', {
      prompt: 'Write `show`, which returns the board as one text: a line for each row with `R`, `Y` and `.`, and a line break after each. The row at the **top** comes first, so begin with the last one.',
      headers: H,
      above: join(TYPES, OTHER),
      write: SHOW,
      main: cpp`Board b;
b.cells[0][3] = Disc::red;
b.cells[1][3] = Disc::yellow;
std::cout << show(b);`,
      hint: 'The outer loop goes from `HEIGHT - 1` down to 0.',
      shows: '.......\n.......\n.......\n.......\n...Y...\n...R...',
      again: { swap: [['b.cells[1][3]', 'b.cells[5][0]']], shows: 'Y......\n.......\n.......\n.......\n.......\n...R...' },
    }),
    fnTask('easy', 'Where is there room?', {
      prompt: 'Write `open_columns`, which returns the numbers of all columns into which a disc still fits, from left to right. It is enough to look at the row at the top.',
      headers: H,
      above: join(TYPES, OTHER, SHOW),
      write: OPEN,
      main: cpp`Board b;
b.cells[HEIGHT - 1][2] = Disc::red;
for (int x : open_columns(b)) {
    std::cout << x << " ";
}
std::cout << "\n";`,
      hint: 'A column is open if `b.at(x, HEIGHT - 1)` is `Disc::none`.',
      shows: '0 1 3 4 5 6',
      calls: [['open_columns(Board{}).size()', 7]],
      tests: [after('Board b; for (int x = 0; x < WIDTH; x++) b.cells[HEIGHT - 1][x] = Disc::red', '(void)b', 'open_columns(b).empty()')],
    }),
    fnTask('medium', 'The disc falls', {
      prompt: 'Write `drop(b, x, d)`, which takes a board by value, drops a disc into column `x`, and returns the new board. If there is no such column or it is full, throw a `std::invalid_argument`.',
      headers: H,
      above: join(TYPES, OTHER, SHOW, OPEN),
      write: DROP,
      main: cpp`Board b;
Board next = drop(drop(b, 1, Disc::red), 1, Disc::yellow);
std::cout << show(next);
std::cout << open_columns(b).size() << "\n";`,
      hint: 'Look for the first free cell from the bottom.',
      shows: '.......\n.......\n.......\n.......\n.Y.....\n.R.....\n7',
      tests: [throws('drop(Board{}, 7, Disc::red)', 'std::invalid_argument'), throws('drop(Board{}, -1, Disc::red)', 'std::invalid_argument'), ['The seventh disc in a column throws', after('Board b; for (int i = 0; i < 6; i++) b = drop(b, 0, Disc::red); bool thrown = false', 'try { drop(b, 0, Disc::red); } catch (const std::invalid_argument&) { thrown = true; }', 'thrown')[1]]],
      again: { swap: [['drop(b, 1, Disc::red), 1', 'drop(b, 1, Disc::red), 2']], shows: '.......\n.......\n.......\n.......\n.......\n.RY....\n7' },
    }),
    fnTask('medium', 'Four from here', {
      prompt: 'Write `four_from(b, x, y, dx, dy)`: do four **equal** discs lie in a line, beginning at (x, y)? With each step, `dx` is added to x and `dy` to y. Four empty cells don\'t count.',
      headers: H,
      above: BASIC,
      write: FOUR,
      main: cpp`Board b = play({0, 0, 1, 1, 2, 2, 3});
std::cout << show(b) << std::boolalpha << four_from(b, 0, 0, 1, 0) << " " << four_from(b, 0, 1, 1, 0) << " " << four_from(b, 4, 0, 1, 0) << "\n";`,
      hint: 'Since `at` answers `none` outside of the board, you need no check for the edges.',
      shows: '.......\n.......\n.......\n.......\nYYY....\nRRRR...\ntrue false false',
      calls: [['four_from(Board{}, 0, 0, 1, 0)', false], ['four_from(play({5, 0, 5, 0, 5, 0, 5}), 5, 0, 0, 1)', true], ['four_from(play({5, 0, 5, 0, 5, 0, 5}), 5, 1, 0, 1)', false]],
    }),
    fnTask('medium', 'Who has won?', {
      prompt: 'Write `winner`, which returns the player who has four in a row, or `none`. Four directions are enough: to the right, up, and slanting up and down to the right.',
      headers: H,
      above: join(BASIC, FOUR),
      write: WINNER,
      main: cpp`auto name = [](Disc d) { return d == Disc::red ? "red" : d == Disc::yellow ? "yellow" : "nobody"; };
std::cout << name(winner(play({3, 2, 3, 2, 3, 2}))) << " " << name(winner(play({3, 2, 3, 2, 3, 2, 3}))) << " "
          << name(winner(play({0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3}))) << "\n";`,
      hint: 'Go through all cells, and ask `four_from` with (1, 0), (0, 1), (1, 1) and (1, -1).',
      shows: 'nobody red red',
      calls: [['winner(Board{}) == Disc::none', true], ['winner(play({6, 5, 5, 4, 4, 3, 4, 3, 3, 0, 3})) == Disc::red', true], ['winner(play({0, 1, 0, 2, 0, 3, 6, 4})) == Disc::yellow', true]],
    }),
    fnTask('hard', 'A simple computer', {
      prompt: 'Write `simple_move(b, me)` for a first computer player. It returns the column: if it can win with one move, it does so. Otherwise, if the other could win with their next move, it plays there. Otherwise, it takes the open column that is nearest to the middle (3), and for two at the same distance the left one. If there are several winning or endangered columns, take the leftmost. The board isn\'t full, and nobody has won yet.',
      headers: ['cstdlib', ...H],
      above: RULES,
      write: cpp`int simple_move(const Board& b, Disc me) {
    std::vector<int> open = open_columns(b);
    for (Disc d : {me, other(me)}) {
        for (int x : open) {
            if (winner(drop(b, x, d)) == d) {
                return x;
            }
        }
    }
    int best = open[0];
    for (int x : open) {
        if (std::abs(x - 3) < std::abs(best - 3)) {
            best = x;
        }
    }
    return best;
}`,
      main: cpp`std::cout << simple_move(Board{}, Disc::red) << " " << simple_move(play({0, 6, 0, 6, 0, 6}), Disc::red) << " "
          << simple_move(play({0, 6, 0, 5, 0}), Disc::yellow) << "\n";`,
      hint: '`winner(drop(b, x, d)) == d` tries out a move without changing the board. First do it for yourself, then for the other.',
      shows: '3 0 0',
      calls: [['simple_move(play({3, 3, 3, 3, 3, 3}), Disc::red)', 2], ['simple_move(play({1, 1, 2, 2, 3}), Disc::yellow)', 0]],
    }),
    fnTask('hard', 'How good is a board?', {
      prompt: 'To look ahead, the computer must be able to judge a board that isn\'t decided. Write `score(b, me)`: go through **all** lines of four cells that lie completely on the board, in the four directions. A line with only discs of `me` and empty cells counts the square of the number of discs. A line with only discs of the other counts the same with a minus. Mixed and empty ones count 0. Return the sum.',
      headers: ['utility', ...H],
      above: RULES,
      write: SCORE,
      main: cpp`std::cout << score(Board{}, Disc::red) << " " << score(play({3}), Disc::red) << " " << score(play({0}), Disc::red) << " " << score(play({0}), Disc::yellow) << "\n";`,
      hint: 'A line lies completely on the board if its last cell does: `x + 3 * dx` and `y + 3 * dy`. Think of the direction (1, -1), too, which goes down.',
      shows: '0 7 3 -3',
      calls: [['score(play({0, 6}), Disc::red)', 0], ['score(play({3, 0, 3}), Disc::red)', 16]],
    }),
    fnTask('expert', 'Think ahead', {
      prompt: 'Write `value(b, turn, depth)`: how good is the board for the player whose turn it is? If the **other** has won already, it is `-10000 - depth`, so that a loss that comes later is less bad. If the board is full, it is 0. If `depth` is 0, `score` decides. Otherwise, try all moves: what is good for the other is bad for me, so a move is worth `-value(...)` of the new board, with the other\'s turn and `depth - 1`. Return the best. Then write `choose(b, me, depth)`, which returns the column with the best value in the same way. If several are equally good, the one that comes first in the order 3, 2, 4, 1, 5, 0, 6 counts.',
      headers: S,
      above: join(RULES, SCORE),
      write: join(VALUE, CHOOSE),
      main: cpp`Board b = play({3, 0, 2, 0});
int x = choose(b, Disc::red, 3);
std::cout << "red plays " << x << "\n";
b = drop(b, x, Disc::red);
int y = choose(b, Disc::yellow, 2);
b = drop(b, y, Disc::yellow);
std::cout << "and wins with " << choose(b, Disc::red, 1) << "\n";`,
      hint: '`choose` is nearly the same as the last part of `value`, but it remembers the column. Test it first with a depth of 1: then it must take a win if there is one.',
      shows: 'red plays 4\nand wins with 1',
      calls: [['value(play({3, 2, 3, 2, 3, 2, 3}), Disc::yellow, 2)', -10002], ['value(Board{}, Disc::red, 0)', 0], ['choose(play({0, 6, 0, 5, 0}), Disc::yellow, 2)', 0], ['choose(play({0, 6, 0, 6, 0, 6}), Disc::red, 3)', 0]],
    }),
    fnTask('expert', 'You against the computer', {
      prompt: 'Now the whole game. The human is red and begins. Read the columns from **1** to 7. After each good move, the computer (yellow) answers with `choose` and a depth of 3, and shows `computer: 4` (also from 1). For a column that doesn\'t exist or is full, show `not possible`, and the human tries again. As soon as it is decided, show the board and `You win!`, `The computer wins!` or `A draw!`, and end. If the input ends before that, show the board and `See you!`.',
      headers: S,
      starter: fnProgram(join(RULES, SCORE, VALUE, CHOOSE), '', S),
      answer: fnProgram(join(RULES, SCORE, VALUE, CHOOSE), cpp`Board b;
std::string end = "See you!";
int column = 0;
auto over = [&]() {
    Disc w = winner(b);
    if (w != Disc::none) {
        end = w == Disc::red ? "You win!" : "The computer wins!";
        return true;
    }
    if (open_columns(b).empty()) {
        end = "A draw!";
        return true;
    }
    return false;
};
while (std::cin >> column) {
    try {
        b = drop(b, column - 1, Disc::red);
    } catch (const std::invalid_argument&) {
        std::cout << "not possible\n";
        continue;
    }
    if (over()) {
        break;
    }
    int answer = choose(b, Disc::yellow, 3);
    b = drop(b, answer, Disc::yellow);
    std::cout << "computer: " << answer + 1 << "\n";
    if (over()) {
        break;
    }
}
std::cout << show(b) << end << "\n";`, S),
      hint: 'After **both** moves, you have to look whether it is decided. So put that into a function or lambda of its own.',
      input: '1 9 1 7 7 1 1 2 3\n',
      shows: 'computer: 4\nnot possible\ncomputer: 3\ncomputer: 5\ncomputer: 2\n.......\n.......\n.......\n.......\nR.....R\nRYYYY.R\nThe computer wins!',
      again: { input: '0\n', shows: 'not possible\n.......\n.......\n.......\n.......\n.......\n.......\nSee you!' },
    }),
  ],
  questions: [
    mc('Why does `drop` return a new board instead of changing the old one?', ['The computer can try out moves without spoiling the real board', 'Boards can\'t be changed', 'It saves memory', 'Because of the colours'], 0, 'Each attempt gets a copy of its own.'),
    mc('What is good about `at` answering `none` outside of the board?', ['Looking for four in a row needs no checks at the edges', 'The board gets larger', 'It is faster', 'Nobody can win at the edge'], 0, 'One check in one place, instead of many everywhere.'),
    mc('Why are four directions enough, and not eight?', ['A line to the left is found from its other end', 'Four discs, four directions', 'The others are forbidden', 'The board is too small'], 0, 'Every cell is tried as the beginning.'),
    mc('What does the computer assume in minimax?', ['That the other plays as well as possible', 'That the other plays at random', 'That it always wins', 'That nobody makes a move'], 0, 'Whoever is prepared for the best is prepared for everything.'),
    mc('Why does `value` have a minus in front of the call to itself?', ['What is good for the other is bad for me', 'Because of the columns', 'The numbers would get too large', 'It is a typing mistake'], 0, 'So one function serves both players.'),
    mc('What happens if you look one move further ahead?', ['It takes about seven times as long', 'It takes one second longer', 'Nothing', 'It gets faster'], 0, 'After each move, there are up to seven new ones.'),
    mc('Why is losing with `-10000 - depth` better the later it comes?', ['Later, the depth is smaller, so the number is less bad', 'It isn\'t', 'Because 10000 is large', 'Depth is negative'], 0, 'So the computer fights to the end, and hopes for a mistake.'),
    mc('What is the advantage of an `enum class` over numbers for the discs?', ['The names speak for themselves, and wrong values aren\'t possible', 'It is faster', 'It can be shown', 'It has only two values'], 0, 'What would a 2 have meant?'),
    qShort('What is the idea called in which each player makes the move that is best for them, and worst for the other?', 'minimax', 'The best for me among the worst that the other can do.'),
  ],
})
