// Memory: Structs that own memory. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const M = ['stdlib.h']
const MS = ['stdlib.h', 'string.h']
const MSB = ['stdlib.h', 'string.h', 'stdbool.h']
const PERSON = c`typedef struct {
    char *name;
    int age;
} Person;`
const makePerson = c`Person *make_person(const char name[], int age) {
    Person *p = malloc(sizeof(Person));
    if (p == NULL) {
        return NULL;
    }
    p->name = strdup(name);
    if (p->name == NULL) {
        free(p);
        return NULL;
    }
    p->age = age;
    return p;
}`
const freePerson = c`void free_person(Person *p) {
    if (p != NULL) {
        free(p->name);
        free(p);
    }
}`
const NUMBERS = c`typedef struct {
    int *items;
    int count;
    int room;
} Numbers;`
const add = c`bool add(Numbers *list, int value) {
    if (list->count == list->room) {
        int room = list->room == 0 ? 4 : list->room * 2;
        int *more = realloc(list->items, room * sizeof(int));
        if (more == NULL) {
            return false;
        }
        list->items = more;
        list->room = room;
    }
    list->items[list->count] = value;
    list->count++;
    return true;
}`
const clear = c`void clear(Numbers *list) {
    free(list->items);
    *list = (Numbers){0};
}`
const WORDS = c`typedef struct {
    char **items;
    int count;
} Words;`
const addWord = c`bool add_word(Words *words, const char text[]) {
    char *copy = strdup(text);
    if (copy == NULL) {
        return false;
    }
    char **more = realloc(words->items, (words->count + 1) * sizeof(char *));
    if (more == NULL) {
        free(copy);
        return false;
    }
    words->items = more;
    words->items[words->count] = copy;
    words->count++;
    return true;
}`
const clearWords = c`void clear_words(Words *words) {
    for (int i = 0; i < words->count; i++) {
        free(words->items[i]);
    }
    free(words->items);
    *words = (Words){0};
}`

