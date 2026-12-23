// Structs: A list that knows its size. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, after, c, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const B = ['stdbool.h']
const BS = ['stdbool.h', 'string.h']
const LIST = c`typedef struct {
    int items[10];
    int count;
} List;`
const add = c`bool add(List *list, int value) {
    if (list->count == 10) {
        return false;
    }
    list->items[list->count] = value;
    list->count++;
    return true;
}`
const show = c`void show(const List *list) {
    for (int i = 0; i < list->count; i++) {
        printf("%d ", list->items[i]);
    }
    printf("\n");
}`
const removeAt = c`bool remove_at(List *list, int index) {
    if (index < 0 || index >= list->count) {
        return false;
    }
    for (int i = index; i < list->count - 1; i++) {
        list->items[i] = list->items[i + 1];
    }
    list->count--;
    return true;
}`
const CONTACTS = c`typedef struct {
    char name[20];
    char phone[20];
} Contact;

typedef struct {
    Contact contacts[50];
    int count;
} Book;`
const findContact = c`Contact *find(Book *book, const char name[]) {
    for (int i = 0; i < book->count; i++) {
        if (strcmp(book->contacts[i].name, name) == 0) {
            return &book->contacts[i];
        }
    }
    return NULL;
}`
const QUEUE = c`typedef struct {
    int items[4];
    int first;
    int count;
} Queue;`

