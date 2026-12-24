// Decisions and loops: else if. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, gives, inMain, makeTopic, matches, mc, program, programWith, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'else_if',
  title: 'else if: more than two paths',
  paragraphs: [
    'When there are more than two cases, put `else if` between. The conditions are tried from top to bottom, and the first true one wins. The rest is skipped.',
    example(cpp`int points = 72;
if (points >= 90) {
    std::cout << "excellent\n";
} else if (points >= 70) {
    std::cout << "good\n";
} else if (points >= 50) {
    std::cout << "passed\n";
} else {
    std::cout << "try again\n";
}`),
    'Because of the order, the second condition needn\'t say "and less than 90": whoever has 90 points has already been dealt with.',
    'That is also why the order matters. If `points >= 50` came first, nobody would ever read "excellent".',
    'The last `else` catches everything else. It may be left out.',
    'Several separate `if`s are something different: each one is checked, so more than one can run.',
    'An `if` can stand inside another one. When it gets too deep, it is often clearer to check the special cases first.',
    example(cpp`int age = 70;
bool member = false;
if (member) {
    std::cout << "free\n";
} else {
    if (age >= 65) {
        std::cout << "half price\n";
    } else {
        std::cout << "full price\n";
    }
}`),
  ],
  sandboxCode: program(cpp`int hour = 14;
if (hour < 12) {
    std::cout << "Good morning\n";
} else if (hour < 18) {
    std::cout << "Good afternoon\n";
} else {
    std::cout << "Good evening\n";
}`),
  sandboxSnippets: [
    snippet('Below, at or above', program(cpp`int n = 0;
if (n < 0) {
    std::cout << "negative\n";
} else if (n > 0) {
    std::cout << "positive\n";
} else {
    std::cout << "zero\n";
}`)),
    snippet('Two separate ifs', program(cpp`int n = 12;
if (n > 5) {
    std::cout << "more than 5\n";
}
if (n > 10) {
    std::cout << "more than 10\n";
}`)),
    snippet('Text choices', programWith(['string'], cpp`std::string size = "large";
int price = 2;
if (size == "medium") {
    price = 3;
} else if (size == "large") {
    price = 4;
}
std::cout << price << "\n";`)),
  ],
  readMore: CPPREF('language/if', 'cppreference: if statement'),
  challenges: [
    inMain('easy', 'Minus, zero or plus', {
      prompt: 'Read a number and show `negative`, `zero` or `positive`.',
      given: cpp`int n = 0;
std::cin >> n;`,
      add: cpp`if (n < 0) {
    std::cout << "negative\n";
} else if (n == 0) {
    std::cout << "zero\n";
} else {
    std::cout << "positive\n";
}`,
      hint: 'First `n < 0`, then `n == 0`, and `else` for the rest.',
      input: '-8\n',
      shows: 'negative',
      again: [{ input: '0\n', shows: 'zero' }, { input: '3\n', shows: 'positive' }],
    }),
    inMain('easy', 'Traffic light', {
      prompt: 'Show `Stop` for `red`, `Wait` for `yellow` and `Go` for `green`.',
      headers: ['string'],
      given: cpp`std::string light;
std::cin >> light;`,
      add: cpp`if (light == "red") {
    std::cout << "Stop\n";
} else if (light == "yellow") {
    std::cout << "Wait\n";
} else {
    std::cout << "Go\n";
}`,
      hint: 'Compare `light` with each of the texts.',
      input: 'yellow\n',
      shows: 'Wait',
      again: [{ input: 'red\n', shows: 'Stop' }, { input: 'green\n', shows: 'Go' }],
    }),
    inMain('easy', 'What to wear', {
      prompt: 'Below 5 degrees show `coat`, below 18 `jumper`, and otherwise `T-shirt`.',
      given: cpp`int degrees = 0;
std::cin >> degrees;`,
      add: cpp`if (degrees < 5) {
    std::cout << "coat\n";
} else if (degrees < 18) {
    std::cout << "jumper\n";
} else {
    std::cout << "T-shirt\n";
}`,
      hint: 'Begin with the coldest case.',
      input: '12\n',
      shows: 'jumper',
      again: [{ input: '4\n', shows: 'coat' }, { input: '18\n', shows: 'T-shirt' }],
    }),
    inMain('medium', 'The wrong order', {
      prompt: 'Everybody who passes gets a `C` here, even with 95 points. Put the conditions in the right order: from 90 `A`, from 70 `B`, from 50 `C`, otherwise `D`.',
      starter: cpp`int points = 95;
if (points >= 50) {
    std::cout << "C\n";
} else if (points >= 70) {
    std::cout << "B\n";
} else if (points >= 90) {
    std::cout << "A\n";
} else {
    std::cout << "D\n";
}`,
      answer: cpp`int points = 95;
if (points >= 90) {
    std::cout << "A\n";
} else if (points >= 70) {
    std::cout << "B\n";
} else if (points >= 50) {
    std::cout << "C\n";
} else {
    std::cout << "D\n";
}`,
      hint: 'The first true condition wins, so begin with the highest number.',
      shows: 'A',
      again: [{ swap: [['points = 95', 'points = 70']], shows: 'B' }, { swap: [['points = 95', 'points = 55']], shows: 'C' }, { swap: [['points = 95', 'points = 10']], shows: 'D' }],
    }),
    inMain('medium', 'Postage', {
      prompt: 'Read the weight in grams. Up to 20 g a letter costs `0.95`, up to 100 g `1.60`, up to 500 g `2.75`. Heavier letters are a `parcel`.',
      add: cpp`int grams = 0;
std::cin >> grams;
if (grams <= 20) {
    std::cout << "0.95\n";
} else if (grams <= 100) {
    std::cout << "1.60\n";
} else if (grams <= 500) {
    std::cout << "2.75\n";
} else {
    std::cout << "parcel\n";
}`,
      hint: '"Up to" includes the number itself, so use `<=`.',
      input: '100\n',
      shows: '1.60',
      again: [{ input: '20\n', shows: '0.95' }, { input: '101\n', shows: '2.75' }, { input: '501\n', shows: 'parcel' }],
    }),
    inMain('medium', 'Warmer, colder', {
      prompt: 'The secret number is given. Read a guess and show `too low`, `too high` or `right`.',
      given: cpp`int secret = 37;
int guess = 0;
std::cin >> guess;`,
      add: cpp`if (guess < secret) {
    std::cout << "too low\n";
} else if (guess > secret) {
    std::cout << "too high\n";
} else {
    std::cout << "right\n";
}`,
      hint: 'Compare `guess` with `secret`. If it is neither smaller nor larger, it is right.',
      input: '50\n',
      shows: 'too high',
      again: [{ input: '36\n', shows: 'too low' }, { input: '37\n', shows: 'right' }],
    }),
    inMain('hard', 'The largest of three', {
      prompt: 'Read three numbers and show the largest one, with `if`. Keep the largest so far in a variable.',
      add: cpp`int a = 0, b = 0, c = 0;
std::cin >> a >> b >> c;
int largest = a;
if (b > largest) {
    largest = b;
}
if (c > largest) {
    largest = c;
}
std::cout << largest << "\n";`,
      hint: 'Start with `int largest = a;`. Then two **separate** `if`s: one for `b`, one for `c`.',
      input: '4 19 11\n',
      shows: '19',
      again: [{ input: '-5 -9 -2\n', shows: '-2' }, { input: '8 3 1\n', shows: '8' }],
    }),
    inMain('hard', 'Rock, paper, scissors', {
      prompt: 'Read two words: your choice and the other player\'s. Show `draw`, `win` or `lose`. Rock beats scissors, scissors beats paper, paper beats rock.',
      headers: ['string'],
      given: cpp`std::string you, other;
std::cin >> you >> other;`,
      add: cpp`if (you == other) {
    std::cout << "draw\n";
} else if (you == "rock" && other == "scissors") {
    std::cout << "win\n";
} else if (you == "scissors" && other == "paper") {
    std::cout << "win\n";
} else if (you == "paper" && other == "rock") {
    std::cout << "win\n";
} else {
    std::cout << "lose\n";
}`,
      hint: 'First the draw, then the three ways to win with `&&`. Everything else is a loss.',
      input: 'paper rock\n',
      shows: 'win',
      again: [{ input: 'rock rock\n', shows: 'draw' }, { input: 'rock paper\n', shows: 'lose' }, { input: 'scissors paper\n', shows: 'win' }],
    }),
    inMain('expert', 'Income tax', {
      prompt: 'Read an income. The first 10000 are free. From there to 30000 the tax is 20 percent of that part, and above 30000 it is 40 percent of that part. For `35000`, show `6000`.',
      add: cpp`int income = 0;
std::cin >> income;
double tax = 0;
if (income > 30000) {
    tax = 20000 * 0.2 + (income - 30000) * 0.4;
} else if (income > 10000) {
    tax = (income - 10000) * 0.2;
}
std::cout << tax << "\n";`,
      hint: 'Above 30000, the middle part is full: `20000 * 0.2`. To that comes `(income - 30000) * 0.4`.',
      input: '35000\n',
      shows: '6000',
      again: [{ input: '9000\n', shows: '0' }, { input: '15000\n', shows: '1000' }, { input: '30000\n', shows: '4000' }],
    }),
    inMain('expert', 'What kind of triangle?', {
      prompt: 'Read three side lengths. Show `not possible` if two sides together aren\'t longer than the third. Otherwise show `equilateral` (all equal), `isosceles` (two equal) or `scalene`.',
      add: cpp`int a = 0, b = 0, c = 0;
std::cin >> a >> b >> c;
if (a + b <= c || a + c <= b || b + c <= a) {
    std::cout << "not possible\n";
} else if (a == b && b == c) {
    std::cout << "equilateral\n";
} else if (a == b || b == c || a == c) {
    std::cout << "isosceles\n";
} else {
    std::cout << "scalene\n";
}`,
      hint: 'Check the impossible ones first, then "all equal", then "two equal". In that order, each condition stays short.',
      input: '5 5 8\n',
      shows: 'isosceles',
      again: [{ input: '1 2 3\n', shows: 'not possible' }, { input: '4 4 4\n', shows: 'equilateral' }, { input: '3 4 5\n', shows: 'scalene' }, { input: '9 2 2\n', shows: 'not possible' }],
      tests: [['Uses else if', matches('else\\s+if')]],
    }),
  ],
  questions: [
    mc('In an `if` / `else if` / `else` chain, how many blocks run?', ['Exactly one', 'All with a true condition', 'At least two', 'None or all'], 0, 'The first true condition wins.'),
    mc('What does this show?\n```\nint n = 20;\nif (n > 5) {\n    std::cout << "A";\n} else if (n > 10) {\n    std::cout << "B";\n}\n```', ['A', 'B', 'AB', 'Nothing'], 0, 'The first condition is already true, so the second isn\'t even looked at.', gives('A', cpp`int n = 20;
if (n > 5) {
    std::cout << "A";
} else if (n > 10) {
    std::cout << "B";
}`)),
    mc('And with two separate `if`s, `n > 5` showing A and `n > 10` showing B, for `n = 20`?', ['AB', 'A', 'B', 'Nothing'], 0, 'Separate `if`s are all checked.', gives('AB', cpp`int n = 20;
if (n > 5) {
    std::cout << "A";
}
if (n > 10) {
    std::cout << "B";
}`)),
    mc('What is the last `else` for?', ['Everything that no condition caught', 'Errors', 'The most common case only', 'It repeats the first block'], 0, 'It may also be left out.'),
    mc('Marks: from 90 A, from 70 B. Which condition should come first?', ['points >= 90', 'points >= 70', 'The order doesn\'t matter', 'points < 70'], 0, 'Otherwise 95 points would already count as a B.'),
    mc('In `if (t < 5) ... else if (t < 18) ...`, which values reach the second block?', ['5 to 17', '0 to 18', 'All below 18', '5 to 18'], 0, 'Those below 5 are already taken.'),
    mc('What happens if no condition is true and there is no `else`?', ['Nothing, the program goes on after the chain', 'The last block runs', 'An error', 'The program stops'], 0, 'The whole chain is just skipped.'),
    mc('How many `else if` parts may a chain have?', ['As many as you like', 'One', 'Two', 'Ten'], 0, 'For many fixed values, `switch` is often shorter. It comes soon.'),
    qShort('How many blocks can run in three separate `if`s, at most?', '3', 'Each is checked on its own.'),
  ],
})
