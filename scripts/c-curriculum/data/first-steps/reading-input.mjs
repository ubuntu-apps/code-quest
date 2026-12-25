// First steps: Reading input with scanf. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, inMain, makeTopic, matches, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'reading_input',
  title: 'Reading input with scanf',
  paragraphs: [
    'A program gets more useful when it can work with what someone types. `scanf` reads input, using the same kind of places as `printf`. In the sandbox, type the input in the **Input** box before you press Run.',
    example(c`int age = 0;
scanf("%d", &age);
printf("Next year you will be %d\n", age + 1);`),
    'Note the `&` in `&age`. It means "the address of age": the place in memory where the value is kept. `scanf` needs to know **where** to put the number. `printf` only needs the value, so it gets `age` without `&`.',
    'One `scanf` can read several values: `scanf("%d %d", &a, &b)` reads two numbers. It doesn\'t matter if they are separated by a space or a new line.',
    'A `double` is read with `%lf` (that is the letter l, then f). This is an odd difference to remember: `%lf` in `scanf`, `%f` in `printf`.',
    example(c`double price = 0;
int amount = 0;
scanf("%lf %d", &price, &amount);
printf("%.2f\n", price * amount);`),
    'A word needs room for several letters: `char name[20];` makes room for 19 letters and a hidden end mark. Read it with `scanf("%19s", name)`. There is no `&` this time, because `name` already stands for a place in memory. The 19 stops it from reading more than fits. `%s` reads one word, up to the next space.',
    '`scanf` also tells you how many values it read: `int count = scanf("%d", &age);` puts 1 in `count` if it found a number and 0 if it found something else. Always start your variables with a value, because `scanf` leaves them alone when it can\'t read one.',
  ],
  sandboxCode: program(c`int age = 0;
scanf("%d", &age);
printf("Next year you will be %d\n", age + 1);`),
  sandboxSnippets: [
    snippet('Two numbers', program(c`// Type two numbers in the Input box, such as 4 9
int a = 0, b = 0;
scanf("%d %d", &a, &b);
printf("%d + %d = %d\n", a, b, a + b);`)),
    snippet('A decimal', program(c`// Type a number such as 2.5 in the Input box
double km = 0;
scanf("%lf", &km);
printf("%.2f km is %.0f m\n", km, km * 1000);`)),
    snippet('A word', program(c`// Type a name in the Input box
char name[20] = "nobody";
scanf("%19s", name);
printf("Hello, %s!\n", name);`)),
    snippet('Forgetting the &', program(c`// Shows an error: scanf needs &age.
int age = 0;
scanf("%d", age);
printf("%d\n", age);`)),
  ],
  readMore: CPPREF('io/fscanf', 'cppreference: scanf'),
  challenges: [
    inMain('easy', 'Read a number', {
      prompt: 'Read a whole number into `n` and show it. The input is `7`.',
      given: c`int n = 0;`,
      add: c`scanf("%d", &n);
printf("%d\n", n);`,
      hint: '`scanf("%d", &n);`, with `&` before the name.',
      input: '7\n',
      shows: '7',
      again: { input: '-31\n', shows: '-31' },
    }),
    inMain('easy', 'Twice as much', {
      prompt: 'Read a whole number and show it times 2. The input is `21`.',
      given: c`int n = 0;`,
      add: c`scanf("%d", &n);
printf("%d\n", n * 2);`,
      hint: 'Read into `&n`, then show `n * 2`.',
      input: '21\n',
      shows: '42',
      again: { input: '150\n', shows: '300' },
    }),
    inMain('easy', 'Add the ampersand', {
      prompt: 'This program doesn\'t compile. Fix the `scanf` so it reads the number of guests. The input is `12`.',
      starter: c`int guests = 0;
scanf("%d", guests);
printf("%d guests\n", guests);`,
      answer: c`int guests = 0;
scanf("%d", &guests);
printf("%d guests\n", guests);`,
      hint: '`scanf` needs the address: `&guests`.',
      input: '12\n',
      shows: '12 guests',
      again: { input: '5\n', shows: '5 guests' },
    }),
    inMain('medium', 'Add two numbers', {
      prompt: 'Read two whole numbers and show their sum. The input is `4 9`.',
      given: c`int a = 0, b = 0;`,
      add: c`scanf("%d %d", &a, &b);
printf("%d\n", a + b);`,
      hint: 'Read both at once: `scanf("%d %d", &a, &b);`',
      input: '4 9\n',
      shows: '13',
      again: { input: '20\n-5\n', shows: '15' },
    }),
    inMain('medium', 'Read a decimal', {
      prompt: 'Read a length in inches as a `double` and show it in centimetres (times 2.54) with 1 decimal. The input is `10.5`.',
      given: c`double inches = 0;`,
      add: c`scanf("%lf", &inches);
printf("%.1f\n", inches * 2.54);`,
      hint: 'A `double` is read with `%lf` and shown with `%.1f`.',
      input: '10.5\n',
      shows: '26.7',
      again: { input: '3\n', shows: '7.6' },
    }),
    inMain('medium', 'Say hello', {
      prompt: 'Read a name into `name` and greet them, like `Hello, Ada!`. The input is `Ada`.',
      given: c`char name[20] = "";`,
      add: c`scanf("%19s", name);
printf("Hello, %s!\n", name);`,
      hint: 'Use `%19s` and `name` without `&`.',
      input: 'Ada\n',
      shows: 'Hello, Ada!',
      again: { input: 'Grace\n', shows: 'Hello, Grace!' },
    }),
    inMain('hard', 'A bill to share', {
      prompt: 'Read the total of a bill (a `double`) and the number of people (an `int`). Show what each pays, with 2 decimals. The input is `48.60 4`.',
      hint: 'Make `double total = 0;` and `int people = 0;`, then `scanf("%lf %d", &total, &people);`',
      add: c`double total = 0;
int people = 0;
scanf("%lf %d", &total, &people);
printf("%.2f\n", total / people);`,
      input: '48.60 4\n',
      shows: '12.15',
      again: { input: '100 8\n', shows: '12.50' },
    }),
    inMain('hard', 'Name and points', {
      prompt: 'Read a name and two scores. Show the name and the total, like `Ben: 45`. The input is `Ben 20 25`.',
      hint: 'One `scanf` can read all three: `scanf("%19s %d %d", name, &first, &second);`',
      add: c`char name[20] = "";
int first = 0, second = 0;
scanf("%19s %d %d", name, &first, &second);
printf("%s: %d\n", name, first + second);`,
      input: 'Ben 20 25\n',
      shows: 'Ben: 45',
      again: { input: 'Zoe 7 0\n', shows: 'Zoe: 7' },
    }),
    inMain('expert', 'Read a time', {
      prompt: 'Read a time such as `9:45` and show how many minutes have passed since midnight. The input is `9:45`.',
      hint: 'Other characters in the format must match the input: `scanf("%d:%d", &hours, &minutes);`',
      add: c`int hours = 0, minutes = 0;
scanf("%d:%d", &hours, &minutes);
printf("%d\n", hours * 60 + minutes);`,
      input: '9:45\n',
      shows: '585',
      again: { input: '23:05\n', shows: '1385' },
    }),
    inMain('expert', 'How many were read?', {
      prompt: 'Try to read three whole numbers with one `scanf`, and show how many it read. The input is `5 8 x`, so the answer is 2.',
      given: c`int a = 0, b = 0, c = 0;`,
      add: c`int count = scanf("%d %d %d", &a, &b, &c);
printf("%d\n", count);`,
      hint: 'Keep what `scanf` gives back: `int count = scanf("%d %d %d", &a, &b, &c);`',
      input: '5 8 x\n',
      shows: '2',
      again: { input: '1 2 3\n', shows: '3' },
      tests: [['Keeps what scanf gives back', matches('=\\s*scanf|printf\\s*\\([^;]*scanf')], ['Uses scanf', uses('scanf')]],
    }),
  ],
  questions: [
    mc('Why does `scanf` need `&age` and not `age`?', ['It needs to know where to store the number', 'It makes the number positive', 'It joins two numbers', 'It shows the number'], 0,
      '`&` gives the address of the variable, so `scanf` can put a value there.', fails('format specifies type', c`int age = 0;
scanf("%d", age);`)),
    mc('Which line reads a double called `price`?', ['scanf("%lf", &price);', 'scanf("%f", &price);', 'scanf("%d", &price);', 'scanf("%lf", price);'], 0,
      '`scanf` uses `%lf` for a `double`.', fails('format specifies type', c`double price = 0;
scanf("%f", &price);`)),
    mc('What does `scanf("%d %d", &a, &b);` read from the input 8 3?', ['8 into a and 3 into b', '3 into a and 8 into b', '83 into a', '11 into a'], 0,
      'The values go to the variables in order.'),
    mc('In `char name[20];`, how many letters fit?', ['19', '20', '21', '18'], 0,
      'One place is needed for the hidden mark at the end of a text.'),
    mc('What does `%s` read from the input Ana Maria?', ['Ana', 'Ana Maria', 'Maria', 'Nothing'], 0,
      '`%s` stops at the first space.'),
    mc('What does `scanf` give back?', ['How many values it read', 'The value it read', 'The length of the input', 'Always 0'], 0,
      'That is how you find out whether the input was what you expected.'),
    mc('What happens to `n` if `scanf("%d", &n)` finds the text abc?', ['It keeps its old value', 'It becomes 0', 'It becomes abc', 'The program stops'], 0,
      '`scanf` stores nothing when it can\'t read a number, so give the variable a value first.'),
    mc('Why the 19 in `scanf("%19s", name)` for `char name[20]`?', ['So it never reads more than fits', 'So it reads 19 words', 'So it waits 19 seconds', 'So it shows 19 letters'], 0,
      'Without a limit, a long word would run past the end of `name`.'),
    qShort('Which character goes before the name of an `int` in `scanf`?', '&', 'The ampersand gives the variable\'s address.'),
  ],
})
