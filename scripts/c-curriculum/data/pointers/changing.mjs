// Pointers: Changing a value through a pointer. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'changing_through',
  title: 'Changing a value through a pointer',
  paragraphs: [
    'With `*p` you can also **change** the value at the address. The variable itself gets the new value, even though its name isn\'t in the line:',
    example(c`int lives = 3;
int *p = &lives;
*p = 5;
printf("%d\n", lives);`),
    '`*p` can stand wherever the variable could: `*p += 10;`, `*p = *p * 2;`, `if (*p > 3)`.',
    'Compare these two lines. They look alike, but do very different things:',
    '```text\n*p = *q;   copy the VALUE that q points at\n p =  q;   make p point at the same place as q\n```',
    'Be careful with `++`. The line `*p++;` doesn\'t add 1 to the value! C reads it as "move the pointer on". You need brackets: `(*p)++;`. Or simply write `*p += 1;`.',
    '`scanf` wants an address, and a pointer **is** one. So if you have a pointer, there is no `&`: `scanf("%d", p);` reads a number into the variable that `p` points at.',
    'What is this good for? One piece of code can work with different variables. The pointer decides which one. In the next stage, functions will use that.',
  ],
  sandboxCode: program(c`int red = 0, blue = 0;
int *team = &red;
*team += 3;
team = &blue;
*team += 5;
(*team)++;
printf("red %d, blue %d\n", red, blue);`),
  sandboxSnippets: [
    snippet('Value or address', program(c`int a = 1, b = 2;
int *p = &a, *q = &b;
*p = *q;
printf("a is %d\n", a);
p = q;
*p = 9;
printf("a is %d, b is %d\n", a, b);`)),
    snippet('scanf with a pointer', program(c`// Type a number in the Input box
int number = 0;
int *p = &number;
scanf("%d", p);
printf("%d\n", number * 2);`)),
    snippet('Two pointers, one variable', program(c`int money = 100;
int *mum = &money, *dad = &money;
*mum -= 30;
*dad -= 50;
printf("%d left\n", money);`)),
    snippet('Without brackets', program(c`// Shows an error: this moves the pointer.
int n = 5;
int *p = &n;
*p++;
printf("%d\n", n);`)),
  ],
  readMore: CPPREF('language/operator_member_access', 'cppreference: & and *'),
  challenges: [
    inMain('easy', 'A new value', {
      prompt: 'Give `volume` the value 80 through the pointer. The name `volume` may not be in your line.',
      starter: c`int volume = 20;
int *p = &volume;

printf("%d\n", volume);`,
      answer: c`int volume = 20;
int *p = &volume;
*p = 80;
printf("%d\n", volume);`,
      hint: '`*p = 80;`',
      shows: '80',
      again: { swap: [['printf("%d\\n", volume)', 'printf("%d %d\\n", volume, *p)']], shows: '80 80' },
      tests: [['Changes it through the pointer', matches('\\*\\s*p\\s*=\\s*80')]],
    }),
    inMain('easy', 'Twice as much', {
      prompt: 'Double the value that `p` points at.',
      starter: c`int amount = 35;
int *p = &amount;

printf("%d\n", amount);`,
      answer: c`int amount = 35;
int *p = &amount;
*p *= 2;
printf("%d\n", amount);`,
      hint: '`*p *= 2;` or `*p = *p * 2;`',
      shows: '70',
      again: { swap: [['35', '-4']], shows: '-8' },
      tests: [['Changes it through the pointer', matches('\\*\\s*p\\s*(?:\\*|\\+)?=')]],
    }),
    inMain('easy', 'One more', {
      prompt: 'This should add 1 to the value, but it gives an error. Fix that line.',
      starter: c`int visitors = 99;
int *p = &visitors;
*p++;
printf("%d\n", visitors);`,
      answer: c`int visitors = 99;
int *p = &visitors;
(*p)++;
printf("%d\n", visitors);`,
      hint: 'Put brackets around `*p`, so that the value counts up and not the pointer.',
      shows: '100',
      again: { swap: [['99', '0']], shows: '1' },
    }),
    inMain('medium', 'Copy the value', {
      prompt: 'The value of `b` should be copied to `a`, using the pointers. But the program only moves the pointer. Fix the marked line.',
      starter: c`int a = 10, b = 20;
int *p = &a, *q = &b;
p = q; // fix this
b = 30;
printf("%d %d\n", a, b);
printf("%d\n", *p);`,
      answer: c`int a = 10, b = 20;
int *p = &a, *q = &b;
*p = *q; // fix this
b = 30;
printf("%d %d\n", a, b);
printf("%d\n", *p);`,
      hint: 'For the values you need a star on both sides.',
      shows: '20 30\n20',
      again: { swap: [['b = 20', 'b = 7']], shows: '7 30\n7' },
    }),
    inMain('medium', 'Swap', {
      prompt: 'Swap the values of `a` and `b`, using only the pointers.',
      starter: c`int a = 3, b = 8;
int *p = &a, *q = &b;

printf("%d %d\n", a, b);`,
      answer: c`int a = 3, b = 8;
int *p = &a, *q = &b;
int kept = *p;
*p = *q;
*q = kept;
printf("%d %d\n", a, b);`,
      hint: 'Keep one value in a normal `int`: `int kept = *p;`. Then go on as usual, with stars.',
      shows: '8 3',
      again: { swap: [['a = 3', 'a = -1'], ['b = 8', 'b = 0']], shows: '0 -1' },
      tests: [['Uses the pointers', matches('\\*\\s*[pq]\\s*=\\s*[^=;]+;')]],
    }),
    inMain('medium', 'Read it in', {
      prompt: 'Read a number into the variable that `p` points at, using only `p`. The input is `64`.',
      starter: c`int first = 0, second = 0;
int *p = &second;

printf("%d %d\n", first, second);`,
      answer: c`int first = 0, second = 0;
int *p = &second;
scanf("%d", p);
printf("%d %d\n", first, second);`,
      hint: '`p` is already an address, so no `&`: `scanf("%d", p);`',
      input: '64\n',
      shows: '0 64',
      again: { input: '-3\n', shows: '0 -3' },
      tests: [['Reads through the pointer', matches('scanf\\s*\\([^;]*,\\s*p\\s*\\)')]],
    }),
    inMain('hard', 'The poorer one', {
      prompt: 'Whoever has less money gets 10 more. Make a pointer to that variable, and then change the value in **one** line. With equal amounts, `ann` gets it.',
      given: c`int ann = 40, ben = 25;`,
      add: c`int *poorer = &ann;
if (ben < ann) {
    poorer = &ben;
}
*poorer += 10;
printf("%d %d\n", ann, ben);`,
      hint: 'Start with a pointer to `ann`. If `ben` is smaller, let it point there. Then `*poorer += 10;`. At the end, show both, with a space between them.',
      shows: '40 35',
      again: [{ swap: [['ann = 40', 'ann = 25']], shows: '35 25' }, { swap: [['ann = 40', 'ann = 1']], shows: '11 25' }],
      tests: [['Changes it through a pointer', matches('\\*\\s*\\w+\\s*\\+=\\s*10|\\*\\s*(\\w+)\\s*=\\s*\\*\\s*\\1\\s*\\+\\s*10')]],
    }),
    inMain('hard', 'Two accounts', {
      prompt: 'Each line of the input has a letter and an amount: `a 50` puts 50 into account a, and `b -20` takes 20 out of account b. Use a pointer for the account that is meant. At the end show both, with a space between them. The input is `a 50`, `b 30`, `a -20`.',
      given: c`int a = 0, b = 0;
char letter = '?';
int amount = 0;`,
      add: c`while (scanf(" %c %d", &letter, &amount) == 2) {
    int *account = &a;
    if (letter == 'b') {
        account = &b;
    }
    *account += amount;
}
printf("%d %d\n", a, b);`,
      hint: 'In each round: `int *account = &a;`, and if the letter is b, `account = &b;`. Then one line changes the amount.',
      input: 'a 50\nb 30\na -20\n',
      shows: '30 30',
      again: { input: 'b 5\nb 5\nb -1\n', shows: '0 9' },
      tests: [['Uses a pointer', matches('\\*\\s*\\w+\\s*\\+=\\s*amount|\\*\\s*(\\w+)\\s*=\\s*\\*\\s*\\1\\s*\\+\\s*amount')]],
    }),
    inMain('expert', 'Taking turns', {
      prompt: 'Ann and Ben take turns, and Ann begins. The input has the points of each turn. Add them to the right player with a pointer `current`, which changes to the other player after each turn. At the end show both totals, with a space between them. The input is `3 5 4 1 2`.',
      given: c`int ann = 0, ben = 0;
int *current = &ann;
int points = 0;`,
      add: c`while (scanf("%d", &points) == 1) {
    *current += points;
    current = current == &ann ? &ben : &ann;
}
printf("%d %d\n", ann, ben);`,
      hint: 'You can ask where the pointer points: `current == &ann`. If so, let it point at `ben`, otherwise at `ann`.',
      input: '3 5 4 1 2\n',
      shows: '9 6',
      again: [{ input: '7\n', shows: '7 0' }, { input: '1 10 1 10\n', shows: '2 20' }],
    }),
    inMain('expert', 'Fill up the lowest', {
      prompt: 'There are three jars. Put in 6 marbles, one at a time, always into the jar that has the fewest at that moment (the first of them, if there are several). Use a pointer to that jar. Then show all three with spaces between them.',
      given: c`int a = 4, b = 1, c = 3;`,
      add: c`for (int i = 0; i < 6; i++) {
    int *lowest = &a;
    if (b < *lowest) {
        lowest = &b;
    }
    if (c < *lowest) {
        lowest = &c;
    }
    (*lowest)++;
}
printf("%d %d %d\n", a, b, c);`,
      hint: 'In each round, start with a pointer to `a`. Compare `b` with `*lowest`, and then `c` with `*lowest`. At the end of the round: `(*lowest)++;`',
      shows: '5 5 4',
      again: [{ swap: [['a = 4, b = 1, c = 3', 'a = 0, b = 0, c = 0']], shows: '2 2 2' }, { swap: [['a = 4, b = 1, c = 3', 'a = 0, b = 20, c = 9']], shows: '6 20 9' }],
      tests: [['Changes it through a pointer', matches('\\(\\s*\\*\\s*\\w+\\s*\\)\\s*\\+\\+|\\+\\+\\s*\\*|\\*\\s*\\w+\\s*\\+=\\s*1|\\*\\s*(\\w+)\\s*=\\s*\\*\\s*\\1\\s*\\+\\s*1')]],
    }),
  ],
  questions: [
    mc('What does this show?\n\n```\nint a = 1;\nint *p = &a;\n*p = 7;\nprintf("%d\\n", a);\n```', ['7', '1', '8', 'An address'], 0,
      '`*p` is `a` itself.', gives('7', c`int a = 1;
int *p = &a;
*p = 7;
printf("%d\n", a);`)),
    mc('How do you add 1 to the value that `p` points at?', ['(*p)++;', '*p++;', 'p++;', '&p++;'], 0,
      'Without the brackets, the pointer moves on.', fails('expression result unused', c`int a = 1;
int *p = &a;
*p++;`)),
    mc('What does `*p = *q;` do?', ['It copies the value', 'It makes p point where q points', 'It swaps the values', 'It compares them'], 0,
      'Both pointers stay where they are.', gives('2 0', c`int a = 1, b = 2;
int *p = &a, *q = &b;
*p = *q;
printf("%d %d\n", a, p == q);`)),
    mc('And what does `p = q;` do?', ['It makes p point where q points', 'It copies the value', 'It swaps the pointers', 'Nothing'], 0,
      'No value changes.', gives('1 1', c`int a = 1, b = 2;
int *p = &a, *q = &b;
p = q;
printf("%d %d\n", a, p == q);`)),
    mc('`int *p = &age;` How do you read a number into `age` through `p`?', ['scanf("%d", p);', 'scanf("%d", &p);', 'scanf("%d", *p);', 'scanf(p);'], 0,
      '`p` already is the address.'),
    mc('`p` and `q` both point at `a`, which is 10. After `*p += 5; *q += 5;`, what is `a`?', ['20', '15', '10', '5'], 0,
      'Both change the same variable.', gives('20', c`int a = 10;
int *p = &a, *q = &a;
*p += 5;
*q += 5;
printf("%d\n", a);`)),
    mc('`int a = 4, b = 6; int *p = &a; p = &b; *p = 0;` What are `a` and `b` now?', ['4 and 0', '0 and 6', '0 and 0', '4 and 6'], 0,
      'When the value changes, `p` points at `b`.', gives('4 0', c`int a = 4, b = 6;
int *p = &a;
p = &b;
*p = 0;
printf("%d %d\n", a, b);`)),
    mc('What is good about working through a pointer?', ['The same line can work with different variables', 'It makes numbers larger', 'It saves the end mark', 'Variables need no type'], 0,
      'The pointer decides which one is meant.'),
    qShort('`int n = 6; int *p = &n; *p = *p * *p;` What is `n` now?', '36', 'The value times itself.', gives('36', c`int n = 6;
int *p = &n;
*p = *p * *p;
printf("%d\n", n);`)),
  ],
})
