// Structs: Lists of structs. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, inMain, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string.h']
const TOWN = c`typedef struct {
    char name[20];
    int people;
} Town;`
const PRODUCT = c`typedef struct {
    char name[20];
    double price;
    int count;
} Product;`
const POINT = c`typedef struct {
    int x, y;
} Point;`
const TOWNS = c`Town towns[4] = {
    {"Ohrid", 42000},
    {"Bern", 134000},
    {"Bath", 94000},
    {"Bled", 5000}
};`

export default makeTopic({
  id: 'struct_lists',
  title: 'Lists of structs',
  paragraphs: [
    'One town is a struct. A list of towns is an **array of structs**. This is how most programs keep their data: like a table, with one row for each town, and one column for each member.',
    fnExample(TOWN, c`Town towns[3] = {
    {"Ohrid", 42000},
    {"Bern", 134000},
    {"Bled", 5000}
};
for (int i = 0; i < 3; i++) {
    printf("%-8s %6d\n", towns[i].name, towns[i].people);
}`),
    'Read `towns[i].people` from left to right: the list, the town with index `i`, its number of people. The index comes first, and then the dot.',
    'A loop can add something up, count, or look for the largest, just as with numbers. To remember the best one, keep its **index**, and then you have all its members.',
    'To give the list to a function, you pass the array and its size. As always with arrays, the function works with your own list, and can change it:',
    fnExample(`${TOWN}\n\n${c`int all_people(const Town towns[], int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) {
        sum += towns[i].people;
    }
    return sum;
}`}`, c`Town towns[2] = {{"Bern", 134000}, {"Bled", 5000}};
printf("%d\n", all_people(towns, 2));`),
    'To change one row with a function that wants a pointer, pass the address of that row: `grow(&towns[2]);`. In a loop, a pointer to the row can also make long lines shorter: `Town *t = &towns[i];`, and then `t->people`.',
    'With `Town towns[100] = {0};` you get room for 100 towns, all empty. Then you need a counter that says how many you have.',
  ],
  sandboxCode: fnProgram(PRODUCT, c`Product shop[3] = {
    {"pen", 1.20, 40},
    {"ruler", 2.50, 0},
    {"book", 9.99, 7}
};

double worth = 0;
for (int i = 0; i < 3; i++) {
    worth += shop[i].price * shop[i].count;
    if (shop[i].count == 0) {
        printf("%s is sold out\n", shop[i].name);
    }
}
printf("All together: %.2f\n", worth);`),
  sandboxSnippets: [
    snippet('The largest', fnProgram(TOWN, c`Town towns[3] = {{"Ohrid", 42000}, {"Bern", 134000}, {"Bled", 5000}};
int best = 0;
for (int i = 1; i < 3; i++) {
    if (towns[i].people > towns[best].people) {
        best = i;
    }
}
printf("%s\n", towns[best].name);`)),
    snippet('Read a list', fnProgram(`// Type for example: Bern 134000 Bled 5000\n${TOWN}`, c`Town towns[50] = {0};
int count = 0;
while (count < 50 && scanf("%19s %d", towns[count].name, &towns[count].people) == 2) {
    count++;
}
printf("%d towns\n", count);`)),
    snippet('A pointer to a row', fnProgram(TOWN, c`Town towns[2] = {{"Bern", 134000}, {"Bled", 5000}};
for (Town *t = towns; t < towns + 2; t++) {
    t->people += 1000;
    printf("%s %d\n", t->name, t->people);
}`)),
    snippet('Where is the index?', fnProgram(`// Shows an error: the index belongs to the list.\n${TOWN}`, c`Town towns[2] = {{"Bern", 134000}, {"Bled", 5000}};
printf("%d\n", towns.people[1]);`)),
  ],
  readMore: CPPREF('language/array_initialization', 'cppreference: values for an array'),
  challenges: [
    inMain('easy', 'One row', {
      prompt: 'Show the name and the number of people of the **third** town, with a space between them.',
      above: TOWN,
      given: TOWNS,
      add: c`printf("%s %d\n", towns[2].name, towns[2].people);`,
      hint: 'The third one has the index 2: `towns[2].name`.',
      shows: 'Bath 94000',
      again: { swap: [['"Bath", 94000', '"York", 210000']], shows: 'York 210000' },
    }),
    inMain('easy', 'All names', {
      prompt: 'Show the names of all four towns, each on its own line.',
      above: TOWN,
      given: TOWNS,
      add: c`for (int i = 0; i < 4; i++) {
    printf("%s\n", towns[i].name);
}`,
      hint: 'A loop with `towns[i].name`.',
      shows: 'Ohrid\nBern\nBath\nBled',
      again: { swap: [['"Bern"', '"Basel"']], shows: 'Ohrid\nBasel\nBath\nBled' },
    }),
    inMain('easy', 'Add them up', {
      prompt: 'Show how many people live in all four towns together.',
      above: TOWN,
      given: TOWNS,
      add: c`int sum = 0;
for (int i = 0; i < 4; i++) {
    sum += towns[i].people;
}
printf("%d\n", sum);`,
      hint: 'Start with `int sum = 0;` and add `towns[i].people` in the loop.',
      shows: '275000',
      again: { swap: [['5000}', '0}']], shows: '270000' },
    }),
    fnTask('medium', 'What is it worth?', {
      prompt: 'Write a function `worth` that takes a list of products and its size, and returns what all of them cost together: price times count, added up.',
      above: PRODUCT,
      write: c`double worth(const Product list[], int size) {
    double sum = 0;
    for (int i = 0; i < size; i++) {
        sum += list[i].price * list[i].count;
    }
    return sum;
}`,
      main: c`Product shop[3] = {{"pen", 1.20, 10}, {"ruler", 2.50, 0}, {"book", 9.50, 2}};
printf("%.2f\n", worth(shop, 3));`,
      hint: 'The parameters are `const Product list[], int size`.',
      shows: '31.00',
      tests: [['An empty list is worth 0', isTrue('({ Product p[1] = {{"x", 5, 5}}; worth(p, 0) == 0; })')], ['worth of one product', isTrue('({ Product p[1] = {{"x", 5, 5}}; worth(p, 1) == 25; })')]],
    }),
    inMain('medium', 'The largest town', {
      prompt: 'Show the name of the town with the most people (the first, if there are several).',
      above: TOWN,
      given: TOWNS,
      add: c`int best = 0;
for (int i = 1; i < 4; i++) {
    if (towns[i].people > towns[best].people) {
        best = i;
    }
}
printf("%s\n", towns[best].name);`,
      hint: 'Remember the **index** of the best one. At the end show `towns[best].name`.',
      shows: 'Bern',
      again: [{ swap: [['5000}', '500000}']], shows: 'Bled' }, { swap: [['42000', '134000']], shows: 'Ohrid' }],
    }),
    inMain('medium', 'Read the list', {
      prompt: 'Read towns into the list until the input ends, at most 50. Then show how many there are, and the name of the last one. The input is `Bern 134000`, `Bled 5000` and `Bath 94000`.',
      above: TOWN,
      given: c`Town towns[50] = {0};
int count = 0;`,
      add: c`while (count < 50 && scanf("%19s %d", towns[count].name, &towns[count].people) == 2) {
    count++;
}
printf("%d %s\n", count, towns[count - 1].name);`,
      hint: 'Read into the row `towns[count]`, and add 1 to `count` when it worked. The last one is `towns[count - 1]`.',
      input: 'Bern 134000\nBled 5000\nBath 94000\n',
      shows: '3 Bath',
      again: { input: 'Rome 2800000\n', shows: '1 Rome' },
    }),
    fnTask('hard', 'Everything 10% cheaper', {
      prompt: 'Write a function `discount` that makes all products cheaper by a number of percent, but only those with a count above `min_count`.',
      above: PRODUCT,
      write: c`void discount(Product list[], int size, double percent, int min_count) {
    for (int i = 0; i < size; i++) {
        if (list[i].count > min_count) {
            list[i].price -= list[i].price * percent / 100;
        }
    }
}`,
      main: c`Product shop[3] = {{"pen", 2, 40}, {"ruler", 3, 5}, {"book", 10, 21}};
discount(shop, 3, 10, 20);
for (int i = 0; i < 3; i++) {
    printf("%s %.2f\n", shop[i].name, shop[i].price);
}`,
      hint: 'No `const` this time, because the list changes. The new price is `price - price * percent / 100`.',
      shows: 'pen 1.80\nruler 3.00\nbook 9.00',
      tests: [['A count equal to min_count stays the same', isTrue('({ Product p[2] = {{"x", 8, 5}, {"y", 8, 6}}; discount(p, 2, 50, 5); p[0].price == 8 && p[1].price == 4; })')]],
    }),
    fnTask('hard', 'The nearest point', {
      prompt: 'Write a function `nearest` that returns a pointer to the point in the list that is nearest to `me`, or `NULL` for an empty list. With equal distances, the first one counts. You don\'t need a root: compare dx² + dy².',
      above: POINT,
      write: c`const Point *nearest(const Point list[], int size, Point me) {
    const Point *best = NULL;
    int best_distance = 0;
    for (int i = 0; i < size; i++) {
        int dx = list[i].x - me.x, dy = list[i].y - me.y;
        int distance = dx * dx + dy * dy;
        if (best == NULL || distance < best_distance) {
            best = &list[i];
            best_distance = distance;
        }
    }
    return best;
}`,
      main: c`Point shops[4] = {{9, 9}, {-2, 1}, {3, 0}, {0, -8}};
const Point *p = nearest(shops, 4, (Point){1, 1});
if (p != NULL) {
    printf("(%d, %d)\n", p->x, p->y);
}`,
      hint: 'Keep the best pointer and its distance. The address of a row is `&list[i]`.',
      shows: '(3, 0)',
      tests: [
        ['An empty list gives NULL', isTrue('({ Point p[1] = {{1, 1}}; nearest(p, 0, p[0]) == NULL; })')],
        ['With equal distances, it is the first', isTrue('({ Point p[2] = {{1, 0}, {-1, 0}}; nearest(p, 2, (Point){0, 0}) == p; })')],
      ],
    }),
    fnTask('expert', 'Count the votes', {
      prompt: 'The input has one name for each vote. Count the votes for each name in a list of `Candidate`, in the order in which the names first come. Then show each name with its votes. There are at most 20 different names. The input is `Ann Ben Ann Cleo Ben Ann`.',
      headers: S,
      starter: fnProgram(c`typedef struct {
    char name[20];
    int votes;
} Candidate;`, c`Candidate list[20] = {0};
int count = 0;
char name[20] = "";
// Read the names, then show the list`, S),
      answer: fnProgram(c`typedef struct {
    char name[20];
    int votes;
} Candidate;`, c`Candidate list[20] = {0};
int count = 0;
char name[20] = "";
while (scanf("%19s", name) == 1) {
    int i = 0;
    while (i < count && strcmp(list[i].name, name) != 0) {
        i++;
    }
    if (i == count) {
        strcpy(list[i].name, name);
        count++;
    }
    list[i].votes++;
}
for (int i = 0; i < count; i++) {
    printf("%s %d\n", list[i].name, list[i].votes);
}`, S),
      hint: 'Look for the name in the list. If you come to `count` without finding it, it is new: copy it into that row, and add 1 to `count`. In both cases, `list[i].votes++;`.',
      input: 'Ann Ben Ann Cleo Ben Ann\n',
      shows: 'Ann 3\nBen 2\nCleo 1',
      again: { input: 'Zoe Zoe\n', shows: 'Zoe 2' },
    }),
    fnTask('expert', 'Who can sit there?', {
      prompt: 'Each table has a number of seats, and `free` says if nobody sits there. Write a function `find_table` that finds the smallest free table with enough seats for a group. It marks it as taken, and returns its `number`, or -1 if there is none. With equal sizes, the first one counts.',
      headers: ['stdbool.h'],
      above: c`typedef struct {
    int number;
    int seats;
    bool free;
} Table;`,
      write: c`int find_table(Table tables[], int count, int group) {
    Table *best = NULL;
    for (int i = 0; i < count; i++) {
        Table *t = &tables[i];
        if (t->free && t->seats >= group && (best == NULL || t->seats < best->seats)) {
            best = t;
        }
    }
    if (best == NULL) {
        return -1;
    }
    best->free = false;
    return best->number;
}`,
      main: c`Table tables[4] = {{1, 6, true}, {2, 4, true}, {3, 2, false}, {4, 4, true}};
int groups[4] = {3, 2, 2, 7};
for (int i = 0; i < 4; i++) {
    printf("%d\n", find_table(tables, 4, groups[i]));
}`,
      hint: 'Keep a pointer to the best table so far, starting with `NULL`. A table is better if it is free, large enough, and smaller than the best one.',
      shows: '2\n4\n1\n-1',
      tests: [['A table that is taken doesn\'t count', isTrue('({ Table t[2] = {{8, 2, false}, {9, 5, true}}; find_table(t, 2, 2) == 9 && !t[1].free; })')]],
    }),
  ],
  questions: [
    mc('How do you get the name of the first town in `Town towns[5]`?', ['towns[0].name', 'towns.name[0]', 'towns[1].name', 'towns.0.name'], 0,
      'First the row, then the member.', fnGives('Bern', TOWN, c`Town towns[2] = {{"Bern", 1}, {"Bled", 2}};
printf("%s\n", towns[0].name);`)),
    mc('And the first **letter** of that name?', ['towns[0].name[0]', 'towns[0][0].name', 'towns.name[0][0]', 'towns[0].name'], 0,
      'The row, the member, and then the place in the text.', fnGives('B', TOWN, c`Town towns[2] = {{"Bern", 1}, {"Bled", 2}};
printf("%c\n", towns[0].name[0]);`)),
    mc('What does `towns[2] = towns[0];` do?', ['It copies a whole row', 'It copies only the name', 'It swaps two rows', 'It is an error'], 0,
      'Structs can be copied with `=`, also in a list.'),
    mc('You look for the largest town. What is best to remember?', ['Its index', 'Only its name', 'Only its number of people', 'The size of the list'], 0,
      'With the index you have all members.'),
    mc('`void grow(Town *t);` How do you call it for the third row?', ['grow(&towns[2]);', 'grow(towns[2]);', 'grow(&towns[3]);', 'grow(towns.2);'], 0,
      'The address of that row.', fnFails('take the address', `${TOWN}\n\nvoid grow(Town *t) { t->people++; }`, c`Town towns[3] = {0};
grow(towns[2]);`)),
    mc('A function gets `Town towns[]` and changes `towns[0].people`. What about the caller\'s list?', ['It is changed', 'It stays the same', 'It is copied', 'It becomes empty'], 0,
      'An array is passed by its address, whatever is in it.'),
    mc('What is `Town towns[50] = {0};`?', ['Room for 50 towns, all empty', 'One town with 50 people', '50 towns called 0', 'An error'], 0,
      'A counter then says how many are in use.'),
    mc('In `scanf("%19s %d", towns[i].name, &towns[i].people)`, why does only the second one have an `&`?', ['The name is an array', 'The name comes first', 'people is a pointer', 'It is a mistake'], 0,
      'The same rule as always.'),
    qShort('`Point p[2] = {{1, 2}, {3, 4}};` with members `x` and `y`. What is `p[1].x`?', '3', 'The second row, first member.', fnGives('3', POINT, c`Point p[2] = {{1, 2}, {3, 4}};
printf("%d\n", p[1].x);`)),
  ],
})
