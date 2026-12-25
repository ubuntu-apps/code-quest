// First steps: Variables. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'variables',
  title: 'Variables',
  paragraphs: [
    'A **variable** is a named place in memory that holds a value. In C++ you say what kind of value it is when you make it. `int` is a whole number (short for integer).',
    example(cpp`int age = 12;
std::cout << "Age: " << age << "\n";`),
    'The type is written only once, when the variable is made. After that, use just the name, without quotes.',
    'A variable can change. `=` means "put this value in". The right side is worked out first, so `score = score + 10` takes the old value, adds 10 and stores the result.',
    example(cpp`int score = 50;
score = score + 10;
std::cout << score << "\n";`),
    'Give every variable a value right away. C++ doesn\'t start it at 0 for you, and CodeQuest shows an error when a variable is used without a value.',
    'Names can have letters, digits and `_`, but can\'t start with a digit or be a word that C++ already uses, such as `int` or `return`. `Total` and `total` are two different names.',
    'Put `const` in front for a value that never changes. The compiler then stops you from changing it by accident, and readers know they can count on it.',
    example(cpp`const int days = 7;
int weeks = 3;
std::cout << weeks << " weeks are " << weeks * days << " days\n";`),
    'You will also see the first value in curly brackets: `int age{12};`. It means the same here.',
  ],
  sandboxCode: program(cpp`int score = 50;
std::cout << score << "\n";
score = score + 10;
std::cout << score << "\n";`),
  sandboxSnippets: [
    snippet('Make and show', program(cpp`int apples = 4;
std::cout << "I have " << apples << " apples\n";`)),
    snippet('Several at once', program(cpp`int width = 8, height = 5;
std::cout << width << " by " << height << "\n";`)),
    snippet('Name or text', program(cpp`int lives = 3;
std::cout << "lives" << "\n";
std::cout << lives << "\n";`)),
    snippet('A const can\'t change', program(cpp`// Shows an error: days is const.
const int days = 7;
days = 8;
std::cout << days << "\n";`)),
  ],
  readMore: CPPREF('language/declarations', 'cppreference: declarations'),
  challenges: [
    inMain('easy', 'Your first variable', {
      prompt: 'Make an `int` called `year` with the value `2026`, then show the variable.',
      add: cpp`int year = 2026;
std::cout << year << "\n";`,
      hint: '`int year = 2026;` and then `std::cout << year << "\\n";`',
      shows: '2026',
      tests: [['Makes the int year', matches('\\bint\\s+year\\b')], ['Shows the variable', matches('cout\\s*<<[^;]*\\byear\\b')]],
      typedOk: true,
    }),
    inMain('easy', 'Show it in a sentence', {
      prompt: 'Use the variable to show `There are 24 seats.`',
      given: cpp`int seats = 24;`,
      add: cpp`std::cout << "There are " << seats << " seats.\n";`,
      hint: 'Chain a text, `seats` and another text.',
      shows: 'There are 24 seats.',
      again: { swap: [['seats = 24', 'seats = 60']], shows: 'There are 60 seats.' },
    }),
    inMain('easy', 'Win some points', {
      prompt: 'The player wins `bonus` points. Add them to `score`, then show the new score.',
      given: cpp`int score = 120;
int bonus = 30;`,
      add: cpp`score = score + bonus;
std::cout << score << "\n";`,
      hint: 'The new value is the old one plus the bonus: `score = score + bonus;`',
      shows: '150',
      again: { swap: [['score = 120', 'score = 5'], ['bonus = 30', 'bonus = 2']], shows: '7' },
    }),
    inMain('medium', 'Copy a value', {
      prompt: 'Make an `int` called `backup` with the value of `points`. Then put `0` in `points`. Show `points` and `backup` on one line, with a space between.',
      given: cpp`int points = 88;`,
      add: cpp`int backup = points;
points = 0;
std::cout << points << " " << backup << "\n";`,
      hint: '`int backup = points;` copies the value. Changing `points` later doesn\'t change the copy.',
      shows: '0 88',
      again: { swap: [['points = 88', 'points = 13']], shows: '0 13' },
    }),
    inMain('medium', 'No value yet', {
      prompt: 'This doesn\'t compile, because `total` is used before it has a value. Start it at 0, so that the program shows `25`.',
      starter: cpp`int total;
total = total + 25;
std::cout << total << "\n";`,
      answer: cpp`int total = 0;
total = total + 25;
std::cout << total << "\n";`,
      hint: 'Change the first line to `int total = 0;`',
      shows: '25',
      again: { swap: [['total + 25', 'total + 40']], shows: '40' },
    }),
    inMain('medium', 'Before and after', {
      prompt: 'Two people get off the bus and five get on. Change `people` in two steps and show it after each one:\n\n```text\nOff: 28\nOn: 33\n```',
      given: cpp`int people = 30;`,
      add: cpp`people = people - 2;
std::cout << "Off: " << people << "\n";
people = people + 5;
std::cout << "On: " << people << "\n";`,
      hint: 'First `people = people - 2;`, then show it. Do the same with `+ 5`.',
      shows: 'Off: 28\nOn: 33',
      again: { swap: [['people = 30', 'people = 12']], shows: 'Off: 10\nOn: 15' },
    }),
    inMain('hard', 'Swap two values', {
      prompt: 'Swap the values of `left` and `right`, using a third variable. Then show both, `left` first, with a space between.',
      given: cpp`int left = 3;
int right = 9;`,
      add: cpp`int kept = left;
left = right;
right = kept;
std::cout << left << " " << right << "\n";`,
      hint: 'Keep the first value safe: `int kept = left;`. Then `left = right;` and `right = kept;`.',
      shows: '9 3',
      again: { swap: [['left = 3', 'left = 40'], ['right = 9', 'right = 7']], shows: '7 40' },
      tests: [['Changes left', matches('\\bleft\\s*=\\s*[^=;]+;[\\s\\S]*\\bleft\\s*=')]],
    }),
    inMain('hard', 'Three names, one mistake each', {
      prompt: 'None of these names is allowed or spelled right. Name the variables `max_speed`, `second` and `total`, so that the program shows their sum.',
      starter: cpp`int max speed = 90;
int 2nd = 5;
int total = max_speed + second;
std::cout << Total << "\n";`,
      answer: cpp`int max_speed = 90;
int second = 5;
int total = max_speed + second;
std::cout << total << "\n";`,
      hint: 'No spaces, no digit at the start, and the same small and capital letters everywhere.',
      shows: '95',
      again: { swap: [['= 90', '= 50'], ['= 5;', '= 7;']], shows: '57' },
    }),
    inMain('expert', 'Keep the const', {
      prompt: 'The price must not change, so `price` has to stay `const`. Repair the program so that it still shows `Price: 40` and then `Sale: 30`, by keeping the sale price in a new variable called `sale`.',
      starter: cpp`const int price = 40;
std::cout << "Price: " << price << "\n";
price = price - 10;
std::cout << "Sale: " << price << "\n";`,
      answer: cpp`const int price = 40;
std::cout << "Price: " << price << "\n";
int sale = price - 10;
std::cout << "Sale: " << sale << "\n";`,
      hint: 'Make the third line `int sale = price - 10;`, then show `sale`.',
      shows: 'Price: 40\nSale: 30',
      again: { swap: [['price = 40', 'price = 25']], shows: 'Price: 25\nSale: 15' },
      tests: [['price is still const', uses('const int price')], ['Makes sale', matches('\\bint\\s+sale\\b')]],
    }),
    inMain('expert', 'Pass it round', {
      prompt: 'Move the values one place on: `a` gets the old value of `c`, `b` gets the old `a`, and `c` gets the old `b`. Then show all three with spaces between.',
      given: cpp`int a = 1, b = 2, c = 3;`,
      add: cpp`int kept = c;
c = b;
b = a;
a = kept;
std::cout << a << " " << b << " " << c << "\n";`,
      hint: 'Keep `c` in another variable, then work backwards: `c = b;`, `b = a;`, and last `a` gets the value you kept.',
      shows: '3 1 2',
      again: { swap: [['a = 1, b = 2, c = 3', 'a = 10, b = 20, c = 30']], shows: '30 10 20' },
    }),
  ],
  questions: [
    mc('What does `int age = 12;` do?', ['It makes a whole-number variable called age with the value 12', 'It checks if age is 12', 'It shows 12', 'It makes a text called age'], 0, '`int` is the type, `age` the name and 12 the first value.'),
    mc('After `int x = 5;` and `x = x + 2;`, what is `x`?', ['7', '5', '2', '52'], 0, 'The right side is worked out with the old value: 5 + 2.', gives('7', cpp`int x = 5;
x = x + 2;
std::cout << x;`)),
    mc('After `int a = 4;`, `int b = a;` and `a = 9;`, what is `b`?', ['4', '9', '0', '13'], 0, '`b` got a copy of the value. Changing `a` later doesn\'t change it.', gives('4', cpp`int a = 4;
int b = a;
a = 9;
std::cout << b;`)),
    mc('Which name is allowed?', ['max_speed', '2nd_player', 'return', 'top score'], 0, 'A name can\'t start with a digit, be a C++ word, or have a space in it.', gives('1', cpp`int max_speed = 1;
std::cout << max_speed;`)),
    mc('What is in `total` right after `int total;`?', ['No value you can count on', 'Always 0', 'Always 1', 'The text "total"'], 0, 'C++ doesn\'t set it for you, so give it a value yourself.', fails('uninitialized', cpp`int total;
std::cout << total;`)),
    mc('What happens when you change a `const int`?', ['The program doesn\'t compile', 'It changes as usual', 'It goes back to 0', 'It becomes text'], 0, 'That is what `const` is for: the compiler stops you.', fails('const-qualified', cpp`const int days = 7;
days = 8;`)),
    mc('What does this show?\n```\nint n = 6;\nstd::cout << "n";\n```', ['n', '6', 'n = 6', 'An error'], 0, 'In quotes it is a text, not the variable.', gives('n', cpp`int n = 6;
std::cout << "n";`)),
    mc('What is wrong with `int n = 1; int n = 2;`?', ['n is made twice', 'n needs a longer name', '2 is not an int', 'Nothing'], 0, 'The type is written only once. To change it, write `n = 2;`.', fails('redefinition', cpp`int n = 1; int n = 2;`)),
    qShort('Which word makes a variable that can never change?', 'const', 'Short for constant.'),
  ],
})
