// Memory side quest (hard): A dictionary with drawers. Lesson, Try-it snippets, challenges and quiz.
import { c, fnProgram, fnTask, isTrue, makeProject, mc, qShort, snippet } from '../_builders.mjs'

const H = ['stdlib.h', 'string.h', 'stdbool.h']
const TYPES = c`typedef struct Entry {
    char *word;
    int value;
    struct Entry *next;
} Entry;

enum { DRAWERS = 16 };

typedef struct {
    Entry *drawers[DRAWERS];
    int count;
} Dictionary;`
const drawer = c`int drawer_of(const char word[]) {
    unsigned number = 0;
    for (int i = 0; word[i] != '\0'; i++) {
        number = number * 31 + (unsigned char)word[i];
    }
    return number % DRAWERS;
}`
const find = c`Entry *find(const Dictionary *d, const char word[]) {
    for (Entry *e = d->drawers[drawer_of(word)]; e != NULL; e = e->next) {
        if (strcmp(e->word, word) == 0) {
            return e;
        }
    }
    return NULL;
}`
const put = c`bool put(Dictionary *d, const char word[], int value) {
    Entry *e = find(d, word);
    if (e != NULL) {
        e->value = value;
        return true;
    }
    e = malloc(sizeof(Entry));
    if (e == NULL) {
        return false;
    }
    e->word = strdup(word);
    if (e->word == NULL) {
        free(e);
        return false;
    }
    int n = drawer_of(word);
    e->value = value;
    e->next = d->drawers[n];
    d->drawers[n] = e;
    d->count++;
    return true;
}`
const clear = c`void clear(Dictionary *d) {
    for (int i = 0; i < DRAWERS; i++) {
        Entry *e = d->drawers[i];
        while (e != NULL) {
            Entry *next = e->next;
            free(e->word);
            free(e);
            e = next;
        }
    }
    *d = (Dictionary){0};
}`
const take = c`bool take_out(Dictionary *d, const char word[]) {
    int n = drawer_of(word);
    Entry *before = NULL;
    for (Entry *e = d->drawers[n]; e != NULL; e = e->next) {
        if (strcmp(e->word, word) == 0) {
            if (before == NULL) {
                d->drawers[n] = e->next;
            } else {
                before->next = e->next;
            }
            free(e->word);
            free(e);
            d->count--;
            return true;
        }
        before = e;
    }
    return false;
}`
const BASE = [TYPES, drawer, find, put, clear].join('\n\n')