export default makeTopic({
  id: 'struct_collections',
  title: 'A list that knows its size',
  paragraphs: [
    'An array in C doesn\'t know how many values are in use. So you always had to pass two things around: the array and the counter. Put both into one struct, and they stay together:',
    fnExample(`${LIST}\n\n${add}`, c`List list = {0};
add(&list, 5);
add(&list, 8);
printf("%d values, the first is %d\n", list.count, list.items[0]);`, B),
    'With `List list = {0};` the counter is 0, so the list is empty, but has room for 10.',
    'Now write one function for each thing that you can do with a list: `add`, `remove_at`, `find`, `show`. All of them get the address of the list as the first parameter. Whoever uses it doesn\'t have to think about the counter any more.',
    'Such a type together with its functions is like a small machine. You press the buttons, and don\'t touch the parts inside. In many other languages, this is called an **object**.',
    'The functions also take care that nothing goes wrong. `add` refuses when the list is full, and returns `false`. If every change goes through these functions, the list is always in order.',
    'The size is fixed here: 10 places, even for two values. How a list can grow while the program runs is the topic of the quest about memory.',
  ],
  sandboxCode: fnProgram(`${LIST}\n\n${add}\n\n${removeAt}\n\n${show}`, c`List list = {0};
for (int i = 1; i <= 5; i++) {
    add(&list, i * 10);
}
show(&list);
remove_at(&list, 1);
show(&list);
printf("%d values\n", list.count);`, B),
  sandboxSnippets: [
    snippet('Full', fnProgram(`${LIST}\n\n${add}`, c`List list = {0};
int refused = 0;
for (int i = 0; i < 13; i++) {
    if (!add(&list, i)) {
        refused++;
    }
}
printf("%d values, %d refused\n", list.count, refused);`, B)),
    snippet('A copy to try things', fnProgram(`${LIST}\n\n${add}\n\n${show}`, c`List list = {{1, 2, 3}, 3};
List test = list; // the array is copied too
add(&test, 99);
show(&list);
show(&test);`, B)),
    snippet('A queue', fnProgram(`// First in, first out\n${LIST}\n\n${add}\n\n${removeAt}\n\n${show}`, c`List queue = {0};
add(&queue, 1);
add(&queue, 2);
add(&queue, 3);
printf("Now serving %d\n", queue.items[0]);
remove_at(&queue, 0);
show(&queue);`, B)),
    snippet('The list itself', fnProgram(`// Shows an error: the function wants the address.\n${LIST}\n\n${add}`, c`List list = {0};
add(list, 5);`, B)),
  ],
  readMore: CPPREF('language/struct', 'cppreference: struct'),
  challenges: [
    fnTask('easy', 'Add a value', {
      prompt: 'Write a function `add` that puts a value at the end of a list, and returns `true`. If all 10 places are taken, it changes nothing and returns `false`.',
      headers: B,
      above: LIST,
      write: add,
      main: c`List list = {0};
for (int i = 0; i < 12; i++) {
    printf("%d", add(&list, i));
}
printf("\n%d %d\n", list.count, list.items[9]);`,
      hint: 'The next free place is `list->items[list->count]`. After that, `list->count++;`.',
      shows: '111111111100\n10 9',
      tests: [after('List a = {{4}, 1}', 'add(&a, 7)', 'a.count == 2 && a.items[0] == 4 && a.items[1] == 7')],
    }),
    fnTask('easy', 'Show the list', {
      prompt: 'Write a function `show` that shows all values that are in use, each on its own line. An empty list shows `empty`.',
      above: LIST,
      write: c`void show(const List *list) {
    if (list->count == 0) {
        printf("empty\n");
    }
    for (int i = 0; i < list->count; i++) {
        printf("%d\n", list->items[i]);
    }
}`,
      main: c`List list = {{3, 1, 4}, 3};
show(&list);`,
      hint: 'Go on while `i < list->count`, and not up to 10.',
      shows: '3\n1\n4',
      again: { swap: [['4}, 3}', '4}, 0}']], shows: 'empty' },
    }),
    fnTask('easy', 'Is it in there?', {
      prompt: 'Write a function `contains` that returns `true` if a value is in the list.',
      headers: B,
      above: LIST,
      write: c`bool contains(const List *list, int value) {
    for (int i = 0; i < list->count; i++) {
        if (list->items[i] == value) {
            return true;
        }
    }
    return false;
}`,
      main: c`List list = {{3, 1, 4}, 3};
printf("%d %d\n", contains(&list, 4), contains(&list, 0));`,
      hint: 'Take care: the places that aren\'t in use hold a 0. They don\'t count.',
      shows: '1 0',
      tests: [['An empty list contains nothing', isTrue('({ List l = {{5}, 0}; !contains(&l, 5); })')]],
    }),
    fnTask('medium', 'Take one out', {
      prompt: 'Write a function `remove_at` that takes out the value at an index. The later ones move up. It returns `false` if there is no value at that index.',
      headers: B,
      above: LIST,
      write: removeAt,
      main: c`List list = {{10, 20, 30, 40}, 4};
printf("%d\n", remove_at(&list, 1));
printf("%d\n", remove_at(&list, 3));
for (int i = 0; i < list.count; i++) {
    printf("%d ", list.items[i]);
}
printf("\n");`,
      hint: 'Check the index first: at least 0, and smaller than `list->count`. Then copy each later value one place to the left.',
      shows: '1\n0\n10 30 40',
      tests: [
        after('List a = {{1, 2, 3}, 3}', 'remove_at(&a, 0)', 'a.count == 2 && a.items[0] == 2 && a.items[1] == 3'),
        after('List a = {{1, 2, 3}, 3}', 'remove_at(&a, 2)', 'a.count == 2 && a.items[0] == 1 && a.items[1] == 2'),
        after('List a = {{1, 2, 3}, 3}', 'remove_at(&a, -1)', 'a.count == 3 && a.items[0] == 1'),
      ],
    }),
    fnTask('medium', 'Always in order', {
      prompt: 'Write a function `add_sorted` that puts a value into a sorted list, so that it stays sorted from small to large. It returns `false` if the list is full.',
      headers: B,
      above: LIST,
      write: c`bool add_sorted(List *list, int value) {
    if (list->count == 10) {
        return false;
    }
    int i = list->count;
    while (i > 0 && list->items[i - 1] > value) {
        list->items[i] = list->items[i - 1];
        i--;
    }
    list->items[i] = value;
    list->count++;
    return true;
}`,
      main: c`List list = {0};
int numbers[5] = {7, 2, 9, 4, 2};
for (int i = 0; i < 5; i++) {
    add_sorted(&list, numbers[i]);
}
for (int i = 0; i < list.count; i++) {
    printf("%d ", list.items[i]);
}
printf("\n");`,
      hint: 'Start at the end. As long as the value before is larger, move it one place to the right. Then put in the new one.',
      shows: '2 2 4 7 9',
      tests: [after('List a = {{1, 5}, 2}', 'add_sorted(&a, 0)', 'a.count == 3 && a.items[0] == 0 && a.items[2] == 5'), ['A full list returns false', isTrue('({ List l = {{0}, 10}; !add_sorted(&l, 1) && l.count == 10; })')]],
    }),
    fnTask('medium', 'Without doubles', {
      prompt: 'A `Set` holds every value only once. Write a function `insert` that adds a value if it isn\'t there yet. It returns `true` only if the set has changed.',
      headers: B,
      above: LIST.replace('List', 'Set'),
      write: c`bool insert(Set *set, int value) {
    for (int i = 0; i < set->count; i++) {
        if (set->items[i] == value) {
            return false;
        }
    }
    if (set->count == 10) {
        return false;
    }
    set->items[set->count] = value;
    set->count++;
    return true;
}`,
      main: c`Set set = {0};
int number = 0;
while (scanf("%d", &number) == 1) {
    insert(&set, number);
}
printf("%d different numbers\n", set.count);`,
      hint: 'First look through the set. If you find the value, return `false`. Then check if there is room.',
      input: '4 7 4 4 1 7\n',
      shows: '3 different numbers',
      again: [{ input: '0 0 0\n', shows: '1 different numbers' }, { input: '1 2 3 4 5 6 7 8 9 10 11 12\n', shows: '10 different numbers' }],
    }),
    fnTask('hard', 'The phone book', {
      prompt: '`find` is ready. Write a function `set_phone` that gives a person a phone number. If the name is already in the book, only the number changes. Otherwise a new contact is added. It returns `false` if that would need more than 50.',
      headers: BS,
      above: `${CONTACTS}\n\n${findContact}`,
      write: c`bool set_phone(Book *book, const char name[], const char phone[]) {
    Contact *c = find(book, name);
    if (c == NULL) {
        if (book->count == 50) {
            return false;
        }
        c = &book->contacts[book->count];
        book->count++;
        snprintf(c->name, sizeof(c->name), "%s", name);
    }
    snprintf(c->phone, sizeof(c->phone), "%s", phone);
    return true;
}`,
      main: c`Book book = {0};
set_phone(&book, "Ann", "555-10");
set_phone(&book, "Ben", "555-20");
set_phone(&book, "Ann", "555-99");
for (int i = 0; i < book.count; i++) {
    printf("%s %s\n", book.contacts[i].name, book.contacts[i].phone);
}`,
      hint: 'If `find` gives `NULL`, take the next free row, `&book->contacts[book->count]`, and copy the name into it. In both cases, copy the phone number at the end.',
      shows: 'Ann 555-99\nBen 555-20',
      tests: [
        ['A full book returns false for a new name', isTrue('({ static Book b; b.count = 50; !set_phone(&b, "New", "1") && b.count == 50; })')],
      ],
    }),
    fnTask('hard', 'Two lists into one', {
      prompt: 'Write a function `join` that returns a new list with the values of `a`, and then those of `b`. If there isn\'t room for all, the last ones are left out. `a` and `b` stay the same.',
      above: LIST,
      write: c`List join(const List *a, const List *b) {
    List all = *a;
    for (int i = 0; i < b->count && all.count < 10; i++) {
        all.items[all.count] = b->items[i];
        all.count++;
    }
    return all;
}`,
      main: c`List a = {{1, 2, 3}, 3}, b = {{7, 8}, 2};
List all = join(&a, &b);
for (int i = 0; i < all.count; i++) {
    printf("%d ", all.items[i]);
}
printf("\n");`,
      hint: 'Begin with a copy of the first list: `List all = *a;`. Then add the values of `b`, as long as there is room.',
      shows: '1 2 3 7 8',
      tests: [
        ['At most 10 values', isTrue('({ List x = {{1, 2, 3, 4, 5, 6, 7}, 7}, y = x, z = join(&x, &y); z.count == 10 && z.items[9] == 3 && x.count == 7; })')],
        ['With an empty first list', isTrue('({ List x = {0}, y = {{5}, 1}, z = join(&x, &y); z.count == 1 && z.items[0] == 5; })')],
      ],
    }),
    fnTask('expert', 'Round and round', {
      prompt: 'A `Queue` has 4 places. New values go in at the end, and the oldest comes out first. Nothing is moved: `first` is the index of the oldest one, and after the last place it goes on at 0. Write `push` and `pop`. Both return `false` if it isn\'t possible.',
      headers: B,
      above: QUEUE,
      write: c`bool push(Queue *q, int value) {
    if (q->count == 4) {
        return false;
    }
    q->items[(q->first + q->count) % 4] = value;
    q->count++;
    return true;
}

bool pop(Queue *q, int *value) {
    if (q->count == 0) {
        return false;
    }
    *value = q->items[q->first];
    q->first = (q->first + 1) % 4;
    q->count--;
    return true;
}`,
      main: c`Queue q = {0};
int value = 0;
for (int i = 1; i <= 4; i++) {
    push(&q, i);
}
printf("%d\n", push(&q, 5));
pop(&q, &value);
pop(&q, &value);
push(&q, 5);
push(&q, 6);
while (pop(&q, &value)) {
    printf("%d ", value);
}
printf("\n");`,
      hint: 'The next free place is `(q->first + q->count) % 4`. After taking one out, `first` goes one further, also with `% 4`.',
      shows: '0\n3 4 5 6',
      tests: [
        ['It works over the end many times', isTrue('({ Queue k = {0}; int v = 0, ok = 1; for (int i = 0; i < 11; i++) { push(&k, i); push(&k, -i); pop(&k, &v); if (v != i) ok = 0; pop(&k, &v); if (v != -i) ok = 0; } ok && k.count == 0; })')],
        ['An empty queue gives nothing', isTrue('({ Queue k = {0}; int v = 7; !pop(&k, &v) && v == 7; })')],
      ],
    }),
    fnTask('expert', 'Undo', {
      prompt: 'A `Counter` remembers its last 5 changes. Write `change`, which adds an amount to the value, and `undo`, which takes back the last change that isn\'t undone yet. When a sixth change comes, the oldest one is forgotten. `undo` returns `false` if there is nothing left to undo.',
      headers: B,
      above: c`typedef struct {
    int value;
    int changes[5];
    int count;
} Counter;`,
      write: c`void change(Counter *c, int amount) {
    if (c->count == 5) {
        for (int i = 0; i < 4; i++) {
            c->changes[i] = c->changes[i + 1];
        }
        c->count--;
    }
    c->changes[c->count] = amount;
    c->count++;
    c->value += amount;
}

bool undo(Counter *c) {
    if (c->count == 0) {
        return false;
    }
    c->count--;
    c->value -= c->changes[c->count];
    return true;
}`,
      main: c`Counter c = {0};
for (int i = 1; i <= 6; i++) {
    change(&c, i);
}
printf("%d\n", c.value);
undo(&c);
undo(&c);
printf("%d\n", c.value);
while (undo(&c)) {
}
printf("%d\n", c.value);`,
      hint: 'The changes are a list with 5 places. If it is full, take out the first one, as with `remove_at`. To undo, take away the last amount.',
      shows: '21\n10\n1',
      tests: [['After an undo, you can change again', isTrue('({ Counter k = {0}; change(&k, 5); undo(&k); change(&k, 2); k.value == 2 && k.count == 1 && undo(&k) && !undo(&k) && k.value == 0; })')]],
    }),
  ],
  questions: [
    mc('Why put an array and its counter into one struct?', ['They belong together, and can\'t be mixed up', 'The array gets longer', 'It takes less memory', 'C needs it'], 0,
      'You pass one thing instead of two.'),
    mc('What is `List list = {0};`?', ['An empty list with room for 10', 'A list with one 0', 'A list with ten values', 'An error'], 0,
      'The counter is 0, so nothing is in use.'),
    mc('Why does `add` get `List *list` and not `List list`?', ['It has to change the caller\'s list', 'A list can\'t be copied', 'It is shorter', 'For the counter to be 0'], 0,
      'With a copy, nothing would happen.', fnFails('take the address', `${LIST}\n\n${add}`, c`List list = {0};
add(list, 5);`, B)),
    mc('Where does a new value go?', ['items[count]', 'items[count + 1]', 'items[10]', 'items[0]'], 0,
      'With 3 values in use, the next free index is 3.'),
    mc('What does `add` do when the list is full?', ['It returns false', 'It makes the list longer', 'It takes out the first value', 'It writes behind the end'], 0,
      'The caller can then decide what to do.', { code: fnProgram(`${LIST}\n\n${add}`, c`List list = {{0}, 10};
printf("%d\n", add(&list, 5));`, B), output: '0' }),
    mc('What does `List test = *list;` do, if `list` is a pointer?', ['It copies the whole list, with its array', 'It copies the address', 'It empties the list', 'It is an error'], 0,
      'Inside a struct, arrays are copied.', fnGives('1 9', LIST, c`List a = {{1}, 1};
List *list = &a;
List test = *list;
test.items[0] = 9;
printf("%d %d\n", a.items[0], test.items[0]);`)),
    mc('Why should only the functions change the counter?', ['Then the list is always in order', 'Because it is const', 'main can\'t see it', 'It is faster'], 0,
      'A wrong counter would break every other function.'),
    mc('In a queue, which value comes out first?', ['The oldest one', 'The newest one', 'The smallest one', 'The largest one'], 0,
      'Like people in a line at a shop.'),
    qShort('A list has 6 values in use. `remove_at(&list, 2)` works. What is `list.count` now?', '5', 'One less.', { code: fnProgram(`${LIST}\n\n${removeAt}`, c`List list = {{1, 2, 3, 4, 5, 6}, 6};
remove_at(&list, 2);
printf("%d\n", list.count);`, B), output: '5' }),
  ],
})
