// Capstone: A library's desk. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, gives, isTrue, makeTopic, mc, program, qShort, snippet } from '../_builders.mjs'

const H = ['stdlib.h', 'string.h', 'stdbool.h']
const BOOK = c`typedef struct {
    char title[30];
    char reader[20]; // "" when it is on the shelf
    int due;         // the day it must be back
} Book;`
const LIBRARY = c`typedef struct {
    Book *items;
    int count, room;
} Library;`
const TYPES = `${BOOK}\n\n${LIBRARY}`
const onShelf = c`bool on_shelf(const Book *b) {
    return b->reader[0] == '\0';
}`
const showBook = c`void show_book(const Book *b) {
    if (on_shelf(b)) {
        printf("%-12s on the shelf\n", b->title);
    } else {
        printf("%-12s %s, until day %d\n", b->title, b->reader, b->due);
    }
}`
const lateFee = c`int late_fee(int due, int today) {
    if (today <= due) {
        return 0;
    }
    int cents = (today - due) * 20;
    return cents > 500 ? 500 : cents;
}`
const addBook = c`bool add_book(Library *l, const char title[]) {
    if (l->count == l->room) {
        int room = l->room == 0 ? 4 : l->room * 2;
        Book *more = realloc(l->items, room * sizeof(Book));
        if (more == NULL) {
            return false;
        }
        l->items = more;
        l->room = room;
    }
    Book *b = &l->items[l->count];
    *b = (Book){0};
    snprintf(b->title, sizeof(b->title), "%s", title);
    l->count++;
    return true;
}`
const findBook = c`Book *find_book(const Library *l, const char text[]) {
    for (int i = 0; i < l->count; i++) {
        if (strstr(l->items[i].title, text) != NULL) {
            return &l->items[i];
        }
    }
    return NULL;
}`
const lend = c`bool lend(Book *b, const char reader[], int today) {
    if (!on_shelf(b) || reader[0] == '\0') {
        return false;
    }
    snprintf(b->reader, sizeof(b->reader), "%s", reader);
    b->due = today + 14;
    return true;
}`
const giveBack = c`int give_back(Library *l, const char text[], int today) {
    Book *b = find_book(l, text);
    if (b == NULL || on_shelf(b)) {
        return -1;
    }
    b->reader[0] = '\0';
    return late_fee(b->due, today);
}`
const lateBooks = c`int late_books(const Library *l, int today, const Book *late[]) {
    int count = 0;
    for (int i = 0; i < l->count; i++) {
        const Book *b = &l->items[i];
        if (on_shelf(b) || b->due >= today) {
            continue;
        }
        int at = count;
        while (at > 0 && late[at - 1]->due > b->due) {
            late[at] = late[at - 1];
            at--;
        }
        late[at] = b;
        count++;
    }
    return count;
}`
const doCommand = c`void do_command(Library *l, int *today, const char line[]) {
    char title[30], reader[20];
    if (sscanf(line, "new %29[^\n]", title) == 1) {
        if (add_book(l, title)) {
            printf("New: %s\n", title);
        }
    } else if (sscanf(line, "out %19s %29[^\n]", reader, title) == 2) {
        Book *b = find_book(l, title);
        if (b != NULL && lend(b, reader, *today)) {
            printf("%s has %s until day %d\n", reader, b->title, b->due);
        } else {
            printf("Not possible\n");
        }
    } else if (sscanf(line, "in %29[^\n]", title) == 1) {
        int cents = give_back(l, title, *today);
        if (cents < 0) {
            printf("Not possible\n");
        } else if (cents == 0) {
            printf("Thank you!\n");
        } else {
            printf("Late! Please pay %d cents\n", cents);
        }
    } else if (sscanf(line, "day %d", today) != 1) {
        printf("What?\n");
    }
}`
const join = (...parts) => parts.join('\n\n')
/** Books for a test, without any memory from malloc: `books('{"Emma"}, …')` makes a library `t`. */
const books = (list) => `Book k[] = {${list}}; Library t = {k, sizeof(k) / sizeof(k[0]), sizeof(k) / sizeof(k[0])}`
const FOUR = '{"Emma", "Ann", 5}, {"Dracula"}, {"Hamlet", "Ben", 2}, {"Peter Pan", "Cem", 9}'

