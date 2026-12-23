// Text: Lists of words. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, exampleWith, fnExample, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, mc, program, programWith, qShort, snippet } from '../_builders.mjs'

const S = ['string.h']
const showList = c`void show(const char words[][20], int count) {
    for (int i = 0; i < count; i++) {
        printf("%s\n", words[i]);
    }
}`
const sort = c`void sort(char words[][20], int count) {
    for (int start = 0; start < count - 1; start++) {
        int first = start;
        for (int i = start + 1; i < count; i++) {
            if (strcmp(words[i], words[first]) < 0) {
                first = i;
            }
        }
        char kept[20] = "";
        strcpy(kept, words[start]);
        strcpy(words[start], words[first]);
        strcpy(words[first], kept);
    }
}`

export default makeTopic({
  id: 'word_lists',
  title: 'Lists of words',
  paragraphs: [
    'One word is an array of characters. So a list of words is a grid: each row is a word.',
    example(c`char days[3][20] = {"Monday", "Tuesday", "Wednesday"};
for (int i = 0; i < 3; i++) {
    printf("%s\n", days[i]);
}`),
    'The first number says how many words there are, the second how many characters fit in each, with the end mark. `days[1]` is a whole word, and `days[1][0]` is its first letter, `T`.',
    'Every row is a normal text, and all the functions work with it: `strlen(days[i])`, `strcmp(days[i], "Friday")`, `strcpy(days[0], "Mon")`. You can also read into it, without `&`:',
    exampleWith([], c`// Type some words in the Input box
char words[100][20];
int count = 0;
while (count < 100 && scanf("%19s", words[count]) == 1) {
    count++;
}
printf("%d words\n", count);`),
    'In a function, the second number must be in the parameter, as with every grid, and you pass how many words there are:',
    fnExample(showList, c`char pets[2][20] = {"cat", "dog"};
show(pets, 2);`),
    'To swap two words, for sorting, you need `strcpy` three times. A `=` doesn\'t work for them.',
  ],
  sandboxCode: fnProgram(`${showList}\n\n${sort}`, c`char fruit[5][20] = {"pear", "apple", "mango", "kiwi", "banana"};
sort(fruit, 5);
show(fruit, 5);`, S),
  sandboxSnippets: [
    snippet('Month by number', program(c`// Type a number from 1 to 12
char months[12][10] = {
    "January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December"
};
int number = 0;
scanf("%d", &number);
if (number >= 1 && number <= 12) {
    printf("%s\n", months[number - 1]);
}`)),
    snippet('The longest', programWith(S, c`char words[4][20] = {"sun", "umbrella", "rain", "cloud"};
int best = 0;
for (int i = 1; i < 4; i++) {
    if (strlen(words[i]) > strlen(words[best])) {
        best = i;
    }
}
printf("%s\n", words[best]);`)),
    snippet('Words and numbers', program(c`char names[3][20] = {"Ann", "Bo", "Cleo"};
int ages[3] = {31, 8, 54};
for (int i = 0; i < 3; i++) {
    printf("%-6s%3d\n", names[i], ages[i]);
}`)),
    snippet('A single letter', program(c`char days[2][10] = {"Monday", "Tuesday"};
printf("%c %c\n", days[0][0], days[1][3]);
days[0][0] = 'S';
printf("%s\n", days[0]);`)),
  ],
  readMore: CPPREF('language/array', 'cppreference: multidimensional arrays'),
  challenges: [
    inMain('easy', 'Traffic lights', {
      prompt: 'Make a list `lights` with room for 3 words of at most 9 letters: `red`, `yellow` and `green`. The program then shows them.',
      starter: c`// Make the list here
for (int i = 0; i < 3; i++) {
    printf("%s\n", lights[i]);
}`,
      answer: c`char lights[3][10] = {"red", "yellow", "green"};
for (int i = 0; i < 3; i++) {
    printf("%s\n", lights[i]);
}`,
      hint: '`char lights[3][10] = {…};` The second number needs one place more than the longest word.',
      shows: 'red\nyellow\ngreen',
      again: { swap: [['int i = 0; i < 3; i++', 'int i = 2; i >= 0; i--']], shows: 'green\nyellow\nred' },
    }),
    inMain('easy', 'First letters', {
      prompt: 'Show only the first letter of each word, all on one line.',
      given: c`char words[4][20] = {"Never", "Eat", "Soggy", "Waffles"};`,
      add: c`for (int i = 0; i < 4; i++) {
    printf("%c", words[i][0]);
}
printf("\n");`,
      hint: 'The first letter of word `i` is `words[i][0]`.',
      shows: 'NESW',
      again: { swap: [['"Never", "Eat"', '"Tea", "At"']], shows: 'TASW' },
    }),
    inMain('easy', 'The day by number', {
      prompt: 'Read a number from 1 to 7 and show that day. The input is `3`.',
      given: c`char days[7][10] = {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"};
int number = 0;
scanf("%d", &number);`,
      add: c`printf("%s\n", days[number - 1]);`,
      hint: 'Day 1 is at index 0.',
      input: '3\n',
      shows: 'Wednesday',
      again: [{ input: '1\n', shows: 'Monday' }, { input: '7\n', shows: 'Sunday' }],
    }),
    fnTask('medium', 'Is it on the list?', {
      prompt: 'Write a function `find` that takes a list of words, how many there are, and a wanted word. It returns the index of the word, or -1.',
      headers: S,
      write: c`int find(const char words[][20], int count, const char wanted[]) {
    for (int i = 0; i < count; i++) {
        if (strcmp(words[i], wanted) == 0) {
            return i;
        }
    }
    return -1;
}`,
      main: c`char guests[4][20] = {"Ada", "Ben", "Cleo", "Dan"};
printf("%d\n", find(guests, 4, "Cleo"));
printf("%d\n", find(guests, 4, "Eve"));`,
      hint: 'The list is `const char words[][20]`. Compare with `strcmp(words[i], wanted) == 0`.',
      shows: '2\n-1',
      again: { swap: [['"Ada", "Ben"', '"Cleo", "Eve"']], shows: '0\n1' },
    }),
    fnTask('medium', 'The longest word', {
      prompt: 'Write a function `longest` that returns the index of the longest word in a list. When two are equally long, the first one counts.',
      headers: S,
      write: c`int longest(const char words[][20], int count) {
    int best = 0;
    for (int i = 1; i < count; i++) {
        if (strlen(words[i]) > strlen(words[best])) {
            best = i;
        }
    }
    return best;
}`,
      main: c`char animals[4][20] = {"cat", "giraffe", "lion", "dolphin"};
printf("%s\n", animals[longest(animals, 4)]);`,
      hint: 'Remember the best index, and compare the lengths with `strlen`.',
      shows: 'giraffe',
      again: [{ swap: [['"cat"', '"hippopotamus"']], shows: 'hippopotamus' }, { swap: [['"dolphin"', '"crocodile"']], shows: 'crocodile' }],
    }),
    inMain('medium', 'Backwards', {
      prompt: 'Read all the words (100 at most) into the list, and show them from the last to the first, one per line. The input is `one two three`.',
      given: c`char words[100][20];
int count = 0;`,
      add: c`while (count < 100 && scanf("%19s", words[count]) == 1) {
    count++;
}
for (int i = count - 1; i >= 0; i--) {
    printf("%s\n", words[i]);
}`,
      hint: '`scanf("%19s", words[count])` reads into row `count`, without `&`.',
      input: 'one two three\n',
      shows: 'three\ntwo\none',
      again: { input: 'home sweet\nhome\n', shows: 'home\nsweet\nhome' },
    }),
    fnTask('hard', 'In alphabetical order', {
      prompt: 'Write a function `sort` that puts a list of words in alphabetical order. Selection sort works well: for each place, find the word that comes first among the rest, and swap.',
      headers: S,
      above: showList,
      write: sort,
      main: c`char names[5][20] = {"Mia", "Ben", "Zoe", "Ali", "Lea"};
sort(names, 5);
show(names, 5);`,
      hint: 'Compare with `strcmp(words[i], words[first]) < 0`. To swap, use a third text and `strcpy` three times.',
      shows: 'Ali\nBen\nLea\nMia\nZoe',
      again: [{ swap: [['"Mia", "Ben"', '"ab", "aa"']], shows: 'Ali\nLea\nZoe\naa\nab' }, { swap: [['"Ali"', '"Benny"']], shows: 'Ben\nBenny\nLea\nMia\nZoe' }],
    }),
    fnTask('hard', 'No doubles', {
      prompt: 'Read words and keep each one only once, in the order in which they first come. Then show them, one per line. The function `find` is ready. The input is `red blue red green blue`.',
      starter: fnProgram(c`int find(const char words[][20], int count, const char wanted[]) {
    for (int i = 0; i < count; i++) {
        if (strcmp(words[i], wanted) == 0) {
            return i;
        }
    }
    return -1;
}`, c`char words[100][20];
char word[20] = "";
int count = 0;
// Read the words and keep the new ones`, S),
      answer: fnProgram(c`int find(const char words[][20], int count, const char wanted[]) {
    for (int i = 0; i < count; i++) {
        if (strcmp(words[i], wanted) == 0) {
            return i;
        }
    }
    return -1;
}`, c`char words[100][20];
char word[20] = "";
int count = 0;
while (count < 100 && scanf("%19s", word) == 1) {
    if (find(words, count, word) == -1) {
        strcpy(words[count], word);
        count++;
    }
}
for (int i = 0; i < count; i++) {
    printf("%s\n", words[i]);
}`, S),
      hint: 'Read into `word` first. If `find(words, count, word)` gives -1, copy it to `words[count]` and count.',
      input: 'red blue red green blue\n',
      shows: 'red\nblue\ngreen',
      again: { input: 'a a a a\n', shows: 'a' },
    }),
    inMain('expert', 'Count the words', {
      prompt: 'Read words and show how often each one comes, in the order in which they first come, like `the 2`. The input is `the cat and the hat`.',
      headers: S,
      given: c`char words[100][20];
int counts[100] = {0};
int used = 0;
char word[20] = "";`,
      add: c`while (scanf("%19s", word) == 1) {
    int at = 0;
    while (at < used && strcmp(words[at], word) != 0) {
        at++;
    }
    if (at == used && used < 100) {
        strcpy(words[used], word);
        used++;
    }
    if (at < 100) {
        counts[at]++;
    }
}
for (int i = 0; i < used; i++) {
    printf("%s %d\n", words[i], counts[i]);
}`,
      hint: 'Look for the word among those you already have. If it isn\'t there, add it at the end. Then add 1 to the counter with the same index.',
      input: 'the cat and the hat\n',
      shows: 'the 2\ncat 1\nand 1\nhat 1',
      again: { input: 'a b a b a\n', shows: 'a 3\nb 2' },
    }),
    fnTask('expert', 'The league', {
      prompt: 'The input has teams with their points. Show them as a table with the most points first; with equal points, in alphabetical order. The name is on the left in 10 places, then the points in 3 places. The input is `Reds 12`, `Blues 30`, `Aces 12`.',
      starter: fnProgram('// At most 50 teams', c`char teams[50][20];
int points[50];
int count = 0;
while (count < 50 && scanf("%19s %d", teams[count], &points[count]) == 2) {
    count++;
}
// Sort and show the table`, S),
      answer: fnProgram('// At most 50 teams', c`char teams[50][20];
int points[50];
int count = 0;
while (count < 50 && scanf("%19s %d", teams[count], &points[count]) == 2) {
    count++;
}
for (int start = 0; start < count - 1; start++) {
    int best = start;
    for (int i = start + 1; i < count; i++) {
        int more = points[i] > points[best];
        int equal = points[i] == points[best];
        if (more || (equal && strcmp(teams[i], teams[best]) < 0)) {
            best = i;
        }
    }
    int kept_points = points[start];
    points[start] = points[best];
    points[best] = kept_points;
    char kept[20] = "";
    strcpy(kept, teams[start]);
    strcpy(teams[start], teams[best]);
    strcpy(teams[best], kept);
}
for (int i = 0; i < count; i++) {
    printf("%-10s%3d\n", teams[i], points[i]);
}`, S),
      hint: 'A team comes before another when it has more points, or equal points and `strcmp(…) < 0`. Always swap the points and the names together.',
      input: 'Reds 12\nBlues 30\nAces 12\n',
      shows: 'Blues      30\nAces       12\nReds       12',
      again: { input: 'C 1\nB 1\nA 1\nD 100\n', shows: 'D         100\nA           1\nB           1\nC           1' },
    }),
  ],
  questions: [
    mc('What does `char names[5][20]` have room for?', ['5 names of up to 19 letters', '20 names of 5 letters', '5 names of 20 letters', '100 names'], 0,
      'Each row also needs an end mark.'),
    mc('`char w[2][10] = {"tea", "milk"};` What is `w[1]`?', ['milk', 'tea', 'e', 'i'], 0,
      'A row is a whole word.', gives('milk', c`char w[2][10] = {"tea", "milk"};
printf("%s\n", w[1]);`)),
    mc('And what is `w[1][2]` there?', ['l', 'i', 'k', 'a'], 0,
      'The second word, third letter.', gives('l', c`char w[2][10] = {"tea", "milk"};
printf("%c\n", w[1][2]);`)),
    mc('How do you read a word into row `i` of `char w[50][20]`?', ['scanf("%19s", w[i]);', 'scanf("%19s", &w);', 'scanf("%s", w);', 'w[i] = scanf("%19s");'], 0,
      'A row is an array, so no `&`.'),
    mc('How do you swap two words in a list?', ['With strcpy three times and a third text', 'With = three times', 'With strcat', 'With strcmp'], 0,
      'Whole texts can\'t be copied with `=`.'),
    mc('Which parameter takes a list of words?', ['char words[][20]', 'char words[]', 'char words', 'string words[]'], 0,
      'The second number must be there.', fnGives('b', c`char second(const char words[][20]) {
    return words[1][0];
}`, c`char w[2][20] = {"a", "b"};
printf("%c\n", second(w));`)),
    mc('How do you sort words alphabetically?', ['Compare them with strcmp', 'Compare them with <', 'Compare their lengths', 'You can\'t in C'], 0,
      '`strcmp(a, b) < 0` means that `a` comes first.'),
    mc('Why pass the number of words to a function?', ['C doesn\'t know how many rows are in use', 'To make it faster', 'For the end mark', 'You don\'t have to'], 0,
      'Only a single text has an end mark. A list has none.'),
    qShort('The longest word is `strawberry` (10 letters). What is the smallest second number for the list?', '11', 'One more for the end mark.'),
  ],
})
