// Arrays: Many values under one name. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'first_arrays',
  title: 'Many values under one name',
  paragraphs: [
    'For five scores you could make five variables. For a thousand you wouldn\'t want to. An **array** is a row of values of the same type under one name.',
    example(c`int scores[5] = {12, 7, 20, 15, 9};
printf("%d\n", scores[0]);
printf("%d\n", scores[4]);`),
    'The 5 between the square brackets says how many places there are. The values go between curly brackets, with commas.',
    'Each place has a number, its **index**. It starts at **0**, so the first value is `scores[0]` and the last of five is `scores[4]`. There is no `scores[5]`!',
    'You can use `scores[2]` like any other variable: show it, calculate with it, or give it a new value with `scores[2] = 25;`. The index may also be a variable or a calculation: `scores[i]`, `scores[i + 1]`.',
    'When you give all the values, you can leave out the size: `int scores[] = {12, 7, 20};` makes room for three. When you give fewer values than there are places, the rest becomes 0. So `int counts[10] = {0};` fills everything with 0. Without any values, the places hold whatever happens to be in memory.',
    'An index that doesn\'t exist is one of the most dangerous mistakes in C. Normally, C doesn\'t warn you: it reads or changes some other piece of memory. CodeQuest checks it for you here and says "Outside the array".',
    'An array keeps its size. It can\'t grow, and you can\'t copy one with `b = a` or show it with a single `%d`. All of that is done value by value, usually in a loop. That is the next stage.',
  ],
  sandboxCode: program(c`int scores[5] = {12, 7, 20, 15, 9};
scores[1] = 8;
printf("First: %d\n", scores[0]);
printf("Second: %d\n", scores[1]);
printf("Together: %d\n", scores[0] + scores[1]);`),
  sandboxSnippets: [
    snippet('Decimals', program(c`double prices[3] = {2.50, 0.99, 14};
printf("%.2f\n", prices[0] + prices[1] + prices[2]);`)),
    snippet('A variable as index', program(c`char vowels[] = {'a', 'e', 'i', 'o', 'u'};
int i = 3;
printf("%c %c\n", vowels[i], vowels[i + 1]);`)),
    snippet('The rest is 0', program(c`int n[4] = {5};
printf("%d %d %d %d\n", n[0], n[1], n[2], n[3]);`)),
    snippet('Outside', program(c`// Shows an error: the last index is 2.
int n[3] = {1, 2, 3};
int i = 3;
printf("%d\n", n[i]);`)),
  ],
  readMore: CPPREF('language/array', 'cppreference: arrays'),
  challenges: [
    inMain('easy', 'First and last', {
      prompt: 'Show the first and the last value of the array, each on its own line.',
      given: c`int days[4] = {31, 28, 30, 29};`,
      add: c`printf("%d\n", days[0]);
printf("%d\n", days[3]);`,
      hint: 'The first index is 0. With 4 values, the last index is 3.',
      shows: '31\n29',
      again: { swap: [['{31, 28, 30, 29}', '{5, 6, 7, 8}']], shows: '5\n8' },
    }),
    inMain('easy', 'Make an array', {
      prompt: 'Make an array `primes` with the values 2, 3, 5, 7 and 11. The program then shows the middle one.',
      starter: c`// Make the array here
printf("%d\n", primes[2]);`,
      answer: c`int primes[5] = {2, 3, 5, 7, 11};
printf("%d\n", primes[2]);`,
      hint: '`int primes[5] = {…};` with commas between the values.',
      shows: '5',
      again: [{ swap: [['primes[2]);', 'primes[0] + primes[4]);']], shows: '13' }, { swap: [['primes[2]);', 'primes[1] * primes[3]);']], shows: '21' }],
    }),
    inMain('easy', 'Change one', {
      prompt: 'The second temperature is wrong. Change it to 18 with an assignment below the array, and then show it.',
      given: c`int degrees[3] = {15, 99, 21};`,
      add: c`degrees[1] = 18;
printf("%d\n", degrees[1]);`,
      hint: 'The second value has index 1: `degrees[1] = 18;`',
      shows: '18',
      again: { swap: [['{15, 99, 21}', '{0, 0, 0}']], shows: '18' },
      tests: [['Gives the second place a new value', matches('degrees\\s*\\[\\s*1\\s*\\]\\s*=\\s*18')]],
    }),
    inMain('medium', 'The one you ask for', {
      prompt: 'Read a month number from 1 to 12 and show how many days it has, using the array. The input is `4`.',
      given: c`int days[12] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
int month = 0;
scanf("%d", &month);`,
      add: c`printf("%d\n", days[month - 1]);`,
      hint: 'Month 1 is at index 0, so month 4 is at index 3: use `month - 1`.',
      input: '4\n',
      shows: '30',
      again: [{ input: '1\n', shows: '31' }, { input: '12\n', shows: '31' }, { input: '2\n', shows: '28' }],
      tests: [['Uses the array', matches('days\\s*\\[')]],
    }),
    inMain('medium', 'Off by one', {
      prompt: 'This program should show the last value, but it stops with an error. Fix it.',
      starter: c`int size = 3;
int votes[] = {40, 25, 35};
printf("%d\n", votes[size]);`,
      answer: c`int size = 3;
int votes[] = {40, 25, 35};
printf("%d\n", votes[size - 1]);`,
      hint: 'With 3 values, the last index is 2. That is `size - 1`.',
      shows: '35',
      again: { swap: [['{40, 25, 35}', '{1, 2, 3, 4}'], ['size = 3', 'size = 4']], shows: '4' },
    }),
    inMain('medium', 'Swap two', {
      prompt: 'Swap the first and the last value of the array.',
      starter: c`int row[3] = {10, 20, 30};

printf("%d %d %d\n", row[0], row[1], row[2]);`,
      answer: c`int row[3] = {10, 20, 30};
int kept = row[0];
row[0] = row[2];
row[2] = kept;
printf("%d %d %d\n", row[0], row[1], row[2]);`,
      hint: 'Keep `row[0]` in a third variable first, just as with two normal variables.',
      shows: '30 20 10',
      again: { swap: [['{10, 20, 30}', '{7, 8, 9}']], shows: '9 8 7' },
    }),
    inMain('hard', 'The better of two', {
      prompt: 'Two players have a number, `a` and `b`. Their scores are at that index in the array. Show the number of the player with the higher score.',
      given: c`int scores[6] = {14, 9, 30, 22, 5, 18};
int a = 1;
int b = 3;`,
      add: c`if (scores[a] > scores[b]) {
    printf("%d\n", a);
} else {
    printf("%d\n", b);
}`,
      hint: 'Compare `scores[a]` with `scores[b]`, but show `a` or `b` itself.',
      shows: '3',
      again: [{ swap: [['b = 3', 'b = 4']], shows: '1' }, { swap: [['a = 1', 'a = 2']], shows: '2' }],
    }),
    inMain('hard', 'Safe or not', {
      prompt: 'Read an index and show the value there. If the array has no such index, show `No such place` instead. The input is `5`.',
      given: c`int size = 5;
int values[] = {8, 6, 7, 5, 3};
int i = 0;
scanf("%d", &i);`,
      add: c`if (i >= 0 && i < size) {
    printf("%d\n", values[i]);
} else {
    printf("No such place\n");
}`,
      hint: 'A good index is at least 0 and below `size`. Check that before you use it.',
      input: '5\n',
      shows: 'No such place',
      again: [{ input: '0\n', shows: '8' }, { input: '4\n', shows: '3' }, { input: '-1\n', shows: 'No such place' }],
    }),
    inMain('expert', 'An index from an array', {
      prompt: 'Four children sit in a row. `next[i]` tells to whom child `i` throws the ball. Start with child 0 and show who has the ball after 3 throws.',
      given: c`int next[4] = {2, 0, 3, 1};`,
      add: c`int child = 0;
for (int i = 0; i < 3; i++) {
    child = next[child];
}
printf("%d\n", child);`,
      hint: 'Each throw is `child = next[child];`. Do it three times.',
      shows: '1',
      again: [{ swap: [['{2, 0, 3, 1}', '{1, 2, 3, 0}']], shows: '3' }, { swap: [['{2, 0, 3, 1}', '{1, 0, 0, 0}']], shows: '1' }],
    }),
    inMain('expert', 'Coins', {
      prompt: 'Pay `amount` with as few coins as possible. For each coin in the array (largest first), show how many you need, like `2 x 50`. Leave out coins you don\'t need.',
      given: c`int coins[4] = {50, 20, 10, 1};
int amount = 133;`,
      add: c`for (int i = 0; i < 4; i++) {
    int count = amount / coins[i];
    if (count > 0) {
        printf("%d x %d\n", count, coins[i]);
    }
    amount %= coins[i];
}`,
      hint: 'Let `i` go from 0 to 3. Divide `amount` by `coins[i]`, and go on with the remainder.',
      shows: '2 x 50\n1 x 20\n1 x 10\n3 x 1',
      again: [{ swap: [['amount = 133', 'amount = 60']], shows: '1 x 50\n1 x 10' }, { swap: [['{50, 20, 10, 1}', '{25, 10, 5, 1}'], ['amount = 133', 'amount = 41']], shows: '1 x 25\n1 x 10\n1 x 5\n1 x 1' }],
    }),
  ],
  questions: [
    mc('Which index does the first value of an array have?', ['0', '1', '-1', 'It depends on the size'], 0,
      'Indexes start at 0.', gives('4', c`int n[3] = {4, 5, 6};
printf("%d\n", n[0]);`)),
    mc('What is the last index of `int n[10];`?', ['9', '10', '11', '0'], 0,
      'Ten places, numbered 0 to 9.'),
    mc('What does this show?\n\n```\nint n[] = {3, 6, 9};\nn[1] = n[0] + n[2];\nprintf("%d\\n", n[1]);\n```', ['12', '6', '9', '18'], 0,
      '3 + 9.', gives('12', c`int n[] = {3, 6, 9};
n[1] = n[0] + n[2];
printf("%d\n", n[1]);`)),
    mc('After `int n[5] = {7};`, what is `n[3]`?', ['0', '7', 'Any value', 'An error'], 0,
      'Places without a value become 0, as long as you give at least one.', gives('0', c`int n[5] = {7};
printf("%d\n", n[3]);`)),
    mc('After `int n[5];` without values, what is `n[3]`?', ['Whatever was in memory', '0', '3', '5'], 0,
      'Always give an array values before you read them.'),
    mc('What does C normally do with an index that is too large?', ['It uses some other piece of memory without a warning', 'It makes the array larger', 'It gives 0', 'It uses the last value'], 0,
      'CodeQuest checks it for you, but other compilers often don\'t.', fails('index', c`int n[3] = {1, 2, 3};
int i = 3;
printf("%d\n", n[i]);`)),
    mc('How do you copy array `a` into array `b`?', ['Value by value, in a loop', 'b = a;', 'b[] = a[];', 'copy b, a;'], 0,
      '`=` doesn\'t work for whole arrays.', fails('not assignable', c`int a[2] = {1, 2};
int b[2];
b = a;`)),
    mc('Can one array hold a whole number and a letter as different types?', ['No, all values have the same type', 'Yes, always', 'Only with curly brackets', 'Only at the end'], 0,
      'The type comes first: `int`, `double`, `char`.'),
    qShort('How many values does `int n[] = {4, 8, 15, 16};` hold?', '4', 'Without a size, C counts the values.', gives('4', c`int n[] = {4, 8, 15, 16};
printf("%d\n", (int)(sizeof(n) / sizeof(n[0])));`)),
  ],
})
