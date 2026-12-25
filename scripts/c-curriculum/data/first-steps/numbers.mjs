// First steps: Whole-number arithmetic. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, avoids, c, example, fails, gives, inMain, makeTopic, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'numbers',
  title: 'Whole-number arithmetic',
  paragraphs: [
    'C has the usual operators: `+` add, `-` subtract, `*` multiply and `/` divide. A fifth one, `%`, gives the **remainder** after dividing.',
    example(c`printf("%d %d %d\n", 7 + 2, 7 - 2, 7 * 2);
printf("%d %d\n", 7 / 2, 7 % 2);`),
    'Look at `7 / 2`: it gives `3`, not 3.5. When both sides are whole numbers, C drops everything after the point. It doesn\'t round: `99 / 100` is `0`. The next stage shows how to get decimals.',
    '`/` and `%` work well together. 135 minutes are `135 / 60` whole hours, and `135 % 60` minutes are left over. `n % 2` is 0 for even numbers and 1 for odd ones (for numbers from 0 up).',
    '`*`, `/` and `%` are worked out before `+` and `-`. Round brackets change the order: `2 + 3 * 4` is 14, but `(2 + 3) * 4` is 20.',
    'There are shortcuts for changing a variable: `score += 5;` means `score = score + 5;`, and `-=`, `*=`, `/=` and `%=` work the same way. `count++;` adds 1 and `count--;` takes 1 away.',
    example(c`int score = 10;
score += 5;
score *= 2;
score--;
printf("%d\n", score);`),
    'Dividing a whole number by zero isn\'t possible. CodeQuest stops the program and names the line. C has no operator for powers: write `side * side`.',
  ],
  sandboxCode: program(c`printf("%d %d\n", 7 / 2, 7 % 2);
printf("%d %d\n", 2 + 3 * 4, (2 + 3) * 4);
int minutes = 135;
printf("%d h %d min\n", minutes / 60, minutes % 60);`),
  sandboxSnippets: [
    snippet('Divide and remainder', program(c`printf("%d\n", 17 / 5);
printf("%d\n", 17 % 5);`)),
    snippet('Order', program(c`printf("%d\n", 10 + 20 / 2);
printf("%d\n", (10 + 20) / 2);`)),
    snippet('Shortcuts', program(c`int lives = 3;
lives -= 2;
lives++;
printf("%d\n", lives);`)),
    snippet('Divide by zero', program(c`// Shows an error: people is 0.
int slices = 8, people = 0;
printf("%d\n", slices / people);`)),
  ],
  readMore: CPPREF('language/operator_arithmetic', 'cppreference: arithmetic operators'),
  challenges: [
    inMain('easy', 'Area of a rectangle', {
      prompt: 'Show the area of the rectangle: its width times its height.',
      given: c`int width = 8;
int height = 5;`,
      add: c`printf("%d\n", width * height);`,
      hint: 'The value for `%d` is `width * height`.',
      shows: '40',
      again: { swap: [['width = 8', 'width = 12'], ['height = 5', 'height = 3']], shows: '36' },
    }),
    inMain('easy', 'Change from a note', {
      prompt: 'You pay with `paid` and it costs `price`. Show the change you get back.',
      given: c`int paid = 50;
int price = 32;`,
      add: c`printf("%d\n", paid - price);`,
      hint: 'Take the price away from what you paid.',
      shows: '18',
      again: { swap: [['paid = 50', 'paid = 20'], ['price = 32', 'price = 7']], shows: '13' },
    }),
    inMain('easy', 'Full boxes', {
      prompt: 'A box holds 6 eggs. Show how many boxes you can fill completely.',
      given: c`int eggs = 45;`,
      add: c`printf("%d\n", eggs / 6);`,
      hint: 'Dividing whole numbers drops the part after the point, which is just what you need.',
      shows: '7',
      again: { swap: [['eggs = 45', 'eggs = 29']], shows: '4' },
    }),
    inMain('medium', 'Left over', {
      prompt: 'Show how many eggs are left over after filling boxes of 6.',
      given: c`int eggs = 45;`,
      add: c`printf("%d\n", eggs % 6);`,
      hint: 'The remainder operator is `%`: `eggs % 6`. (Outside a text, it is written once.)',
      shows: '3',
      again: { swap: [['eggs = 45', 'eggs = 29']], shows: '5' },
    }),
    inMain('medium', 'Hours and minutes', {
      prompt: 'Show the length of the film as `2 h 15 min`.',
      given: c`int minutes = 135;`,
      add: c`printf("%d h %d min\n", minutes / 60, minutes % 60);`,
      hint: 'The hours are `minutes / 60` and the rest is `minutes % 60`.',
      shows: '2 h 15 min',
      again: { swap: [['minutes = 135', 'minutes = 100']], shows: '1 h 40 min' },
    }),
    inMain('medium', 'Brackets first', {
      prompt: 'The average of `a` and `b` should be 15, but this shows 20. Add round brackets to fix it.',
      starter: c`int a = 10;
int b = 20;
printf("%d\n", a + b / 2);`,
      answer: c`int a = 10;
int b = 20;
printf("%d\n", (a + b) / 2);`,
      hint: 'Division comes before addition. Put brackets around `a + b`.',
      shows: '15',
      again: { swap: [['a = 10', 'a = 4'], ['b = 20', 'b = 8']], shows: '6' },
    }),
    inMain('hard', 'Level up', {
      prompt: 'Use the shortcuts: add 50 to `xp` with `+=`, double it with `*=`, and add 1 to `level` with `++`. Then show `xp` and `level` with a space between.',
      given: c`int xp = 100;
int level = 1;`,
      add: c`xp += 50;
xp *= 2;
level++;
printf("%d %d\n", xp, level);`,
      hint: '`xp += 50;`, `xp *= 2;` and `level++;`, each on its own line.',
      shows: '300 2',
      again: { swap: [['xp = 100', 'xp = 10'], ['level = 1', 'level = 6']], shows: '120 7' },
      tests: [['Uses +=', uses('+=')], ['Uses *=', uses('*=')], ['Uses ++', uses('++')]],
    }),
    inMain('hard', 'The last digit', {
      prompt: 'Show the last digit of `number`, then the number without its last digit, with a space between. For `4738` that is `8 473`.',
      given: c`int number = 4738;`,
      add: c`printf("%d %d\n", number % 10, number / 10);`,
      hint: 'Dividing by 10 moves every digit one place. The remainder is the digit that falls off.',
      shows: '8 473',
      again: { swap: [['number = 4738', 'number = 160']], shows: '0 16' },
    }),
    inMain('expert', 'Seconds to a clock', {
      prompt: 'Show a number of seconds as hours, minutes and seconds: `1:06:40` for 4000 seconds. Minutes and seconds always take two places.',
      given: c`int total = 4000;`,
      add: c`int hours = total / 3600;
int minutes = total % 3600 / 60;
int seconds = total % 60;
printf("%d:%02d:%02d\n", hours, minutes, seconds);`,
      hint: 'An hour has 3600 seconds. The minutes come from what is left after the hours: `total % 3600 / 60`.',
      shows: '1:06:40',
      again: { swap: [['total = 4000', 'total = 7384']], shows: '2:03:04' },
      tests: [['Doesn\'t type in the time', avoids('1:06')]],
    }),
    inMain('expert', 'Enough buses', {
      prompt: 'A bus takes 40 people. Show how many buses are needed so that everyone has a seat: 90 people need 3 buses, and 80 need exactly 2.',
      given: c`int people = 90;`,
      add: c`printf("%d\n", (people + 39) / 40);`,
      hint: 'Dividing rounds down. To round up, add 39 to the number of people before dividing by 40.',
      shows: '3',
      again: { swap: [['people = 90', 'people = 80']], shows: '2' },
    }),
  ],
  questions: [
    mc('What does `printf("%d\\n", 9 / 2);` show?', ['4', '4.5', '5', '1'], 0,
      'Both are whole numbers, so the part after the point is dropped.', gives('4', c`printf("%d\n", 9 / 2);`)),
    mc('What does `17 % 5` give?', ['2', '3', '3.4', '12'], 0,
      '17 is 3 times 5 with 2 left over.', gives('2', c`printf("%d\n", 17 % 5);`)),
    mc('What does `2 + 3 * 4` give?', ['14', '20', '24', '9'], 0,
      'Multiplication comes first: 12, plus 2.', gives('14', c`printf("%d\n", 2 + 3 * 4);`)),
    mc('What does `99 / 100` give in C?', ['0', '1', '0.99', '99'], 0,
      'C drops the part after the point; it doesn\'t round.', gives('0', c`printf("%d\n", 99 / 100);`)),
    mc('After `int x = 10;` and `x -= 3;`, what is `x`?', ['7', '13', '-3', '3'], 0,
      '`x -= 3` is short for `x = x - 3`.', gives('7', c`int x = 10;
x -= 3;
printf("%d\n", x);`)),
    mc('Which gives 0 for every even number `n`?', ['n % 2', 'n / 2', 'n * 2', 'n - 2'], 0,
      'An even number has nothing left over when divided by 2.', gives('0', c`printf("%d\n", 8 % 2);`)),
    mc('What happens when a program divides an int by zero?', ['CodeQuest stops it with an error', 'It gives 0', 'It gives infinity', 'It skips the line'], 0,
      'A whole number can\'t be divided by zero.', fails('divide', c`int zero = 0;
printf("%d\n", 5 / zero);`)),
    mc('What does `(10 + 20) / 4` give?', ['7', '7.5', '15', '8'], 0,
      '30 divided by 4 is 7.5, and C drops the .5.', gives('7', c`printf("%d\n", (10 + 20) / 4);`)),
    qShort('After `int n = 4;` and `n++;`, what is `n`?', '5', '`++` adds 1.', gives('5', c`int n = 4;
n++;
printf("%d\n", n);`)),
  ],
})
