// Decisions and loops: Combining conditions and ? :. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, exampleWith, gives, inMain, makeTopic, matches, mc, program, programWith, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'combining',
  title: 'Combining conditions',
  paragraphs: [
    '`&&` (and), `||` (or) and `!` (not) put conditions together. `&&` comes before `||`, but brackets make it clear for everybody.',
    example(cpp`int hour = 13;
bool weekend = false;
if (!weekend && hour >= 9 && hour < 17) {
    std::cout << "The shop is open.\n";
}`),
    'C++ looks at the left side first, and stops as soon as the answer is certain. If the left side of `&&` is false, the right one isn\'t looked at any more. This is useful: in `people > 0 && cakes / people >= 2` it never divides by zero.',
    'Turning a condition round is a common trap. The opposite of `a && b` is `!a || !b`: "not both" means that at least one is missing.',
    'When you only choose between two values, there is a short form: **condition ? value if true : value if false**.',
    exampleWith(['string'], cpp`int count = 1;
std::string word = count == 1 ? "cat" : "cats";
std::cout << count << " " << word << "\n";`),
    'It is a value, not an instruction, so it can stand on the right of `=` or, in brackets, inside `std::cout`. Both values should have the same type. If it gets long, a normal `if` is easier to read.',
    'Give long conditions a name: `bool open = ...;` and then `if (open)`. It reads almost like a sentence.',
  ],
  sandboxCode: program(cpp`int cakes = 12, people = 0;
if (people > 0 && cakes / people >= 2) {
    std::cout << "Two for everybody!\n";
} else {
    std::cout << "Let us see.\n";
}`),
  sandboxSnippets: [
    snippet('Outside the range', program(cpp`int n = 12;
if (n < 1 || n > 10) {
    std::cout << "Only 1 to 10, please.\n";
}`)),
    snippet('The short form', program(cpp`int a = 8, b = 5;
int larger = a > b ? a : b;
std::cout << larger << "\n";`)),
    snippet('Inside std::cout', programWith(['string'], cpp`bool rain = true;
std::cout << (rain ? "umbrella" : "sunglasses") << "\n";`)),
  ],
  readMore: CPPREF('language/operator_logical', 'cppreference: logical operators'),
  challenges: [
    inMain('easy', 'Between 1 and 10', {
      prompt: 'Read a number. Show `ok` if it is from 1 to 10, otherwise `out of range`.',
      given: cpp`int n = 0;
std::cin >> n;`,
      add: cpp`if (n >= 1 && n <= 10) {
    std::cout << "ok\n";
} else {
    std::cout << "out of range\n";
}`,
      hint: 'Both must be true: `n >= 1 && n <= 10`.',
      input: '10\n',
      shows: 'ok',
      again: [{ input: '0\n', shows: 'out of range' }, { input: '11\n', shows: 'out of range' }],
    }),
    inMain('easy', 'Weekend', {
      prompt: 'Show `free` if `day` is `Sat` or `Sun`, otherwise `work`.',
      headers: ['string'],
      given: cpp`std::string day;
std::cin >> day;`,
      add: cpp`if (day == "Sat" || day == "Sun") {
    std::cout << "free\n";
} else {
    std::cout << "work\n";
}`,
      hint: 'Write the whole comparison twice: `day == "Sat" || day == "Sun"`.',
      input: 'Sun\n',
      shows: 'free',
      again: [{ input: 'Sat\n', shows: 'free' }, { input: 'Mon\n', shows: 'work' }],
    }),
    inMain('easy', 'The short form', {
      prompt: 'Put the larger of `a` and `b` into `larger`, with `? :`, and show it.',
      given: cpp`int a = 14, b = 9;`,
      add: cpp`int larger = a > b ? a : b;
std::cout << larger << "\n";`,
      hint: '`int larger = a > b ? a : b;`',
      shows: '14',
      again: { swap: [['a = 14, b = 9', 'a = 2, b = 30']], shows: '30' },
      tests: [['Uses ? :', matches('\\?[^;]*:')]],
    }),
    inMain('medium', 'Never by zero', {
      prompt: 'This stops with an error when nobody comes. Add a check to the condition, so that it shows `not enough` instead.',
      starter: cpp`int cakes = 12;
int people = 0;
if (cakes / people >= 2) {
    std::cout << "enough\n";
} else {
    std::cout << "not enough\n";
}`,
      answer: cpp`int cakes = 12;
int people = 0;
if (people > 0 && cakes / people >= 2) {
    std::cout << "enough\n";
} else {
    std::cout << "not enough\n";
}`,
      hint: 'Put `people > 0 &&` **in front**. If it is false, the division is never tried.',
      shows: 'not enough',
      again: [{ swap: [['people = 0', 'people = 6']], shows: 'enough' }, { swap: [['people = 0', 'people = 7']], shows: 'not enough' }],
    }),
    inMain('medium', 'Always true', {
      prompt: 'This shows `valid` for every number, even for 7. A die has only the numbers 1 to 6. Repair the condition, so that all others are `invalid`.',
      starter: cpp`int die = 7;
if (die >= 1 || die <= 6) {
    std::cout << "valid\n";
} else {
    std::cout << "invalid\n";
}`,
      answer: cpp`int die = 7;
if (die >= 1 && die <= 6) {
    std::cout << "valid\n";
} else {
    std::cout << "invalid\n";
}`,
      hint: 'Every number is at least 1 **or** at most 6. Here both must be true.',
      shows: 'invalid',
      again: [{ swap: [['die = 7', 'die = 3']], shows: 'valid' }, { swap: [['die = 7', 'die = 0']], shows: 'invalid' }],
    }),
    inMain('medium', 'Singular or plural', {
      prompt: 'Read a number and show `1 day` or, for all others, for example `4 days`. Use `? :` to choose the word.',
      add: cpp`int count = 0;
std::cin >> count;
std::cout << count << " " << (count == 1 ? "day" : "days") << "\n";`,
      hint: 'Inside `std::cout`, the short form needs brackets around it: `(count == 1 ? "day" : "days")`.',
      input: '4\n',
      shows: '4 days',
      again: { input: '1\n', shows: '1 day' },
      tests: [['Uses ? :', matches('\\?[^;]*:')]],
    }),
    inMain('hard', 'Is the shop open?', {
      prompt: 'Read the day (1 is Monday, 7 is Sunday) and the hour. The shop is open Monday to Friday from 9 until before 18, and on Saturday from 10 until before 14. Show `open` or `closed`.',
      given: cpp`int day = 0, hour = 0;
std::cin >> day >> hour;`,
      add: cpp`bool weekday = day <= 5 && hour >= 9 && hour < 18;
bool saturday = day == 6 && hour >= 10 && hour < 14;
if (weekday || saturday) {
    std::cout << "open\n";
} else {
    std::cout << "closed\n";
}`,
      hint: 'Make two bools, one for Monday to Friday and one for Saturday. It is open if one of them is true.',
      input: '6 13\n',
      shows: 'open',
      again: [{ input: '6 14\n', shows: 'closed' }, { input: '5 17\n', shows: 'open' }, { input: '1 18\n', shows: 'closed' }, { input: '7 11\n', shows: 'closed' }],
    }),
    inMain('hard', 'Keep it in the box', {
      prompt: 'A ball must stay between 0 and 100. Read a position and show it, but 0 if it is lower and 100 if it is higher. Use `? :`, `std::min`, `std::max` or `if`, as you like.',
      headers: ['algorithm'],
      add: cpp`int position = 0;
std::cin >> position;
std::cout << std::max(0, std::min(100, position)) << "\n";`,
      hint: '`position < 0 ? 0 : (position > 100 ? 100 : position)`, or `std::max(0, std::min(100, position))`.',
      input: '130\n',
      shows: '100',
      again: [{ input: '-4\n', shows: '0' }, { input: '55\n', shows: '55' }],
    }),
    inMain('expert', 'Do they overlap?', {
      prompt: 'Read the start and end hour of two meetings: `9 11 10 12`. Show `clash` if they are at the same time for a while, otherwise `fine`. A meeting may begin exactly when the other one ends.',
      add: cpp`int s1 = 0, e1 = 0, s2 = 0, e2 = 0;
std::cin >> s1 >> e1 >> s2 >> e2;
if (s1 < e2 && s2 < e1) {
    std::cout << "clash\n";
} else {
    std::cout << "fine\n";
}`,
      hint: 'They are fine if one ends before the other begins: `e1 <= s2 || e2 <= s1`. A clash is the opposite: `e1 > s2 && e2 > s1`.',
      input: '9 11 10 12\n',
      shows: 'clash',
      again: [{ input: '9 11 11 12\n', shows: 'fine' }, { input: '14 16 9 10\n', shows: 'fine' }, { input: '8 18 12 13\n', shows: 'clash' }],
    }),
    inMain('expert', 'A valid date', {
      prompt: 'Read a day and a month. Show `valid` if that date exists, otherwise `invalid`. Count February with 28 days.',
      add: cpp`int day = 0, month = 0;
std::cin >> day >> month;
int days = 31;
if (month == 2) {
    days = 28;
} else if (month == 4 || month == 6 || month == 9 || month == 11) {
    days = 30;
}
bool valid = month >= 1 && month <= 12 && day >= 1 && day <= days;
std::cout << (valid ? "valid" : "invalid") << "\n";`,
      hint: 'First find out how many days the month has. Then check the month (1 to 12) and the day (1 to that number).',
      input: '31 4\n',
      shows: 'invalid',
      again: [{ input: '30 4\n', shows: 'valid' }, { input: '29 2\n', shows: 'invalid' }, { input: '31 12\n', shows: 'valid' }, { input: '5 13\n', shows: 'invalid' }, { input: '0 5\n', shows: 'invalid' }],
      tests: [['Uses &&', uses('&&')]],
    }),
  ],
  questions: [
    mc('When is `a && b` true?', ['Only when both are true', 'When one of them is true', 'When both are false', 'Always'], 0, '`&&` means "and".'),
    mc('What does this show?\n```\nint n = 0;\nif (n != 0 && 10 / n > 1) {\n    std::cout << "A";\n} else {\n    std::cout << "B";\n}\n```', ['B', 'A', 'An error, division by zero', 'AB'], 0, 'The left side is false, so the division is never tried.', gives('B', cpp`int n = 0;
if (n != 0 && 10 / n > 1) {
    std::cout << "A";
} else {
    std::cout << "B";
}`)),
    mc('What does `5 > 3 ? "x" : "y"` give?', ['x', 'y', 'true', 'x : y'], 0, 'The condition is true, so it is the first value.', gives('x', cpp`std::cout << (5 > 3 ? "x" : "y");`)),
    mc('What is the opposite of `rain && cold`?', ['!rain || !cold', '!rain && !cold', 'rain || cold', '!rain'], 0, 'It is enough that one of them is missing.'),
    mc('Which one is right for "n is 3 or 5"?', ['n == 3 || n == 5', 'n == 3 || 5', 'n == (3 || 5)', 'n = 3 || 5'], 0, 'Write the whole comparison twice. `|| 5` alone would always count as true.'),
    mc('For which `n` is `n < 1 || n > 6` true?', ['7', '1', '3', '6'], 0, 'It is true outside 1 to 6.', gives('1', cpp`int n = 7;
std::cout << (n < 1 || n > 6);`)),
    mc('Which comes first in `a || b && c`?', ['b && c', 'a || b', 'From left to right', 'It is an error'], 0, 'As with `*` before `+`. Brackets make it clear.', gives('1', cpp`bool a = true, b = false, c = false;
std::cout << (a || (b && c));`)),
    mc('When is `? :` a good choice?', ['To choose between two short values', 'For long blocks of code', 'Instead of every if', 'Only for texts'], 0, 'For anything longer, `if` is easier to read.'),
    qShort('What does this show? `std::cout << (2 > 9 ? 1 : 7);`', '7', '2 isn\'t larger than 9, so it is the second value.', gives('7', cpp`std::cout << (2 > 9 ? 1 : 7);`)),
  ],
})
