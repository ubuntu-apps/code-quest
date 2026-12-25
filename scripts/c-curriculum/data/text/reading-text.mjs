// Text: Reading text. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, exampleWith, fails, inMain, makeTopic, matches, mc, program, programWith, qShort, snippet } from '../_builders.mjs'

const S = ['string.h']

export default makeTopic({
  id: 'reading_text',
  title: 'Reading text',
  paragraphs: [
    '`scanf` can read a **word** with `%s`. There are two differences from numbers:',
    example(c`// Type your name in the Input box
char name[20] = "";
scanf("%19s", name);
printf("Hello, %s!\n", name);`),
    '**No `&`.** An array is passed by its name alone.',
    '**A number in front of the `s`.** The array has 20 places, so at most 19 characters fit, plus the end mark. `%19s` reads no more than that. Never leave it out! With only `%s`, a long input is written past the end of the array, and nobody warns you. Thousands of real programs were broken into in just that way.',
    '`%s` stops at a space. With the input `Ada Lovelace` you only get `Ada`. That is handy to go through a text word by word: `while (scanf("%19s", word) == 1)`.',
    'For a whole **line**, with its spaces, use `fgets`. It takes the array, its size, and where to read from: `stdin`, the normal input. It leaves room for the end mark itself.',
    exampleWith(S, c`// Type a sentence in the Input box
char line[100] = "";
fgets(line, 100, stdin);
line[strcspn(line, "\n")] = '\0';
printf("You wrote: %s!\n", line);`),
    '`fgets` also keeps the `\\n` from the end of the line. Mostly you don\'t want it. The third line removes it: `strcspn`, from `<string.h>`, finds the index of the `\\n`, and an end mark is put there. Remember it as one fixed phrase.',
    'When there is no more input, `fgets` gives 0, which counts as false. So `while (fgets(line, 100, stdin))` reads line after line.',
  ],
  sandboxCode: programWith(S, c`// Type a few lines in the Input box
char line[100] = "";
int number = 0;
while (fgets(line, 100, stdin)) {
    line[strcspn(line, "\n")] = '\0';
    number++;
    printf("%d: %s\n", number, line);
}`),
  sandboxSnippets: [
    snippet('Word by word', program(c`// Type a sentence in the Input box
char word[20] = "";
int count = 0;
while (scanf("%19s", word) == 1) {
    count++;
    printf("[%s]", word);
}
printf("\n%d words\n", count);`)),
    snippet('A word and a number', program(c`// Type for example: Ada 36
char name[20] = "";
int age = 0;
if (scanf("%19s %d", name, &age) == 2) {
    printf("Next year %s will be %d\n", name, age + 1);
}`)),
    snippet('What if it is too long?', program(c`// Type a word with more than 5 letters
char word[6] = "";
scanf("%5s", word);
printf("%s\n", word);`)),
    snippet('A number too large', program(c`// Shows an error: %6s needs 7 places.
char word[6] = "";
scanf("%6s", word);
printf("%s\n", word);`)),
  ],
  readMore: CPPREF('io/fgets', 'cppreference: fgets'),
  challenges: [
    inMain('easy', 'Say hello', {
      prompt: 'Read a name into `name` and show `Hello, Mia!`. The input is `Mia`.',
      given: c`char name[20] = "";`,
      add: c`scanf("%19s", name);
printf("Hello, %s!\n", name);`,
      hint: '`scanf("%19s", name);`, without `&`.',
      input: 'Mia\n',
      shows: 'Hello, Mia!',
      again: { input: 'Jonathan\n', shows: 'Hello, Jonathan!' },
    }),
    inMain('easy', 'The right number', {
      prompt: 'This gives an error, because the word might not fit. Change the number in `scanf`, not the size of the array.',
      starter: c`char color[10] = "";
scanf("%10s", color);
printf("%s is nice\n", color);`,
      answer: c`char color[10] = "";
scanf("%9s", color);
printf("%s is nice\n", color);`,
      hint: 'One less than the size of the array, for the end mark.',
      input: 'green\n',
      shows: 'green is nice',
      again: { input: 'ultramarine\n', shows: 'ultramari is nice' },
    }),
    inMain('easy', 'Family name first', {
      prompt: 'Read a first name and a family name, and show them the other way round, like `Curie, Marie`. The input is `Marie Curie`.',
      given: c`char first[20] = "";
char family[20] = "";`,
      add: c`scanf("%19s", first);
scanf("%19s", family);
printf("%s, %s\n", family, first);`,
      hint: '`%s` stops at the space, so read twice.',
      input: 'Marie Curie\n',
      shows: 'Curie, Marie',
      again: { input: 'Alan\nTuring\n', shows: 'Turing, Alan' },
    }),
    inMain('medium', 'A whole line', {
      prompt: 'Read a line with spaces and show it between square brackets, like `[the red car]`. The input is `the red car`.',
      headers: S,
      given: c`char line[100] = "";`,
      add: c`fgets(line, 100, stdin);
line[strcspn(line, "\n")] = '\0';
printf("[%s]\n", line);`,
      hint: 'Use `fgets(line, 100, stdin);` and then remove the `\\n` with `line[strcspn(line, "\\n")] = \'\\0\';`.',
      input: 'the red car\n',
      shows: '[the red car]',
      again: [{ input: 'one\ntwo\n', shows: '[one]' }, { input: 'no enter here', shows: '[no enter here]' }],
    }),
    inMain('medium', 'How many words?', {
      prompt: 'Count the words in the input. The input is `to be or not to be`.',
      given: c`char word[50] = "";
int count = 0;`,
      add: c`while (scanf("%49s", word) == 1) {
    count++;
}
printf("%d\n", count);`,
      hint: '`while (scanf("%49s", word) == 1)` goes on until the input ends.',
      input: 'to be or not to be\n',
      shows: '6',
      again: [{ input: 'one\n\n  two   three\n', shows: '3' }, { input: '', shows: '0' }],
    }),
    inMain('medium', 'Shopping', {
      prompt: 'Each line of the input has an item and a price. Show each item with its price in 2 decimals, and at the end the total, as in the example. The input is `bread 2.5`, `milk 1.2`.\n\n```text\nbread: 2.50\nmilk: 1.20\nTotal: 3.70\n```',
      given: c`char item[30] = "";
double price = 0, total = 0;`,
      add: c`while (scanf("%29s %lf", item, &price) == 2) {
    printf("%s: %.2f\n", item, price);
    total += price;
}
printf("Total: %.2f\n", total);`,
      hint: 'Read two things at once: `scanf("%29s %lf", item, &price) == 2`. The number needs `&`, the text doesn\'t.',
      input: 'bread 2.5\nmilk 1.2\n',
      shows: 'bread: 2.50\nmilk: 1.20\nTotal: 3.70',
      again: { input: 'tea 4\n', shows: 'tea: 4.00\nTotal: 4.00' },
    }),
    inMain('hard', 'Numbered lines', {
      prompt: 'Show every line of the input with its number, like `1. Buy milk`. The input has the lines `Buy milk` and `Call Sam`.',
      headers: S,
      given: c`char line[200] = "";`,
      add: c`int number = 0;
while (fgets(line, 200, stdin)) {
    line[strcspn(line, "\n")] = '\0';
    number++;
    printf("%d. %s\n", number, line);
}`,
      hint: 'Repeat `while (fgets(line, 200, stdin))`, and count the lines.',
      input: 'Buy milk\nCall Sam\n',
      shows: '1. Buy milk\n2. Call Sam',
      again: { input: 'a b c\n\nlast', shows: '1. a b c\n2.\n3. last' },
    }),
    inMain('hard', 'Best player', {
      prompt: 'The input has names with points. Show the points and the first letter of the best player, like `48 B`. The input is `Ann 31`, `Ben 48`, `Cleo 22`.',
      given: c`char name[20] = "";
int points = 0;`,
      add: c`char best = '?';
int highest = -1;
while (scanf("%19s %d", name, &points) == 2) {
    if (points > highest) {
        highest = points;
        best = name[0];
    }
}
printf("%d %c\n", highest, best);`,
      hint: 'Remember the highest points and `name[0]` of that player. Points are never negative.',
      input: 'Ann 31\nBen 48\nCleo 22\n',
      shows: '48 B',
      again: { input: 'Zoe 5\nYan 5\nXen 0\n', shows: '5 Z' },
    }),
    inMain('expert', 'A number, then a line', {
      prompt: 'The input has a number on the first line and a sentence on the second. After `scanf`, the rest of the first line (the `\\n`) is still waiting, so `fgets` only reads that. Fix the program, so it shows the sentence that many times.',
      headers: S,
      starter: c`int times = 0;
char line[100] = "";
scanf("%d", &times);
fgets(line, 100, stdin);
line[strcspn(line, "\n")] = '\0';
for (int i = 0; i < times; i++) {
    printf("%s\n", line);
}`,
      answer: c`int times = 0;
char line[100] = "";
scanf("%d", &times);
fgets(line, 100, stdin);
fgets(line, 100, stdin);
line[strcspn(line, "\n")] = '\0';
for (int i = 0; i < times; i++) {
    printf("%s\n", line);
}`,
      hint: 'Read the rest of the first line with one extra `fgets`, and then the sentence with the next one.',
      input: '2\nNever give up\n',
      shows: 'Never give up\nNever give up',
      again: { input: '3\nHi you\n', shows: 'Hi you\nHi you\nHi you' },
    }),
    inMain('expert', 'Commands', {
      prompt: 'Write a small calculator. Each line of the input is a word and a number: `add 5`, `sub 2` or `mul 10`. Start at 0 and show the result after each line. The first letter tells you which one it is. Any other word ends the program. The input is `add 5`, `mul 10`, `sub 8`, `end 0`.',
      given: c`char command[10] = "";
int number = 0, result = 0;`,
      add: c`while (scanf("%9s %d", command, &number) == 2) {
    if (command[0] == 'a') {
        result += number;
    } else if (command[0] == 's') {
        result -= number;
    } else if (command[0] == 'm') {
        result *= number;
    } else {
        break;
    }
    printf("%d\n", result);
}`,
      hint: 'Compare `command[0]` with `\'a\'`, `\'s\'` and `\'m\'`. One character may be compared with `==`.',
      input: 'add 5\nmul 10\nsub 8\nend 0\n',
      shows: '5\n50\n42',
      again: { input: 'sub 3\nmul 3\nquit 1\nadd 100\n', shows: '-3\n-9' },
    }),
  ],
  questions: [
    mc('How do you read a word into `char name[30]`?', ['scanf("%29s", name);', 'scanf("%s", &name);', 'scanf("%30s", name);', 'name = scanf();'], 0,
      'One less than the size, and no `&`.', fails('may overflow', c`char name[30] = "";
scanf("%30s", name);`)),
    mc('Why does a text need no `&` in `scanf`?', ['It is an array, which is passed by its name', 'Text is never changed', '%s adds it itself', 'It does need one'], 0,
      'Arrays aren\'t copied, so `scanf` can fill yours.'),
    mc('The input is `New York`. What does `scanf("%19s", city)` put in `city`?', ['New', 'New York', 'York', 'N'], 0,
      '`%s` stops at a space.'),
    mc('What can go wrong with `%s` without a number?', ['A long input is written past the end of the array', 'It only reads one letter', 'It reads spaces too', 'Nothing'], 0,
      'C doesn\'t warn you, so always give the number.'),
    mc('Which function reads a whole line with spaces?', ['fgets', 'printf', 'strlen', 'scanf("%s")'], 0,
      '`fgets(line, 100, stdin);`'),
    mc('What does `fgets` leave at the end of the text that `scanf` doesn\'t?', ['The \\n of the line', 'A space', 'A 0', 'Nothing'], 0,
      'Remove it with `line[strcspn(line, "\\n")] = \'\\0\';`.'),
    mc('What is the second value in `fgets(line, 80, stdin)`?', ['The size of the array', 'The number of lines', 'The number of words', 'The first index'], 0,
      '`fgets` reads one less, to leave room for the end mark.'),
    mc('What does `scanf("%19s %d", name, &age)` give when both were read?', ['2', '1', 'The age', '0'], 0,
      'The number of things it could read.'),
    qShort('The array is `char word[50]`. Which number belongs in `scanf("%…s", word)`?', '49', 'One less, for the end mark.'),
  ],
})
