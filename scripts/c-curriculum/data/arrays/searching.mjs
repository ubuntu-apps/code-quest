// Arrays: Finding things. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'searching',
  title: 'Finding things',
  paragraphs: [
    'What is the largest value, and where is it? Is 7 in the list? Most questions about an array are answered with one loop.',
    '**The largest.** Start with the first value and replace it when a larger one comes. The loop can start at index 1.',
    example(c`int n[5] = {12, 7, 20, 15, 9};
int largest = n[0];
for (int i = 1; i < 5; i++) {
    if (n[i] > largest) {
        largest = n[i];
    }
}
printf("%d\n", largest);`),
    '**Where it is.** Often the position is more useful. Remember the index, and get the value from it: `n[best]`.',
    example(c`int n[5] = {12, 7, 20, 15, 9};
int best = 0;
for (int i = 1; i < 5; i++) {
    if (n[i] > n[best]) {
        best = i;
    }
}
printf("%d at index %d\n", n[best], best);`),
    '**Is it there?** Go through the values and stop as soon as you find it. Start with an index that can\'t exist, such as -1. If it is still -1 after the loop, the value isn\'t there.',
    example(c`int n[5] = {12, 7, 20, 15, 9};
int wanted = 15, found = -1;
for (int i = 0; i < 5; i++) {
    if (n[i] == wanted) {
        found = i;
        break;
    }
}
printf("%d\n", found);`),
    'With `break` you get the first match. Without it, the loop goes on and you get the last.',
    'Is something true for **all** values? Turn the question round: look for one that breaks the rule. If you find none, the rule holds.',
  ],
  sandboxCode: program(c`int n[6] = {14, 3, 27, 8, 27, 5};
int low = 0, high = 0;
for (int i = 1; i < 6; i++) {
    if (n[i] < n[low]) {
        low = i;
    }
    if (n[i] > n[high]) {
        high = i;
    }
}
printf("Lowest %d at %d\n", n[low], low);
printf("Highest %d at %d\n", n[high], high);`),
  sandboxSnippets: [
    snippet('Is it there?', program(c`// Type a number in the Input box
int tickets[5] = {104, 250, 377, 412, 598};
int mine = 0, found = 0;
scanf("%d", &mine);
for (int i = 0; i < 5; i++) {
    if (tickets[i] == mine) {
        found = 1;
        break;
    }
}
printf("%s\n", found ? "You win!" : "Sorry");`)),
    snippet('Are they all positive?', program(c`int n[4] = {5, 8, -1, 3};
int all = 1;
for (int i = 0; i < 4; i++) {
    if (n[i] <= 0) {
        all = 0;
        break;
    }
}
printf("%s\n", all ? "All positive" : "Not all");`)),
    snippet('Two arrays', program(c`char names[3] = {'A', 'B', 'C'};
int points[3] = {31, 48, 22};
int best = 0;
for (int i = 1; i < 3; i++) {
    if (points[i] > points[best]) {
        best = i;
    }
}
printf("%c wins with %d\n", names[best], points[best]);`)),
    snippet('A pair', program(c`int n[5] = {3, 9, 14, 6, 11};
for (int i = 0; i < 5; i++) {
    for (int j = i + 1; j < 5; j++) {
        if (n[i] + n[j] == 20) {
            printf("%d and %d\n", n[i], n[j]);
        }
    }
}`)),
  ],
  readMore: CPPREF('language/for', 'cppreference: for'),
  challenges: [
    inMain('easy', 'The largest', {
      prompt: 'Show the largest value. All of them can be negative.',
      given: c`int n[5] = {-9, -4, -12, -5, -30};`,
      add: c`int largest = n[0];
for (int i = 1; i < 5; i++) {
    if (n[i] > largest) {
        largest = n[i];
    }
}
printf("%d\n", largest);`,
      hint: 'Start with `n[0]`, not with 0.',
      shows: '-4',
      again: { swap: [['{-9, -4, -12, -5, -30}', '{3, 1, 4, 1, 5}']], shows: '5' },
    }),
    inMain('easy', 'Where is the smallest?', {
      prompt: 'Show the **index** of the smallest value.',
      given: c`int n[6] = {8, 5, 11, 2, 9, 4};`,
      add: c`int best = 0;
for (int i = 1; i < 6; i++) {
    if (n[i] < n[best]) {
        best = i;
    }
}
printf("%d\n", best);`,
      hint: 'Remember the index: when `n[i] < n[best]`, set `best = i;`.',
      shows: '3',
      again: [{ swap: [['{8, 5, 11, 2, 9, 4}', '{1, 5, 11, 2, 9, 4}']], shows: '0' }, { swap: [['{8, 5, 11, 2, 9, 4}', '{8, 5, 11, 2, 9, -4}']], shows: '5' }],
    }),
    inMain('easy', 'Is it there?', {
      prompt: 'Show `Yes` if `wanted` is in the array, and `No` if not.',
      given: c`int n[5] = {4, 8, 15, 16, 23};
int wanted = 16;`,
      add: c`int found = 0;
for (int i = 0; i < 5; i++) {
    if (n[i] == wanted) {
        found = 1;
        break;
    }
}
printf("%s\n", found ? "Yes" : "No");`,
      hint: 'Use a flag that starts at 0. Only decide after the loop.',
      shows: 'Yes',
      again: [{ swap: [['wanted = 16', 'wanted = 42']], shows: 'No' }, { swap: [['wanted = 16', 'wanted = 23']], shows: 'Yes' }, { swap: [['wanted = 16', 'wanted = 4']], shows: 'Yes' }],
    }),
    inMain('medium', 'The first one', {
      prompt: 'Show the index of the **first** value above 100, or -1 if there is none.',
      given: c`int n[6] = {40, 99, 130, 100, 250, 101};`,
      add: c`int found = -1;
for (int i = 0; i < 6; i++) {
    if (n[i] > 100) {
        found = i;
        break;
    }
}
printf("%d\n", found);`,
      hint: 'Start with `found = -1`, and use `break` at the first match.',
      shows: '2',
      again: [{ swap: [['{40, 99, 130, 100, 250, 101}', '{1, 2, 3, 4, 5, 100}']], shows: '-1' }, { swap: [['{40, 99, 130, 100, 250, 101}', '{500, 2, 300, 4, 5, 6}']], shows: '0' }],
    }),
    inMain('medium', 'Who won?', {
      prompt: '`names` and `points` belong together. Show the winner and the points, like `C 71`.',
      given: c`char names[4] = {'A', 'B', 'C', 'D'};
int points[4] = {55, 64, 71, 38};`,
      add: c`int best = 0;
for (int i = 1; i < 4; i++) {
    if (points[i] > points[best]) {
        best = i;
    }
}
printf("%c %d\n", names[best], points[best]);`,
      hint: 'Find the index of the highest points. The same index gives you the name.',
      shows: 'C 71',
      again: [{ swap: [['{55, 64, 71, 38}', '{99, 64, 71, 38}']], shows: 'A 99' }, { swap: [['{55, 64, 71, 38}', '{5, 6, 7, 8}']], shows: 'D 8' }],
    }),
    inMain('medium', 'In order?', {
      prompt: 'Show `Sorted` if no value is smaller than the one before it, and `Not sorted` otherwise.',
      given: c`int n[5] = {2, 5, 5, 9, 14};`,
      add: c`int sorted = 1;
for (int i = 1; i < 5; i++) {
    if (n[i] < n[i - 1]) {
        sorted = 0;
        break;
    }
}
printf("%s\n", sorted ? "Sorted" : "Not sorted");`,
      hint: 'Look for one pair that breaks the rule: `n[i] < n[i - 1]`. Start at index 1.',
      shows: 'Sorted',
      again: [{ swap: [['{2, 5, 5, 9, 14}', '{2, 5, 4, 9, 14}']], shows: 'Not sorted' }, { swap: [['{2, 5, 5, 9, 14}', '{2, 5, 6, 9, 8}']], shows: 'Not sorted' }],
    }),
    inMain('hard', 'The second largest', {
      prompt: 'Show the second largest value. All the values are different.',
      given: c`int n[6] = {31, 12, 45, 8, 40, 27};`,
      add: c`int first = n[0] > n[1] ? n[0] : n[1];
int second = n[0] > n[1] ? n[1] : n[0];
for (int i = 2; i < 6; i++) {
    if (n[i] > first) {
        second = first;
        first = n[i];
    } else if (n[i] > second) {
        second = n[i];
    }
}
printf("%d\n", second);`,
      hint: 'Keep two values. When a new largest comes, the old largest becomes the second. Otherwise the value can still be larger than the second.',
      shows: '40',
      again: [{ swap: [['{31, 12, 45, 8, 40, 27}', '{50, 12, 45, 8, 40, 27}']], shows: '45' }, { swap: [['{31, 12, 45, 8, 40, 27}', '{-1, -2, -3, -4, -5, -6}']], shows: '-2' }, { swap: [['{31, 12, 45, 8, 40, 27}', '{1, 2, 3, 4, 5, 6}']], shows: '5' }],
    }),
    inMain('hard', 'Twice the same', {
      prompt: 'Show `Double` if any value comes more than once, and `All different` if not.',
      given: c`int n[6] = {7, 3, 9, 1, 3, 8};`,
      add: c`int twice = 0;
for (int i = 0; i < 6; i++) {
    for (int j = i + 1; j < 6; j++) {
        if (n[i] == n[j]) {
            twice = 1;
        }
    }
}
printf("%s\n", twice ? "Double" : "All different");`,
      hint: 'Compare each value with all the values **after** it: a second loop that starts at `j = i + 1`.',
      shows: 'Double',
      again: [{ swap: [['{7, 3, 9, 1, 3, 8}', '{7, 3, 9, 1, 4, 8}']], shows: 'All different' }, { swap: [['{7, 3, 9, 1, 3, 8}', '{8, 3, 9, 1, 4, 8}']], shows: 'Double' }],
    }),
    inMain('expert', 'The longest run', {
      prompt: 'Show how many times the same value comes in a row, at most. In 4 4 2 2 2 4 that is 3.',
      given: c`int n[8] = {4, 4, 2, 2, 2, 4, 4, 1};`,
      add: c`int run = 1, longest = 1;
for (int i = 1; i < 8; i++) {
    if (n[i] == n[i - 1]) {
        run++;
    } else {
        run = 1;
    }
    if (run > longest) {
        longest = run;
    }
}
printf("%d\n", longest);`,
      hint: 'Compare each value with the one before. The same: the run gets longer. Different: a new run starts at 1. Keep the longest.',
      shows: '3',
      again: [{ swap: [['{4, 4, 2, 2, 2, 4, 4, 1}', '{1, 2, 3, 4, 5, 6, 7, 8}']], shows: '1' }, { swap: [['{4, 4, 2, 2, 2, 4, 4, 1}', '{1, 1, 5, 9, 9, 9, 9, 9}']], shows: '5' }],
    }),
    inMain('expert', 'Closest pair', {
      prompt: 'Show the two values that lie closest together, the smaller one first. Here those are `21 23`. There is only one such pair.',
      given: c`int n[5] = {40, 21, 9, 23, 60};`,
      add: c`int a = 0, b = 1;
int smallest = -1;
for (int i = 0; i < 5; i++) {
    for (int j = i + 1; j < 5; j++) {
        int gap = n[i] > n[j] ? n[i] - n[j] : n[j] - n[i];
        if (smallest < 0 || gap < smallest) {
            smallest = gap;
            a = i;
            b = j;
        }
    }
}
if (n[a] > n[b]) {
    int kept = a;
    a = b;
    b = kept;
}
printf("%d %d\n", n[a], n[b]);`,
      hint: 'Try all pairs with two loops. Remember the two indexes with the smallest difference, which is never negative.',
      shows: '21 23',
      again: [{ swap: [['{40, 21, 9, 23, 60}', '{40, 21, 9, 30, 38}']], shows: '38 40' }, { swap: [['{40, 21, 9, 23, 60}', '{-3, 10, 20, 30, -4}']], shows: '-4 -3' }],
      tests: [['Uses a loop inside a loop', matches('for\\s*\\([\\s\\S]*for\\s*\\(')]],
    }),
  ],
  questions: [
    mc('With which value do you start when you look for the largest?', ['The first value of the array', '0', '1', 'The size'], 0,
      'Then it also works when all the values are negative.'),
    mc('You want to know where the largest value is. What do you remember?', ['Its index', 'Its value only', 'The size', 'The value before it'], 0,
      'With the index you also have the value: `n[best]`.'),
    mc('What does this show?\n\n```\nint n[4] = {6, 2, 6, 2};\nint best = 0;\nfor (int i = 1; i < 4; i++) {\n    if (n[i] < n[best]) {\n        best = i;\n    }\n}\nprintf("%d\\n", best);\n```', ['1', '3', '2', '0'], 0,
      'The second 2 isn\'t smaller than the first, so the first one stays.', gives('1', c`int n[4] = {6, 2, 6, 2};
int best = 0;
for (int i = 1; i < 4; i++) {
    if (n[i] < n[best]) {
        best = i;
    }
}
printf("%d\n", best);`)),
    mc('Why is -1 a good start for "found at index"?', ['No index is -1, so it means "not found"', 'It is the last index', 'It is the smallest int', 'It makes the loop shorter'], 0,
      'If it is still -1 after the loop, the value isn\'t there.'),
    mc('When do you know that a value is **not** in the array?', ['After the whole loop', 'At the first value that differs', 'Halfway', 'When i is 0'], 0,
      'So the `No` never belongs in an `else` inside the loop.'),
    mc('What does `break` do in a search?', ['It stops at the first match', 'It finds the last match', 'It counts the matches', 'It sorts the array'], 0,
      'There is no need to look further.'),
    mc('How do you check whether all values are above 0?', ['Look for one that isn\'t', 'Look for one that is', 'Add them all', 'Check only the first'], 0,
      'One exception is enough for "no".'),
    mc('Two loops compare each value with all values after it. Where does the inner loop start?', ['j = i + 1', 'j = 0', 'j = i', 'j = 1'], 0,
      'With `j = i`, a value would be compared with itself.'),
    qShort('An array of 4 values is compared in pairs. How many pairs are there?', '6', '3 + 2 + 1.', gives('6', c`int pairs = 0;
for (int i = 0; i < 4; i++) {
    for (int j = i + 1; j < 4; j++) {
        pairs++;
    }
}
printf("%d\n", pairs);`)),
  ],
})
