// First steps side quest (easy): A cinema ticket. Lesson, Try-it snippets, challenges and quiz.
import { c, gives, inMain, makeProject, mc, program, snippet, uses } from '../_builders.mjs'

export default makeProject('easy', {
  id: 'proj_cinema_ticket',
  title: 'A cinema ticket',
  paragraphs: [
    'Build a program that prints a cinema ticket from a few variables:',
    '```\nchar row = \'F\';\nint seat = 12;\nint hour = 19, minute = 5;\ndouble price = 9.5;\n```',
    'The finished ticket looks like this:',
    '```text\n====================\nCINEMA QUEST\nSeat:           F12\nTime:         19:05\nPrice:         9.50\n====================\n```',
    'You already know all the parts: `%c` for the row, `%d` for the seat, `%02d` for the minutes and `%.2f` for the price. A width puts values in a column, and it can go together with decimals: `%6.2f` shows 2 decimals and takes up 6 places.',
    'Do it step by step. The last challenge puts the whole ticket together.',
  ],
  sandboxCode: program(c`char row = 'F';
int seat = 12;
printf("Seat: %c%d\n", row, seat);`),
  sandboxSnippets: [
    snippet('Width and decimals', program(c`printf("[%6.2f]\n", 9.5);
printf("[%6.2f]\n", 125.0);`)),
    snippet('Time', program(c`int hour = 19, minute = 5;
printf("%d:%02d\n", hour, minute);`)),
  ],
  challenges: [
    inMain('easy', 'The seat', {
      prompt: 'Show the row and the seat number together, like `F12`.',
      given: c`char row = 'F';
int seat = 12;`,
      add: c`printf("%c%d\n", row, seat);`,
      hint: 'Put `%c` and `%d` right next to each other.',
      shows: 'F12',
      again: { swap: [["row = 'F'", "row = 'B'"], ['seat = 12', 'seat = 3']], shows: 'B3' },
    }),
    inMain('easy', 'The time', {
      prompt: 'Show the time as `19:05`. The minutes always take two places.',
      given: c`int hour = 19, minute = 5;`,
      add: c`printf("%d:%02d\n", hour, minute);`,
      hint: 'Use `%02d` for the minutes.',
      shows: '19:05',
      again: { swap: [['hour = 19, minute = 5', 'hour = 21, minute = 30']], shows: '21:30' },
    }),
    inMain('medium', 'The price in a column', {
      prompt: 'Show `Price:` followed by the price with 2 decimals in 13 places, so the line ends like the others:\n\n```text\nPrice:         9.50\n```',
      given: c`double price = 9.5;`,
      add: c`printf("Price:%13.2f\n", price);`,
      hint: 'The format is `"Price:%13.2f\\n"`, with no space between.',
      shows: 'Price:         9.50',
      again: { swap: [['price = 9.5', 'price = 12.25']], shows: 'Price:        12.25' },
    }),
    inMain('medium', 'Child price', {
      prompt: 'Children pay 60 percent of the price. Show the child price with 2 decimals.',
      given: c`double price = 9.5;`,
      add: c`printf("%.2f\n", price * 60 / 100);`,
      hint: '`price * 60 / 100` keeps its decimals, because `price` is a `double`.',
      shows: '5.70',
      again: { swap: [['price = 9.5', 'price = 12.0']], shows: '7.20' },
    }),
    inMain('hard', 'When it ends', {
      prompt: 'The film starts at `hour`:`minute` and lasts `length` minutes. Show when it ends, like `21:00`. It always ends before midnight.',
      given: c`int hour = 19, minute = 5;
int length = 115;`,
      add: c`int end = hour * 60 + minute + length;
printf("%d:%02d\n", end / 60, end % 60);`,
      hint: 'Turn the start into minutes since midnight, add the length, then split it with `/ 60` and `% 60`.',
      shows: '21:00',
      again: { swap: [['hour = 19, minute = 5', 'hour = 14, minute = 50'], ['length = 115', 'length = 95']], shows: '16:25' },
    }),
    inMain('expert', 'The whole ticket', {
      prompt: 'Show the whole ticket:\n\n```text\n====================\nCINEMA QUEST\nSeat:           F12\nTime:         19:05\nPrice:         9.50\n====================\n```\n\nThe lines have 20 `=` signs. The seat number and the hour always have two digits here.',
      given: c`char row = 'F';
int seat = 12;
int hour = 19, minute = 5;
double price = 9.5;`,
      add: c`printf("====================\n");
printf("CINEMA QUEST\n");
printf("Seat:%12c%d\n", row, seat);
printf("Time:%11d:%02d\n", hour, minute);
printf("Price:%13.2f\n", price);
printf("====================\n");`,
      hint: 'A width works for every format: `"Seat:%12c%d\\n"` and `"Time:%11d:%02d\\n"`.',
      shows: '====================\nCINEMA QUEST\nSeat:           F12\nTime:         19:05\nPrice:         9.50\n====================',
      again: { swap: [["row = 'F'", "row = 'C'"], ['seat = 12', 'seat = 27'], ['minute = 5', 'minute = 45'], ['price = 9.5', 'price = 11.0']], shows: '====================\nCINEMA QUEST\nSeat:           C27\nTime:         19:45\nPrice:        11.00\n====================' },
      tests: [['Uses printf', uses('printf')]],
    }),
  ],
  questions: [
    mc('What does `printf("%c%d\\n", \'B\', 7);` show?', ['B7', 'B 7', '667', '7B'], 0,
      'Nothing stands between the two places, so there is no space.', gives('B7', c`printf("%c%d\n", 'B', 7);`)),
    mc('What does `%6.2f` mean?', ['6 places wide, with 2 decimals', '6 decimals', '6 digits before the point', '2 places wide'], 0,
      'The width counts everything: digits, the point and spaces.', gives('|  9.50|', c`printf("|%6.2f|\n", 9.5);`)),
    mc('What does `printf("%02d\\n", 45);` show?', ['45', '045', '0045', '4'], 0,
      '45 already fills the two places.', gives('45', c`printf("%02d\n", 45);`)),
    mc('How many minutes after midnight is 2:30?', ['150', '230', '32', '90'], 0,
      '2 times 60, plus 30.', gives('150', c`printf("%d\n", 2 * 60 + 30);`)),
    mc('What do `200 / 60` and `200 % 60` give?', ['3 and 20', '3.33 and 0', '20 and 3', '4 and 20'], 0,
      '200 minutes are 3 hours and 20 minutes.', gives('3 20', c`printf("%d %d\n", 200 / 60, 200 % 60);`)),
    mc('Why is `price` a `double` and not an `int`?', ['It has cents', 'It is bigger than an int', 'It never changes', 'It is text'], 0,
      'An `int` would drop everything after the point.'),
  ],
})
