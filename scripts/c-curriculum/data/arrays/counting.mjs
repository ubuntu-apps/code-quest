// Arrays: Counting with an array. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'counting',
  title: 'Counting with an array',
  paragraphs: [
    'You roll a die many times and want to know how often each side came up. You could make six counters and a long `if` chain. With an array it is one line.',
    example(c`int rolls[10] = {3, 6, 1, 3, 3, 5, 6, 2, 3, 1};
int counts[7] = {0};
for (int i = 0; i < 10; i++) {
    counts[rolls[i]]++;
}
printf("The 3 came %d times\n", counts[3]);`),
    'The trick: the **value** is used as an **index**. `counts[3]` counts the threes. When the roll is 3, `counts[rolls[i]]++` adds one to `counts[3]`.',
    'The array has 7 places, so that index 6 exists. Index 0 is never used here, and that is fine. Don\'t forget `= {0}`: counters must start at 0.',
    'This also works for letters. They have codes in order, so `letter - \'a\'` is 0 for a, 1 for b, up to 25 for z:',
    example(c`char word[6] = {'b', 'a', 'n', 'a', 'n', 'a'};
int counts[26] = {0};
for (int i = 0; i < 6; i++) {
    counts[word[i] - 'a']++;
}
printf("%d times a\n", counts['a' - 'a']);`),
    'For large values you count in groups. Points from 0 to 99 fall in ten groups with `points / 10`: 40 to 49 all go to `counts[4]`.',
    'Always make sure the value is a valid index. A roll of 9 or an input of -1 would land outside the array, so check first when the values come from someone else.',
  ],
  sandboxCode: program(c`int rolls[12] = {3, 6, 1, 3, 3, 5, 6, 2, 3, 1, 4, 6};
int counts[7] = {0};
for (int i = 0; i < 12; i++) {
    counts[rolls[i]]++;
}
for (int side = 1; side <= 6; side++) {
    printf("%d: ", side);
    for (int i = 0; i < counts[side]; i++) {
        printf("*");
    }
    printf("\n");
}`),
  sandboxSnippets: [
    snippet('Count the input', program(c`// Type digits from 0 to 9 in the Input box, such as 4 4 1 9
int counts[10] = {0};
int n = 0;
while (scanf("%d", &n) == 1) {
    if (n >= 0 && n < 10) {
        counts[n]++;
    }
}
for (int i = 0; i < 10; i++) {
    printf("%d: %d\n", i, counts[i]);
}`)),
    snippet('In groups', program(c`int points[8] = {95, 42, 47, 88, 91, 73, 40, 78};
int groups[10] = {0};
for (int i = 0; i < 8; i++) {
    groups[points[i] / 10]++;
}
for (int g = 0; g < 10; g++) {
    if (groups[g] > 0) {
        printf("%d-%d: %d\n", g * 10, g * 10 + 9, groups[g]);
    }
}`)),
    snippet('Seen before?', program(c`int n[6] = {4, 7, 2, 7, 4, 9};
int seen[10] = {0};
for (int i = 0; i < 6; i++) {
    if (seen[n[i]]) {
        printf("%d again\n", n[i]);
    }
    seen[n[i]] = 1;
}`)),
    snippet('A fair die?', `#include <stdlib.h>\n${program(c`int counts[7] = {0};
for (int i = 0; i < 60000; i++) {
    counts[rand() % 6 + 1]++;
}
for (int side = 1; side <= 6; side++) {
    printf("%d: %d\n", side, counts[side]);
}`)}`),
  ],
  readMore: CPPREF('language/array_initialization', 'cppreference: array initialization'),
  challenges: [
    inMain('easy', 'Votes', {
      prompt: 'Each vote is 0, 1 or 2, the number of a candidate. Count the votes in `counts`. The program shows the result.',
      starter: c`int votes[8] = {1, 0, 1, 2, 1, 0, 1, 2};
int counts[3] = {0};

printf("%d %d %d\n", counts[0], counts[1], counts[2]);`,
      answer: c`int votes[8] = {1, 0, 1, 2, 1, 0, 1, 2};
int counts[3] = {0};
for (int i = 0; i < 8; i++) {
    counts[votes[i]]++;
}
printf("%d %d %d\n", counts[0], counts[1], counts[2]);`,
      hint: 'Use the vote as the index: `counts[votes[i]]++;`',
      shows: '2 4 2',
      again: { swap: [['{1, 0, 1, 2, 1, 0, 1, 2}', '{0, 0, 0, 0, 0, 0, 0, 2}']], shows: '7 0 1' },
    }),
    inMain('easy', 'How often 6?', {
      prompt: 'Read rolls of a die until the input ends, and count each side in `counts`. Then show how often 6 came. The input is `6 2 6 5 1 6`.',
      given: c`int counts[7] = {0};
int roll = 0;`,
      add: c`while (scanf("%d", &roll) == 1) {
    counts[roll]++;
}
printf("%d\n", counts[6]);`,
      hint: 'In the loop: `counts[roll]++;`. After it, show `counts[6]`.',
      input: '6 2 6 5 1 6\n',
      shows: '3',
      again: { input: '1 2 3 4 5\n', shows: '0' },
      tests: [['Counts in the array', matches('counts\\s*\\[\\s*roll\\s*\\]')]],
    }),
    inMain('easy', 'Too small', {
      prompt: 'This stops with "Outside the array" when someone rolls a 6. Fix the array.',
      starter: c`int counts[6] = {0};
int roll = 0;
while (scanf("%d", &roll) == 1) {
    counts[roll]++;
}
for (int side = 1; side <= 6; side++) {
    printf("%d ", counts[side]);
}
printf("\n");`,
      answer: c`int counts[7] = {0};
int roll = 0;
while (scanf("%d", &roll) == 1) {
    counts[roll]++;
}
for (int side = 1; side <= 6; side++) {
    printf("%d ", counts[side]);
}
printf("\n");`,
      hint: 'For index 6 you need 7 places: 0 to 6.',
      input: '6 6 1\n',
      shows: '1 0 0 0 0 2',
      again: { input: '2 3 3\n', shows: '0 1 2 0 0 0' },
    }),
    inMain('medium', 'The winner', {
      prompt: 'Read votes for the candidates 0 to 4 and show the number of the winner. When two have the same, the lower number wins. The input is `3 1 3 0 3 1`.',
      given: c`int counts[5] = {0};
int vote = 0;`,
      add: c`while (scanf("%d", &vote) == 1) {
    counts[vote]++;
}
int best = 0;
for (int i = 1; i < 5; i++) {
    if (counts[i] > counts[best]) {
        best = i;
    }
}
printf("%d\n", best);`,
      hint: 'First count all the votes. Then find the index of the largest count.',
      input: '3 1 3 0 3 1\n',
      shows: '3',
      again: [{ input: '4 2 2 4\n', shows: '2' }, { input: '0\n', shows: '0' }],
    }),
    inMain('medium', 'Only good votes', {
      prompt: 'Some votes aren\'t valid. Count the votes for 0, 1 and 2, and count all others as `spoiled`. The input is `1 7 2 -1 1 3`.',
      starter: c`int counts[3] = {0};
int spoiled = 0;
int vote = 0;

printf("%d %d %d, spoiled %d\n", counts[0], counts[1], counts[2], spoiled);`,
      answer: c`int counts[3] = {0};
int spoiled = 0;
int vote = 0;
while (scanf("%d", &vote) == 1) {
    if (vote >= 0 && vote < 3) {
        counts[vote]++;
    } else {
        spoiled++;
    }
}
printf("%d %d %d, spoiled %d\n", counts[0], counts[1], counts[2], spoiled);`,
      hint: 'Check `vote >= 0 && vote < 3` before you use it as an index.',
      input: '1 7 2 -1 1 3\n',
      shows: '0 2 1, spoiled 3',
      again: { input: '0 0 0 100000\n', shows: '3 0 0, spoiled 1' },
    }),
    inMain('medium', 'Letters', {
      prompt: 'Read small letters until the input ends, and show how often `e` came. Count all letters in the array. The input is `t r e e h o u s e`.',
      given: c`int counts[26] = {0};
char letter = '?';`,
      add: c`while (scanf(" %c", &letter) == 1) {
    counts[letter - 'a']++;
}
printf("%d\n", counts['e' - 'a']);`,
      hint: 'The index of a letter is `letter - \'a\'`. So the count of e is at `\'e\' - \'a\'`.',
      input: 't r e e h o u s e\n',
      shows: '3',
      again: [{ input: 'a b z\n', shows: '0' }, { input: 'e\n', shows: '1' }],
      tests: [['Uses the letter as an index', matches("letter\\s*-\\s*(?:'a'|97)")]],
    }),
    inMain('hard', 'Bars', {
      prompt: 'Read grades from 1 to 5 and show a chart: for each grade a line with a `#` for each time it came, like `3: ##`. For a grade that didn\'t come, only the number and the colon. The input is `4 3 5 4 3 4`.',
      given: c`int counts[6] = {0};
int grade = 0;`,
      add: c`while (scanf("%d", &grade) == 1) {
    counts[grade]++;
}
for (int g = 1; g <= 5; g++) {
    printf("%d: ", g);
    for (int i = 0; i < counts[g]; i++) {
        printf("#");
    }
    printf("\n");
}`,
      hint: 'After counting, use a loop inside a loop: one over the grades, and one that shows `counts[g]` signs.',
      input: '4 3 5 4 3 4\n',
      shows: '1:\n2:\n3: ##\n4: ###\n5: #',
      again: { input: '1 1 2\n', shows: '1: ##\n2: #\n3:\n4:\n5:' },
    }),
    inMain('hard', 'Age groups', {
      prompt: 'Count people in groups of 10 years: 0-9, 10-19, up to 90-99. Show only the groups with people in them, like `30-39: 2`. The input is `34 8 71 38 9 9`.',
      given: c`int groups[10] = {0};
int age = 0;`,
      add: c`while (scanf("%d", &age) == 1) {
    groups[age / 10]++;
}
for (int g = 0; g < 10; g++) {
    if (groups[g] > 0) {
        printf("%d-%d: %d\n", g * 10, g * 10 + 9, groups[g]);
    }
}`,
      hint: 'The group is `age / 10`. Group `g` goes from `g * 10` to `g * 10 + 9`.',
      input: '34 8 71 38 9 9\n',
      shows: '0-9: 3\n30-39: 2\n70-79: 1',
      again: { input: '99 10 19 20\n', shows: '10-19: 2\n20-29: 1\n90-99: 1' },
    }),
    inMain('expert', 'Which one is missing?', {
      prompt: 'The array should hold the numbers 1 to 8, each once. But one number comes twice, and another is missing. Show both, like `Twice 3, missing 7`. Use an array of counters.',
      given: c`int n[8] = {5, 3, 1, 8, 3, 2, 6, 4};`,
      add: c`int counts[9] = {0};
for (int i = 0; i < 8; i++) {
    counts[n[i]]++;
}
int twice = 0, missing = 0;
for (int i = 1; i <= 8; i++) {
    if (counts[i] == 2) {
        twice = i;
    } else if (counts[i] == 0) {
        missing = i;
    }
}
printf("Twice %d, missing %d\n", twice, missing);`,
      hint: 'Count each number. Then look for the count 2 and the count 0.',
      shows: 'Twice 3, missing 7',
      again: [{ swap: [['{5, 3, 1, 8, 3, 2, 6, 4}', '{8, 7, 6, 5, 4, 3, 2, 8}']], shows: 'Twice 8, missing 1' }, { swap: [['{5, 3, 1, 8, 3, 2, 6, 4}', '{1, 2, 1, 3, 4, 5, 6, 7}']], shows: 'Twice 1, missing 8' }],
      tests: [['Counts in an array', matches('\\[\\s*n\\s*\\[')]],
    }),
    inMain('expert', 'Sorting by counting', {
      prompt: 'The input has whole numbers from 0 to 9. Show them from small to large with a space after each, only by counting: no number is kept anywhere. The input is `5 2 9 2 0 5 5`.',
      given: c`int counts[10] = {0};
int n = 0;`,
      add: c`while (scanf("%d", &n) == 1) {
    counts[n]++;
}
for (int value = 0; value < 10; value++) {
    for (int i = 0; i < counts[value]; i++) {
        printf("%d ", value);
    }
}
printf("\n");`,
      hint: 'If `counts[2]` is 2, show a 2 two times. Go through the values from 0 to 9.',
      input: '5 2 9 2 0 5 5\n',
      shows: '0 2 2 5 5 5 9',
      again: { input: '9 8 7 1\n', shows: '1 7 8 9' },
    }),
  ],
  questions: [
    mc('What does `counts[rolls[i]]++` do?', ['It adds 1 to the counter for that roll', 'It adds 1 to the roll', 'It moves to the next roll', 'It counts all rolls together'], 0,
      'The value of the roll is the index of its counter.'),
    mc('How many places do you need to count rolls 1 to 6 with the roll as the index?', ['7', '6', '5', '1'], 0,
      'Index 6 must exist, so 0 to 6.'),
    mc('Why does `int counts[10] = {0};` need the `= {0}`?', ['Counters must start at 0', 'To set the size', 'To make it shorter', 'It doesn\'t matter'], 0,
      'Without it, the places hold whatever is in memory.'),
    mc('What is `\'d\' - \'a\'`?', ['3', '4', 'd', '100'], 0,
      'a is 0, b is 1, c is 2, d is 3.', gives('3', c`printf("%d\n", 'd' - 'a');`)),
    mc('In which group is 67, with groups of 10 and index `n / 10`?', ['6', '7', '67', '5'], 0,
      '67 / 10 is 6 in whole numbers.', gives('6', c`int n = 67;
printf("%d\n", n / 10);`)),
    mc('What do you do before using a number from the input as an index?', ['Check that it isn\'t too small or too large', 'Nothing', 'Double it', 'Turn it into a letter'], 0,
      'Otherwise you may land outside the array.'),
    mc('What does this show?\n\n```\nint n[5] = {2, 0, 2, 1, 2};\nint c[3] = {0};\nfor (int i = 0; i < 5; i++) {\n    c[n[i]]++;\n}\nprintf("%d %d %d\\n", c[0], c[1], c[2]);\n```', ['1 1 3', '2 0 2', '3 1 1', '0 1 2'], 0,
      'One 0, one 1 and three 2s.', gives('1 1 3', c`int n[5] = {2, 0, 2, 1, 2};
int c[3] = {0};
for (int i = 0; i < 5; i++) {
    c[n[i]]++;
}
printf("%d %d %d\n", c[0], c[1], c[2]);`)),
    mc('For which values doesn\'t this trick work directly?', ['Prices such as 4.95', 'Rolls of a die', 'Small letters', 'Grades 1 to 10'], 0,
      'An index must be a whole number.'),
    qShort('How many counters do you need for the letters a to z?', '26', 'With the indexes 0 to 25.'),
  ],
})
