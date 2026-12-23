// Pointers: Lists of pointers. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, fnProgram, fnTask, gives, inMain, isTrue, makeTopic, matches, mc, program, programWith, qShort, snippet } from '../_builders.mjs'

const S = ['string.h']
const find = c`const char *find(const char *list[], int count, const char *start) {
    for (int i = 0; i < count; i++) {
        if (strncmp(list[i], start, strlen(start)) == 0) {
            return list[i];
        }
    }
    return NULL;
}`
const sort = c`void sort(const char *list[], int count) {
    for (int start = 0; start < count - 1; start++) {
        int first = start;
        for (int i = start + 1; i < count; i++) {
            if (strcmp(list[i], list[first]) < 0) {
                first = i;
            }
        }
        const char *kept = list[start];
        list[start] = list[first];
        list[first] = kept;
    }
}`

export default makeTopic({
  id: 'pointer_lists',
  title: 'Lists of pointers',
  paragraphs: [
    'An array can hold pointers too. The most common one is a list of fixed texts:',
    example(c`const char *days[3] = {"Monday", "Tuesday", "Wednesday"};
for (int i = 0; i < 3; i++) {
    printf("%s\n", days[i]);
}`),
    'Read the type from the name outwards: `days` is an array of 3, and each one is a pointer to `const char`.',
    'Until now you made such lists as a grid, `char days[3][20]`. There, every row has the same 20 places. Now each text is just as long as it needs to be, and the list only holds the addresses.',
    '```text\ndays[0] ---> Monday\ndays[1] ---> Tuesday\ndays[2] ---> Wednesday\n```',
    'So swapping two entries is easy: you swap the **pointers**, with `=`, and no letter moves. With a grid you needed `strcpy` three times.',
    'A list of texts works well as a table. Instead of a long `switch`, you use a number as the index:',
    example(c`const char *sizes[] = {"small", "medium", "large"};
int size = 2;
printf("%s\n", sizes[size]);`),
    'When you don\'t want to count the texts, put `NULL` at the end of the list. Then a loop can go on until it finds it.',
    'Which one should you use? For fixed texts, a list of pointers. When the texts are read in or changed, you need real room for the letters, so a grid.',
  ],
  sandboxCode: fnProgram(sort, c`const char *animals[4] = {"tiger", "ant", "elephant", "bee"};
sort(animals, 4);
for (int i = 0; i < 4; i++) {
    printf("%s\n", animals[i]);
}`, S),
  sandboxSnippets: [
    snippet('Until NULL', program(c`const char *colours[] = {"red", "green", "blue", NULL};
for (int i = 0; colours[i] != NULL; i++) {
    printf("%d: %s\n", i, colours[i]);
}`)),
    snippet('Swap two', program(c`const char *seats[3] = {"Ann", "Ben", "Cleo"};
const char *kept = seats[0];
seats[0] = seats[2];
seats[2] = kept;
printf("%s, %s, %s\n", seats[0], seats[1], seats[2]);`)),
    snippet('Pointers to numbers', program(c`int a = 1, b = 2, c = 3;
int *all[3] = {&a, &b, &c};
for (int i = 0; i < 3; i++) {
    *all[i] *= 10;
}
printf("%d %d %d\n", a, b, c);`)),
    snippet('One letter', program(c`const char *words[2] = {"cat", "dog"};
printf("%c\n", words[1][0]);
printf("%s\n", words[1] + 1);`)),
  ],
  readMore: CPPREF('language/string_literal', 'cppreference: fixed texts'),
  challenges: [
    inMain('easy', 'A list of names', {
      prompt: 'Make a list `names` with the three fixed texts `Ann`, `Ben` and `Cleo`. The program then shows them.',
      starter: c`// Make the list here

for (int i = 0; i < 3; i++) {
    printf("%s\n", names[i]);
}`,
      answer: c`const char *names[3] = {"Ann", "Ben", "Cleo"};
for (int i = 0; i < 3; i++) {
    printf("%s\n", names[i]);
}`,
      hint: '`const char *names[3] = {…};`',
      shows: 'Ann\nBen\nCleo',
      tests: [['It is a list of pointers', matches('char\\s*(?:const\\s*)?\\*\\s*(?:const\\s*)?names\\s*\\[')]],
    }),
    inMain('easy', 'The day of the week', {
      prompt: 'Read a number from 0 to 6, and show that day from the list. The input is `4`.',
      given: c`const char *days[7] = {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"};
int day = 0;`,
      add: c`scanf("%d", &day);
printf("%s\n", days[day]);`,
      hint: 'Use the number as the index: `days[day]`.',
      input: '4\n',
      shows: 'Friday',
      again: { input: '0\n', shows: 'Monday' },
    }),
    inMain('easy', 'Change places', {
      prompt: 'Swap the first and the last name in the list. Swap only the pointers.',
      starter: c`const char *row[3] = {"Ann", "Ben", "Cleo"};

printf("%s %s %s\n", row[0], row[1], row[2]);`,
      answer: c`const char *row[3] = {"Ann", "Ben", "Cleo"};
const char *kept = row[0];
row[0] = row[2];
row[2] = kept;
printf("%s %s %s\n", row[0], row[1], row[2]);`,
      hint: 'Keep one of them in a `const char *kept`. No `strcpy` is needed.',
      shows: 'Cleo Ben Ann',
      again: { swap: [['"Ann"', '"Zoe"']], shows: 'Cleo Ben Zoe' },
    }),
    inMain('medium', 'Up to NULL', {
      prompt: 'The list ends with `NULL`. Show all the words, and then how many there are.',
      given: c`const char *words[] = {"apple", "pear", "plum", NULL};`,
      add: c`int count = 0;
while (words[count] != NULL) {
    printf("%s\n", words[count]);
    count++;
}
printf("%d\n", count);`,
      hint: 'Go on while `words[count] != NULL`.',
      shows: 'apple\npear\nplum\n3',
      again: [{ swap: [['"plum", NULL', '"plum", "fig", NULL']], shows: 'apple\npear\nplum\nfig\n4' }, { swap: [['"apple", "pear", "plum", NULL', 'NULL']], shows: '0' }],
    }),
    fnTask('medium', 'The name of the month', {
      prompt: 'Write a function `month_name` that returns the short name of a month from 1 to 12: `Jan`, `Feb`, `Mar`, `Apr`, `May`, `Jun`, `Jul`, `Aug`, `Sep`, `Oct`, `Nov`, `Dec`. For any other number it returns `???`.',
      headers: S,
      write: c`const char *month_name(int month) {
    const char *names[12] = {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};
    if (month < 1 || month > 12) {
        return "???";
    }
    return names[month - 1];
}`,
      main: c`printf("%s\n", month_name(12));
printf("%s\n", month_name(13));`,
      hint: 'January is 1, but its index is 0. The list may disappear with the function: you return one of the fixed texts, and they stay.',
      shows: 'Dec\n???',
      calls: [['strcmp(month_name(1), "Jan")', 0], ['strcmp(month_name(0), "???")', 0], ['strcmp(month_name(6), "Jun")', 0]],
    }),
    inMain('medium', 'The longest word', {
      prompt: 'Make a pointer `longest` point at the longest word of the list (the first, if there are several). Then show it.',
      headers: S,
      given: c`const char *words[4] = {"cat", "giraffe", "horse", "dolphin"};`,
      add: c`const char *longest = words[0];
for (int i = 1; i < 4; i++) {
    if (strlen(words[i]) > strlen(longest)) {
        longest = words[i];
    }
}
printf("%s\n", longest);`,
      hint: 'Start with `const char *longest = words[0];` and compare the lengths with `strlen`.',
      shows: 'giraffe',
      again: [{ swap: [['"cat"', '"butterfly"']], shows: 'butterfly' }, { swap: [['"dolphin"', '"crocodile"']], shows: 'crocodile' }],
    }),
    fnTask('hard', 'Find by the beginning', {
      prompt: 'Write a function `find` that returns the first word of a list that begins with a given text, or `NULL`. `strncmp(a, b, n)` compares only the first `n` characters, and gives 0 if they are equal.',
      headers: S,
      write: find,
      main: c`const char *towns[4] = {"Berlin", "Bern", "Madrid", "Malta"};
const char *found = find(towns, 4, "Ma");
printf("%s\n", found == NULL ? "nothing" : found);`,
      hint: '`strncmp(list[i], start, strlen(start)) == 0` is true when the word begins with `start`.',
      shows: 'Madrid',
      again: { swap: [['"Ma")', '"X")']], shows: 'nothing' },
      tests: [
        ['find also finds the last word', isTrue('({ const char *l[2] = {"ab", "cd"}; find(l, 2, "cd") == l[1]; })')],
        ['A longer text isn\'t found in a short word', isTrue('({ const char *l[1] = {"ab"}; find(l, 1, "abc") == NULL; })')],
      ],
    }),
    fnTask('hard', 'In order', {
      prompt: 'Write a function `sort` that puts a list of words in alphabetical order, by swapping the pointers.',
      headers: S,
      write: sort,
      main: c`const char *words[5] = {"pear", "apple", "plum", "fig", "date"};
sort(words, 5);
for (int i = 0; i < 5; i++) {
    printf("%s ", words[i]);
}
printf("\n");`,
      hint: 'You know this way of sorting from the Arrays quest. Compare with `strcmp(…) < 0`, and swap with a `const char *kept`.',
      shows: 'apple date fig pear plum',
      tests: [
        ['It also sorts two words', isTrue('({ const char *l[2] = {"b", "a"}; sort(l, 2); strcmp(l[0], "a") == 0 && strcmp(l[1], "b") == 0; })')],
        ['Words in order stay as they are', isTrue('({ const char *l[3] = {"a", "b", "c"}; sort(l, 3); strcmp(l[0], "a") == 0 && strcmp(l[1], "b") == 0 && strcmp(l[2], "c") == 0; })')],
      ],
    }),
    fnTask('expert', 'Numbers in words', {
      prompt: 'Write a function `say` that shows a number from 0 to 99 in words, without a new line: `seven`, `fifteen`, `forty`, `forty-two`. Use the two lists.',
      above: c`const char *SMALL[20] = {
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"
};
const char *TENS[10] = {"", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"};`,
      write: c`void say(int number) {
    if (number < 20) {
        printf("%s", SMALL[number]);
        return;
    }
    printf("%s", TENS[number / 10]);
    if (number % 10 != 0) {
        printf("-%s", SMALL[number % 10]);
    }
}`,
      main: c`int number = 0;
while (scanf("%d", &number) == 1) {
    say(number);
    printf("\n");
}`,
      hint: 'Below 20 the word is in `SMALL`. Otherwise show `TENS[number / 10]`, and if the last digit isn\'t 0, a `-` and that digit from `SMALL`.',
      input: '42 7 15 40\n',
      shows: 'forty-two\nseven\nfifteen\nforty',
      again: { input: '0 19 20 99\n', shows: 'zero\nnineteen\ntwenty\nninety-nine' },
    }),
    fnTask('expert', 'Two orders at once', {
      prompt: 'The points must stay in their places, because `points[i]` belongs to `names[i]`. Write a function `rank` that gets the array `points` and fills the list `order` with **pointers** to the points, from most to fewest. With equal points, the first one comes first. `main` works out the names from the pointers.',
      write: c`void rank(const int *points, int size, const int *order[]) {
    for (int i = 0; i < size; i++) {
        int place = i;
        while (place > 0 && *order[place - 1] < points[i]) {
            order[place] = order[place - 1];
            place--;
        }
        order[place] = &points[i];
    }
}`,
      main: c`const char *names[4] = {"Ann", "Ben", "Cleo", "Dan"};
int points[4] = {12, 30, 7, 30};
const int *order[4] = {NULL};
rank(points, 4, order);
for (int i = 0; i < 4; i++) {
    printf("%s %d\n", names[order[i] - points], *order[i]);
}`,
      hint: 'Put in one after the other. For each value, move the pointers with **fewer** points one place to the right, and then put `&points[i]` into the free place. Or first fill `order` with all addresses, and then sort them.',
      shows: 'Ben 30\nDan 30\nAnn 12\nCleo 7',
      again: { swap: [['12, 30, 7, 30', '1, 2, 3, 4']], shows: 'Dan 4\nCleo 3\nBen 2\nAnn 1' },
      tests: [['With equal points, the first comes first', isTrue('({ int n[3] = {5, 5, 5}; const int *o[3]; rank(n, 3, o); o[0] == n && o[1] == n + 1 && o[2] == n + 2; })')]],
    }),
  ],
  questions: [
    mc('What is `const char *names[5]`?', ['An array of 5 pointers to texts', 'One text with 5 characters', 'A pointer to 5 names', 'A grid with 5 columns'], 0,
      'Each entry holds an address.'),
    mc('How do you swap two entries of such a list?', ['With = and a third pointer', 'With strcpy', 'With strcmp', 'You can\'t'], 0,
      'Only the addresses move.'),
    mc('`const char *w[2] = {"sun", "moon"};` What is `w[1][0]`?', ['\'m\'', '\'s\'', '"moon"', '\'u\''], 0,
      'The first character of the second text.', gives('m', c`const char *w[2] = {"sun", "moon"};
printf("%c\n", w[1][0]);`)),
    mc('When do you need a grid, `char names[5][20]`, instead of a list of pointers?', ['When the names are read in', 'When the names are fixed', 'When there are 5 of them', 'Never'], 0,
      'The letters need room of their own.'),
    mc('Why does a list sometimes end with `NULL`?', ['So a loop knows where it ends', 'C needs it', 'It saves memory', 'For the last text'], 0,
      'As a text ends with its end mark.', gives('2', c`const char *w[] = {"a", "b", NULL};
int n = 0;
while (w[n] != NULL) {
    n++;
}
printf("%d\n", n);`)),
    mc('What happens with `const char *w[2] = {"sun", "moon"}; w[0][0] = \'f\';`?', ['An error: the text is const', 'The word is now fun', 'The word is now f', 'Nothing'], 0,
      'A fixed text can\'t be changed.', fails('read-only', c`const char *w[2] = {"sun", "moon"};
w[0][0] = 'f';`)),
    mc('And with `w[0] = "fun";`?', ['The first entry points at another text', 'An error', 'The word sun is changed', 'Both words change'], 0,
      'The pointer itself may change.', gives('fun moon', c`const char *w[2] = {"sun", "moon"};
w[0] = "fun";
printf("%s %s\n", w[0], w[1]);`)),
    mc('What does `strncmp("bear", "beard", 4)` give?', ['0', 'A number below 0', 'A number above 0', '4'], 0,
      'The first 4 characters are equal.', { code: programWith(S, 'printf("%d\\n", strncmp("bear", "beard", 4));'), output: '0' }),
    qShort('`int a = 5; int *all[1] = {&a}; *all[0] = 9;` What is `a` now?', '9', 'The pointer in the list points at `a`.', gives('9', c`int a = 5;
int *all[1] = {&a};
*all[0] = 9;
printf("%d\n", a);`)),
  ],
})
