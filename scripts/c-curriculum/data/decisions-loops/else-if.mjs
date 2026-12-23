// Decisions and loops: else if. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'else_if',
  title: 'else if: more than two paths',
  paragraphs: [
    'When there are more than two possibilities, put `else if` between `if` and `else`. You can use as many as you need.',
    example(c`int degrees = 18;
if (degrees < 10) {
    printf("Cold\n");
} else if (degrees < 20) {
    printf("Mild\n");
} else {
    printf("Warm\n");
}`),
    'C checks the conditions from top to bottom and runs the **first** part whose condition is true. The rest is skipped, even if another condition is true as well.',
    'That is why `degrees < 20` is enough for "from 10 up to 19": when C gets there, it already knows that `degrees` isn\'t below 10.',
    'The order matters. With grades, start with the highest limit: `if (points >= 90)`, then `else if (points >= 70)`, and so on. If you started with `points >= 50`, someone with 95 points would never get past it.',
    'The `else` at the end catches everything that is left. You may leave it out, and then possibly nothing runs.',
    'Separate `if`s are something else: each one is checked, so several can run. Use `else if` when only one answer can be right.',
    example(c`int n = 12;
if (n % 2 == 0) {
    printf("Divides by 2\n");
}
if (n % 3 == 0) {
    printf("Divides by 3\n");
}`),
  ],
  sandboxCode: program(c`int points = 74;
if (points >= 90) {
    printf("Excellent\n");
} else if (points >= 70) {
    printf("Good\n");
} else if (points >= 50) {
    printf("Passed\n");
} else {
    printf("Not yet\n");
}`),
  sandboxSnippets: [
    snippet('Three paths', program(c`// Type a number in the Input box
int n = 0;
scanf("%d", &n);
if (n > 0) {
    printf("positive\n");
} else if (n < 0) {
    printf("negative\n");
} else {
    printf("zero\n");
}`)),
    snippet('Wrong order', program(c`// 95 points should be Excellent. Why isn't it?
int points = 95;
if (points >= 50) {
    printf("Passed\n");
} else if (points >= 90) {
    printf("Excellent\n");
}`)),
    snippet('Separate ifs', program(c`int n = 12;
if (n % 2 == 0) {
    printf("Divides by 2\n");
}
if (n % 3 == 0) {
    printf("Divides by 3\n");
}`)),
    snippet('Set a value', program(c`int age = 70;
double price = 12;
if (age < 6) {
    price = 0;
} else if (age >= 65) {
    price = 8;
}
printf("%.2f\n", price);`)),
  ],
  readMore: CPPREF('language/if', 'cppreference: if'),
  challenges: [
    inMain('easy', 'Above, below or zero', {
      prompt: 'Show `positive`, `negative` or `zero`, depending on `n`.',
      given: c`int n = -4;`,
      add: c`if (n > 0) {
    printf("positive\n");
} else if (n < 0) {
    printf("negative\n");
} else {
    printf("zero\n");
}`,
      hint: 'Check `n > 0`, then `else if (n < 0)`. What is left is zero.',
      shows: 'negative',
      again: [{ swap: [['n = -4', 'n = 6']], shows: 'positive' }, { swap: [['n = -4', 'n = 0']], shows: 'zero' }],
    }),
    inMain('easy', 'Traffic light', {
      prompt: 'Show what to do for the letter in `light`: `Stop` for `R`, `Wait` for `Y` and `Go` for anything else.',
      given: c`char light = 'Y';`,
      add: c`if (light == 'R') {
    printf("Stop\n");
} else if (light == 'Y') {
    printf("Wait\n");
} else {
    printf("Go\n");
}`,
      hint: 'Compare with a character in single quotes: `light == \'R\'`.',
      shows: 'Wait',
      again: [{ swap: [["light = 'Y'", "light = 'R'"]], shows: 'Stop' }, { swap: [["light = 'Y'", "light = 'G'"]], shows: 'Go' }],
    }),
    inMain('easy', 'Ticket price', {
      prompt: 'Children under 6 pay 0, people under 18 pay 7, and everyone else pays 12. Show the price for `age`.',
      given: c`int age = 15;`,
      add: c`if (age < 6) {
    printf("0\n");
} else if (age < 18) {
    printf("7\n");
} else {
    printf("12\n");
}`,
      hint: 'Start with the youngest: `if (age < 6)`, then `else if (age < 18)`.',
      shows: '7',
      again: [{ swap: [['age = 15', 'age = 5']], shows: '0' }, { swap: [['age = 15', 'age = 18']], shows: '12' }],
    }),
    inMain('medium', 'Fix the order', {
      prompt: '95 points should give `Gold`, but this shows `Bronze`. Gold starts at 90, silver at 70 and bronze at 50. Put the conditions in the right order.',
      starter: c`int points = 95;
if (points >= 50) {
    printf("Bronze\n");
} else if (points >= 70) {
    printf("Silver\n");
} else if (points >= 90) {
    printf("Gold\n");
} else {
    printf("No medal\n");
}`,
      answer: c`int points = 95;
if (points >= 90) {
    printf("Gold\n");
} else if (points >= 70) {
    printf("Silver\n");
} else if (points >= 50) {
    printf("Bronze\n");
} else {
    printf("No medal\n");
}`,
      hint: 'The first true condition wins, so start with the highest limit.',
      shows: 'Gold',
      again: [
        { swap: [['points = 95', 'points = 70']], shows: 'Silver' },
        { swap: [['points = 95', 'points = 69']], shows: 'Bronze' },
        { swap: [['points = 95', 'points = 10']], shows: 'No medal' },
      ],
    }),
    inMain('medium', 'Compare two numbers', {
      prompt: 'Read two whole numbers. Show `first`, `second` or `equal`, depending on which is larger. The input is `8 8`.',
      given: c`int a = 0, b = 0;
scanf("%d %d", &a, &b);`,
      add: c`if (a > b) {
    printf("first\n");
} else if (b > a) {
    printf("second\n");
} else {
    printf("equal\n");
}`,
      hint: 'Two conditions are enough: when neither is larger, they are equal.',
      input: '8 8\n',
      shows: 'equal',
      again: [{ input: '9 2\n', shows: 'first' }, { input: '-5 1\n', shows: 'second' }],
    }),
    inMain('medium', 'Part of the day', {
      prompt: 'Show `Night` before 6, `Morning` before 12, `Afternoon` before 18 and `Evening` after that.',
      given: c`int hour = 14;`,
      add: c`if (hour < 6) {
    printf("Night\n");
} else if (hour < 12) {
    printf("Morning\n");
} else if (hour < 18) {
    printf("Afternoon\n");
} else {
    printf("Evening\n");
}`,
      hint: 'Go up through the day: `hour < 6`, `hour < 12`, `hour < 18`.',
      shows: 'Afternoon',
      again: [
        { swap: [['hour = 14', 'hour = 6']], shows: 'Morning' },
        { swap: [['hour = 14', 'hour = 18']], shows: 'Evening' },
        { swap: [['hour = 14', 'hour = 0']], shows: 'Night' },
      ],
    }),
    inMain('hard', 'Postage', {
      prompt: 'Letters up to 20 grams cost 1.10, up to 100 grams 1.90, and up to 500 grams 3.50. Show the price with 2 decimals, or `Too heavy`.',
      given: c`int grams = 100;`,
      add: c`if (grams <= 20) {
    printf("1.10\n");
} else if (grams <= 100) {
    printf("1.90\n");
} else if (grams <= 500) {
    printf("3.50\n");
} else {
    printf("Too heavy\n");
}`,
      hint: 'Up to and including is `<=`.',
      shows: '1.90',
      again: [
        { swap: [['grams = 100', 'grams = 20']], shows: '1.10' },
        { swap: [['grams = 100', 'grams = 101']], shows: '3.50' },
        { swap: [['grams = 100', 'grams = 501']], shows: 'Too heavy' },
      ],
    }),
    inMain('hard', 'What kind of character?', {
      prompt: 'Read one character. Show `capital`, `small`, `digit` or `other`. The input is `q`.',
      given: c`char key = '?';
scanf(" %c", &key);`,
      add: c`if (key >= 'A' && key <= 'Z') {
    printf("capital\n");
} else if (key >= 'a' && key <= 'z') {
    printf("small\n");
} else if (key >= '0' && key <= '9') {
    printf("digit\n");
} else {
    printf("other\n");
}`,
      hint: 'The letters have codes in order: `key >= \'A\' && key <= \'Z\'` is a capital.',
      input: 'q\n',
      shows: 'small',
      again: [{ input: 'Q\n', shows: 'capital' }, { input: '5\n', shows: 'digit' }, { input: '!\n', shows: 'other' }],
    }),
    inMain('expert', 'Tax in steps', {
      prompt: 'The first 1000 of an income is free of tax. From 1000 to 3000 you pay 20 percent of the part above 1000. Above 3000 you pay 400 plus 40 percent of the part above 3000. Show the tax with 2 decimals.',
      given: c`double income = 3500;`,
      add: c`double tax = 0;
if (income > 3000) {
    tax = 400 + (income - 3000) * 0.4;
} else if (income > 1000) {
    tax = (income - 1000) * 0.2;
}
printf("%.2f\n", tax);`,
      hint: 'Start `tax` at 0. Check `income > 3000` first, then `income > 1000`.',
      shows: '600.00',
      again: [{ swap: [['income = 3500', 'income = 2000']], shows: '200.00' }, { swap: [['income = 3500', 'income = 800']], shows: '0.00' }],
    }),
    inMain('expert', 'Days in a month', {
      prompt: 'Show how many days `month` has in a year that isn\'t a leap year. April (4), June (6), September (9) and November (11) have 30, and February (2) has 28.',
      given: c`int month = 9;`,
      add: c`if (month == 2) {
    printf("28\n");
} else if (month == 4 || month == 6 || month == 9 || month == 11) {
    printf("30\n");
} else {
    printf("31\n");
}`,
      hint: 'Join the four short months with `||`: `month == 4 || month == 6 || …`',
      shows: '30',
      again: [{ swap: [['month = 9', 'month = 2']], shows: '28' }, { swap: [['month = 9', 'month = 12']], shows: '31' }],
      tests: [['Uses else if', matches('else\\s+if')]],
    }),
  ],
  questions: [
    mc('Two conditions in an `if` / `else if` chain are true. Which part runs?', ['The first one', 'Both', 'The last one', 'Neither'], 0,
      'C stops at the first condition that is true.'),
    mc('What does this show when `n` is 7?\n\n```\nif (n < 5) {\n    printf("A\\n");\n} else if (n < 10) {\n    printf("B\\n");\n} else {\n    printf("C\\n");\n}\n```', ['B', 'A', 'C', 'B and C'], 0,
      '7 isn\'t below 5, but it is below 10.', gives('B', c`int n = 7;
if (n < 5) {
    printf("A\n");
} else if (n < 10) {
    printf("B\n");
} else {
    printf("C\n");
}`)),
    mc('What does the last `else` do in a chain?', ['It runs when no condition was true', 'It always runs', 'It repeats the chain', 'It ends the program'], 0,
      'It catches everything that is left.'),
    mc('A chain checks `points >= 50` first and `points >= 90` second. What happens with 95?', ['The first part runs', 'The second part runs', 'Both run', 'Nothing runs'], 0,
      '95 is also at least 50, so the second condition is never reached.'),
    mc('What do two separate `if`s do when both conditions are true?', ['Both parts run', 'Only the first runs', 'Only the second runs', 'It is an error'], 0,
      'Each `if` is checked by itself.', gives('AB', c`int n = 6;
if (n % 2 == 0) { printf("A"); }
if (n % 3 == 0) { printf("B"); }`)),
    mc('Is the `else` at the end needed?', ['No, then possibly nothing runs', 'Yes, always', 'Only with numbers', 'Only after two conditions'], 0,
      'Leave it out when there is nothing to do in the other cases.'),
    mc('In a chain, `else if (age < 18)` comes after `if (age < 6)`. For which ages does it run?', ['6 to 17', '0 to 17', '6 to 18', '18 and up'], 0,
      'Ages below 6 were already taken by the first part.'),
    mc('Which condition means "20 or less"?', ['n <= 20', 'n < 20', 'n >= 20', 'n == 20'], 0,
      '`<=` includes 20 itself.', gives('1', c`int n = 20;
printf("%d\n", n <= 20);`)),
    qShort('Which two words add another condition to an `if`? Type them with a space between.', 'else if', 'You can add as many as you need.'),
  ],
})
