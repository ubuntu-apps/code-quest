// First steps: Comparing values. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, exampleWith, gives, inMain, makeTopic, matches, mc, printsFor, printsWith, program, programWith, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'comparing',
  title: 'True or false: comparing values',
  paragraphs: [
    'Programs often need to know whether something is true. C has six ways to compare: `==` equal, `!=` not equal, `<` less than, `>` greater than, `<=` at most and `>=` at least.',
    example(c`printf("%d\n", 5 > 3);
printf("%d\n", 5 == 3);`),
    'The answer is a number: `1` means **true** and `0` means **false**. When C needs a yes or no, it takes 0 as false and every other number as true.',
    'Remember the difference: `=` stores a value and `==` compares two. `age = 18` changes `age`, and `age == 18` asks a question. Mixing them up is a famous mistake in C.',
    'With `#include <stdbool.h>` you can use the type `bool` and the words `true` and `false`, which makes the meaning clear.',
    exampleWith(['stdbool.h'], c`int age = 15;
bool child = age < 18;
printf("%d\n", child);`),
    'Combine answers with `&&` (and: both must be true), `||` (or: at least one must be true) and `!` (not: turns it round).',
    example(c`int hour = 14;
printf("%d\n", hour >= 9 && hour < 17);
printf("%d\n", hour < 9 || hour >= 17);`),
    'To test if `x` lies between two values, write both comparisons: `x > 1 && x < 5`. C accepts `1 < x < 5`, but it means something else: it compares 1 (or 0) with 5, so it is always true.',
    'Don\'t compare `double` values with `==`: `0.1 + 0.2 == 0.3` is false, because decimals aren\'t stored exactly. Check that they are very close instead: `fabs(a - b) < 0.0001`.',
  ],
  sandboxCode: program(c`int age = 15;
printf("%d\n", age >= 18);
printf("%d\n", age == 15);
printf("%d\n", age > 12 && age < 20);`),
  sandboxSnippets: [
    snippet('All six', program(c`int a = 4, b = 7;
printf("%d %d %d\n", a == b, a != b, a < b);
printf("%d %d %d\n", a > b, a <= b, a >= b);`)),
    snippet('And, or, not', program(c`printf("%d\n", 1 && 0);
printf("%d\n", 1 || 0);
printf("%d\n", !1);`)),
    snippet('With bool', programWith(['stdbool.h'], c`int points = 80;
bool passed = points >= 50;
printf("%d %d\n", passed, !passed);`)),
    snippet('Close enough', programWith(['math.h'], c`double sum = 0.1 + 0.2;
printf("%d\n", sum == 0.3);
printf("%d\n", fabs(sum - 0.3) < 0.0001);`)),
  ],
  readMore: CPPREF('language/operator_comparison', 'cppreference: comparison operators'),
  challenges: [
    inMain('easy', 'Old enough', {
      prompt: 'Show `1` if `age` is at least 18, and `0` if not.',
      given: c`int age = 21;`,
      add: c`printf("%d\n", age >= 18);`,
      hint: 'At least is `>=`. The comparison itself is the value for `%d`.',
      shows: '1',
      again: { swap: [['age = 21', 'age = 17']], shows: '0' },
    }),
    inMain('easy', 'Exactly right', {
      prompt: 'Show `1` if `guess` is the same as `secret`, and `0` if not.',
      given: c`int secret = 42;
int guess = 42;`,
      add: c`printf("%d\n", guess == secret);`,
      hint: 'Compare with two equals signs: `==`.',
      shows: '1',
      again: { swap: [['guess = 42', 'guess = 40']], shows: '0' },
    }),
    inMain('easy', 'Not empty', {
      prompt: 'Show `1` if `apples` is not 0, and `0` if it is.',
      given: c`int apples = 6;`,
      add: c`printf("%d\n", apples != 0);`,
      hint: 'Not equal is `!=`.',
      shows: '1',
      again: { swap: [['apples = 6', 'apples = 0']], shows: '0' },
    }),
    inMain('medium', 'One sign too few', {
      prompt: 'This should show whether `lives` is 0, but it changes `lives` instead. Fix it, so it shows `0` and then `3`.',
      starter: c`int lives = 3;
printf("%d\n", lives = 0);
printf("%d\n", lives);`,
      answer: c`int lives = 3;
printf("%d\n", lives == 0);
printf("%d\n", lives);`,
      hint: 'Comparing needs `==`.',
      shows: '0\n3',
      again: { swap: [['int lives = 3', 'int lives = 0']], shows: '1\n0' },
    }),
    inMain('medium', 'Even number', {
      prompt: 'Show `1` if `n` is even, and `0` if it is odd.',
      given: c`int n = 38;`,
      add: c`printf("%d\n", n % 2 == 0);`,
      hint: 'An even number has remainder 0 when divided by 2.',
      shows: '1',
      again: { swap: [['n = 38', 'n = 7']], shows: '0' },
    }),
    inMain('medium', 'Keep it in a bool', {
      prompt: 'Make a `bool` called `cold` that is true when `degrees` is below 10. Show it.',
      headers: ['stdbool.h'],
      given: c`int degrees = 4;`,
      add: c`bool cold = degrees < 10;
printf("%d\n", cold);`,
      hint: '`bool cold = degrees < 10;`',
      shows: '1',
      again: { swap: [['degrees = 4', 'degrees = 10']], shows: '0' },
      tests: [['Makes the bool cold', matches('\\bbool\\s+cold\\b')]],
    }),
    inMain('hard', 'In between', {
      prompt: 'The comfortable range is from 18 up to and including 24. Show `1` if `degrees` is in it, and `0` if not.',
      given: c`int degrees = 24;`,
      add: c`printf("%d\n", degrees >= 18 && degrees <= 24);`,
      hint: 'Write two comparisons with `&&` between them.',
      shows: '1',
      again: { swap: [['degrees = 24', 'degrees = 30']], shows: '0' },
      tests: [['Uses &&', uses('&&')], ['Works below the range', printsWith([['degrees = 24', 'degrees = 5']], '0')]],
    }),
    inMain('hard', 'Free entry', {
      prompt: 'Children under 6 and people of 65 or older get in for free. Show `1` if `age` gets in for free, and `0` if not.',
      given: c`int age = 70;`,
      add: c`printf("%d\n", age < 6 || age >= 65);`,
      hint: 'One of the two is enough, so use `||`.',
      shows: '1',
      again: { swap: [['age = 70', 'age = 30']], shows: '0' },
      tests: [['Works for a small child', printsWith([['age = 70', 'age = 3']], '1')]],
    }),
    inMain('expert', 'Is it a digit?', {
      prompt: 'Read one character and show `1` if it is a digit from 0 to 9, and `0` if not. The input is `7`.',
      given: c`char key = '?';`,
      add: c`scanf(" %c", &key);
printf("%d\n", key >= '0' && key <= '9');`,
      hint: 'The digits have codes in order: compare `key` with `\'0\'` and `\'9\'`, in single quotes.',
      input: '7\n',
      shows: '1',
      again: { input: 'x\n', shows: '0' },
      tests: [['Works for a sign', printsFor('+\n', '0')]],
    }),
    inMain('expert', 'Leap year', {
      prompt: 'A leap year can be divided by 4, but not by 100, unless it can also be divided by 400. Show `1` if `year` is a leap year, and `0` if not.',
      given: c`int year = 2024;`,
      add: c`printf("%d\n", (year % 4 == 0 && year % 100 != 0) || year % 400 == 0);`,
      hint: 'Put the first two parts in brackets with `&&`, then add the last part with `||`.',
      shows: '1',
      again: { swap: [['year = 2024', 'year = 1900']], shows: '0' },
      tests: [
        ['2000 is a leap year', printsWith([['year = 2024', 'year = 2000']], '1')],
        ['2023 is not', printsWith([['year = 2024', 'year = 2023']], '0')],
      ],
    }),
  ],
  questions: [
    mc('What does `printf("%d\\n", 4 < 9);` show?', ['1', '0', 'true', '4 < 9'], 0,
      'A true comparison gives 1.', gives('1', c`printf("%d\n", 4 < 9);`)),
    mc('What is the difference between `=` and `==`?', ['= stores a value, == compares two values', 'There is none', '= compares, == stores', '== is only for text'], 0,
      'Mixing them up is one of the best-known mistakes in C.'),
    mc('What does `5 != 5` give?', ['0', '1', '5', 'An error'], 0,
      '"5 is not equal to 5" is false.', gives('0', c`int n = 5;
printf("%d\n", n != 5);`)),
    mc('When is `a && b` true?', ['When both are true', 'When at least one is true', 'When both are false', 'Always'], 0,
      '`&&` means and.', gives('0', c`int a = 1, b = 0;
printf("%d\n", a && b);`)),
    mc('What does `!0` give?', ['1', '0', '-1', '10'], 0,
      '`!` turns false into true.', gives('1', c`printf("%d\n", !0);`)),
    mc('Which numbers count as true in C?', ['Every number except 0', 'Only 1', 'Only positive numbers', 'Every number'], 0,
      'Only 0 is false. Even -3 counts as true.', gives('1', c`int n = -3;
printf("%d\n", n && 1);`)),
    mc('How do you check that `x` lies between 1 and 5?', ['x > 1 && x < 5', '1 < x < 5', 'x > 1 || x < 5', 'x = 1 && 5'], 0,
      'Write both comparisons and join them with `&&`.', gives('0', c`int x = 9;
printf("%d\n", x > 1 && x < 5);`)),
    mc('Why not use `==` for two `double` values?', ['Decimals aren\'t stored exactly', 'It doesn\'t compile', 'It is slower', 'It rounds them'], 0,
      'Check that they are very close instead.', gives('0', c`printf("%d\n", 0.1 + 0.2 == 0.3);`)),
    qShort('What does `7 >= 7` give?', '1', 'At least 7 includes 7 itself.', gives('1', c`int n = 7;
printf("%d\n", n >= 7);`)),
  ],
})
