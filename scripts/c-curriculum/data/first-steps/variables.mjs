// First steps: Variables. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'variables',
  title: 'Variables',
  paragraphs: [
    'A **variable** is a named place in the computer\'s memory that holds a value. In C you say what kind of value it is when you make it. `int` is a whole number (short for integer).',
    example(c`int age = 12;
printf("%d\n", age);`),
    'Read `int age = 12;` as "make an int called age and put 12 in it". The type, `int`, is only written once, when the variable is made. After that you use just the name.',
    'A variable can change. `=` means "put this value in", not "is equal to". The right side is worked out first, so `score = score + 10` takes the old value, adds 10 and stores the result.',
    example(c`int score = 50;
score = score + 10;
printf("%d\n", score);`),
    'Give a variable a value before you use it. C doesn\'t start it at 0 for you: without a value it holds whatever was left in that place in memory. CodeQuest shows an error when it notices this.',
    'Names can have letters, digits and `_`, but can\'t start with a digit or be a word C already uses, such as `int` or `return`. `Total` and `total` are two different names. Most C code writes longer names as `max_speed`.',
    'You can make several at once: `int width = 8, height = 5;`. Put `const` in front for a value that must never change: the compiler then stops you from changing it by accident.',
    example(c`const int days = 7;
int weeks = 3;
printf("%d weeks are %d days\n", weeks, weeks * days);`),
  ],
  sandboxCode: program(c`int score = 50;
printf("%d\n", score);
score = score + 10;
printf("%d\n", score);`),
  sandboxSnippets: [
    snippet('Make and show', program(c`int apples = 4;
printf("I have %d apples\n", apples);`)),
    snippet('Change it', program(c`int lives = 3;
lives = lives - 1;
printf("%d lives left\n", lives);`)),
    snippet('Several at once', program(c`int width = 8, height = 5;
printf("%d by %d\n", width, height);`)),
    snippet('A const can\'t change', program(c`// Shows an error: days is const.
const int days = 7;
days = 8;
printf("%d\n", days);`)),
  ],
  readMore: CPPREF('language/declarations', 'cppreference: declarations'),
  challenges: [
    inMain('easy', 'Your first variable', {
      prompt: 'Make an `int` called `year` with the value `2026`, then show it.',
      hint: '`int year = 2026;` and then `printf("%d\\n", year);`',
      add: c`int year = 2026;
printf("%d\n", year);`,
      shows: '2026',
      tests: [['Makes the int year', matches('\\bint\\s+year\\b')], ['Shows the variable', matches('printf\\s*\\([^;]*\\byear\\b')]],
      typedOk: true,
    }),
    inMain('easy', 'Show it in a sentence', {
      prompt: 'Use the variable to show `There are 24 seats.`',
      given: c`int seats = 24;`,
      add: c`printf("There are %d seats.\n", seats);`,
      hint: 'Put `%d` where the number goes, and `seats` after the format.',
      shows: 'There are 24 seats.',
      again: { swap: [['seats = 24', 'seats = 60']], shows: 'There are 60 seats.' },
    }),
    inMain('easy', 'Change the value', {
      prompt: 'After the first line is shown, put `8` in `level` and show it again, so the output is `7` and then `8`.',
      given: c`int level = 7;
printf("%d\n", level);`,
      add: c`level = 8;
printf("%d\n", level);`,
      hint: 'Write `level = 8;` without `int`: the variable already exists.',
      shows: '7\n8',
      tests: [['Puts 8 in level', matches('\\blevel\\s*(?:=\\s*(?:8|level\\s*\\+\\s*1)|\\+=\\s*1|\\+\\+)')]],
      typedOk: true,
    }),
    inMain('medium', 'Add to the score', {
      prompt: 'The player wins `bonus` points. Add them to `score`, then show the new score.',
      given: c`int score = 120;
int bonus = 30;`,
      add: c`score = score + bonus;
printf("%d\n", score);`,
      hint: 'The new value is the old one plus the bonus: `score = score + bonus;`',
      shows: '150',
      again: { swap: [['score = 120', 'score = 5'], ['bonus = 30', 'bonus = 2']], shows: '7' },
    }),
    inMain('medium', 'Copy a value', {
      prompt: 'Make an `int` called `backup` with the value of `points`. Then put `0` in `points`. Show `points` and `backup` on one line, with a space between.',
      given: c`int points = 88;`,
      add: c`int backup = points;
points = 0;
printf("%d %d\n", points, backup);`,
      hint: '`int backup = points;` copies the value. Changing `points` later doesn\'t change the copy.',
      shows: '0 88',
      again: { swap: [['points = 88', 'points = 13']], shows: '0 13' },
    }),
    inMain('medium', 'No value yet', {
      prompt: 'This doesn\'t compile, because `total` is used before it has a value. Start it at 0, so the program shows `25`.',
      starter: c`int total;
total = total + 25;
printf("%d\n", total);`,
      answer: c`int total = 0;
total = total + 25;
printf("%d\n", total);`,
      hint: 'Change the first line to `int total = 0;`',
      shows: '25',
      again: { swap: [['total + 25', 'total + 40']], shows: '40' },
    }),
    inMain('hard', 'Swap two values', {
      prompt: 'Swap the values of `left` and `right`, using a third variable. Then show both, `left` first, with a space between.',
      given: c`int left = 3;
int right = 9;`,
      add: c`int kept = left;
left = right;
right = kept;
printf("%d %d\n", left, right);`,
      hint: 'Keep the first value safe: `int kept = left;`. Then `left = right;` and `right = kept;`.',
      shows: '9 3',
      again: { swap: [['left = 3', 'left = 40'], ['right = 9', 'right = 7']], shows: '7 40' },
      tests: [['Changes left', matches('\\bleft\\s*=\\s*[^=;]+;[\\s\\S]*\\bleft\\s*=')]],
    }),
    inMain('hard', 'One line, three variables', {
      prompt: 'Show the date as `2026-03-09`: the month and the day always take two places, with a zero in front if needed.',
      given: c`int year = 2026, month = 3, day = 9;`,
      add: c`printf("%d-%02d-%02d\n", year, month, day);`,
      hint: '`%02d` fills up to two places with a zero.',
      shows: '2026-03-09',
      again: { swap: [['month = 3', 'month = 11'], ['day = 9', 'day = 5']], shows: '2026-11-05' },
    }),
    inMain('expert', 'Keep the const', {
      prompt: 'The price must not change, so `price` has to stay `const`. Fix the program so it still shows `Price: 40` and then `Sale: 30`, by keeping the sale price in a new variable called `sale`.',
      starter: c`const int price = 40;
printf("Price: %d\n", price);
price = price - 10;
printf("Sale: %d\n", price);`,
      answer: c`const int price = 40;
printf("Price: %d\n", price);
int sale = price - 10;
printf("Sale: %d\n", sale);`,
      hint: 'Make the third line `int sale = price - 10;`, then show `sale`.',
      shows: 'Price: 40\nSale: 30',
      again: { swap: [['price = 40', 'price = 25']], shows: 'Price: 25\nSale: 15' },
      tests: [['price is still const', uses('const int price')], ['Makes sale', matches('\\bint\\s+sale\\b')]],
    }),
    inMain('expert', 'Pass it round', {
      prompt: 'Move the values one place on: `a` gets the old value of `c`, `b` gets the old `a`, and `c` gets the old `b`. Then show all three with spaces between.',
      given: c`int a = 1, b = 2, c = 3;`,
      add: c`int kept = c;
c = b;
b = a;
a = kept;
printf("%d %d %d\n", a, b, c);`,
      hint: 'Keep `c` in another variable, then work backwards: `c = b;`, `b = a;`, and last `a` gets the value you kept.',
      shows: '3 1 2',
      again: { swap: [['a = 1, b = 2, c = 3', 'a = 10, b = 20, c = 30']], shows: '30 10 20' },
    }),
  ],
  questions: [
    mc('What does `int age = 12;` do?', ['Makes a whole-number variable called age with the value 12', 'Checks if age is 12', 'Shows 12', 'Makes a text called age'], 0,
      '`int` is the type, `age` the name and 12 the first value.'),
    mc('After `int x = 5;` and `x = x + 2;`, what is `x`?', ['7', '5', '2', '52'], 0,
      'The right side is worked out with the old value: 5 + 2.', gives('7', c`int x = 5;
x = x + 2;
printf("%d\n", x);`)),
    mc('After `int a = 4;`, `int b = a;` and `a = 9;`, what is `b`?', ['4', '9', '0', '13'], 0,
      '`b` got a copy of the value. Changing `a` later doesn\'t change it.', gives('4', c`int a = 4;
int b = a;
a = 9;
printf("%d\n", b);`)),
    mc('Which name is allowed?', ['max_speed', '2nd_player', 'return', 'top score'], 0,
      'A name can\'t start with a digit, be a C word, or have a space in it.', gives('1', c`int max_speed = 1;
printf("%d\n", max_speed);`)),
    mc('What is in `total` right after `int total;`?', ['No value you can count on', 'Always 0', 'Always 1', 'The text "total"'], 0,
      'C doesn\'t set it for you, so give it a value yourself.', fails('uninitialized', c`int total;
printf("%d\n", total);`)),
    mc('What happens when you change a `const int`?', ['The program doesn\'t compile', 'It changes as usual', 'It goes back to 0', 'It becomes text'], 0,
      'That is what `const` is for: the compiler stops you.', fails('const-qualified', c`const int days = 7;
days = 8;`)),
    mc('What is wrong with `int n = 1; int n = 2;`?', ['n is made twice', 'n needs a longer name', '2 is not an int', 'Nothing'], 0,
      'The type is written only once. To change it, write `n = 2;`.', fails('redefinition', c`int n = 1; int n = 2;`)),
    mc('What does `=` mean in C?', ['Put the value on the right into the variable on the left', 'Both sides are equal', 'Compare the two sides', 'Show the value'], 0,
      'It stores a value. Comparing is written `==`, as you will see later.'),
    qShort('What is the type for a whole number called?', 'int', 'Short for integer.'),
  ],
})
