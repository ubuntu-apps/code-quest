// First steps: Maths and characters. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, gives, inMain, makeTopic, mc, programWith, qShort, snippet, uses } from '../_builders.mjs'

const MATH = ['cmath']
export default makeTopic({
  id: 'math',
  title: 'Maths functions and characters',
  paragraphs: [
    '`<cmath>` brings ready-made functions. You give them a value in round brackets, and they give one back: `std::sqrt(49.0)` is the square root, 7.',
    exampleWith(MATH, cpp`std::cout << std::sqrt(49.0) << "\n";
std::cout << std::pow(2, 10) << "\n";`),
    '`std::pow(2, 10)` is 2 to the power of 10. For a square, `x * x` is simpler and faster.',
    'Three functions make whole numbers: `std::floor` goes down, `std::ceil` goes up, and `std::round` goes to the nearest one. The result is still a `double`, which you can put into an `int` with `static_cast<int>(...)`.',
    exampleWith(MATH, cpp`double x = 6.4;
std::cout << std::floor(x) << " " << std::round(x) << " " << std::ceil(x) << "\n";`),
    '`std::abs(n)` drops a minus sign, which is handy for distances. `std::min(a, b)` and `std::max(a, b)` give the smaller and the larger of two values. Those two come from `<algorithm>`, and both values must have the same type.',
    'A single character is a `char`, in single quotes. Inside the computer it is a number: `\'A\'` is 65, `\'B\'` is 66 and so on. So you can calculate with it.',
    exampleWith(['cctype'], cpp`char letter = 'c';
char next = letter + 1;
std::cout << next << "\n";
std::cout << static_cast<char>(std::toupper(letter)) << "\n";`),
    '`std::toupper` and `std::tolower` from `<cctype>` change between small and capital letters. They give back a number, so `static_cast<char>` turns it into a character again. A digit such as `\'7\'` becomes the number 7 with `digit - \'0\'`.',
  ],
  sandboxCode: programWith(MATH, cpp`double side = std::sqrt(50.0);
std::cout << side << "\n";
std::cout << std::round(side) << "\n";`),
  sandboxSnippets: [
    snippet('Up, down, nearest', programWith(MATH, cpp`std::cout << std::floor(2.7) << std::ceil(2.2) << std::round(2.5) << "\n";`)),
    snippet('Smaller and larger', programWith(['algorithm'], cpp`int a = 12, b = 7;
std::cout << std::min(a, b) << " " << std::max(a, b) << "\n";`)),
    snippet('Characters are numbers', programWith([], cpp`char letter = 'A';
std::cout << letter << " " << static_cast<int>(letter) << "\n";`)),
    snippet('Different types', programWith(['algorithm'], cpp`// Shows an error: an int and a double.
std::cout << std::max(3, 2.5) << "\n";`)),
  ],
  readMore: CPPREF('header/cmath', 'cppreference: cmath'),
  challenges: [
    inMain('easy', 'The side of a square', {
      prompt: 'A square garden has `area` square metres. Show how long its side is.',
      headers: MATH,
      given: cpp`double area = 81;`,
      add: cpp`std::cout << std::sqrt(area) << "\n";`,
      hint: 'The side is the square root: `std::sqrt(area)`.',
      shows: '9',
      again: { swap: [['area = 81', 'area = 6.25']], shows: '2.5' },
    }),
    inMain('easy', 'How far apart?', {
      prompt: 'Show how many degrees lie between the two temperatures. It must never be negative.',
      headers: MATH,
      given: cpp`int morning = -4;
int noon = 9;`,
      add: cpp`std::cout << std::abs(morning - noon) << "\n";`,
      hint: '`std::abs(morning - noon)`',
      shows: '13',
      again: { swap: [['morning = -4', 'morning = 20'], ['noon = 9', 'noon = 5']], shows: '15' },
    }),
    inMain('easy', 'The next letter', {
      prompt: 'Show the letter that comes after `letter` in the alphabet.',
      given: cpp`char letter = 'g';`,
      add: cpp`char next = letter + 1;
std::cout << next << "\n";`,
      hint: 'Put `letter + 1` into a new `char`, then show it.',
      shows: 'h',
      again: { swap: [["letter = 'g'", "letter = 'P'"]], shows: 'Q' },
    }),
    inMain('medium', 'Enough paint', {
      prompt: 'One can of paint covers `cover` square metres. Show how many cans you must buy for `area` square metres: 45 with 12 per can needs `4`.',
      headers: MATH,
      given: cpp`double area = 45;
double cover = 12;`,
      add: cpp`std::cout << std::ceil(area / cover) << "\n";`,
      hint: 'Divide, and go up with `std::ceil`.',
      shows: '4',
      again: { swap: [['area = 45', 'area = 60'], ['cover = 12', 'cover = 12']], shows: '5' },
    }),
    inMain('medium', 'The best result', {
      prompt: 'Show the largest of the three results.',
      headers: ['algorithm'],
      given: cpp`int a = 71, b = 88, c = 64;`,
      add: cpp`std::cout << std::max(a, std::max(b, c)) << "\n";`,
      hint: 'A function can go inside another one: `std::max(a, std::max(b, c))`.',
      shows: '88',
      again: [
        { swap: [['a = 71', 'a = 90']], shows: '90' },
        { swap: [['c = 64', 'c = 99']], shows: '99' },
      ],
    }),
    inMain('medium', 'From digit to number', {
      prompt: '`digit` is a character, such as `\'7\'`. Show its value times 3, as a number: `21`.',
      given: cpp`char digit = '7';`,
      add: cpp`int value = digit - '0';
std::cout << value * 3 << "\n";`,
      hint: '`digit - \'0\'` gives the number 7, because the digits stand in order.',
      shows: '21',
      again: { swap: [["digit = '7'", "digit = '2'"]], shows: '6' },
    }),
    inMain('hard', 'Name with a capital', {
      prompt: 'Show the name with a capital letter at the start: `Lima`.',
      headers: ['cctype', 'string'],
      given: cpp`std::string name = "lima";`,
      add: cpp`name[0] = static_cast<char>(std::toupper(name[0]));
std::cout << name << "\n";`,
      hint: 'Change only `name[0]`: `name[0] = static_cast<char>(std::toupper(name[0]));`',
      shows: 'Lima',
      again: { swap: [['"lima"', '"oslo"']], shows: 'Oslo' },
    }),
    inMain('hard', 'Straight across the field', {
      prompt: 'A field is `a` by `b` metres. Show how many metres you save when you walk straight across instead of along two sides. The way across is the square root of a times a plus b times b.',
      headers: MATH,
      given: cpp`double a = 30, b = 40;`,
      add: cpp`double across = std::sqrt(a * a + b * b);
std::cout << a + b - across << "\n";`,
      hint: '`std::sqrt(a * a + b * b)` is the way across. Take it away from `a + b`.',
      shows: '20',
      again: { swap: [['a = 30, b = 40', 'a = 5, b = 12']], shows: '4' },
    }),
    inMain('expert', 'Round to 5 cents', {
      prompt: 'Many shops round to 5 cents. Show `price` rounded that way, with 2 decimals: 7.38 becomes `7.40`, and 7.32 becomes `7.30`.',
      headers: ['cmath', 'iomanip'],
      given: cpp`double price = 7.38;`,
      add: cpp`double rounded = std::round(price * 20) / 20;
std::cout << std::fixed << std::setprecision(2) << rounded << "\n";`,
      hint: 'There are 20 pieces of 5 cents in one euro. Multiply by 20, round, and divide by 20 again.',
      shows: '7.40',
      again: { swap: [['price = 7.38', 'price = 7.32']], shows: '7.30' },
    }),
    inMain('expert', 'A secret letter', {
      prompt: 'Move the small letter `shift` places on in the alphabet. After `z` it goes on with `a`: `y` moved by 3 is `b`.',
      given: cpp`char letter = 'y';
int shift = 3;`,
      add: cpp`int place = (letter - 'a' + shift) % 26;
std::cout << static_cast<char>('a' + place) << "\n";`,
      hint: '`letter - \'a\'` is the place in the alphabet from 0 to 25. Add the shift, take `% 26`, and add it to `\'a\'` again.',
      shows: 'b',
      again: [
        { swap: [["letter = 'y'", "letter = 'c'"]], shows: 'f' },
        { swap: [['shift = 3', 'shift = 26']], shows: 'y' },
      ],
      tests: [['Uses %', uses('%')]],
    }),
  ],
  questions: [
    mc('What does `std::ceil(4.1)` give?', ['5', '4', '4.1', '4.5'], 0, '"Ceiling": it always goes up.', gives('5', cpp`std::cout << std::ceil(4.1);`, MATH)),
    mc('What does `std::round(2.4)` give?', ['2', '3', '2.4', '2.5'], 0, 'The nearest whole number.', gives('2', cpp`std::cout << std::round(2.4);`, MATH)),
    mc('What does `std::abs(-7)` give?', ['7', '-7', '0', '1'], 0, 'It drops the minus sign.', gives('7', cpp`std::cout << std::abs(-7);`, MATH)),
    mc('What does `std::min(8, 3)` give?', ['3', '8', '5', '11'], 0, 'The smaller one of the two.', gives('3', cpp`std::cout << std::min(8, 3);`, ['algorithm'])),
    mc('Why does `std::max(3, 2.5)` not compile?', ['The two values have different types', '3 is larger', 'It needs three values', 'It does compile'], 0, 'Write `std::max(3.0, 2.5)` instead.'),
    mc('What does this show?\n```\nchar c = \'A\';\nc = c + 2;\nstd::cout << c;\n```', ['C', 'A2', '67', 'B'], 0, 'Two letters further on.', gives('C', cpp`char c = 'A';
c = c + 2;
std::cout << c;`)),
    mc('What is `\'9\' - \'0\'`?', ['9', '0', '90', 'An error'], 0, 'The digits stand in order, so the difference is the number itself.', gives('9', cpp`std::cout << '9' - '0';`)),
    mc('What does `std::pow(3, 2)` give?', ['9', '6', '8', '5'], 0, '3 to the power of 2.', gives('9', cpp`std::cout << std::pow(3, 2);`, MATH)),
    qShort('What does `std::floor(9.99)` give?', '9', 'It always goes down.', gives('9', cpp`std::cout << std::floor(9.99);`, MATH)),
  ],
})
