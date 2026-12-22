// First steps: Maths functions. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, exampleWith, gives, inMain, makeTopic, matches, mc, programWith, qShort, snippet, uses } from '../_builders.mjs'

const M = ['math.h']

export default makeTopic({
  id: 'math',
  title: 'Maths functions',
  paragraphs: [
    'C comes with many ready-made functions, grouped in **headers**. For maths, add `#include <math.h>` at the top.',
    exampleWith(M, c`printf("%.2f\n", sqrt(2));
printf("%.0f\n", pow(2, 10));`),
    'You **call** a function by its name, with the values it needs in round brackets. It gives a value back, which you can show, store or use in a calculation. `sqrt(x)` gives the square root, and `pow(x, y)` gives x to the power y.',
    'The maths functions give back a `double`, even when the result is a whole number. So show it with `%f`, such as `%.0f`, or put it in an `int` first.',
    'There are three ways to round: `round(2.6)` goes to the nearest whole number, `floor(2.6)` always goes down and `ceil(2.1)` always goes up (ceil is short for ceiling). Half goes away from zero with `round`, so `round(2.5)` is 3.',
    exampleWith(M, c`printf("%.0f %.0f %.0f\n", round(2.6), floor(2.6), ceil(2.1));
int whole = round(7.8);
printf("%d\n", whole);`),
    '`fabs(x)` gives a number without its minus sign, which is handy for the distance between two values. `fmax(a, b)` gives the larger of two numbers and `fmin(a, b)` the smaller.',
    'To round to 2 decimals and keep the result, multiply by 100, round, and divide by 100: `round(x * 100) / 100`. Use this when the rounded value goes into another calculation. To only show it, `%.2f` is enough.',
  ],
  sandboxCode: programWith(M, c`printf("%.3f\n", sqrt(2));
printf("%.0f\n", pow(2, 10));
printf("%.0f %.0f %.0f\n", round(2.6), floor(2.6), ceil(2.1));
printf("%.1f\n", fabs(-3.5));`),
  sandboxSnippets: [
    snippet('Roots and powers', programWith(M, c`printf("%.0f\n", sqrt(81));
printf("%.0f\n", pow(3, 4));`)),
    snippet('Three ways to round', programWith(M, c`double x = 7.4;
printf("%.0f %.0f %.0f\n", round(x), floor(x), ceil(x));`)),
    snippet('Larger and smaller', programWith(M, c`printf("%.1f\n", fmax(2.5, 4.5));
printf("%.1f\n", fmin(2.5, 4.5));`)),
    snippet('Distance', programWith(M, c`double from = 9.5, to = 3.0;
printf("%.1f\n", fabs(to - from));`)),
  ],
  readMore: CPPREF('numeric/math', 'cppreference: maths functions'),
  challenges: [
    inMain('easy', 'Square root', {
      prompt: 'Show the square root of `area` with no decimals.',
      headers: M,
      given: c`double area = 144;`,
      add: c`printf("%.0f\n", sqrt(area));`,
      hint: '`sqrt(area)` with `%.0f`.',
      shows: '12',
      again: { swap: [['area = 144', 'area = 49']], shows: '7' },
    }),
    inMain('easy', 'To the power', {
      prompt: 'Show `base` to the power of `exponent`, with no decimals. Use `pow`.',
      headers: M,
      given: c`double base = 2;
double exponent = 8;`,
      add: c`printf("%.0f\n", pow(base, exponent));`,
      hint: '`pow(base, exponent)`: the base goes first.',
      shows: '256',
      again: { swap: [['base = 2', 'base = 3'], ['exponent = 8', 'exponent = 4']], shows: '81' },
      tests: [['Uses pow', uses('pow(')]],
    }),
    inMain('easy', 'Nearest whole number', {
      prompt: 'Show `value` rounded to the nearest whole number. Use `round`.',
      headers: M,
      given: c`double value = 18.7;`,
      add: c`printf("%.0f\n", round(value));`,
      hint: '`round(value)` still gives a `double`, so show it with `%.0f`.',
      shows: '19',
      again: { swap: [['value = 18.7', 'value = 4.2']], shows: '4' },
      tests: [['Uses round', uses('round(')]],
    }),
    inMain('medium', 'How far apart', {
      prompt: 'Show how far `a` and `b` are apart, with 1 decimal. The answer must never be negative.',
      headers: M,
      given: c`double a = 3.5;
double b = 10.0;`,
      add: c`printf("%.1f\n", fabs(a - b));`,
      hint: 'Subtract one from the other and take the minus sign away with `fabs`.',
      shows: '6.5',
      again: { swap: [['a = 3.5', 'a = 20.0'], ['b = 10.0', 'b = 12.0']], shows: '8.0' },
    }),
    inMain('medium', 'Tins of paint', {
      prompt: 'One tin of paint covers 12.5 square metres. Show how many whole tins you must buy for `area`.',
      headers: M,
      given: c`double area = 40.0;`,
      add: c`printf("%.0f\n", ceil(area / 12.5));`,
      hint: 'You can\'t buy part of a tin, so round up with `ceil`.',
      shows: '4',
      again: { swap: [['area = 40.0', 'area = 25.0']], shows: '2' },
    }),
    inMain('medium', 'Into an int', {
      prompt: 'Put the temperature, rounded to the nearest whole number, in an `int` called `degrees`. Show it like `22 degrees`.',
      headers: M,
      given: c`double temperature = 21.6;`,
      add: c`int degrees = round(temperature);
printf("%d degrees\n", degrees);`,
      hint: '`int degrees = round(temperature);` and then `%d`.',
      shows: '22 degrees',
      again: { swap: [['temperature = 21.6', 'temperature = 15.3']], shows: '15 degrees' },
      tests: [['Makes the int degrees', matches('\\bint\\s+degrees\\b')]],
    }),
    inMain('hard', 'Round and keep', {
      prompt: 'Round `price` to 2 decimals with `round` and keep the result in `rounded`. Then show `rounded * 3` with 2 decimals.',
      headers: M,
      given: c`double price = 1.666;`,
      add: c`double rounded = round(price * 100) / 100;
printf("%.2f\n", rounded * 3);`,
      hint: '`double rounded = round(price * 100) / 100;`',
      shows: '5.01',
      again: { swap: [['price = 1.666', 'price = 2.334']], shows: '6.99' },
    }),
    inMain('hard', 'The longest side', {
      prompt: 'In a triangle with a right angle, the longest side is the square root of `a * a + b * b`. Show it with 2 decimals.',
      headers: M,
      given: c`double a = 3.0;
double b = 5.0;`,
      add: c`printf("%.2f\n", sqrt(a * a + b * b));`,
      hint: 'Put the whole calculation in the brackets of `sqrt`.',
      shows: '5.83',
      again: { swap: [['a = 3.0', 'a = 6.0'], ['b = 5.0', 'b = 8.0']], shows: '10.00' },
    }),
    inMain('expert', 'Savings', {
      prompt: 'Money in the bank grows by `rate` percent each year. Show what `start` is worth after `years` years, with 2 decimals: start times (1 + rate / 100) to the power of years.',
      headers: M,
      given: c`double start = 1000;
double rate = 5;
int years = 3;`,
      add: c`printf("%.2f\n", start * pow(1 + rate / 100, years));`,
      hint: '`pow(1 + rate / 100, years)` is how many times bigger it gets.',
      shows: '1157.63',
      again: { swap: [['start = 1000', 'start = 200'], ['rate = 5', 'rate = 10'], ['years = 3', 'years = 2']], shows: '242.00' },
    }),
    inMain('expert', 'The largest of three', {
      prompt: 'Show the largest of the three numbers with 1 decimal. Use `fmax` twice.',
      headers: M,
      given: c`double a = 4.5, b = 9.1, c = 7.3;`,
      add: c`printf("%.1f\n", fmax(a, fmax(b, c)));`,
      hint: 'The result of one `fmax` can go into another: `fmax(a, fmax(b, c))`.',
      shows: '9.1',
      again: { swap: [['a = 4.5, b = 9.1', 'a = 8.2, b = 1.0']], shows: '8.2' },
      tests: [['Uses fmax twice', matches('fmax[\\s\\S]*fmax')]],
    }),
  ],
  questions: [
    mc('Which line do you need for `sqrt`?', ['#include <math.h>', '#include <sqrt.h>', '#include <stdio.h>', '#include <numbers.h>'], 0,
      'The maths functions are described in `math.h`.', gives('3', c`printf("%.0f\n", sqrt(9));`, M)),
    mc('What does `pow(2, 5)` give?', ['32', '10', '25', '7'], 0,
      '2 times itself 5 times: 32.', gives('32', c`printf("%.0f\n", pow(2, 5));`, M)),
    mc('What does `floor(6.9)` give?', ['6', '7', '6.9', '0'], 0,
      '`floor` always goes down.', gives('6', c`printf("%.0f\n", floor(6.9));`, M)),
    mc('What does `ceil(6.1)` give?', ['7', '6', '6.1', '10'], 0,
      '`ceil` always goes up.', gives('7', c`printf("%.0f\n", ceil(6.1));`, M)),
    mc('What does `fabs(-4.5)` give?', ['4.5', '-4.5', '4', '5'], 0,
      'It takes the minus sign away.', gives('4.5', c`printf("%.1f\n", fabs(-4.5));`, M)),
    mc('Which type does `sqrt` give back?', ['double', 'int', 'char', 'The type you give it'], 0,
      'All these maths functions give a `double`, so show it with `%f`.'),
    mc('What does `sqrt(16) + 1` give?', ['5', '4.12', '17', '16'], 0,
      'The root of 16 is 4, plus 1.', gives('5', c`printf("%.0f\n", sqrt(16) + 1);`, M)),
    mc('You need whole boxes for 10.2 kg at 1 kg per box. Which function fits?', ['ceil', 'floor', 'round', 'fabs'], 0,
      'The last 0.2 kg needs a box too, so round up.', gives('11', c`printf("%.0f\n", ceil(10.2));`, M)),
    qShort('What does `fmax(3, 8)` give?', '8', 'The larger of the two.', gives('8', c`printf("%.0f\n", fmax(3, 8));`, M)),
  ],
})
