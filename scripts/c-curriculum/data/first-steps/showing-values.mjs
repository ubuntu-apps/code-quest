// First steps: Showing values with printf. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, avoids, c, example, fails, gives, inMain, makeTopic, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'showing_values',
  title: 'Showing values with printf',
  paragraphs: [
    'The first thing you give `printf` is the **format**: the text to show. A `%` in it marks a place where a value goes. The values come after the format, separated by commas.',
    example(c`printf("%d\n", 42);
printf("%d apples and %d pears\n", 3, 5);
printf("6 times 7 is %d\n", 6 * 7);`),
    '`%d` stands for a whole number and `%s` for text. The first `%` gets the first value, the second `%` gets the second, and so on. Give as many values as there are places, of the right kind. If they don\'t match, CodeQuest shows an error.',
    example(c`printf("%s is %d years old\n", "Ana", 12);`),
    'Some characters need a backslash inside a text: `\\"` shows a quote, `\\\\` shows a backslash and `\\t` jumps to the next column (a tab). To show a percent sign, write it twice: `%%`.',
    example(c`printf("She said \"hi\"\n");
printf("Battery: %d%%\n", 80);`),
    'A number after the `%` sets the **width**: `%5d` takes up at least 5 places, with spaces on the left, so numbers line up on the right. `%-8s` puts the spaces on the right instead, and `%02d` fills up with a zero: useful for clocks.',
    example(c`printf("%-8s%5d\n", "Tea", 120);
printf("%-8s%5d\n", "Coffee", 95);
printf("%d:%02d\n", 9, 5);`),
    '`puts("Hi")` is a shortcut for a line of plain text: it shows the text and starts a new line by itself. It has no `%` places.',
  ],
  sandboxCode: program(c`printf("%d apples and %d pears\n", 3, 5);
printf("%s is %d years old\n", "Ana", 12);
printf("Battery: %d%%\n", 80);`),
  sandboxSnippets: [
    snippet('Numbers and text', program(c`printf("%s scored %d points\n", "Ben", 25);`)),
    snippet('Special characters', program(c`printf("A \"quote\", a \\ and a tab:\tdone\n");
printf("100%%\n");`)),
    snippet('Columns', program(c`printf("%-8s%5d\n", "Tea", 120);
printf("%-8s%5d\n", "Coffee", 95);`)),
    snippet('A wrong match', program(c`// Shows an error: %d is for a number, not for text.
printf("%d\n", "Ana");`)),
  ],
  readMore: CPPREF('io/fprintf', 'cppreference: printf and its formats'),
  challenges: [
    inMain('easy', 'Show a number', {
      prompt: 'Show the number `2026` with `%d`, giving the number as a value after the format.',
      hint: '`printf("%d\\n", 2026);`',
      add: c`printf("%d\n", 2026);`,
      shows: '2026',
      tests: [['Uses %d', uses('%d')]],
      typedOk: true,
    }),
    inMain('easy', 'Let C do the maths', {
      prompt: 'How many hours are in a year? Show the result of 365 times 24. Let C work it out with `*`.',
      hint: 'A calculation can be the value: `printf("%d\\n", 365 * 24);`',
      add: c`printf("%d\n", 365 * 24);`,
      shows: '8760',
      tests: [['Multiplies', uses('*')], ['Doesn\'t type in the result', avoids('8760')]],
      typedOk: true,
    }),
    inMain('easy', 'Name and age', {
      prompt: 'Show `Mia is 9 years old`, using `%s` for the name and `%d` for the age.',
      hint: 'Two places, two values: `printf("%s is %d years old\\n", "Mia", 9);`',
      add: c`printf("%s is %d years old\n", "Mia", 9);`,
      shows: 'Mia is 9 years old',
      tests: [['Uses %s and %d', uses('%s')], ['Uses %d', uses('%d')]],
      typedOk: true,
    }),
    inMain('medium', 'A sum in full', {
      prompt: 'Show `12 + 30 = 42`. Use `%d` three times, and let C work out the last number.',
      hint: 'The three values are `12`, `30` and `12 + 30`.',
      add: c`printf("%d + %d = %d\n", 12, 30, 12 + 30);`,
      shows: '12 + 30 = 42',
      tests: [['Doesn\'t type in the result', avoids('42')]],
      typedOk: true,
    }),
    inMain('medium', 'Quotes in a text', {
      prompt: 'Show this line, with its quotes: `He said "stop"`',
      hint: 'Inside a text, write each quote as `\\"`.',
      add: c`printf("He said \"stop\"\n");`,
      shows: 'He said "stop"',
      typedOk: true,
    }),
    inMain('medium', 'Percent', {
      prompt: 'Show `Downloaded 75%`, with the number given as a value for `%d`.',
      hint: 'Write the percent sign twice: `%d%%`.',
      add: c`printf("Downloaded %d%%\n", 75);`,
      shows: 'Downloaded 75%',
      tests: [['Uses %d', uses('%d')]],
      typedOk: true,
    }),
    inMain('hard', 'Fix the formats', {
      prompt: 'The places and the values don\'t match. Fix the format so it shows `Leo has 3 cats`.',
      starter: c`printf("%d has %s cats\n", "Leo", 3);`,
      answer: c`printf("%s has %d cats\n", "Leo", 3);`,
      hint: 'The first value is text, so it needs `%s`. The second is a number.',
      shows: 'Leo has 3 cats',
      typedOk: true,
    }),
    inMain('hard', 'A digital clock', {
      prompt: 'Show the times `7:05` and `12:30`, each with the same format: `%d` for the hour and `%02d` for the minutes.',
      hint: '`printf("%d:%02d\\n", 7, 5);` and the same again with 12 and 30.',
      add: c`printf("%d:%02d\n", 7, 5);
printf("%d:%02d\n", 12, 30);`,
      shows: '7:05\n12:30',
      tests: [['Uses %02d', uses('%02d')]],
      typedOk: true,
    }),
    inMain('expert', 'Numbers in a column', {
      prompt: 'Show `5`, `50` and `500` on three lines, lined up on the right in a column 6 wide:\n\n```text\n     5\n    50\n   500\n```',
      hint: 'Use `%6d` three times.',
      add: c`printf("%6d\n", 5);
printf("%6d\n", 50);
printf("%6d\n", 500);`,
      shows: '     5\n    50\n   500',
      tests: [['Uses %6d', uses('%6d')]],
      typedOk: true,
    }),
    inMain('expert', 'A price list', {
      prompt: 'Show this list. The names take up 10 places (spaces on the right) and the prices 4 (spaces on the left):\n\n```text\nPencil      15\nNotebook   320\n```',
      hint: 'The format for each line is `"%-10s%4d\\n"`.',
      add: c`printf("%-10s%4d\n", "Pencil", 15);
printf("%-10s%4d\n", "Notebook", 320);`,
      shows: 'Pencil      15\nNotebook   320',
      tests: [['Uses %-10s and %4d', uses('%-10s%4d')]],
      typedOk: true,
    }),
  ],
  questions: [
    mc('What does `printf("%d-%d\\n", 4, 7);` show?', ['4-7', '%d-%d', '7-4', '-3'], 0,
      'The first `%d` gets 4 and the second gets 7. The `-` is just text.', gives('4-7', c`printf("%d-%d\n", 4, 7);`)),
    mc('Which format shows text such as "Ana"?', ['%s', '%d', '%t', '%a'], 0,
      '`%s` is for text (a string), `%d` for whole numbers.', gives('Ana', c`printf("%s\n", "Ana");`)),
    mc('How do you show one percent sign?', ['%%', '%', '\\%', '%p'], 0,
      'A single `%` marks a place for a value, so a real one is written twice.', gives('%', c`printf("%%\n");`)),
    mc('What does `printf("%d\\n", 2 + 3);` show?', ['5', '2 + 3', '%d', '23'], 0,
      'The value is worked out first, then shown.', gives('5', c`printf("%d\n", 2 + 3);`)),
    mc('What does `printf("%02d\\n", 7);` show?', ['07', '7', '72', '7.00'], 0,
      '`%02d` fills up to 2 places with a zero.', gives('07', c`printf("%02d\n", 7);`)),
    mc('What is wrong with `printf("%d %d\\n", 5);`?', ['A value is missing', 'A quote is missing', 'It needs %s', 'Nothing'], 0,
      'There are two places but only one value.', fails("more '%' conversions", c`printf("%d %d\n", 5);`)),
    mc('What does `puts("Hi");` do that `printf("Hi");` doesn\'t?', ['Starts a new line at the end', 'Shows the text', 'Checks the spelling', 'Shows numbers'], 0,
      '`puts` adds the new line itself.', gives('Hi\nyou', c`puts("Hi"); printf("you");`)),
    mc('What does `%5d` do with the number 42?', ['Puts 3 spaces before it', 'Shows 42 five times', 'Shows 00042', 'Shows 5'], 0,
      'It fills up to 5 places with spaces on the left.', gives('|   42|', c`printf("|%5d|\n", 42);`)),
    qShort('Which format stands for a whole number? Type it with its `%`.', '%d', '`%d` shows a whole number in decimal.'),
  ],
})
