// Decisions and loops: switch. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'switch',
  title: 'switch',
  paragraphs: [
    'When you compare one variable with a list of fixed values, `switch` is easier to read than a long `else if` chain.',
    example(c`int day = 2;
switch (day) {
    case 1:
        printf("Monday\n");
        break;
    case 2:
        printf("Tuesday\n");
        break;
    default:
        printf("Another day\n");
}`),
    'C jumps to the `case` with the same value and runs the lines from there. `break;` ends the `switch`. `default` is for every other value, like the last `else`.',
    'Don\'t forget `break`. Without it, C simply runs on into the next `case`, whatever its value. This is called **falling through**, and it is one of the best-known traps in C.',
    'Sometimes falling through is just what you want. Several cases in a row can share the same lines:',
    example(c`char answer = 'Y';
switch (answer) {
    case 'y':
    case 'Y':
        printf("Yes\n");
        break;
    case 'n':
    case 'N':
        printf("No\n");
        break;
    default:
        printf("Please answer y or n\n");
}`),
    'A `switch` works with whole numbers and characters, not with `double` or text. Each `case` needs a fixed value: `case 5:` or `case \'a\':` works, but `case x > 5:` doesn\'t. For ranges, use `else if`.',
  ],
  sandboxCode: program(c`int day = 2;
switch (day) {
    case 1:
        printf("Monday\n");
        break;
    case 2:
        printf("Tuesday\n");
        break;
    default:
        printf("Another day\n");
}`),
  sandboxSnippets: [
    snippet('A menu', program(c`// Type 1, 2 or something else in the Input box
int choice = 0;
scanf("%d", &choice);
switch (choice) {
    case 1:
        printf("New game\n");
        break;
    case 2:
        printf("Load game\n");
        break;
    default:
        printf("Unknown choice\n");
}`)),
    snippet('Without break', program(c`int n = 1;
switch (n) {
    case 1:
        printf("one\n");
    case 2:
        printf("two\n");
    default:
        printf("more\n");
}`)),
    snippet('Shared cases', program(c`int day = 7;
switch (day) {
    case 6:
    case 7:
        printf("Weekend\n");
        break;
    default:
        printf("Weekday\n");
}`)),
    snippet('Same case twice', program(c`// Shows an error: case 1 is there twice.
int n = 1;
switch (n) {
    case 1:
        printf("one\n");
        break;
    case 1:
        printf("one again\n");
        break;
}`)),
  ],
  readMore: CPPREF('language/switch', 'cppreference: switch'),
  challenges: [
    inMain('easy', 'A small menu', {
      prompt: 'Use `switch` to show `Tea` for 1, `Coffee` for 2 and `Water` for anything else.',
      given: c`int choice = 2;`,
      add: c`switch (choice) {
    case 1:
        printf("Tea\n");
        break;
    case 2:
        printf("Coffee\n");
        break;
    default:
        printf("Water\n");
}`,
      hint: 'Each `case` ends with `break;`. Use `default:` for the rest.',
      shows: 'Coffee',
      again: [{ swap: [['choice = 2', 'choice = 1']], shows: 'Tea' }, { swap: [['choice = 2', 'choice = 9']], shows: 'Water' }],
      tests: [['Uses switch', uses('switch')]],
    }),
    inMain('easy', 'Add the breaks', {
      prompt: 'For 1 this shows all three lines. Add what is missing, so it shows only `Low`.',
      starter: c`int level = 1;
switch (level) {
    case 1:
        printf("Low\n");
    case 2:
        printf("Medium\n");
    default:
        printf("High\n");
}`,
      answer: c`int level = 1;
switch (level) {
    case 1:
        printf("Low\n");
        break;
    case 2:
        printf("Medium\n");
        break;
    default:
        printf("High\n");
}`,
      hint: 'Put `break;` at the end of each `case`.',
      shows: 'Low',
      again: [{ swap: [['level = 1', 'level = 2']], shows: 'Medium' }, { swap: [['level = 1', 'level = 5']], shows: 'High' }],
      tests: [['Keeps the switch', uses('switch')]],
    }),
    inMain('easy', 'Directions', {
      prompt: 'Use `switch` to show `North`, `South`, `East` or `West` for the letters `N`, `S`, `E` and `W`. Show `Lost` for anything else.',
      given: c`char way = 'E';`,
      add: c`switch (way) {
    case 'N':
        printf("North\n");
        break;
    case 'S':
        printf("South\n");
        break;
    case 'E':
        printf("East\n");
        break;
    case 'W':
        printf("West\n");
        break;
    default:
        printf("Lost\n");
}`,
      hint: 'A `case` can be a character in single quotes: `case \'N\':`',
      shows: 'East',
      again: [{ swap: [["way = 'E'", "way = 'S'"]], shows: 'South' }, { swap: [["way = 'E'", "way = 'x'"]], shows: 'Lost' }],
      tests: [['Uses switch', uses('switch')]],
    }),
    inMain('medium', 'Capital or small', {
      prompt: 'Read a letter. For `q` or `Q` show `Bye`, and for anything else show `Go on`. Use a `switch` with two cases that share their lines. The input is `Q`.',
      given: c`char key = '?';
scanf(" %c", &key);`,
      add: c`switch (key) {
    case 'q':
    case 'Q':
        printf("Bye\n");
        break;
    default:
        printf("Go on\n");
}`,
      hint: 'Write `case \'q\':` and `case \'Q\':` right below each other.',
      input: 'Q\n',
      shows: 'Bye',
      again: [{ input: 'q\n', shows: 'Bye' }, { input: 'x\n', shows: 'Go on' }],
      tests: [['Uses switch', uses('switch')]],
    }),
    inMain('medium', 'Days in a month', {
      prompt: 'Use `switch` to show how many days the month has (not a leap year): 28 for 2, 30 for 4, 6, 9 and 11, and 31 for the rest.',
      given: c`int month = 6;`,
      add: c`switch (month) {
    case 2:
        printf("28\n");
        break;
    case 4:
    case 6:
    case 9:
    case 11:
        printf("30\n");
        break;
    default:
        printf("31\n");
}`,
      hint: 'Put the four cases with 30 days in a row, then their lines once.',
      shows: '30',
      again: [
        { swap: [['month = 6', 'month = 2']], shows: '28' },
        { swap: [['month = 6', 'month = 11']], shows: '30' },
        { swap: [['month = 6', 'month = 8']], shows: '31' },
      ],
      tests: [['Uses switch', uses('switch')]],
    }),
    inMain('medium', 'Set a price', {
      prompt: 'Use `switch` to give `price` a value: 3 for size `S`, 4 for `M` and 5 for `L`. Then show the price for `cups` cups.',
      given: c`char size = 'M';
int cups = 3;
int price = 0;`,
      add: c`switch (size) {
    case 'S':
        price = 3;
        break;
    case 'M':
        price = 4;
        break;
    case 'L':
        price = 5;
        break;
}
printf("%d\n", price * cups);`,
      hint: 'Inside the cases only change `price`. Show the result once, after the `switch`.',
      shows: '12',
      again: [{ swap: [["size = 'M'", "size = 'L'"], ['cups = 3', 'cups = 2']], shows: '10' }, { swap: [["size = 'M'", "size = 'S'"]], shows: '9' }],
      tests: [['Uses switch', uses('switch')]],
    }),
    inMain('hard', 'A calculator', {
      prompt: 'Read a number, a sign and a number, and show the result. The sign is `+`, `-` or `*`. For another sign, show `Unknown`. The input is `6 * 7`.',
      given: c`int a = 0, b = 0;
char sign = '?';
scanf("%d %c %d", &a, &sign, &b);`,
      add: c`switch (sign) {
    case '+':
        printf("%d\n", a + b);
        break;
    case '-':
        printf("%d\n", a - b);
        break;
    case '*':
        printf("%d\n", a * b);
        break;
    default:
        printf("Unknown\n");
}`,
      hint: 'Use the sign for the `switch`: `case \'+\':` and so on.',
      input: '6 * 7\n',
      shows: '42',
      again: [{ input: '6 - 7\n', shows: '-1' }, { input: '30 + 5\n', shows: '35' }, { input: '4 ? 4\n', shows: 'Unknown' }],
      tests: [['Uses switch', uses('switch')]],
    }),
    inMain('hard', 'From else if to switch', {
      prompt: 'Rewrite this chain as a `switch`.',
      starter: c`int code = 404;
if (code == 200) {
    printf("OK\n");
} else if (code == 404) {
    printf("Not found\n");
} else if (code == 500) {
    printf("Server error\n");
} else {
    printf("Code %d\n", code);
}`,
      answer: c`int code = 404;
switch (code) {
    case 200:
        printf("OK\n");
        break;
    case 404:
        printf("Not found\n");
        break;
    case 500:
        printf("Server error\n");
        break;
    default:
        printf("Code %d\n", code);
}`,
      hint: 'Every `==` becomes a `case`, and the last `else` becomes `default`.',
      shows: 'Not found',
      again: [{ swap: [['code = 404', 'code = 200']], shows: 'OK' }, { swap: [['code = 404', 'code = 301']], shows: 'Code 301' }],
      tests: [['Uses switch instead of if', matches('^(?![\\s\\S]*\\bif\\b)[\\s\\S]*\\bswitch\\b')]],
    }),
    inMain('expert', 'The twelve days', {
      prompt: 'Use falling through on purpose. On day 3 you get everything from day 3, 2 and 1:\n\n```text\nThree hens\nTwo doves\nA partridge\n```\n\nOn day 2 you get the last two lines, and on day 1 only the last. Show each text only once in your code.',
      given: c`int day = 3;`,
      add: c`switch (day) {
    case 3:
        printf("Three hens\n");
    case 2:
        printf("Two doves\n");
    case 1:
        printf("A partridge\n");
}`,
      hint: 'Start with `case 3:` and leave out every `break`.',
      shows: 'Three hens\nTwo doves\nA partridge',
      again: [{ swap: [['day = 3', 'day = 2']], shows: 'Two doves\nA partridge' }, { swap: [['day = 3', 'day = 1']], shows: 'A partridge' }],
      tests: [['Shows the partridge in one place', matches('^(?:(?!partridge)[\\s\\S])*partridge(?:(?!partridge)[\\s\\S])*$')], ['Uses switch', uses('switch')]],
    }),
    inMain('expert', 'Grades with a trick', {
      prompt: 'A `switch` can\'t test ranges, but `points / 10` gives the tens. Use it in a `switch` to show `A` for 90 to 100, `B` for 80 to 89, `C` for 70 to 79 and `F` for less.',
      given: c`int points = 85;`,
      add: c`switch (points / 10) {
    case 10:
    case 9:
        printf("A\n");
        break;
    case 8:
        printf("B\n");
        break;
    case 7:
        printf("C\n");
        break;
    default:
        printf("F\n");
}`,
      hint: '`switch (points / 10)`: 85 gives 8. Remember that 100 gives 10.',
      shows: 'B',
      again: [
        { swap: [['points = 85', 'points = 100']], shows: 'A' },
        { swap: [['points = 85', 'points = 70']], shows: 'C' },
        { swap: [['points = 85', 'points = 69']], shows: 'F' },
      ],
      tests: [['Uses switch', uses('switch')]],
    }),
  ],
  questions: [
    mc('What does `break;` do in a `switch`?', ['It ends the switch', 'It ends the program', 'It goes to default', 'It goes back to the top'], 0,
      'The program goes on after the closing curly bracket.'),
    mc('What does this show when `n` is 1?\n\n```\nswitch (n) {\n    case 1:\n        printf("A");\n    case 2:\n        printf("B");\n}\n```', ['AB', 'A', 'B', 'Nothing'], 0,
      'There is no `break`, so it falls through into `case 2`.', gives('AB', c`int n = 1;
switch (n) {
    case 1:
        printf("A");
    case 2:
        printf("B");
}`)),
    mc('When do the lines after `default:` run?', ['When no case fits', 'Always', 'Before the cases', 'Only for 0'], 0,
      'It is like the last `else`.'),
    mc('Which type can\'t be used in a `switch`?', ['double', 'int', 'char', 'long long'], 0,
      'A `switch` needs whole numbers or characters.', fails('integer', c`double d = 1.5;
switch (d) {
    case 1:
        printf("A\n");
}`)),
    mc('Which `case` is allowed?', ['case \'x\':', 'case n > 5:', 'case 1 to 5:', 'case "yes":'], 0,
      'A `case` needs one fixed whole number or character.', gives('ok', c`char k = 'x';
switch (k) {
    case 'x':
        printf("ok\n");
}`)),
    mc('How do two cases share the same lines?', ['Write them right below each other', 'Join them with &&', 'Write the lines twice', 'It isn\'t possible'], 0,
      'The first one falls through into the second.'),
    mc('What happens when no `case` fits and there is no `default`?', ['Nothing in the switch runs', 'The first case runs', 'It is an error', 'The last case runs'], 0,
      'The program goes on after the `switch`.', gives('end', c`int n = 9;
switch (n) {
    case 1:
        printf("one\n");
}
printf("end\n");`)),
    mc('When is `else if` the better choice?', ['For ranges such as points >= 90', 'For a menu with fixed numbers', 'For the letters of a menu', 'Never'], 0,
      'A `case` can only be equal to a value.'),
    qShort('What is falling through caused by? Type the word that is missing from the `case`.', 'break', 'Without it, C runs on into the next `case`.'),
  ],
})
