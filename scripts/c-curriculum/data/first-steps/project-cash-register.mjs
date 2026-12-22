// First steps side quest (hard): A cash register. Lesson, Try-it snippets, challenges and quiz.
import { c, gives, inMain, makeProject, matches, mc, program, programWith, snippet } from '../_builders.mjs'

const shown = 'Change: 12.37\n10 x 1\n5 x 0\n2 x 1\n1 x 0\nCents: 37'

export default makeProject('hard', {
  id: 'proj_cash_register',
  title: 'A cash register',
  paragraphs: [
    'A cash register reads what something costs and what the customer pays. It then works out the change, in as few notes and coins as possible.',
    'For the input `7.63 20` (the price, then what was paid) the finished program shows:',
    '```text\nChange: 12.37\n10 x 1\n5 x 0\n2 x 1\n1 x 0\nCents: 37\n```',
    'Money is a good reason to be careful with decimals: a `double` can\'t hold 7.63 exactly. Real programs count in whole **cents**. Turn each amount into cents once, with `round(amount * 100)`, and use `int` from then on.',
    'Finding the notes is a job for `/` and `%`. With 12 left to give back, `12 / 10` is 1 note of 10, and `12 % 10` leaves 2. Go on with the 2 for the next smaller size.',
    'Do it step by step. The last challenge puts the register together.',
  ],
  sandboxCode: programWith(['math.h'], c`double price = 7.63;
int cents = round(price * 100);
printf("%d cents\n", cents);`),
  sandboxSnippets: [
    snippet('Why round?', program(c`double price = 0.29;
int cut_off = price * 100;
printf("%d\n", cut_off); // 28: one cent is lost
printf("%.17f\n", price * 100);`)),
    snippet('Notes', program(c`int left = 37;
printf("10 x %d\n", left / 10);
left = left % 10;
printf("5 x %d\n", left / 5);`)),
  ],
  challenges: [
    inMain('easy', 'Into cents', {
      prompt: 'Put the price in whole cents in an `int` called `cents`, using `round`. Show it.',
      headers: ['math.h'],
      given: c`double price = 0.29;`,
      add: c`int cents = round(price * 100);
printf("%d\n", cents);`,
      hint: '`int cents = round(price * 100);`. Without `round` you would lose a cent here.',
      shows: '29',
      again: { swap: [['price = 0.29', 'price = 7.63']], shows: '763' },
    }),
    inMain('easy', 'Back to an amount', {
      prompt: 'Show the cents as an amount, like `12.37`, using only `/` and `%`. The cents always take two places.',
      given: c`int cents = 1237;`,
      add: c`printf("%d.%02d\n", cents / 100, cents % 100);`,
      hint: '`cents / 100` and `cents % 100`, with the format `%d.%02d`.',
      shows: '12.37',
      again: { swap: [['cents = 1237', 'cents = 405']], shows: '4.05' },
    }),
    inMain('medium', 'The change', {
      prompt: 'Read the price and what was paid, and show the change in cents. The input is `7.63 20`.',
      headers: ['math.h'],
      given: c`double price = 0, paid = 0;`,
      add: c`scanf("%lf %lf", &price, &paid);
int change = round(paid * 100) - round(price * 100);
printf("%d\n", change);`,
      hint: 'Turn both into cents with `round`, then subtract.',
      input: '7.63 20\n',
      shows: '1237',
      again: { input: '0.29 1\n', shows: '71' },
    }),
    inMain('medium', 'Tens and the rest', {
      prompt: 'Show how many notes of 10 fit in `amount`, then what is left, with a space between.',
      given: c`int amount = 47;`,
      add: c`printf("%d %d\n", amount / 10, amount % 10);`,
      hint: '`amount / 10` notes, and `amount % 10` is left.',
      shows: '4 7',
      again: { swap: [['amount = 47', 'amount = 120']], shows: '12 0' },
    }),
    inMain('hard', 'All the notes', {
      prompt: 'Split `left` into tens, fives, twos and ones, always as many of the biggest as possible:\n\n```text\n10 x 1\n5 x 1\n2 x 1\n1 x 1\n```',
      given: c`int left = 18;`,
      add: c`printf("10 x %d\n", left / 10);
left %= 10;
printf("5 x %d\n", left / 5);
left %= 5;
printf("2 x %d\n", left / 2);
left %= 2;
printf("1 x %d\n", left);`,
      hint: 'After each line, keep only the rest: `left %= 10;`, then `left %= 5;`, then `left %= 2;`.',
      shows: '10 x 1\n5 x 1\n2 x 1\n1 x 1',
      again: { swap: [['left = 18', 'left = 34']], shows: '10 x 3\n5 x 0\n2 x 2\n1 x 0' },
    }),
    inMain('expert', 'The whole register', {
      prompt: `Read the price and what was paid. Show the change, the notes and coins for the whole part, and the cents that are left. For the input \`7.63 20\`:\n\n\`\`\`text\n${shown}\n\`\`\``,
      headers: ['math.h'],
      given: c`double price = 0, paid = 0;`,
      add: c`scanf("%lf %lf", &price, &paid);
int change = round(paid * 100) - round(price * 100);
printf("Change: %d.%02d\n", change / 100, change % 100);
int left = change / 100;
printf("10 x %d\n", left / 10);
left %= 10;
printf("5 x %d\n", left / 5);
left %= 5;
printf("2 x %d\n", left / 2);
left %= 2;
printf("1 x %d\n", left);
printf("Cents: %d\n", change % 100);`,
      hint: 'Work out `change` in cents first. The whole part is `change / 100`, and the cents are `change % 100`.',
      input: '7.63 20\n',
      shows: shown,
      again: { input: '1.95 50\n', shows: 'Change: 48.05\n10 x 4\n5 x 1\n2 x 1\n1 x 1\nCents: 5' },
      tests: [['Uses round', matches('\\bround\\s*\\(')]],
    }),
  ],
  questions: [
    mc('Why count money in whole cents?', ['A double can\'t hold every amount exactly', 'An int is always bigger', 'printf can\'t show decimals', 'Cents are easier to read'], 0,
      'Whole numbers are exact, so no cent gets lost.', gives('28', c`double price = 0.29;
int cents = price * 100;
printf("%d\n", cents);`)),
    mc('What does `1237 / 100` give?', ['12', '12.37', '37', '13'], 0,
      'Whole-number division drops the rest.', gives('12', c`printf("%d\n", 1237 / 100);`)),
    mc('What does `1237 % 100` give?', ['37', '12', '0.37', '3'], 0,
      'The remainder is the number of cents.', gives('37', c`printf("%d\n", 1237 % 100);`)),
    mc('After `int left = 18;` and `left %= 10;`, what is `left`?', ['8', '1', '1.8', '10'], 0,
      '`left %= 10` is short for `left = left % 10`.', gives('8', c`int left = 18;
left %= 10;
printf("%d\n", left);`)),
    mc('What does `printf("%d.%02d\\n", 4, 5);` show?', ['4.05', '4.5', '4.50', '45'], 0,
      '`%02d` fills up with a zero.', gives('4.05', c`printf("%d.%02d\n", 4, 5);`)),
    mc('Why start with the biggest note?', ['It gives the fewest notes and coins', 'C needs it that way', 'Small coins come first in memory', 'It avoids a remainder'], 0,
      'Taking as many big ones as possible leaves less for the small ones.'),
  ],
})
