// Structs: Searching and sorting a table. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const Q = ['stdlib.h']
const QS = ['stdlib.h', 'string.h']
const RUNNER = c`typedef struct {
    char name[20];
    int age;
    double seconds;
} Runner;`
const byTime = c`int by_time(const void *a, const void *b) {
    const Runner *x = a;
    const Runner *y = b;
    return (x->seconds > y->seconds) - (x->seconds < y->seconds);
}`
const byName = c`int by_name(const void *a, const void *b) {
    const Runner *x = a;
    const Runner *y = b;
    return strcmp(x->name, y->name);
}`
const find = c`Runner *find(Runner list[], int count, const char name[]) {
    for (int i = 0; i < count; i++) {
        if (strcmp(list[i].name, name) == 0) {
            return &list[i];
        }
    }
    return NULL;
}`
const RUNNERS = c`Runner list[4] = {
    {"Dora", 31, 12.9},
    {"Ann", 25, 13.4},
    {"Cleo", 31, 11.8},
    {"Ben", 19, 13.4}
};`
const showNames = c`for (int i = 0; i < 4; i++) {
    printf("%s\n", list[i].name);
}`

export default makeTopic({
  id: 'struct_sorting',
  title: 'Searching and sorting a table',
  paragraphs: [
    'A table is really useful when you can find a row, or put the rows in order. Both work as with numbers, but you look at **one member**.',
    'A search for a name returns a pointer to the row, or `NULL`. With the pointer you can read and change everything in it:',
    fnExample(`${RUNNER}\n\n${find}`, c`Runner list[2] = {{"Ann", 25, 13.4}, {"Ben", 19, 12.1}};
Runner *r = find(list, 2, "Ben");
if (r != NULL) {
    r->seconds = 11.9;
    printf("%s now has %.1f\n", r->name, r->seconds);
}`, ['string.h']),
    'To sort, use `qsort` with a function that compares two rows. Whole rows then change places, so a name always keeps its own time:',
    fnExample(`${RUNNER}\n\n${byTime}`, c`Runner list[3] = {{"Ann", 25, 13.4}, {"Ben", 19, 12.1}, {"Cleo", 31, 12.8}};
qsort(list, 3, sizeof(list[0]), by_time);
for (int i = 0; i < 3; i++) {
    printf("%d. %s %.1f\n", i + 1, list[i].name, list[i].seconds);
}`, Q),
    'For each order you write one small function: `by_time`, `by_name`, `by_age`. For texts, it returns what `strcmp` gives. For the other way round, swap `x` and `y`.',
    'What if two are equal? `qsort` doesn\'t promise any order for them. So add a second rule: if the times are equal, compare the names.',
    'Don\'t return `x->seconds - y->seconds` for decimal numbers. The result is an `int`, so 0.4 becomes 0, and `qsort` thinks that they are equal.',
  ],
  sandboxCode: fnProgram(`${RUNNER}\n\n${byTime}\n\n${byName}\n\n${c`void show(const Runner list[], int count) {
    for (int i = 0; i < count; i++) {
        printf("%-6s %d %.1f\n", list[i].name, list[i].age, list[i].seconds);
    }
    printf("\n");
}`}`, `${RUNNERS}\n${c`qsort(list, 4, sizeof(list[0]), by_time);
show(list, 4);
qsort(list, 4, sizeof(list[0]), by_name);
show(list, 4);`}`, QS),
  sandboxSnippets: [
    snippet('Two rules', fnProgram(`${RUNNER}\n\n${c`// By age, and for equal ages by time
int by_age(const void *a, const void *b) {
    const Runner *x = a;
    const Runner *y = b;
    if (x->age != y->age) {
        return x->age - y->age;
    }
    return (x->seconds > y->seconds) - (x->seconds < y->seconds);
}`}`, `${RUNNERS}\n${c`qsort(list, 4, sizeof(list[0]), by_age);`}\n${showNames}`, Q)),
    snippet('The other way', fnProgram(`${RUNNER}\n\n${c`int oldest_first(const void *a, const void *b) {
    const Runner *x = a;
    const Runner *y = b;
    return y->age - x->age;
}`}`, `${RUNNERS}\n${c`qsort(list, 4, sizeof(list[0]), oldest_first);
printf("The first one is %d\n", list[0].age);`}`, Q)),
    snippet('Not found', fnProgram(`${RUNNER}\n\n${find}`, `${RUNNERS}\n${c`Runner *r = find(list, 4, "Zoe");
printf("%s\n", r == NULL ? "Who is that?" : r->name);`}`, ['string.h'])),
    snippet('Only some of them', fnProgram(RUNNER, `${RUNNERS}\n${c`// A new list with everyone below 30
Runner young[4] = {0};
int count = 0;
for (int i = 0; i < 4; i++) {
    if (list[i].age < 30) {
        young[count] = list[i];
        count++;
    }
}
printf("%d are below 30\n", count);`}`)),
  ],
  readMore: CPPREF('algorithm/qsort', 'cppreference: qsort'),
  challenges: [
    fnTask('easy', 'By age', {
      prompt: 'Write a function `by_age` for `qsort`, which sorts the runners from young to old.',
      headers: Q,
      above: RUNNER,
      write: c`int by_age(const void *a, const void *b) {
    const Runner *x = a;
    const Runner *y = b;
    return x->age - y->age;
}`,
      main: c`Runner list[3] = {{"Dora", 31, 12.9}, {"Ann", 25, 13.4}, {"Ben", 19, 13.0}};
qsort(list, 3, sizeof(list[0]), by_age);
for (int i = 0; i < 3; i++) {
    printf("%s\n", list[i].name);
}`,
      hint: 'Put both addresses into pointers of the type `const Runner *`. Whole numbers can simply be subtracted: `x->age - y->age`.',
      shows: 'Ben\nAnn\nDora',
      again: { swap: [['"Dora", 31', '"Dora", 11']], shows: 'Dora\nBen\nAnn' },
    }),
    fnTask('easy', 'By name', {
      prompt: 'Write a function `by_name` for `qsort`, which sorts the runners by their names.',
      headers: QS,
      above: RUNNER,
      write: byName,
      main: `${RUNNERS}\n${c`qsort(list, 4, sizeof(list[0]), by_name);`}\n${showNames}`,
      hint: '`return strcmp(x->name, y->name);`',
      shows: 'Ann\nBen\nCleo\nDora',
      again: { swap: [['"Dora"', '"Abel"']], shows: 'Abel\nAnn\nBen\nCleo' },
    }),
    fnTask('easy', 'Sort it', {
      prompt: 'The function `by_time` is ready. Sort the list with it, with the fastest first.',
      headers: Q,
      starter: fnProgram(`${RUNNER}\n\n${byTime}`, `${RUNNERS}\n// Sort the list here\n\n${c`printf("%s wins\n", list[0].name);
printf("%s is last\n", list[3].name);`}`.replace('{"Ben", 19, 13.4}', '{"Ben", 19, 14.0}'), Q),
      answer: fnProgram(`${RUNNER}\n\n${byTime}`, `${RUNNERS}\n${c`qsort(list, 4, sizeof(list[0]), by_time);`}\n${c`printf("%s wins\n", list[0].name);
printf("%s is last\n", list[3].name);`}`.replace('{"Ben", 19, 13.4}', '{"Ben", 19, 14.0}'), Q),
      hint: 'The array, the number of rows, the size of one row, and the function: `qsort(list, 4, sizeof(list[0]), by_time);`',
      shows: 'Cleo wins\nBen is last',
      again: { swap: [['12.9', '10.1']], shows: 'Dora wins\nBen is last' },
    }),
    fnTask('medium', 'Find a runner', {
      prompt: 'Write a function `find` that returns a pointer to the runner with a given name, or `NULL`.',
      headers: ['string.h'],
      above: RUNNER,
      write: find,
      main: `${RUNNERS}\n${c`Runner *r = find(list, 4, "Cleo");
if (r == NULL) {
    printf("Not found\n");
} else {
    printf("%.1f\n", r->seconds);
}`}`,
      hint: 'Compare `list[i].name` with `strcmp`, and return `&list[i]`.',
      shows: '11.8',
      again: { swap: [['"Cleo")', '"Zoe")']], shows: 'Not found' },
      tests: [['It is the row itself, not a copy', isTrue('({ Runner l[2] = {{"A", 1, 1}, {"B", 2, 2}}; find(l, 2, "B") == &l[1]; })')]],
    }),
    fnTask('medium', 'Best of all first', {
      prompt: 'Write a function `most_first` for `qsort` that puts the team with the **most** points first.',
      headers: Q,
      above: c`typedef struct {
    char name[20];
    int points;
    int goals;
} Team;`,
      write: c`int most_first(const void *a, const void *b) {
    const Team *x = a;
    const Team *y = b;
    return y->points - x->points;
}`,
      main: c`Team teams[4] = {{"Reds", 12, 30}, {"Blues", 19, 25}, {"Greens", 7, 11}, {"Lions", 15, 40}};
qsort(teams, 4, sizeof(teams[0]), most_first);
for (int i = 0; i < 4; i++) {
    printf("%d. %s\n", i + 1, teams[i].name);
}`,
      hint: 'Swap the two in the subtraction: `y->points - x->points`.',
      shows: '1. Blues\n2. Lions\n3. Reds\n4. Greens',
      again: { swap: [['"Greens", 7', '"Greens", 70']], shows: '1. Greens\n2. Blues\n3. Lions\n4. Reds' },
    }),
    fnTask('medium', 'Only the fast ones', {
      prompt: 'Write a function `faster_than` that copies all runners below a limit into another list, in the same order. It returns how many there are.',
      above: RUNNER,
      write: c`int faster_than(const Runner list[], int count, double limit, Runner result[]) {
    int found = 0;
    for (int i = 0; i < count; i++) {
        if (list[i].seconds < limit) {
            result[found] = list[i];
            found++;
        }
    }
    return found;
}`,
      main: `${RUNNERS}\n${c`Runner fast[4] = {0};
int count = faster_than(list, 4, 13, fast);
for (int i = 0; i < count; i++) {
    printf("%s %.1f\n", fast[i].name, fast[i].seconds);
}`}`,
      hint: 'You can copy a whole row: `result[found] = list[i];`.',
      shows: 'Dora 12.9\nCleo 11.8',
      again: { swap: [['4, 13, fast', '4, 5, fast']], shows: '' },
      tests: [['A time equal to the limit isn\'t below it', isTrue('({ Runner l[1] = {{"A", 1, 9}}, r[1] = {0}; faster_than(l, 1, 9, r) == 0; })')]],
    }),
    fnTask('hard', 'Points, then goals', {
      prompt: 'Write a function `ranking` for `qsort`: the most points come first. With equal points, the most goals come first. If the goals are equal too, the names are in alphabetical order.',
      headers: QS,
      above: c`typedef struct {
    char name[20];
    int points;
    int goals;
} Team;`,
      write: c`int ranking(const void *a, const void *b) {
    const Team *x = a;
    const Team *y = b;
    if (x->points != y->points) {
        return y->points - x->points;
    }
    if (x->goals != y->goals) {
        return y->goals - x->goals;
    }
    return strcmp(x->name, y->name);
}`,
      main: c`Team teams[5] = {{"Reds", 15, 30}, {"Blues", 19, 25}, {"Tigers", 15, 40}, {"Lions", 15, 40}, {"Greens", 7, 90}};
qsort(teams, 5, sizeof(teams[0]), ranking);
for (int i = 0; i < 5; i++) {
    printf("%d. %s\n", i + 1, teams[i].name);
}`,
      hint: 'One rule after the other: if the points are different, return at once. If the goals are different, return at once. Otherwise return `strcmp`.',
      shows: '1. Blues\n2. Lions\n3. Tigers\n4. Reds\n5. Greens',
      again: { swap: [['"Reds", 15, 30', '"Reds", 19, 25']], shows: '1. Blues\n2. Reds\n3. Lions\n4. Tigers\n5. Greens' },
    }),
    fnTask('hard', 'The wrong time', {
      prompt: 'This sorts wrongly, because the difference of two times becomes a whole number: 0.4 turns into 0. Fix the function.',
      headers: Q,
      starter: fnProgram(`${RUNNER}\n\n${c`int by_time(const void *a, const void *b) {
    const Runner *x = a;
    const Runner *y = b;
    return (int)(x->seconds - y->seconds);
}`}`, c`Runner list[4] = {{"Ann", 25, 12.9}, {"Ben", 19, 12.4}, {"Cleo", 31, 12.7}, {"Dora", 31, 12.1}};
qsort(list, 4, sizeof(list[0]), by_time);
${showNames}`, Q),
      answer: fnProgram(`${RUNNER}\n\n${byTime}`, c`Runner list[4] = {{"Ann", 25, 12.9}, {"Ben", 19, 12.4}, {"Cleo", 31, 12.7}, {"Dora", 31, 12.1}};
qsort(list, 4, sizeof(list[0]), by_time);
${showNames}`, Q),
      hint: 'Compare instead of subtracting: `(x->seconds > y->seconds) - (x->seconds < y->seconds)`. Two `if`s are fine as well.',
      shows: 'Dora\nBen\nCleo\nAnn',
      again: { swap: [['12.9', '12.2']], shows: 'Dora\nAnn\nBen\nCleo' },
    }),
    fnTask('expert', 'Places with ties', {
      prompt: 'The list is already sorted by points. Write a function `show_places` that shows each place, name and points. Whoever has the same points has the same place, and the next place is then skipped: 1, 2, 2, 4.',
      above: c`typedef struct {
    char name[20];
    int points;
} Player;`,
      write: c`void show_places(const Player list[], int count) {
    int place = 1;
    for (int i = 0; i < count; i++) {
        if (i > 0 && list[i].points != list[i - 1].points) {
            place = i + 1;
        }
        printf("%d. %s %d\n", place, list[i].name, list[i].points);
    }
}`,
      main: c`Player list[5] = {{"Ann", 90}, {"Ben", 80}, {"Cleo", 80}, {"Dan", 75}, {"Eva", 75}};
show_places(list, 5);`,
      hint: 'Only when the points are different from the row before, the place becomes `i + 1`.',
      shows: '1. Ann 90\n2. Ben 80\n2. Cleo 80\n4. Dan 75\n4. Eva 75',
      again: { swap: [['"Ann", 90', '"Ann", 80']], shows: '1. Ann 80\n1. Ben 80\n1. Cleo 80\n4. Dan 75\n4. Eva 75' },
    }),
    fnTask('expert', 'One line for each group', {
      prompt: 'Each sale has a shop and an amount. Read all sales (at most 100), and show for each shop its name, how many sales it had and their sum. The shops are in alphabetical order. The input is `North 5`, `East 2`, `North 1`, `East 9` and `West 4`.',
      headers: QS,
      starter: fnProgram(c`typedef struct {
    char shop[20];
    int amount;
} Sale;`, c`Sale sales[100] = {0};
int count = 0;
while (count < 100 && scanf("%19s %d", sales[count].shop, &sales[count].amount) == 2) {
    count++;
}
// Sort the sales, then show one line for each shop`, QS),
      answer: fnProgram(c`typedef struct {
    char shop[20];
    int amount;
} Sale;

int by_shop(const void *a, const void *b) {
    const Sale *x = a;
    const Sale *y = b;
    return strcmp(x->shop, y->shop);
}`, c`Sale sales[100] = {0};
int count = 0;
while (count < 100 && scanf("%19s %d", sales[count].shop, &sales[count].amount) == 2) {
    count++;
}
qsort(sales, count, sizeof(sales[0]), by_shop);
int i = 0;
while (i < count) {
    int first = i, sum = 0;
    while (i < count && strcmp(sales[i].shop, sales[first].shop) == 0) {
        sum += sales[i].amount;
        i++;
    }
    printf("%s %d %d\n", sales[first].shop, i - first, sum);
}`, QS),
      hint: 'After sorting by shop, all sales of a shop stand together. So go through the list, and begin a new group each time the shop changes.',
      input: 'North 5\nEast 2\nNorth 1\nEast 9\nWest 4\n',
      shows: 'East 2 11\nNorth 2 6\nWest 1 4',
      again: [{ input: 'B 1\nB 1\nB 1\n', shows: 'B 3 3' }, { input: 'C 7\nA 8\n', shows: 'A 1 8\nC 1 7' }],
    }),
  ],
  questions: [
    mc('What changes places when `qsort` sorts a list of structs?', ['Whole rows', 'Only the member that is compared', 'Only the names', 'Only pointers'], 0,
      'So every name keeps its own values.'),
    mc('What does a comparing function get from `qsort`?', ['Two addresses of rows', 'Two rows', 'Two indexes', 'Two names'], 0,
      'You put them into pointers of the right type.'),
    mc('Which line sorts from old to young?', ['return y->age - x->age;', 'return x->age - y->age;', 'return x->age;', 'return -1;'], 0,
      'The other way round.', { code: fnProgram(`${RUNNER}\n\n${c`int f(const void *a, const void *b) {
    const Runner *x = a, *y = b;
    return y->age - x->age;
}`}`, c`Runner l[2] = {{"A", 1, 0}, {"B", 2, 0}};
qsort(l, 2, sizeof(l[0]), f);
printf("%s\n", l[0].name);`, Q), output: 'B' }),
    mc('Why is `return x->seconds - y->seconds;` wrong for `double`?', ['The result is cut to a whole number', 'double can\'t be subtracted', 'It sorts the other way round', 'It is too slow'], 0,
      'Then 0.4 becomes 0, and that means "equal".'),
    mc('Two rows are equal for your comparing function. Which one comes first after `qsort`?', ['You can\'t be sure', 'The one that was first', 'The one that was last', 'The shorter one'], 0,
      'Add a second rule if it matters.'),
    mc('What is good about `find` returning a pointer to the row?', ['You can read and change all its members', 'It is always found', 'The list gets sorted', 'It needs no check'], 0,
      'But check for `NULL` first.'),
    mc('What does `sizeof(list[0])` mean here?', ['The size of one row', 'The number of rows', 'The first name', 'The size of the first member'], 0,
      '`qsort` must know how far to step.'),
    mc('Sales are sorted by shop. Why is it then easy to add up each shop?', ['Its sales stand next to each other', 'Each shop has one sale', 'The sums are sorted', 'You don\'t need a loop'], 0,
      'A new group begins when the name changes.'),
    qShort('Places with ties: the points are 9, 7, 7, 3. Which place does the 3 get?', '4', 'After 1, 2, 2 comes 4.'),
  ],
})
