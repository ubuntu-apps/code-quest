// Decisions and loops: The ? : shortcut. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, gives, inMain, makeTopic, matches, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'ternary',
  title: 'The ? : shortcut',
  paragraphs: [
    'Often an `if` only chooses between two values. For that, C has a shortcut that fits on one line:',
    example(c`int a = 7, b = 12;
int larger = a > b ? a : b;
printf("%d\n", larger);`),
    'Read it as a question: "Is a greater than b? Then a, otherwise b." It has three parts: `condition ? value if true : value if false`. That is why it is also called the **ternary** operator, from the Latin for "three".',
    'The difference from `if` is that it gives a **value**. So you can use it anywhere a value fits, even inside `printf`:',
    example(c`int apples = 1;
printf("%d %s\n", apples, apples == 1 ? "apple" : "apples");`),
    'Both values should be of the same kind: two numbers or two texts.',
    'It is worked out after comparisons and arithmetic, so `x > 0 ? 1 : 2` needs no brackets. In a longer calculation it does: `10 + (member ? 5 : 0)`.',
    'You can put one inside another, but that soon gets hard to read. With more than two values, or when lines should run, `if` and `else` are the better choice.',
  ],
  sandboxCode: program(c`int a = 7, b = 12;
int larger = a > b ? a : b;
printf("The larger is %d\n", larger);
printf("%s\n", a % 2 == 0 ? "even" : "odd");`),
  sandboxSnippets: [
    snippet('Choose a text', program(c`int points = 64;
printf("%s\n", points >= 50 ? "Passed" : "Failed");`)),
    snippet('One or more', program(c`// Type a number in the Input box
int n = 0;
scanf("%d", &n);
printf("%d %s\n", n, n == 1 ? "file" : "files");`)),
    snippet('In a calculation', program(c`int price = 20, express = 1;
int total = price + (express ? 8 : 3);
printf("%d\n", total);`)),
    snippet('The same with if', program(c`int price = 20, express = 1;
int total = price;
if (express) {
    total += 8;
} else {
    total += 3;
}
printf("%d\n", total);`)),
  ],
  readMore: CPPREF('language/operator_other', 'cppreference: the conditional operator'),
  challenges: [
    inMain('easy', 'The smaller one', {
      prompt: 'Show the smaller of `a` and `b`, using `? :`.',
      given: c`int a = 15;
int b = 8;`,
      add: c`printf("%d\n", a < b ? a : b);`,
      hint: '`a < b ? a : b`',
      shows: '8',
      again: { swap: [['a = 15', 'a = 2']], shows: '2' },
      tests: [['Uses ? :', matches('\\?[^;]*:')]],
    }),
    inMain('easy', 'Day or night', {
      prompt: 'Show `Day` if `light` is not 0, and `Night` if it is. Use `? :`.',
      given: c`int light = 1;`,
      add: c`printf("%s\n", light ? "Day" : "Night");`,
      hint: 'Two texts can be the values: `light ? "Day" : "Night"`, shown with `%s`.',
      shows: 'Day',
      again: { swap: [['light = 1', 'light = 0']], shows: 'Night' },
      tests: [['Uses ? :', matches('\\?[^;]*:')]],
    }),
    inMain('easy', 'Never below zero', {
      prompt: 'Take `hit` away from `health`. Show the result, but show 0 if it would be below 0. Use `? :`.',
      given: c`int health = 20;
int hit = 35;`,
      add: c`int left = health - hit;
printf("%d\n", left < 0 ? 0 : left);`,
      hint: 'Work out `left` first, then show `left < 0 ? 0 : left`.',
      shows: '0',
      again: { swap: [['hit = 35', 'hit = 5']], shows: '15' },
      tests: [['Uses ? :', matches('\\?[^;]*:')]],
    }),
    inMain('medium', 'One cat, two cats', {
      prompt: 'Read a number and show it with the right word: `1 cat`, but `3 cats`. The input is `1`.',
      given: c`int cats = 0;
scanf("%d", &cats);`,
      add: c`printf("%d %s\n", cats, cats == 1 ? "cat" : "cats");`,
      hint: 'Use `%s` with `cats == 1 ? "cat" : "cats"`.',
      input: '1\n',
      shows: '1 cat',
      again: [{ input: '3\n', shows: '3 cats' }, { input: '0\n', shows: '0 cats' }],
      tests: [['Uses ? :', matches('\\?[^;]*:')]],
    }),
    inMain('medium', 'From if to ? :', {
      prompt: 'Write this with `? :`, without `if`, so `fee` gets its value on one line.',
      starter: c`int age = 12;
int fee;
if (age < 16) {
    fee = 5;
} else {
    fee = 9;
}
printf("%d\n", fee);`,
      answer: c`int age = 12;
int fee = age < 16 ? 5 : 9;
printf("%d\n", fee);`,
      hint: '`int fee = age < 16 ? 5 : 9;`',
      shows: '5',
      again: { swap: [['age = 12', 'age = 16']], shows: '9' },
      tests: [['Uses ? : and no if', matches('^(?![\\s\\S]*\\bif\\b)[\\s\\S]*\\?[^;]*:')]],
    }),
    inMain('medium', 'Mind the brackets', {
      prompt: 'Wrapping costs 4 extra, but this program shows 4 instead of 29. Add round brackets to fix it.',
      starter: c`int price = 25;
int wrapped = 1;
printf("%d\n", price + wrapped ? 4 : 0);`,
      answer: c`int price = 25;
int wrapped = 1;
printf("%d\n", price + (wrapped ? 4 : 0));`,
      hint: 'C reads it as `(price + wrapped) ? 4 : 0`. Put the choice itself in brackets.',
      shows: '29',
      again: { swap: [['wrapped = 1', 'wrapped = 0']], shows: '25' },
    }),
    inMain('hard', 'Twelve-hour clock', {
      prompt: 'Show the time on a 12-hour clock, like `3:05 pm`. Hour 0 is 12 am and hour 12 is 12 pm.',
      given: c`int hour = 15, minute = 5;`,
      add: c`int shown = hour % 12 == 0 ? 12 : hour % 12;
printf("%d:%02d %s\n", shown, minute, hour < 12 ? "am" : "pm");`,
      hint: 'You need two choices: `hour < 12 ? "am" : "pm"`, and 12 when `hour % 12` is 0.',
      shows: '3:05 pm',
      again: [{ swap: [['hour = 15', 'hour = 0']], shows: '12:05 am' }, { swap: [['hour = 15', 'hour = 12']], shows: '12:05 pm' }],
      tests: [['Uses ? :', matches('\\?[^;]*:')]],
    }),
    inMain('hard', 'Between two limits', {
      prompt: 'Show `volume`, but never less than 0 or more than 100. Use `? :` twice, on two lines.',
      given: c`int volume = 130;`,
      add: c`volume = volume < 0 ? 0 : volume;
volume = volume > 100 ? 100 : volume;
printf("%d\n", volume);`,
      hint: 'First `volume = volume < 0 ? 0 : volume;`, then the same for 100.',
      shows: '100',
      again: [{ swap: [['volume = 130', 'volume = -20']], shows: '0' }, { swap: [['volume = 130', 'volume = 55']], shows: '55' }],
      tests: [['Uses ? : twice', matches('\\?[^;]*:[\\s\\S]*\\?[^;]*:')]],
    }),
    inMain('expert', 'The largest of three', {
      prompt: 'Show the largest of the three numbers, using `? :` and no `if`.',
      given: c`int a = 4, b = 19, c = 11;`,
      add: c`int largest = a > b ? a : b;
largest = largest > c ? largest : c;
printf("%d\n", largest);`,
      hint: 'Find the larger of `a` and `b` first. Then compare that with `c`.',
      shows: '19',
      again: [{ swap: [['b = 19', 'b = 6']], shows: '11' }, { swap: [['a = 4', 'a = 40']], shows: '40' }],
      tests: [['Uses ? : and no if', matches('^(?![\\s\\S]*\\bif\\b)[\\s\\S]*\\?[^;]*:')]],
    }),
    inMain('expert', 'First, second, third', {
      prompt: 'Show the number with its ending: `1st`, `2nd`, `3rd`, and `th` for all others up to 10. Use one line with `? :` inside `? :`.',
      given: c`int n = 2;`,
      add: c`printf("%d%s\n", n, n == 1 ? "st" : n == 2 ? "nd" : n == 3 ? "rd" : "th");`,
      hint: 'After each `:` comes the next question: `n == 1 ? "st" : n == 2 ? "nd" : …`',
      shows: '2nd',
      again: [
        { swap: [['n = 2', 'n = 1']], shows: '1st' },
        { swap: [['n = 2', 'n = 3']], shows: '3rd' },
        { swap: [['n = 2', 'n = 7']], shows: '7th' },
      ],
      tests: [['Uses ?', uses('?')]],
    }),
  ],
  questions: [
    mc('What does `5 > 3 ? 10 : 20` give?', ['10', '20', '1', '5'], 0,
      'The condition is true, so it gives the value after `?`.', gives('10', c`int n = 5;
printf("%d\n", n > 3 ? 10 : 20);`)),
    mc('What comes after the `:`?', ['The value when the condition is false', 'The value when it is true', 'The condition', 'A new line'], 0,
      '`condition ? value if true : value if false`'),
    mc('What does `printf("%s\\n", 4 % 2 == 0 ? "even" : "odd");` show?', ['even', 'odd', '0', '1'], 0,
      '4 has nothing left over when divided by 2.', gives('even', c`printf("%s\n", 4 % 2 == 0 ? "even" : "odd");`)),
    mc('How does `? :` differ from `if`?', ['It gives a value', 'It repeats', 'It is faster', 'It needs no condition'], 0,
      'So it can be used inside `printf` or a calculation.'),
    mc('After `int x = -3;` and `x = x < 0 ? -x : x;`, what is `x`?', ['3', '-3', '0', '1'], 0,
      'It is below 0, so the sign is turned round.', gives('3', c`int x = -3;
x = x < 0 ? -x : x;
printf("%d\n", x);`)),
    mc('What does `10 + (0 ? 5 : 1)` give?', ['11', '15', '1', '10'], 0,
      '0 is false, so the part in brackets gives 1.', gives('11', c`int no = 0;
printf("%d\n", 10 + (no ? 5 : 1));`)),
    mc('When is `if` the better choice?', ['When several lines should run', 'When you choose between two numbers', 'When you choose between two texts', 'Always'], 0,
      '`? :` is for choosing a value.'),
    mc('How many parts does `? :` have?', ['3', '2', '1', '4'], 0,
      'A condition and two values, which is why it is called ternary.'),
    qShort('What does `7 < 2 ? 1 : 9` give?', '9', '7 isn\'t less than 2, so it gives the value after `:`.', gives('9', c`int n = 7;
printf("%d\n", n < 2 ? 1 : 9);`)),
  ],
})
