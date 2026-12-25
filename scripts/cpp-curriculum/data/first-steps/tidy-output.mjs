// First steps: Tidy columns. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, gives, inMain, makeTopic, mc, programWith, qShort, snippet, uses } from '../_builders.mjs'

const M = ['iomanip']
const MS = ['iomanip', 'string']
export default makeTopic({
  id: 'tidy_output',
  title: 'Tidy columns',
  paragraphs: [
    'Lists of prices or points are easier to read when they stand in columns. `<iomanip>` has the tools for that.',
    '`std::setw(6)` makes the **next** thing 6 places wide. A shorter value gets spaces in front, so numbers line up on the right.',
    exampleWith(M, cpp`std::cout << std::setw(6) << 7 << "\n";
std::cout << std::setw(6) << 1250 << "\n";`),
    'It counts for one value only, so write it again for each. A value that is too long is never cut: it just takes more room.',
    'Text usually looks better on the left. `std::left` switches to that, and `std::right` back again. Both stay on until you change them.',
    exampleWith(MS, cpp`std::cout << std::left << std::setw(10) << "Bread" << std::right << std::setw(6) << 3 << "\n";
std::cout << std::left << std::setw(10) << "Olive oil" << std::right << std::setw(6) << 12 << "\n";`),
    '`std::setfill(\'0\')` fills up with zeros instead of spaces, or with any other character. It stays on too: `std::setfill(\' \')` goes back to spaces.',
    exampleWith(M, cpp`int hour = 9, minute = 5;
std::cout << hour << ":" << std::setfill('0') << std::setw(2) << minute << "\n";`),
    'All of these go together with `std::fixed` and `std::setprecision`: the point counts as one of the places.',
  ],
  sandboxCode: programWith(M, cpp`std::cout << "[" << std::setw(6) << 42 << "]\n";
std::cout << "[" << std::left << std::setw(6) << 42 << "]\n";`),
  sandboxSnippets: [
    snippet('Right and left', programWith(M, cpp`std::cout << "[" << std::right << std::setw(8) << "tea" << "]\n";
std::cout << "[" << std::left << std::setw(8) << "tea" << "]\n";`)),
    snippet('Zeros in front', programWith(M, cpp`std::cout << std::setfill('0') << std::setw(5) << 42 << "\n";`)),
    snippet('Dots', programWith(M, cpp`std::cout << std::left << std::setfill('.') << std::setw(12) << "Soup" << 4 << "\n";`)),
    snippet('Too long', programWith(M, cpp`std::cout << "[" << std::setw(3) << 12345 << "]\n";`)),
  ],
  readMore: CPPREF('io/manip/setw', 'cppreference: setw'),
  challenges: [
    inMain('easy', 'Six places', {
      prompt: 'Show `points` in 6 places between square brackets: `[    42]`.',
      headers: M,
      given: cpp`int points = 42;`,
      add: cpp`std::cout << "[" << std::setw(6) << points << "]\n";`,
      hint: '`std::setw(6)` goes right before `points`.',
      shows: '[    42]',
      again: { swap: [['points = 42', 'points = 9000']], shows: '[  9000]' },
    }),
    inMain('easy', 'On the left', {
      prompt: 'Show `drink` in 8 places, but on the left: `[tea     ]`.',
      headers: MS,
      given: cpp`std::string drink = "tea";`,
      add: cpp`std::cout << "[" << std::left << std::setw(8) << drink << "]\n";`,
      hint: 'Send `std::left` before `std::setw(8)`.',
      shows: '[tea     ]',
      again: { swap: [['"tea"', '"coffee"']], shows: '[coffee  ]' },
    }),
    inMain('easy', 'Agent 007', {
      prompt: 'Show the number with zeros in front, always 3 digits: `007`.',
      headers: M,
      given: cpp`int agent = 7;`,
      add: cpp`std::cout << std::setfill('0') << std::setw(3) << agent << "\n";`,
      hint: '`std::setfill(\'0\')` and `std::setw(3)`.',
      shows: '007',
      again: { swap: [['agent = 7', 'agent = 86']], shows: '086' },
    }),
    inMain('medium', 'A clock', {
      prompt: 'Show the time as `09:05`, with two digits for both.',
      headers: M,
      given: cpp`int hour = 9, minute = 5;`,
      add: cpp`std::cout << std::setfill('0') << std::setw(2) << hour << ":" << std::setw(2) << minute << "\n";`,
      hint: '`std::setfill(\'0\')` once is enough, but `std::setw(2)` is needed before both numbers.',
      shows: '09:05',
      again: { swap: [['hour = 9, minute = 5', 'hour = 18, minute = 30']], shows: '18:30' },
    }),
    inMain('medium', 'Prices under each other', {
      prompt: 'Show both prices with 2 decimals in 8 places:\n\n```text\n    4.50\n  120.00\n```',
      headers: M,
      given: cpp`double small = 4.5;
double large = 120;`,
      add: cpp`std::cout << std::fixed << std::setprecision(2);
std::cout << std::setw(8) << small << "\n";
std::cout << std::setw(8) << large << "\n";`,
      hint: 'Set the decimals once, and the width before each price.',
      shows: '    4.50\n  120.00',
      again: { swap: [['small = 4.5', 'small = 19.99'], ['large = 120', 'large = 7']], shows: '   19.99\n    7.00' },
    }),
    inMain('medium', 'Width forgotten', {
      prompt: 'The second number isn\'t in its column. Add what is missing, so that both lines look alike:\n\n```text\n   3   12\n  45    6\n```',
      headers: M,
      starter: cpp`std::cout << std::setw(4) << 3 << std::setw(5) << 12 << "\n";
std::cout << std::setw(4) << 45 << 6 << "\n";`,
      answer: cpp`std::cout << std::setw(4) << 3 << std::setw(5) << 12 << "\n";
std::cout << std::setw(4) << 45 << std::setw(5) << 6 << "\n";`,
      hint: '`std::setw` counts for the next value only, so the 6 needs its own `std::setw(5)`.',
      shows: '   3   12\n  45    6',
      typedOk: true,
    }),
    inMain('hard', 'Menu with dots', {
      prompt: 'Show the dish in 14 places filled up with dots, then the price: `Soup..........4`.',
      headers: MS,
      given: cpp`std::string dish = "Soup";
int price = 4;`,
      add: cpp`std::cout << std::left << std::setfill('.') << std::setw(14) << dish << price << "\n";`,
      hint: '`std::left`, `std::setfill(\'.\')` and `std::setw(14)`, all before the dish.',
      shows: 'Soup..........4',
      again: { swap: [['"Soup"', '"Fish and rice"'], ['price = 4', 'price = 15']], shows: 'Fish and rice.15' },
    }),
    inMain('hard', 'Name and points', {
      prompt: 'Show both players: the name on the left in 8 places, the points on the right in 5 places.\n\n```text\nAna       120\nMaxim       7\n```',
      headers: MS,
      given: cpp`std::string first = "Ana", second = "Maxim";
int p1 = 120, p2 = 7;`,
      add: cpp`std::cout << std::left << std::setw(8) << first << std::right << std::setw(5) << p1 << "\n";
std::cout << std::left << std::setw(8) << second << std::right << std::setw(5) << p2 << "\n";`,
      hint: 'In each line, first `std::left << std::setw(8)`, then `std::right << std::setw(5)`.',
      shows: 'Ana       120\nMaxim       7',
      again: { swap: [['"Ana"', '"Jo"'], ['p2 = 7', 'p2 = 3400']], shows: 'Jo        120\nMaxim    3400' },
    }),
    inMain('expert', 'A date for file names', {
      prompt: 'Show the date as `2026-03-09`, and under it a file name with the number in 4 digits: `photo_0042.jpg`.',
      headers: M,
      given: cpp`int year = 2026, month = 3, day = 9;
int photo = 42;`,
      add: cpp`std::cout << std::setfill('0');
std::cout << year << "-" << std::setw(2) << month << "-" << std::setw(2) << day << "\n";
std::cout << "photo_" << std::setw(4) << photo << ".jpg\n";`,
      hint: '`std::setfill(\'0\')` stays on, so one is enough. Each number needs its own `std::setw`.',
      shows: '2026-03-09\nphoto_0042.jpg',
      again: { swap: [['month = 3, day = 9', 'month = 11, day = 24'], ['photo = 42', 'photo = 1805']], shows: '2026-11-24\nphoto_1805.jpg' },
    }),
    inMain('expert', 'A price list', {
      prompt: 'Show the list: names on the left in 10 places, prices on the right in 8 places with 2 decimals, and a line of 18 dashes before the total.\n\n```text\nBread         2.80\nCheese        6.45\n------------------\nTotal         9.25\n```',
      headers: MS,
      given: cpp`std::string a = "Bread", b = "Cheese";
double pa = 2.8, pb = 6.45;`,
      add: cpp`std::cout << std::fixed << std::setprecision(2);
std::cout << std::left << std::setw(10) << a << std::right << std::setw(8) << pa << "\n";
std::cout << std::left << std::setw(10) << b << std::right << std::setw(8) << pb << "\n";
std::cout << std::string(18, '-') << "\n";
std::cout << std::left << std::setw(10) << "Total" << std::right << std::setw(8) << pa + pb << "\n";`,
      hint: 'All three price lines have the same pattern. The dashes are `std::string(18, \'-\')`.',
      shows: 'Bread         2.80\nCheese        6.45\n------------------\nTotal         9.25',
      again: { swap: [['"Bread"', '"Olive oil"'], ['pa = 2.8', 'pa = 112.5']], shows: 'Olive oil   112.50\nCheese        6.45\n------------------\nTotal       118.95' },
      tests: [['Uses setw', uses('setw')]],
    }),
  ],
  questions: [
    mc('What does `std::cout << std::setw(5) << 42;` show?', ['Three spaces, then 42', '42, then three spaces', '00042', '42424'], 0, 'Five places in all, with the number on the right.', gives('[   42]', cpp`std::cout << "[" << std::setw(5) << 42 << "]";`, M)),
    mc('For how many values does one `std::setw` count?', ['Only the next one', 'All after it', 'The whole line', 'Two'], 0, 'Write it again before each value.', gives('[  12]', cpp`std::cout << "[" << std::setw(3) << 1 << 2 << "]";`, M)),
    mc('What happens when the value is longer than the width?', ['It is shown in full', 'It is cut', 'You get an error', 'Stars are shown'], 0, 'A width is the least room it takes, never the most.', gives('12345', cpp`std::cout << std::setw(2) << 12345;`, M)),
    mc('What does `std::setfill(\'0\') << std::setw(4) << 9` show?', ['0009', '9000', '9', '00009'], 0, 'Zeros fill up the places in front.', gives('0009', cpp`std::cout << std::setfill('0') << std::setw(4) << 9;`, M)),
    mc('Which of these is over after one value?', ['std::setw', 'std::left', 'std::setfill', 'std::fixed'], 0, 'The others stay on until you change them.'),
    mc('How do you put text on the left of its column?', ['std::left before it', 'std::setw(-8)', 'std::setfill(\'l\')', 'Text is always on the left'], 0, 'Without `std::left`, text goes to the right as well.', gives('[a  ]', cpp`std::cout << "[" << std::left << std::setw(3) << "a" << "]";`, M)),
    mc('What does this show?\n```\nstd::cout << std::fixed << std::setprecision(1)\n          << std::setw(6) << 2.25 * 2;\n```', ['Three spaces, then 4.5', '4.5, then three spaces', '4.50000', '004.5'], 0, '4.5 takes 3 of the 6 places, with the point.', gives('[   4.5]', cpp`std::cout << "[" << std::fixed << std::setprecision(1) << std::setw(6) << 2.25 * 2 << "]";`, M)),
    mc('Which header do you need for `std::setw`?', ['<iomanip>', '<iostream>', '<string>', '<width>'], 0, 'The same one as for `std::setprecision`.'),
    qShort('What does `std::setfill(\'*\') << std::setw(4) << 77` show?', '**77', 'Two places are left, and stars fill them.', gives('**77', cpp`std::cout << std::setfill('*') << std::setw(4) << 77;`, M)),
  ],
})