export default makeProject('hard', {
  id: 'proj_dictionary',
  title: 'A dictionary with drawers',
  paragraphs: [
    'In JavaScript or Python you simply write `ages["Ann"] = 12`. C has nothing like that, so you build it. Afterwards, you know how it works inside all the other languages.',
    'You could keep all words in one long list. But with 100000 words, each search would take ages. The trick is to have many **drawers**. From the letters of a word you work out a number, and that is its drawer. To find the word again, you work out the same number, and look only there:',
    '```text\ndrawer 0   NULL\ndrawer 1   cat 4 --> bus 9 --> NULL\ndrawer 2   NULL\ndrawer 3   dog 7 --> NULL\n```',
    'Two words can end up in the same drawer. That is no problem: each drawer is a linked list. This is called a **hash table**, and it is one of the most useful inventions in programming.',
    '`drawer_of` is ready. It uses `unsigned`, a type without negative numbers, which starts again at 0 when it gets too large. So the drawer is always from 0 to 15.',
    'Every entry owns its word, and the dictionary owns the entries. So each entry is made of two pieces of memory, and both must be given back.',
  ],
  sandboxCode: fnProgram(BASE, c`Dictionary ages = {0};
put(&ages, "Ann", 12);
put(&ages, "Ben", 9);
put(&ages, "Ann", 13);
Entry *e = find(&ages, "Ann");
if (e != NULL) {
    printf("Ann is %d\n", e->value);
}
printf("%d people\n", ages.count);
clear(&ages);`, H),
  sandboxSnippets: [
    snippet('Which drawer?', fnProgram(`${TYPES}\n\n${drawer}`, c`const char *words[] = {"tea", "milk", "sugar", "salt", "a", "q"};
for (int i = 0; i < 6; i++) {
    printf("%s is in drawer %d\n", words[i], drawer_of(words[i]));
}`)),
    snippet('Look inside', fnProgram(BASE, c`Dictionary d = {0};
const char *words[] = {"one", "two", "three", "four", "five", "six", "seven", "eight"};
for (int i = 0; i < 8; i++) {
    put(&d, words[i], i + 1);
}
for (int i = 0; i < DRAWERS; i++) {
    if (d.drawers[i] != NULL) {
        printf("%d:", i);
        for (Entry *e = d.drawers[i]; e != NULL; e = e->next) {
            printf(" %s", e->word);
        }
        printf("\n");
    }
}
clear(&d);`, H)),
  ],
  challenges: [
    fnTask('easy', 'Find a word', {
      prompt: 'Write a function `find` that returns the address of the entry with a word, or `NULL`. Look only in the right drawer.',
      headers: H,
      above: `${TYPES}\n\n${drawer}`,
      write: find,
      main: c`Dictionary d = {0};
char tea[] = "tea";
Entry e = {tea, 5, NULL};
d.drawers[drawer_of("tea")] = &e;
Entry *found = find(&d, "tea");
printf("%d\n", found == NULL ? -1 : found->value);
printf("%s\n", find(&d, "milk") == NULL ? "no milk" : "milk");`,
      hint: 'Begin with `d->drawers[drawer_of(word)]`, go through the linked list, and compare with `strcmp`.',
      shows: '5\nno milk',
      tests: [['Two words in one drawer', isTrue('({ Dictionary k = {0}; char a[] = "a", q[] = "q"; Entry x = {a, 1, NULL}, y = {q, 2, &x}; k.drawers[drawer_of("a")] = &y; find(&k, "a") == &x && find(&k, "q") == &y; })')]],
    }),
    fnTask('medium', 'Empty all drawers', {
      prompt: 'Write a function `clear` that gives back every entry with its word, and leaves an empty dictionary.',
      headers: H,
      above: [TYPES, drawer, find, put].join('\n\n'),
      write: clear,
      main: c`Dictionary d = {0};
put(&d, "a", 1);
put(&d, "q", 2);
put(&d, "tea", 3);
printf("%d\n", d.count);
clear(&d);
printf("%d\n", d.count);`,
      hint: 'For each drawer: go through the linked list, save `next`, free the word, and then the entry. At the end `*d = (Dictionary){0};`.',
      shows: '3\n0',
      again: { swap: [['put(&d, "tea", 3);', 'put(&d, "tea", 3); put(&d, "Q", 4);']], shows: '4\n0' },
      tests: [['All drawers are NULL afterwards', isTrue('({ Dictionary k = {0}; put(&k, "a", 1); clear(&k); k.drawers[drawer_of("a")] == NULL && k.count == 0; })')]],
    }),
    fnTask('medium', 'Put a word in', {
      prompt: 'Write a function `put`. If the word is already there, it only gets the new value. Otherwise make an entry with a **copy** of the word, put it at the front of its drawer, and count it. If there is no memory, nothing changes, nothing is lost, and it returns `false`.',
      headers: H,
      above: [TYPES, drawer, find, clear].join('\n\n'),
      write: put,
      main: c`Dictionary d = {0};
put(&d, "tea", 5);
put(&d, "milk", 2);
put(&d, "tea", 6);
Entry *e = find(&d, "tea");
printf("%d %d\n", d.count, e == NULL ? -1 : e->value);
clear(&d);`,
      hint: 'First `find`. For a new entry you need two pieces of memory: if `strdup` fails, free the entry. Then `e->next = d->drawers[n];`, and `d->drawers[n] = e;`.',
      shows: '2 6',
      tests: [
        ['Two words in one drawer', isTrue('({ Dictionary k = {0}; put(&k, "a", 1); put(&k, "q", 2); int ok = k.count == 2 && find(&k, "a")->value == 1 && find(&k, "q")->value == 2; clear(&k); ok; })')],
        ['It keeps a copy of the word', isTrue('({ Dictionary k = {0}; char w[] = "hi"; put(&k, w, 1); w[0] = \'X\'; int ok = find(&k, "hi") != NULL; clear(&k); ok; })')],
      ],
    }),
    fnTask('hard', 'Take a word out', {
      prompt: 'Write a function `take_out` that takes a word out of the dictionary and gives its memory back. It returns `false` if the word isn\'t there.',
      headers: H,
      above: BASE,
      write: take,
      main: c`Dictionary d = {0};
put(&d, "a", 1);
put(&d, "q", 2);
put(&d, "tea", 3);
printf("%d", take_out(&d, "a"));
printf("%d", take_out(&d, "a"));
printf("%d\n", take_out(&d, "tea"));
printf("%d left, q is %d\n", d.count, find(&d, "q")->value);
clear(&d);`,
      hint: 'As in a linked list: remember the entry before. If there is none, the drawer itself gets the new beginning. Then free the word and the entry.',
      shows: '101\n1 left, q is 2',
      tests: [
        ['The first in its drawer', isTrue('({ Dictionary k = {0}; put(&k, "a", 1); put(&k, "q", 2); int ok = take_out(&k, "q") && find(&k, "a") != NULL && find(&k, "q") == NULL && k.count == 1; clear(&k); ok; })')],
        ['An empty dictionary', isTrue('({ Dictionary k = {0}; !take_out(&k, "x"); })')],
      ],
    }),
    fnTask('expert', 'Count the words', {
      prompt: 'Read all words of the input, each with at most 49 letters, and count with the dictionary how often each one comes. Then show the most frequent word and its number, such as `the 3`. In the inputs here, there is always exactly one winner. Give everything back.',
      headers: H,
      starter: fnProgram(BASE, c`Dictionary counts = {0};
char word[50] = "";
while (scanf("%49s", word) == 1) {

}`, H),
      answer: fnProgram(BASE, c`Dictionary counts = {0};
char word[50] = "";
while (scanf("%49s", word) == 1) {
    Entry *e = find(&counts, word);
    if (e != NULL) {
        e->value++;
    } else if (!put(&counts, word, 1)) {
        clear(&counts);
        return 1;
    }
}
Entry *best = NULL;
for (int i = 0; i < DRAWERS; i++) {
    for (Entry *e = counts.drawers[i]; e != NULL; e = e->next) {
        if (best == NULL || e->value > best->value) {
            best = e;
        }
    }
}
if (best != NULL) {
    printf("%s %d\n", best->word, best->value);
}
clear(&counts);`, H),
      hint: 'If `find` returns an entry, add 1 to its value. Otherwise `put` the word with 1. For the winner, go through all drawers and all their entries. Show it **before** you clear.',
      input: 'the cat and the dog and the bird\n',
      shows: 'the 3',
      again: { input: 'q a q\na q\n', shows: 'q 3' },
    }),
    fnTask('expert', 'In order', {
      prompt: 'The drawers mix up the words. Write a function `sorted_words` that returns a new array with the **addresses** of all words, sorted by the alphabet, or `NULL` if there are none or there is no memory. The words themselves aren\'t copied. So the caller frees only the array.',
      headers: H,
      above: BASE,
      write: c`int by_text(const void *a, const void *b) {
    return strcmp(*(const char *const *)a, *(const char *const *)b);
}

const char **sorted_words(const Dictionary *d) {
    if (d->count == 0) {
        return NULL;
    }
    const char **words = malloc(d->count * sizeof(char *));
    if (words == NULL) {
        return NULL;
    }
    int next = 0;
    for (int i = 0; i < DRAWERS; i++) {
        for (Entry *e = d->drawers[i]; e != NULL; e = e->next) {
            words[next] = e->word;
            next++;
        }
    }
    qsort(words, next, sizeof(char *), by_text);
    return words;
}`,
      main: c`Dictionary d = {0};
put(&d, "pear", 1);
put(&d, "apple", 2);
put(&d, "plum", 3);
put(&d, "fig", 4);
const char **words = sorted_words(&d);
if (words != NULL) {
    for (int i = 0; i < d.count; i++) {
        printf("%s\n", words[i]);
    }
}
free(words);
clear(&d);`,
      hint: 'Collect `e->word` from all drawers in an array of `d->count` places. The function for `qsort` gets the addresses of two places, and in each there is a `char *`: `strcmp(*(const char *const *)a, *(const char *const *)b)`.',
      shows: 'apple\nfig\npear\nplum',
      again: { swap: [['"plum"', '"cherry"']], shows: 'apple\ncherry\nfig\npear' },
      tests: [['Without words it is NULL', isTrue('({ Dictionary k = {0}; sorted_words(&k) == NULL; })')]],
    }),
  ],
  questions: [
    mc('Why does the dictionary have drawers?', ['So that a search only looks at a few words', 'To sort the words', 'To save memory', 'So that no word comes twice'], 0,
      'The number of the drawer comes from the letters.'),
    mc('Two different words get the same drawer. What happens?', ['Both are in the linked list of that drawer', 'The second replaces the first', 'It is an error', 'The second gets the next drawer'], 0,
      'So `find` still has to compare the words.'),
    mc('Must `drawer_of` give the same number for the same word each time?', ['Yes, or the word would never be found again', 'No, any drawer will do', 'Only for short words', 'Only the first time'], 0,
      'It may not depend on chance.'),
    mc('How many calls of `free` does one entry need?', ['Two: the word and the entry', 'One', 'None', '16'], 0,
      'The entry owns its word.'),
    mc('`sorted_words` returns the addresses of the words. What may you **not** do after `clear`?', ['Use these words', 'Free the array', 'Make a new dictionary', 'Call clear again'], 0,
      'The words belong to the dictionary, and are gone with it.', { code: fnProgram(BASE, c`Dictionary d = {0};
put(&d, "fig", 1);
Entry *e = find(&d, "fig");
if (e == NULL) return 1;
char *word = e->word;
clear(&d);
printf("%s\n", word);`, H), error: 'freed' }),
    qShort('A dictionary holds 3 words. The struct itself is a normal variable. How many pieces of memory does it own?', '6', '3 entries and 3 words.'),
  ],
})