export default makeTopic({
  id: 'capstone_library',
  title: 'A library\'s desk',
  paragraphs: [
    'You know all the parts of C now. In this quest, you put them together to build whole programs. There are four projects, and each one grows step by step: every challenge adds a piece, and the pieces from before are already there.',
    'The first project is a program for the desk of a small library. It knows which books there are, who has them, and when they must be back. At the end, it understands commands:\n\n```text\nnew Emma        a new book\nout Ann Emma    Ann takes Emma\nday 20          today is day 20\nin Emma         Emma is back\n```',
    'Every program begins with a question: **what does it have to remember?** Here it is a list of books. Each one has a title, a reader, and the day it must be back:',
    `\`\`\`\n${TYPES}\n\`\`\``,
    'When a book is on the shelf, its `reader` is the empty text. So you don\'t need another member for that, and the two can never contradict each other.',
    'To keep it simple, days are just numbers: day 1, day 2 and so on. A reader may keep a book for 14 days. After that, each day costs 20 cents, but never more than 5 euros.',
    'The library owns its list of books. The list grows with `realloc`, and at the end it is given back with `free`. The titles stand inside the books, so there is nothing else to free.',
  ],
  sandboxCode: fnProgram(join(TYPES, onShelf, showBook, lateFee, addBook, findBook, lend, giveBack), c`Library l = {0};
add_book(&l, "Emma");
add_book(&l, "Dracula");
add_book(&l, "Peter Pan");
Book *b = find_book(&l, "Pan");
if (b != NULL) {
    lend(b, "Ann", 1);
}
for (int i = 0; i < l.count; i++) {
    show_book(&l.items[i]);
}
printf("To pay on day 20: %d cents\n", give_back(&l, "Pan", 20));
free(l.items);`, H),
  sandboxSnippets: [
    snippet('Read a command', program(c`const char *line = "out Ann Peter Pan";
char reader[20], title[30];
if (sscanf(line, "out %19s %29[^\n]", reader, title) == 2) {
    printf("reader: %s\ntitle: %s\n", reader, title);
}`)),
    snippet('What does it cost?', fnProgram(lateFee, c`for (int today = 13; today <= 45; today += 8) {
    printf("day %d: %d cents\n", today, late_fee(14, today));
}`)),
  ],
  challenges: [
    fnTask('easy', 'On the shelf?', {
      prompt: 'Write `on_shelf`. It gets the address of a book, and tells whether the book is on the shelf: then its `reader` is the empty text.',
      headers: H,
      above: BOOK,
      write: onShelf,
      main: c`Book b = {"Emma", "Ann", 15};
printf("%s\n", on_shelf(&b) ? "on the shelf" : "out");`,
      hint: 'A text is empty when its first character is already the end mark: `b->reader[0] == \'\\0\'`.',
      shows: 'out',
      again: { swap: [['"Ann"', '""']], shows: 'on the shelf' },
    }),
    fnTask('easy', 'One line for each book', {
      prompt: 'Write `show_book`. The title takes up 12 places, then comes either `on the shelf`, or the reader and the day:\n\n```text\nEmma         on the shelf\nDracula      Ben, until day 15\n```',
      headers: H,
      above: join(BOOK, onShelf),
      write: showBook,
      main: c`Book list[] = {{"Emma", "", 0}, {"Dracula", "Ben", 15}};
for (int i = 0; i < 2; i++) {
    show_book(&list[i]);
}`,
      hint: '`%-12s` fills the title up to 12 places. Ask `on_shelf(b)` which of the two lines it is.',
      shows: 'Emma         on the shelf\nDracula      Ben, until day 15',
      again: { swap: [['"Emma", "", 0', '"Peter Pan", "Cem", 8']], shows: 'Peter Pan    Cem, until day 8\nDracula      Ben, until day 15' },
    }),
    fnTask('easy', 'Late!', {
      prompt: 'Write `late_fee`. It gets the day a book was due, and today, and returns the cents to pay: 20 for each day after `due`, but never more than 500. Who is on time pays nothing.',
      write: lateFee,
      main: c`printf("%d cents\n", late_fee(15, 18));`,
      hint: 'First the case `today <= due`. Then `(today - due) * 20`, and check whether that is more than 500.',
      shows: '60 cents',
      calls: [['late_fee(15, 15)', 0], ['late_fee(15, 16)', 20], ['late_fee(15, 3)', 0], ['late_fee(10, 35)', 500], ['late_fee(10, 36)', 500], ['late_fee(10, 34)', 480]],
    }),
    fnTask('medium', 'A new book', {
      prompt: 'Write `add_book`. It adds a book with this title, on the shelf, at the end of the list. When the list is full, make it larger with `realloc`: room for 4 books at first, then twice as many each time. Without memory, return `false`. Titles that are too long are cut off.',
      headers: H,
      above: TYPES,
      write: addBook,
      main: c`Library l = {0};
const char *titles[] = {"Emma", "Dracula", "Hamlet", "Peter Pan", "Heidi"};
for (int i = 0; i < 5; i++) {
    add_book(&l, titles[i]);
}
printf("%d books, the last is %s\n", l.count, l.items[l.count - 1].title);
free(l.items);`,
      hint: 'Keep the result of `realloc` in a new pointer, and check it, before you store it in `l->items`. New memory isn\'t empty: `*b = (Book){0};` clears the book. `snprintf(b->title, sizeof(b->title), "%s", title)` never writes too far.',
      shows: '5 books, the last is Heidi',
      again: { swap: [['"Heidi"', '"Momo"']], shows: '5 books, the last is Momo' },
      tests: [
        ['A new book is on the shelf', isTrue('({ Library t = {0}; int good = 1; for (int i = 0; i < 9; i++) good = good && add_book(&t, "Momo") && t.items[i].reader[0] == 0; good = good && t.count == 9 && t.room >= 9; free(t.items); good; })')],
        ['Cuts off a long title', isTrue('({ Library t = {0}; add_book(&t, "The Life and Strange Adventures of Robinson Crusoe"); int good = strlen(t.items[0].title) == 29; free(t.items); good; })')],
      ],
    }),
    fnTask('medium', 'Where is it?', {
      prompt: 'Nobody likes to type whole titles. Write `find_book`, which returns the address of the first book whose title **contains** the text, so `Pan` finds `Peter Pan`. If there is none, return `NULL`.',
      headers: H,
      above: TYPES,
      write: findBook,
      main: c`Book list[] = {{"Emma"}, {"Peter Pan"}, {"Pandora"}};
Library l = {list, 3, 3};
const char *text = "Pan";
Book *b = find_book(&l, text);
printf("%s\n", b == NULL ? "not here" : b->title);`,
      hint: '`strstr(title, text)` returns `NULL` when the text isn\'t in the title. Return the address of the book in the list: `&l->items[i]`.',
      shows: 'Peter Pan',
      again: [{ swap: [['text = "Pan"', 'text = "mm"']], shows: 'Emma' }, { swap: [['text = "Pan"', 'text = "Heidi"']], shows: 'not here' }],
      tests: [['Looks only at the books that are there', isTrue(`({ ${books(FOUR)}; t.count = 2; find_book(&t, "Hamlet") == NULL && find_book(&t, "Dra") == &k[1]; })`)]],
    }),
    fnTask('medium', 'Take it home', {
      prompt: 'Write `lend`. It stores the reader and the day the book must be back: 14 days from `today`. If somebody already has the book, or the name is empty, change nothing and return `false`.',
      headers: H,
      above: join(BOOK, onShelf),
      write: lend,
      main: c`Book b = {"Emma"};
printf("%d ", lend(&b, "Ann", 3));
printf("%d ", lend(&b, "Ben", 4));
printf("%s until day %d\n", b.reader, b.due);`,
      hint: 'First everything that can go wrong, with `return false`. Then copy the name with `snprintf`, like the title before.',
      shows: '1 0 Ann until day 17',
      again: { swap: [['"Ann", 3', '"Cem", 20']], shows: '1 0 Cem until day 34' },
      tests: [
        ['An empty name', isTrue('({ Book k = {"Emma", "", 7}; !lend(&k, "", 1) && k.due == 7; })')],
        ['Cuts off a long name', isTrue('({ Book k = {"Emma", "", 7}; lend(&k, "Pippilotta Viktualia Rollgardina", 1) && strlen(k.reader) == 19 && k.due == 15; })')],
      ],
    }),
    fnTask('hard', 'Back again', {
      prompt: 'Write `give_back`. It finds the book by a part of its title, puts it back on the shelf, and returns the cents to pay. If there is no such book, or if nobody has it, the result is `-1`.',
      headers: H,
      above: join(TYPES, onShelf, lateFee, findBook),
      write: giveBack,
      main: c`Book list[] = {{"Emma", "Ann", 15}, {"Dracula", "", 0}};
Library l = {list, 2, 2};
int today = 17;
printf("%d ", give_back(&l, "Emma", today));
printf("%d ", give_back(&l, "Emma", today));
printf("%d\n", give_back(&l, "Momo", today));`,
      hint: 'You have `find_book`, `on_shelf` and `late_fee`: this function only puts them together. Check for `NULL` first, before you look into the book.',
      shows: '40 -1 -1',
      again: { swap: [['today = 17', 'today = 9']], shows: '0 -1 -1' },
      tests: [['The book is on the shelf again', isTrue(`({ ${books(FOUR)}; give_back(&t, "Ham", 3) == 20 && k[2].reader[0] == 0 && k[0].reader[0] == 'A' && k[3].reader[0] == 'C'; })`)]],
    }),
    fnTask('hard', 'Who must be reminded?', {
      prompt: 'Write `late_books`. It puts the addresses of all late books into the array `late`, and returns how many there are. The one that has been late the longest comes first. A book is late when its day is **before** today.',
      headers: H,
      above: join(TYPES, onShelf),
      write: lateBooks,
      main: c`Book list[] = {{"Emma", "Ann", 5}, {"Heidi", "", 1}, {"Hamlet", "Ben", 2}, {"Momo", "Cem", 9}};
Library l = {list, 4, 4};
const Book *late[4];
int count = late_books(&l, 7, late);
for (int i = 0; i < count; i++) {
    printf("%s: %s\n", late[i]->reader, late[i]->title);
}`,
      hint: 'Go through all books. For a late one, find its place among those already in `late`: move the ones with a later day one place on, and put it there. That is inserting, as in the stage about sorting.',
      shows: 'Ben: Hamlet\nAnn: Emma',
      again: [{ swap: [['&l, 7', '&l, 10']], shows: 'Ben: Hamlet\nAnn: Emma\nCem: Momo' }, { swap: [['&l, 7', '&l, 5']], shows: 'Ben: Hamlet' }],
      tests: [['Nobody is late', isTrue(`({ ${books(FOUR)}; const Book *w[4]; late_books(&t, 2, w) == 0 && k[0].due == 5; })`)]],
    }),
    fnTask('expert', 'The desk opens', {
      prompt: 'Now the program gets its commands. Write `do_command`, which reads one line and does what it says:\n\n```text\n> new Emma\nNew: Emma\n> out Ann Emma\nAnn has Emma until day 15\n> in Emma\nThank you!\n```\n\nIf the book is late, show `Late! Please pay 40 cents` instead. `day 20` changes the day, and shows nothing. Titles may have several words, names of readers have only one. If a book can\'t be given out or taken back, show `Not possible`, and for anything else, `What?`.',
      headers: H,
      above: join(TYPES, onShelf, lateFee, addBook, findBook, lend, giveBack),
      write: doCommand,
      main: c`Library l = {0};
int today = 1;
char line[100];
while (fgets(line, sizeof(line), stdin)) {
    do_command(&l, &today, line);
}
free(l.items);`,
      input: 'new Emma\nnew Peter Pan\nout Ann Emma\nout Ben Emma\nday 17\nin Emma\nout Ben Pan\nin Pan\n',
      hint: '`sscanf` returns how many values it could read, so it can also tell whether a line fits: `sscanf(line, "out %19s %29[^\\n]", reader, title) == 2`. Here `%29[^\\n]` reads everything up to the end of the line. Try one pattern after the other with `else if`.',
      shows: 'New: Emma\nNew: Peter Pan\nAnn has Emma until day 15\nNot possible\nLate! Please pay 40 cents\nBen has Peter Pan until day 31\nThank you!',
      again: { input: 'hello\nnew The Time Machine\nin Time\nout Cem Time\nday 40\nout Cem Momo\nin Machine\nday\n', shows: 'What?\nNew: The Time Machine\nNot possible\nCem has The Time Machine until day 15\nNot possible\nLate! Please pay 500 cents\nWhat?' },
    }),
    fnTask('expert', 'The keenest readers', {
      prompt: 'Write `show_readers`. It shows each reader who has books, and how many. Who has the most comes first, and with the same number, the names are in alphabetical order. There can be any number of readers, so you need memory from `malloc`, and must give it back.',
      headers: H,
      above: join(TYPES, onShelf),
      write: c`typedef struct {
    const char *name;
    int books;
} Reader;

static int keenest_first(const void *a, const void *b) {
    const Reader *x = a, *y = b;
    if (x->books != y->books) {
        return y->books - x->books;
    }
    return strcmp(x->name, y->name);
}

void show_readers(const Library *l) {
    if (l->count == 0) {
        return;
    }
    Reader *readers = malloc(l->count * sizeof(Reader));
    if (readers == NULL) {
        return;
    }
    int count = 0;
    for (int i = 0; i < l->count; i++) {
        const Book *b = &l->items[i];
        if (on_shelf(b)) {
            continue;
        }
        int at = 0;
        while (at < count && strcmp(readers[at].name, b->reader) != 0) {
            at++;
        }
        if (at == count) {
            readers[count] = (Reader){b->reader, 0};
            count++;
        }
        readers[at].books++;
    }
    qsort(readers, count, sizeof(Reader), keenest_first);
    for (int i = 0; i < count; i++) {
        printf("%s: %d\n", readers[i].name, readers[i].books);
    }
    free(readers);
}`,
      main: c`Book list[] = {{"Emma", "Cem", 5}, {"Heidi", "", 1}, {"Hamlet", "Ben", 2}, {"Momo", "Ann", 9}, {"Dracula", "Ben", 3}};
Library l = {list, 5, 5};
show_readers(&l);`,
      hint: 'Make a small struct with a name and a number. There can\'t be more readers than books, so `l->count` places are enough. For each book, look for its reader in your array, and add them if they are new. Then sort with `qsort`.',
      shows: 'Ben: 2\nAnn: 1\nCem: 1',
      again: [{ swap: [['"Momo", "Ann"', '"Momo", "Cem"'], ['"Heidi", ""', '"Heidi", "Cem"']], shows: 'Cem: 3\nBen: 2' }, { swap: [['{list, 5, 5}', '{list, 0, 5}']], shows: '' }],
    }),
  ],
  questions: [
    mc('What should you think about first, when you start a program?', ['What it has to remember', 'Which colours it has', 'How fast it must be', 'The names of all functions'], 0,
      'The data comes first. The functions follow from it.'),
    mc('Why does `Book` have no member such as `bool is_out`?', ['The reader already tells it, and two members could contradict each other', 'A struct can only have three members', 'C has no `bool`', 'It would need `malloc`'], 0,
      'Store each fact only once.'),
    mc('What does `find_book` return?', ['The address of the book in the list, or `NULL`', 'A copy of the book', 'The title of the book', 'Always an index'], 0,
      'So `lend` can change the real book, not a copy.'),
    mc('Why is the result of `realloc` first kept in another pointer?', ['If it is `NULL`, the old list would be lost', 'Because `realloc` needs two pointers', 'It is faster', 'So that it is freed twice'], 0,
      'With `NULL`, the old memory still exists, and must still be freed.'),
    mc('A book is found with `find_book`, and then `add_book` is called. Is the pointer still safe?', ['No, `realloc` may have moved the list', 'Yes, always', 'Yes, if no book was lent', 'Yes, if the title is short'], 0,
      'After the list has grown, look for the book again.'),
    mc('What does `sscanf(line, "day %d", &today)` return for the line `day 20`?', ['`1`, because one value was read', '`20`', '`0`', '`2`'], 0,
      'It returns how many values it could read, not the values.', gives('1', c`int today = 0;
printf("%d\n", sscanf("day 20", "day %d", &today));`)),
    mc('What does the 19 in `%19s` do?', ['It reads at most 19 characters, so the text fits into 20 places', 'It reads exactly 19 words', 'It fills the text up with spaces', 'It skips 19 characters'], 0,
      'One more place is for the end mark.'),
    mc('Which memory must the program give back at the end?', ['Only the list `items`', 'Every title', 'Every reader', 'Nothing'], 0,
      'The texts are arrays inside the books, so they go with the list.'),
    qShort('A book is due on day 15. How many cents does it cost on day 20?', '100', 'Five days, 20 cents each.', fnGives('100', lateFee, c`printf("%d\n", late_fee(15, 20));`)),
  ],
})
