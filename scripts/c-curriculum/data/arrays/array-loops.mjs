// Arrays: Arrays and loops. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, avoids, c, example, fnExample, fnGives, fnProgram, fnTask, gives, inMain, fails, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

const loops = ['Uses a loop', matches('\\b(?:for|while)\\s*\\(')]

export default makeTopic({
  id: 'array_loops',
  title: 'Arrays and loops',
  paragraphs: [
    'Arrays and `for` loops belong together. Let the counter go through all the indexes, and use it between the square brackets:',
    example(c`int scores[5] = {12, 7, 20, 15, 9};
for (int i = 0; i < 5; i++) {
    printf("%d\n", scores[i]);
}`),
    'Look at the condition: `i < 5`, not `i <= 5`. With `<` and the size, you visit exactly the indexes 0 to 4. Learn this line by heart, and most mistakes with arrays never happen.',
    'All the loop patterns work here: a total, a count, only the values for which something is true.',
    example(c`int scores[5] = {12, 7, 20, 15, 9};
int total = 0;
for (int i = 0; i < 5; i++) {
    total += scores[i];
}
printf("%d\n", total);`),
    'The 5 is now in several places. If the array changes, you must find them all. It is better to give the size a name with `#define`, at the top of the file:',
    fnExample('#define SIZE 5', c`int scores[SIZE] = {12, 7, 20, 15, 9};
for (int i = 0; i < SIZE; i++) {
    printf("%d ", scores[i]);
}
printf("\n");`),
    'Before the program is compiled, `SIZE` is replaced by 5 everywhere. So there is no `=` and no semicolon in that line. Such names are in capitals.',
    'C can also work out the size: `sizeof(scores)` is how many bytes the whole array takes, and `sizeof(scores[0])` is that of one value. Divide them, and you have the number of values: `int size = sizeof(scores) / sizeof(scores[0]);`.',
  ],
  sandboxCode: fnProgram('#define SIZE 5', c`int scores[SIZE] = {12, 7, 20, 15, 9};
int total = 0;
for (int i = 0; i < SIZE; i++) {
    printf("%d: %d\n", i, scores[i]);
    total += scores[i];
}
printf("Average %.1f\n", (double)total / SIZE);`),
  sandboxSnippets: [
    snippet('Backwards', program(c`char word[4] = {'s', 't', 'o', 'p'};
for (int i = 3; i >= 0; i--) {
    printf("%c", word[i]);
}
printf("\n");`)),
    snippet('Change all', program(c`int prices[4] = {10, 20, 35, 50};
for (int i = 0; i < 4; i++) {
    prices[i] += 5;
}
for (int i = 0; i < 4; i++) {
    printf("%d ", prices[i]);
}
printf("\n");`)),
    snippet('Let C count', program(c`int n[] = {4, 8, 15, 16, 23, 42};
int size = sizeof(n) / sizeof(n[0]);
printf("%d values, the last is %d\n", size, n[size - 1]);`)),
    snippet('One too far', program(c`// Shows an error in the last round: <= goes too far.
int n[3] = {1, 2, 3};
for (int i = 0; i <= 3; i++) {
    printf("%d\n", n[i]);
}`)),
  ],
  readMore: CPPREF('language/array', 'cppreference: arrays'),
  challenges: [
    inMain('easy', 'Show them all', {
      prompt: 'Show all the values of the array, each on its own line. Use a loop.',
      given: c`int n[4] = {8, 3, 11, 6};`,
      add: c`for (int i = 0; i < 4; i++) {
    printf("%d\n", n[i]);
}`,
      hint: '`for (int i = 0; i < 4; i++)`, and show `n[i]`.',
      shows: '8\n3\n11\n6',
      again: { swap: [['{8, 3, 11, 6}', '{1, 2, 3, 4}']], shows: '1\n2\n3\n4' },
      tests: [loops],
    }),
    inMain('easy', 'Total', {
      prompt: 'Show the sum of all the values.',
      given: c`int n[5] = {10, 20, 5, 40, 25};`,
      add: c`int total = 0;
for (int i = 0; i < 5; i++) {
    total += n[i];
}
printf("%d\n", total);`,
      hint: 'Start `total` at 0 and add `n[i]` in each round.',
      shows: '100',
      again: { swap: [['{10, 20, 5, 40, 25}', '{1, 1, 1, 1, -4}']], shows: '0' },
      tests: [loops],
    }),
    inMain('easy', 'Upside down', {
      prompt: 'Show the values from the last to the first, on one line with a space after each.',
      given: c`int n[4] = {1, 2, 3, 4};`,
      add: c`for (int i = 3; i >= 0; i--) {
    printf("%d ", n[i]);
}
printf("\n");`,
      hint: 'Start at index 3 and count down to 0: `i >= 0`.',
      shows: '4 3 2 1',
      again: { swap: [['{1, 2, 3, 4}', '{9, 7, 5, 0}']], shows: '0 5 7 9' },
      tests: [loops],
    }),
    inMain('medium', 'One too far', {
      prompt: 'This program stops with "Outside the array". Fix the loop.',
      starter: c`int size = 3;
int n[] = {5, 10, 15};
int total = 0;
for (int i = 1; i <= size; i++) {
    total += n[i];
}
printf("%d\n", total);`,
      answer: c`int size = 3;
int n[] = {5, 10, 15};
int total = 0;
for (int i = 0; i < size; i++) {
    total += n[i];
}
printf("%d\n", total);`,
      hint: 'It skips index 0 and goes on to index 3. Start at 0 and use `<`.',
      shows: '30',
      again: { swap: [['size = 3', 'size = 4'], ['{5, 10, 15}', '{1, 2, 3, 4}']], shows: '10' },
    }),
    inMain('medium', 'Double everything', {
      prompt: 'Make every value in the array twice as large. The program then shows them.',
      starter: c`int n[4] = {3, 6, 1, 10};

for (int i = 0; i < 4; i++) {
    printf("%d ", n[i]);
}
printf("\n");`,
      answer: c`int n[4] = {3, 6, 1, 10};
for (int i = 0; i < 4; i++) {
    n[i] *= 2;
}
for (int i = 0; i < 4; i++) {
    printf("%d ", n[i]);
}
printf("\n");`,
      hint: 'Write a loop of your own above the other one, with `n[i] *= 2;`.',
      shows: '6 12 2 20',
      again: { swap: [['{3, 6, 1, 10}', '{0, -1, 4, 50}']], shows: '0 -2 8 100' },
      tests: [['Keeps the output as it is', avoids('* 2)')]],
    }),
    fnTask('medium', 'A name for the size', {
      prompt: 'The size is written in three places. Give it the name `SIZE` with `#define`, and use that everywhere. The check then tries another size.',
      starter: fnProgram('// Write the #define here', c`int n[6] = {4, 9, 2, 7, 5, 3};
int total = 0;
for (int i = 0; i < 6; i++) {
    total += n[i];
}
printf("%.1f\n", total / (double)6);`),
      answer: fnProgram('#define SIZE 6', c`int n[SIZE] = {4, 9, 2, 7, 5, 3};
int total = 0;
for (int i = 0; i < SIZE; i++) {
    total += n[i];
}
printf("%.1f\n", total / (double)SIZE);`),
      hint: '`#define SIZE 6`, without `=` and without a semicolon.',
      shows: '5.0',
      again: { swap: [['#define SIZE 6', '#define SIZE 2'], ['{4, 9, 2, 7, 5, 3}', '{4, 9}']], shows: '6.5' },
    }),
    inMain('hard', 'Above average', {
      prompt: 'Show how many values are higher than the average.',
      given: c`int n[5] = {6, 9, 4, 8, 7};`,
      add: c`int total = 0;
for (int i = 0; i < 5; i++) {
    total += n[i];
}
double average = total / 5.0;
int count = 0;
for (int i = 0; i < 5; i++) {
    if (n[i] > average) {
        count++;
    }
}
printf("%d\n", count);`,
      hint: 'You need two loops: the first works out the average, the second counts. Keep the average as a `double`.',
      shows: '3',
      again: [{ swap: [['{6, 9, 4, 8, 7}', '{1, 1, 1, 1, 2}']], shows: '1' }, { swap: [['{6, 9, 4, 8, 7}', '{3, 3, 3, 3, 3}']], shows: '0' }],
      tests: [loops],
    }),
    inMain('hard', 'Two arrays together', {
      prompt: '`counts` tells how many of each item you buy, and `prices` what one costs. Show the total price with 2 decimals.',
      given: c`int counts[4] = {2, 0, 5, 1};
double prices[4] = {1.50, 9.99, 0.20, 3.25};`,
      add: c`double total = 0;
for (int i = 0; i < 4; i++) {
    total += counts[i] * prices[i];
}
printf("%.2f\n", total);`,
      hint: 'The same index belongs to the same item: add `counts[i] * prices[i]`.',
      shows: '7.25',
      again: { swap: [['{2, 0, 5, 1}', '{0, 1, 0, 2}']], shows: '16.49' },
      tests: [loops],
    }),
    inMain('expert', 'The biggest step up', {
      prompt: 'Show the largest step up from one value to the next. Here that is from 4 to 9, so 5. If it never goes up, show 0.',
      given: c`int n[6] = {3, 4, 9, 7, 8, 2};`,
      add: c`int best = 0;
for (int i = 1; i < 6; i++) {
    int step = n[i] - n[i - 1];
    if (step > best) {
        best = step;
    }
}
printf("%d\n", best);`,
      hint: 'Start at index 1, so there is always a value before it: `n[i] - n[i - 1]`.',
      shows: '5',
      again: [{ swap: [['{3, 4, 9, 7, 8, 2}', '{9, 8, 7, 6, 5, 4}']], shows: '0' }, { swap: [['{3, 4, 9, 7, 8, 2}', '{0, 0, 0, 0, 1, 90}']], shows: '89' }],
      tests: [loops],
    }),
    inMain('expert', 'The same from both sides?', {
      prompt: 'Show `Yes` if the array reads the same from both sides, like 1 2 3 2 1, and `No` if not.',
      given: c`int size = 5;
int n[] = {1, 2, 3, 2, 1};`,
      add: c`int same = 1;
for (int i = 0; i < size; i++) {
    if (n[i] != n[size - 1 - i]) {
        same = 0;
    }
}
printf("%s\n", same ? "Yes" : "No");`,
      hint: 'The partner of index `i` is `size - 1 - i`. One pair that differs is enough for `No`.',
      shows: 'Yes',
      again: [{ swap: [['{1, 2, 3, 2, 1}', '{1, 2, 3, 3, 1}']], shows: 'No' }, { swap: [['{1, 2, 3, 2, 1}', '{4, 8, 8, 4}'], ['size = 5', 'size = 4']], shows: 'Yes' }],
      tests: [loops],
    }),
  ],
  questions: [
    mc('Which loop visits all 8 values of `int n[8]`?', ['for (int i = 0; i < 8; i++)', 'for (int i = 1; i <= 8; i++)', 'for (int i = 0; i <= 8; i++)', 'for (int i = 1; i < 8; i++)'], 0,
      'The indexes are 0 to 7.'),
    mc('What goes wrong with `for (int i = 0; i <= 3; i++)` for an array of 3?', ['It uses index 3, which doesn\'t exist', 'It skips the first value', 'It skips the last value', 'Nothing'], 0,
      'Use `<` with the size.', fails('index', c`int n[3] = {1, 2, 3};
for (int i = 0; i <= 3; i++) {
    printf("%d\n", n[i]);
}`)),
    mc('What does this show?\n\n```\nint n[4] = {5, 1, 8, 2};\nint t = 0;\nfor (int i = 0; i < 4; i += 2) {\n    t += n[i];\n}\nprintf("%d\\n", t);\n```', ['13', '16', '3', '6'], 0,
      'Only the indexes 0 and 2: 5 + 8.', gives('13', c`int n[4] = {5, 1, 8, 2};
int t = 0;
for (int i = 0; i < 4; i += 2) {
    t += n[i];
}
printf("%d\n", t);`)),
    mc('Which line is right?', ['#define SIZE 10', '#define SIZE = 10', '#define SIZE 10;', 'define SIZE 10'], 0,
      'No `=` and no semicolon.', fnGives('10', '#define SIZE 10', c`printf("%d\n", SIZE);`)),
    mc('Why give the size of an array a name?', ['Then you change it in one place only', 'It makes the array faster', 'C requires it', 'The array can then grow'], 0,
      'All the loops follow by themselves.'),
    mc('`int n[] = {2, 4, 6};` What is `sizeof(n) / sizeof(n[0])`?', ['3', '12', '4', '2'], 0,
      'The bytes of the whole array divided by the bytes of one value.', gives('3', c`int n[] = {2, 4, 6};
printf("%d\n", (int)(sizeof(n) / sizeof(n[0])));`)),
    mc('How do you visit the values from last to first?', ['Start at size - 1 and count down to 0', 'Start at size and count down to 1', 'Start at 0 with i--', 'You can\'t'], 0,
      '`for (int i = size - 1; i >= 0; i--)`'),
    mc('What does `n[i] - n[i - 1]` need?', ['A loop that starts at 1', 'A loop that starts at 0', 'Two arrays', 'A sorted array'], 0,
      'At index 0 there is no value before it.', fails('index', c`int n[3] = {1, 2, 3};
for (int i = 0; i < 3; i++) {
    printf("%d\n", n[i] - n[i - 1]);
}`)),
    qShort('An array has 20 values. Fill in: `for (int i = 0; i < …; i++)`', '20', 'The last round is then index 19.'),
  ],
})