export default makeTopic({
  id: 'memory_structs',
  title: 'Structs that own memory',
  paragraphs: [
    'A struct can hold a pointer to memory that belongs to it, such as a name of any length. We say that it **owns** this memory. Then there are two pieces: the struct, and what it owns.',
    'Write a pair of functions, one to make it, and one to give all of it back:',
    fnExample(`${PERSON}\n\n${makePerson}\n\n${freePerson}`, c`Person *ann = make_person("Ann", 12);
if (ann == NULL) {
    return 1;
}
printf("%s is %d\n", ann->name, ann->age);
free_person(ann);`, MS),
    'The order in `free_person` matters: **first the inside, then the outside**. After `free(p)`, `p->name` is out of reach, and its memory would be lost for ever.',
    '`make_person` is careful too. If the second step fails, it gives back what the first one got, and returns `NULL`. All or nothing.',
    'Watch out with copies: `Person b = *ann;` copies the **address** of the name. Now two people share one name, and if both free it, that is a double free. For a real copy, you need a new name with `strdup`.',
    'In the same way, you can build a list that grows by itself: a struct with the array, `count` and `room`. Whoever uses it only calls `add` and `clear`, and never sees a `realloc`.',
  ],
  sandboxCode: fnProgram(`${NUMBERS}\n\n${add}\n\n${clear}`, c`Numbers list = {0};
for (int i = 1; i <= 100; i++) {
    add(&list, i * i);
}
printf("%d numbers, the last is %d\n", list.count, list.items[list.count - 1]);
clear(&list);
printf("%d numbers\n", list.count);`, ['stdlib.h', 'stdbool.h']),
  sandboxSnippets: [
    snippet('Outside first', fnProgram(`// Shows an error: p is gone, so p->name can't be reached.\n${PERSON}\n\n${makePerson}`, c`Person *p = make_person("Ann", 12);
if (p == NULL) {
    return 1;
}
free(p);
free(p->name);`, MS)),
    snippet('Only the outside', fnProgram(`// Shows an error: the name is left over.\n${PERSON}\n\n${makePerson}`, c`Person *p = make_person("Ann", 12);
free(p);`, MS)),
    snippet('A shared name', fnProgram(`// Shows an error: both have the same name in memory.\n${PERSON}\n\n${makePerson}\n\n${freePerson}`, c`Person *a = make_person("Ann", 12);
if (a == NULL) {
    return 1;
}
Person b = *a;
free_person(a);
printf("%s\n", b.name);`, MS)),
    snippet('A list of words', fnProgram(`${WORDS}\n\n${addWord}\n\n${clearWords}`, c`Words words = {0};
add_word(&words, "tea");
add_word(&words, "a really long word");
for (int i = 0; i < words.count; i++) {
    printf("%s\n", words.items[i]);
}
clear_words(&words);`, MSB)),
  ],
  readMore: CPPREF('memory', 'cppreference: memory functions'),
  challenges: [
    fnTask('easy', 'First the inside', {
      prompt: 'This `free_person` works in the wrong order. Repair it.',
      starter: fnProgram(`${PERSON}\n\n${makePerson}\n\n${c`void free_person(Person *p) {
    free(p);
    free(p->name);
}`}`, c`Person *p = make_person("Ben", 9);
if (p == NULL) {
    return 1;
}
printf("%s\n", p->name);
free_person(p);`, MS),
      answer: fnProgram(`${PERSON}\n\n${makePerson}\n\n${c`void free_person(Person *p) {
    free(p->name);
    free(p);
}`}`, c`Person *p = make_person("Ben", 9);
if (p == NULL) {
    return 1;
}
printf("%s\n", p->name);
free_person(p);`, MS),
      hint: 'First the name, then the struct that holds its address.',
      shows: 'Ben',
      again: { swap: [['"Ben"', '"Cleopatra"']], shows: 'Cleopatra' },
    }),
    fnTask('easy', 'Give all of it back', {
      prompt: 'Write a function `free_person` that gives back a person and the name. If the pointer is `NULL`, it does nothing.',
      headers: MS,
      above: `${PERSON}\n\n${makePerson}`,
      write: freePerson,
      main: c`Person *p = make_person("Dora", 11);
if (p == NULL) {
    return 1;
}
printf("%s %d\n", p->name, p->age);
free_person(p);
free_person(NULL);
printf("done\n");`,
      hint: 'With `p != NULL`: `free(p->name);`, and then `free(p);`.',
      shows: 'Dora 11\ndone',
      again: { swap: [['"Dora", 11', '"Eva", 5']], shows: 'Eva 5\ndone' },
    }),
    fnTask('easy', 'Empty the list', {
      prompt: 'Write a function `clear` that gives back the memory of a list, and sets all of its members to 0 and `NULL`, so that it can be used again.',
      headers: ['stdlib.h', 'stdbool.h'],
      above: `${NUMBERS}\n\n${add}`,
      write: clear,
      main: c`Numbers list = {0};
add(&list, 5);
add(&list, 6);
clear(&list);
printf("%d %d\n", list.count, list.items == NULL);
add(&list, 7);
printf("%d\n", list.items[0]);
clear(&list);`,
      hint: '`free(list->items);`, and then all at once: `*list = (Numbers){0};`.',
      shows: '0 1\n7',
      again: { swap: [['add(&list, 7)', 'add(&list, 70)']], shows: '0 1\n70' },
      tests: [['room is 0 as well', isTrue('({ Numbers l = {0}; add(&l, 1); clear(&l); l.room == 0; })')]],
    }),
    fnTask('medium', 'Make a book', {
      prompt: 'Write a function `make_book` that returns a new book with a copy of the title, or `NULL`. If the second piece of memory can\'t be had, the first one must be given back. `free_book` is ready.',
      headers: MS,
      above: c`typedef struct {
    char *title;
    int pages;
} Book;

void free_book(Book *b) {
    if (b != NULL) {
        free(b->title);
        free(b);
    }
}`,
      write: c`Book *make_book(const char title[], int pages) {
    Book *b = malloc(sizeof(Book));
    if (b == NULL) {
        return NULL;
    }
    b->title = strdup(title);
    if (b->title == NULL) {
        free(b);
        return NULL;
    }
    b->pages = pages;
    return b;
}`,
      main: c`char title[] = "Emma";
Book *b = make_book(title, 474);
if (b == NULL) {
    return 1;
}
title[0] = 'X';
printf("%s, %d pages\n", b->title, b->pages);
free_book(b);`,
      hint: 'First `malloc` for the `Book`, then `strdup` for the title, with a check after each. The title must be a copy, because the caller may change theirs.',
      shows: 'Emma, 474 pages',
      tests: [['The title is a copy', isTrue('({ char t[] = "It"; Book *b = make_book(t, 3); int ok = b != NULL && b->title != t && strcmp(b->title, "It") == 0; free_book(b); ok; })')]],
    }),
    fnTask('medium', 'A new name', {
      prompt: 'Write a function `rename_person` that gives a person a new name. The old name must be given back, and nothing may happen if there is no memory. It returns whether it worked.',
      headers: MSB,
      above: `${PERSON}\n\n${makePerson}\n\n${freePerson}`,
      write: c`bool rename_person(Person *p, const char name[]) {
    char *copy = strdup(name);
    if (copy == NULL) {
        return false;
    }
    free(p->name);
    p->name = copy;
    return true;
}`,
      main: c`Person *p = make_person("Bo", 30);
if (p == NULL) {
    return 1;
}
rename_person(p, "Bartholomew");
printf("%s\n", p->name);
rename_person(p, p->name);
printf("%s\n", p->name);
free_person(p);`,
      hint: 'Make the copy **first**, and only then free the old name. So it even works if somebody passes the old name itself.',
      shows: 'Bartholomew\nBartholomew',
      again: { swap: [['"Bartholomew"', '"Al"']], shows: 'Al\nAl' },
    }),
    fnTask('medium', 'Add to the list', {
      prompt: 'Write a function `add` that puts a value at the end of the list. If it is full, make it larger: from 0 to 4, and otherwise twice as large. It returns `false` if there is no memory.',
      headers: ['stdlib.h', 'stdbool.h'],
      above: `${NUMBERS}\n\n${clear}`,
      write: add,
      main: c`Numbers list = {0};
for (int i = 0; i < 10; i++) {
    add(&list, i * 3);
}
printf("%d of %d, last %d\n", list.count, list.room, list.items[9]);
clear(&list);`,
      hint: 'It is full if `list->count == list->room`. Then `realloc(list->items, …)` into a pointer of your own, and check it.',
      shows: '10 of 16, last 27',
      tests: [['The first one makes room for 4', isTrue('({ Numbers l = {0}; bool ok = add(&l, 8) && l.room == 4 && l.count == 1 && l.items[0] == 8; clear(&l); ok; })')]],
    }),
    fnTask('hard', 'A real copy', {
      prompt: 'Write a function `copy_person` that returns a new person with a name of their own, or `NULL`. Afterwards, both can be freed, in any order.',
      headers: MS,
      above: `${PERSON}\n\n${makePerson}\n\n${freePerson}`,
      write: c`Person *copy_person(const Person *p) {
    return make_person(p->name, p->age);
}`,
      main: c`Person *a = make_person("Ann", 12);
if (a == NULL) {
    return 1;
}
Person *b = copy_person(a);
free_person(a);
if (b == NULL) {
    return 1;
}
printf("%s %d\n", b->name, b->age);
free_person(b);`,
      hint: '`*b = *a` would only copy the address of the name. Isn\'t there already a function that makes a person with a name of their own?',
      shows: 'Ann 12',
      tests: [['Each has a name of their own', isTrue('({ Person *a = make_person("X", 1), *b = copy_person(a); int ok = b != NULL && b->name != a->name; free_person(b); free_person(a); ok; })')]],
    }),
    fnTask('hard', 'Take one out', {
      prompt: 'Write a function `remove_word` that takes the word at an index out of the list. Its memory is given back, and the later words move up. The array itself may keep its size. It returns `false` if there is no such index.',
      headers: MSB,
      above: `${WORDS}\n\n${addWord}\n\n${clearWords}`,
      write: c`bool remove_word(Words *words, int index) {
    if (index < 0 || index >= words->count) {
        return false;
    }
    free(words->items[index]);
    for (int i = index; i < words->count - 1; i++) {
        words->items[i] = words->items[i + 1];
    }
    words->count--;
    return true;
}`,
      main: c`Words w = {0};
add_word(&w, "one");
add_word(&w, "two");
add_word(&w, "three");
printf("%d%d\n", remove_word(&w, 1), remove_word(&w, 2));
for (int i = 0; i < w.count; i++) {
    printf("%s\n", w.items[i]);
}
clear_words(&w);`,
      hint: 'Free the text first, while you still have its address. Then move the **addresses** of the later ones, not their letters.',
      shows: '10\none\nthree',
      tests: [['The last one can go too', isTrue('({ Words w = {0}; add_word(&w, "a"); bool ok = remove_word(&w, 0) && w.count == 0 && !remove_word(&w, 0) && !remove_word(&w, -1); clear_words(&w); ok; })')]],
    }),
    fnTask('expert', 'Cut a text into words', {
      prompt: 'Write a function `split` that returns a list with all words of a text, which are separated by one or more spaces. The text itself must not change.',
      headers: MSB,
      above: `${WORDS}\n\n${addWord}\n\n${clearWords}`,
      write: c`Words split(const char text[]) {
    Words words = {0};
    char *copy = strdup(text);
    if (copy == NULL) {
        return words;
    }
    for (char *word = strtok(copy, " "); word != NULL; word = strtok(NULL, " ")) {
        add_word(&words, word);
    }
    free(copy);
    return words;
}`,
      main: c`Words w = split("the  quick brown fox ");
for (int i = 0; i < w.count; i++) {
    printf("%d %s\n", i, w.items[i]);
}
clear_words(&w);`,
      hint: '`strtok` changes the text that it cuts, so work with a copy. `add_word` makes a copy of each word, so you can free yours at the end.',
      shows: '0 the\n1 quick\n2 brown\n3 fox',
      tests: [
        ['A text of spaces has no words', isTrue('({ Words w = split("   "); int n = w.count; clear_words(&w); n == 0; })')],
        ['One word alone', isTrue('({ Words w = split("hi"); int ok = w.count == 1 && strcmp(w.items[0], "hi") == 0; clear_words(&w); ok; })')],
      ],
    }),
    fnTask('expert', 'A grid with rows', {
      prompt: 'A `Grid` owns an array of rows, and each row is a piece of memory of its own. Write `make_grid`, in which all places are 0, and `free_grid`. If a row can\'t be had, everything so far must be given back, and `make_grid` returns `NULL`. `get` is ready: it works like `calloc`, but refuses when `left` is 0.',
      headers: M,
      above: c`typedef struct {
    int **rows;
    int height, width;
} Grid;

int left = 100;

void *get(int count, int size) {
    if (left == 0) {
        return NULL;
    }
    left--;
    return calloc(count, size);
}`,
      write: c`void free_grid(Grid *g) {
    if (g == NULL) {
        return;
    }
    if (g->rows != NULL) {
        for (int r = 0; r < g->height; r++) {
            free(g->rows[r]);
        }
    }
    free(g->rows);
    free(g);
}

Grid *make_grid(int height, int width) {
    Grid *g = get(1, sizeof(Grid));
    if (g == NULL) {
        return NULL;
    }
    g->height = height;
    g->width = width;
    g->rows = get(height, sizeof(int *));
    if (g->rows == NULL) {
        free_grid(g);
        return NULL;
    }
    for (int r = 0; r < height; r++) {
        g->rows[r] = get(width, sizeof(int));
        if (g->rows[r] == NULL) {
            free_grid(g);
            return NULL;
        }
    }
    return g;
}`,
      main: c`Grid *g = make_grid(2, 3);
if (g == NULL) {
    return 1;
}
g->rows[1][2] = 8;
printf("%d %d\n", g->rows[0][0], g->rows[1][2]);
free_grid(g);
left = 3;
printf("%s\n", make_grid(4, 4) == NULL ? "no memory" : "a grid");`,
      hint: '`get` gives clean memory, so rows that aren\'t made yet are `NULL`, and `free(NULL)` does no harm. So `free_grid` can clean up a half-finished grid as well.',
      shows: '0 8\nno memory',
      tests: [
        ['Without memory for the struct', isTrue('({ left = 0; make_grid(2, 2) == NULL; })')],
        ['Without memory for the rows', isTrue('({ left = 1; make_grid(2, 2) == NULL; })')],
        ['Without memory for the last row', isTrue('({ left = 3; make_grid(2, 2) == NULL; })')],
      ],
    }),
  ],
  questions: [
    mc('A struct from `malloc` owns a name from `strdup`. In which order do you free them?', ['First the name, then the struct', 'First the struct, then the name', 'Only the struct', 'Only the name'], 0,
      'From the inside to the outside.', { code: fnProgram(`${PERSON}\n\n${makePerson}`, c`Person *p = make_person("Ann", 12);
free(p);
free(p->name);`, MS), error: 'freed' }),
    mc('How many calls of `free` does one such person need?', ['Two', 'One', 'Three', 'None'], 0,
      'One for each piece of memory.'),
    mc('What does `Person b = *a;` do with the name?', ['It copies only the address', 'It copies the letters', 'It frees the name', 'It leaves it empty'], 0,
      'Both now share one name.'),
    mc('In `make_person`, `strdup` fails. What now?', ['Free the struct and return NULL', 'Return the struct without a name', 'Return NULL at once', 'Try again'], 0,
      'All or nothing. Otherwise the struct would be lost.'),
    mc('Why does `rename_person` make the new copy before it frees the old name?', ['If there is no memory, the old name is still there', 'It is faster', 'free needs it', 'The order doesn\'t matter'], 0,
      'And it even works with the old name itself.'),
    mc('What does "owns" mean?', ['It is responsible for giving the memory back', 'It is the largest', 'It was made first', 'It is const'], 0,
      'Every piece of memory should have exactly one owner.'),
    mc('What is a `char **items`?', ['The address of an array of texts', 'One text', 'A text twice as long', 'An error'], 0,
      'Each `items[i]` is a `char *`.'),
    mc('What is good about a list with `add` and `clear`?', ['All the work with memory is in one place', 'It needs no memory', 'It never fails', 'It is sorted'], 0,
      'Get it right once, and use it everywhere.'),
    qShort('A list owns its array of addresses, and 3 texts. The list struct itself is a normal variable. How many times is `free` called?', '4', '3 texts and the array.'),
  ],
})
