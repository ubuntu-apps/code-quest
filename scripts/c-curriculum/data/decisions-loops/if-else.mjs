// Decisions and loops: if and else. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'if_else',
  title: 'if and else',
  paragraphs: [
    'So far every line of your programs has run, from top to bottom. With `if`, some lines only run when something is true.',
    example(c`int age = 15;
if (age < 18) {
    printf("Child ticket\n");
}
printf("Enjoy the film\n");`),
    'The question goes in round brackets and is called the **condition**. The lines between the curly brackets belong to the `if`: they run when the condition is true, and are skipped when it is false. The last line above always runs.',
    'Add `else` for what should happen when the condition is false. Exactly one of the two parts runs.',
    example(c`int points = 42;
if (points >= 50) {
    printf("Passed\n");
} else {
    printf("Try again\n");
}`),
    'Move the lines inside the curly brackets 4 spaces to the right. C doesn\'t need it, but it shows at a glance which lines belong together. Without curly brackets, only the **first** line after the `if` belongs to it, so it is safest to always write them.',
    'Two mistakes are so common that CodeQuest reports them as errors. `if (x = 5)` stores 5 instead of comparing: write `==`. And `if (x > 5);` has a semicolon too early, so the `if` controls nothing.',
    'A variable made inside curly brackets exists only there. If you need it afterwards, make it before the `if` and change it inside.',
  ],
  sandboxCode: program(c`int age = 15;
if (age < 18) {
    printf("Child ticket\n");
} else {
    printf("Adult ticket\n");
}`),
  sandboxSnippets: [
    snippet('Only if', program(c`int battery = 12;
if (battery < 20) {
    printf("Battery low\n");
}
printf("Done\n");`)),
    snippet('Two ways', program(c`// Type a number in the Input box
int n = 0;
scanf("%d", &n);
if (n % 2 == 0) {
    printf("%d is even\n", n);
} else {
    printf("%d is odd\n", n);
}`)),
    snippet('Change a variable', program(c`double price = 80;
int member = 1;
if (member == 1) {
    price = price * 0.9;
}
printf("%.2f\n", price);`)),
    snippet('= or ==', program(c`// Shows an error: one = stores a value.
int lives = 3;
if (lives = 0) {
    printf("Game over\n");
}`)),
  ],
  readMore: CPPREF('language/if', 'cppreference: if'),
  challenges: [
    inMain('easy', 'Low battery', {
      prompt: 'Show `Charge me` if `battery` is below 20. Otherwise show nothing.',
      given: c`int battery = 15;`,
      add: c`if (battery < 20) {
    printf("Charge me\n");
}`,
      hint: '`if (battery < 20) {` … `}` with a `printf` inside.',
      shows: 'Charge me',
      again: { swap: [['battery = 15', 'battery = 20']], shows: '' },
    }),
    inMain('easy', 'Pass or fail', {
      prompt: 'Show `Passed` if `points` is at least 50, and `Failed` if not.',
      given: c`int points = 50;`,
      add: c`if (points >= 50) {
    printf("Passed\n");
} else {
    printf("Failed\n");
}`,
      hint: 'At least 50 is `points >= 50`. The other text goes in the `else` part.',
      shows: 'Passed',
      again: { swap: [['points = 50', 'points = 49']], shows: 'Failed' },
    }),
    inMain('easy', 'Even or odd', {
      prompt: 'Read a whole number and show `even` or `odd`. The input is `7`.',
      given: c`int n = 0;
scanf("%d", &n);`,
      add: c`if (n % 2 == 0) {
    printf("even\n");
} else {
    printf("odd\n");
}`,
      hint: 'An even number has nothing left over: `n % 2 == 0`.',
      input: '7\n',
      shows: 'odd',
      again: { input: '18\n', shows: 'even' },
    }),
    inMain('medium', 'The larger one', {
      prompt: 'Show the larger of `a` and `b`.',
      given: c`int a = 14;
int b = 9;`,
      add: c`if (a > b) {
    printf("%d\n", a);
} else {
    printf("%d\n", b);
}`,
      hint: 'If `a > b`, show `a`. Otherwise show `b`.',
      shows: '14',
      again: { swap: [['a = 14', 'a = 3']], shows: '9' },
    }),
    inMain('medium', 'Member price', {
      prompt: 'Members (`member` is 1) pay 10 less. Show the price to pay.',
      given: c`int price = 60;
int member = 1;`,
      add: c`if (member == 1) {
    price = price - 10;
}
printf("%d\n", price);`,
      hint: 'Change `price` inside the `if`, and show it once, after the `if`.',
      shows: '50',
      again: { swap: [['member = 1', 'member = 0']], shows: '60' },
    }),
    inMain('medium', 'The missing brackets', {
      prompt: 'It isn\'t raining, but this still shows `Take an umbrella`. Fix it with curly brackets, so both lines belong to the `if`. With no rain, only `Go out` is shown.',
      starter: c`int rain = 0;
if (rain == 1)
    printf("It is raining\n");
    printf("Take an umbrella\n");
printf("Go out\n");`,
      answer: c`int rain = 0;
if (rain == 1) {
    printf("It is raining\n");
    printf("Take an umbrella\n");
}
printf("Go out\n");`,
      hint: 'Put `{` after `(rain == 1)` and `}` after the umbrella line.',
      shows: 'Go out',
      again: { swap: [['rain = 0', 'rain = 1']], shows: 'It is raining\nTake an umbrella\nGo out' },
    }),
    inMain('hard', 'Always positive', {
      prompt: 'Show the difference between `a` and `b` as a number that is never negative. Use `if`, without `abs`.',
      given: c`int a = 3;
int b = 11;`,
      add: c`int difference = a - b;
if (difference < 0) {
    difference = -difference;
}
printf("%d\n", difference);`,
      hint: 'Work out `a - b`. If it is below 0, turn it round with `-difference`.',
      shows: '8',
      again: { swap: [['a = 3', 'a = 20']], shows: '9' },
      tests: [['Uses if', matches('\\bif\\s*\\(')]],
    }),
    inMain('hard', 'Safe division', {
      prompt: 'Read two whole numbers. Show the first divided by the second, or `Cannot divide by 0`. The input is `20 5`.',
      given: c`int a = 0, b = 0;
scanf("%d %d", &a, &b);`,
      add: c`if (b == 0) {
    printf("Cannot divide by 0\n");
} else {
    printf("%d\n", a / b);
}`,
      hint: 'Check `b` before you divide.',
      input: '20 5\n',
      shows: '4',
      again: { input: '7 0\n', shows: 'Cannot divide by 0' },
    }),
    inMain('expert', 'In the right order', {
      prompt: 'Show the two numbers with the smaller one first and a space between.',
      given: c`int first = 30;
int second = 12;`,
      add: c`if (first > second) {
    int kept = first;
    first = second;
    second = kept;
}
printf("%d %d\n", first, second);`,
      hint: 'If `first` is larger, swap them with a third variable. Then show both.',
      shows: '12 30',
      again: { swap: [['first = 30', 'first = 5']], shows: '5 12' },
    }),
    inMain('expert', 'Parking', {
      prompt: 'Parking costs 2 per hour, and every hour that has started counts. The first hour is free. Show the cost for `minutes`: 60 minutes cost 0, and 61 minutes cost 2.',
      given: c`int minutes = 61;`,
      add: c`int cost = 0;
if (minutes > 60) {
    int extra = minutes - 60;
    cost = (extra + 59) / 60 * 2;
}
printf("%d\n", cost);`,
      hint: 'If there are more than 60 minutes, take 60 away and round the rest up to hours: `(extra + 59) / 60`.',
      shows: '2',
      again: [
        { swap: [['minutes = 61', 'minutes = 60']], shows: '0' },
        { swap: [['minutes = 61', 'minutes = 200']], shows: '6' },
      ],
    }),
  ],
  questions: [
    mc('When do the lines inside an `if` run?', ['When the condition is true', 'Always', 'When the condition is false', 'When the program ends'], 0,
      'When the condition is false, they are skipped.'),
    mc('What does this show when `x` is 4?\n\n```\nif (x > 5) {\n    printf("A\\n");\n} else {\n    printf("B\\n");\n}\n```', ['B', 'A', 'A and B', 'Nothing'], 0,
      '4 isn\'t more than 5, so the `else` part runs.', gives('B', c`int x = 4;
if (x > 5) {
    printf("A\n");
} else {
    printf("B\n");
}`)),
    mc('What is wrong with `if (x = 5)`?', ['It stores 5 in x instead of comparing', 'The brackets are wrong', 'It needs an else', 'Nothing'], 0,
      'Comparing is written `==`.', fails('assignment as a condition', c`int x = 1;
if (x = 5) {
    printf("A\n");
}`)),
    mc('What is wrong with `if (x > 5);`?', ['The semicolon ends the if too early', 'x can\'t be compared', 'It needs ==', 'Nothing'], 0,
      'The `if` then controls nothing, and the lines below always run.', fails('empty body', c`int x = 1;
if (x > 5);
{
    printf("A\n");
}`)),
    mc('Without curly brackets, how many lines belong to an `if`?', ['One', 'None', 'All that are moved to the right', 'Two'], 0,
      'Only the first one, whatever the spacing looks like.'),
    mc('How many parts of an `if` with an `else` run?', ['Exactly one', 'Both', 'None or both', 'It depends on the spacing'], 0,
      'Either the `if` part or the `else` part.'),
    mc('After `int n = 10;` and `if (n > 3) { n = n - 3; }`, what is `n`?', ['7', '10', '3', '13'], 0,
      '10 is more than 3, so the line runs once.', gives('7', c`int n = 10;
if (n > 3) { n = n - 3; }
printf("%d\n", n);`)),
    mc('A variable is made inside the curly brackets of an `if`. Where can you use it?', ['Only inside those brackets', 'Everywhere below', 'In the whole program', 'Only in the condition'], 0,
      'Make it before the `if` when you need it afterwards.', fails('undeclared identifier', c`if (1 < 2) {
    int total = 5;
}
printf("%d\n", total);`)),
    qShort('Which word starts the part that runs when the condition is false?', 'else', 'It comes after the closing curly bracket of the `if`.'),
  ],
})
