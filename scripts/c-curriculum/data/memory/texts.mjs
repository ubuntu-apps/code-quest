// Memory: Text of any length. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, exampleWith, fnProgram, fnTask, inMain, isTrue, makeTopic, mc, programWith, qShort, snippet, uses } from '../_builders.mjs'

const M = ['stdlib.h', 'string.h']
const run = (code, output) => ({ code: programWith(M, code), output })
const stops = (code, error) => ({ code: programWith(M, code), error })

/** A test of a function that returns a text in new memory. */
const text = (call, expected) => [`${call} makes "${expected}"`, isTrue(`({ char *r = ${call}; int ok = r != NULL && strcmp(r, ${JSON.stringify(expected)}) == 0; free(r); ok; })`)]

export default makeTopic({
  id: 'memory_text',
  title: 'Text of any length',
  paragraphs: [
    'With `char name[20];`, a long name is cut off or does damage. With `malloc`, a text gets exactly the room that it needs. The most important number here is **plus one**:',
    exampleWith(M, c`char word[] = "hello";
char *copy = malloc(strlen(word) + 1);
if (copy == NULL) {
    return 1;
}
strcpy(copy, word);
copy[0] = 'H';
printf("%s\n", copy);
free(copy);`),
    '`strlen` counts the letters, but not the `\'\\0\'` at the end. If you forget the `+ 1`, `strcpy` writes one character outside your memory. That is a classic, and many attacks in the history of computers began with it.',
    'Making a copy is so common that there is a function for it: `strdup(word)` asks for the memory **and** copies the text. It returns `NULL` if there is no memory, and you must `free` the copy, although you don\'t see any `malloc`.',
    'To put texts together, add up their lengths first, then one more for the end. `snprintf` is the safest way to fill the memory, because it knows the size:',
    exampleWith(M, c`char first[] = "Ada", last[] = "Lovelace";
int size = strlen(first) + strlen(last) + 2;
char *full = malloc(size);
if (full == NULL) {
    return 1;
}
snprintf(full, size, "%s %s", first, last);
printf("%s\n", full);
free(full);`),
    'Here it is `+ 2`: one for the space, and one for the end.',
  ],
  sandboxCode: fnProgram(c`// Returns the text n times in new memory (free it), or NULL.
char *repeat(const char text[], int n) {
    int length = strlen(text);
    char *result = malloc(length * n + 1);
    if (result == NULL) {
        return NULL;
    }
    for (int i = 0; i < n; i++) {
        strcpy(result + i * length, text);
    }
    result[length * n] = '\0';
    return result;
}`, c`char *laugh = repeat("ha", 4);
if (laugh == NULL) {
    return 1;
}
printf("%s\n", laugh);
free(laugh);`, M),
  sandboxSnippets: [
    snippet('strdup', programWith(M, c`char *copy = strdup("tea");
if (copy == NULL) {
    return 1;
}
copy[0] = 's';
printf("%s\n", copy);
free(copy);`)),
    snippet('No plus one', programWith(M, c`// Shows an error: there is no room for the end.
char word[] = "hello";
char *copy = malloc(strlen(word));
if (copy == NULL) {
    return 1;
}
strcpy(copy, word);
free(copy);`)),
    snippet('A pointer is no copy', programWith(M, c`char word[] = "cat";
char *same = word;
char *copy = strdup(word);
if (copy == NULL) {
    return 1;
}
word[0] = 'b';
printf("%s %s\n", same, copy);
free(copy);`)),
    snippet('How long will it be?', programWith(M, c`// With NULL and 0, snprintf writes nothing, and only counts
int size = snprintf(NULL, 0, "%d apples", 12345) + 1;
char *text = malloc(size);
if (text == NULL) {
    return 1;
}
snprintf(text, size, "%d apples", 12345);
printf("%s needs %d bytes\n", text, size);
free(text);`)),
  ],
  readMore: CPPREF('string/byte/strdup', 'cppreference: strdup'),
  challenges: [
    inMain('easy', 'Plus one', {
      prompt: 'The memory is one byte too small. Repair it.',
      headers: M,
      starter: c`char city[] = "Skopje";
char *copy = malloc(strlen(city));
if (copy == NULL) {
    return 1;
}
strcpy(copy, city);
printf("%s has %d letters\n", copy, (int)strlen(copy));
free(copy);`,
      answer: c`char city[] = "Skopje";
char *copy = malloc(strlen(city) + 1);
if (copy == NULL) {
    return 1;
}
strcpy(copy, city);
printf("%s has %d letters\n", copy, (int)strlen(copy));
free(copy);`,
      hint: 'The `\'\\0\'` at the end needs a place too: `strlen(city) + 1`.',
      shows: 'Skopje has 6 letters',
      again: { swap: [['"Skopje"', '"A much longer name"']], shows: 'A much longer name has 18 letters' },
    }),
    inMain('easy', 'Use strdup', {
      prompt: 'Make a copy of `word` with `strdup`, change its **last** letter to `!`, and show both texts, first `word`, with a space between them.',
      headers: M,
      given: 'char word[] = "stop?";',
      add: c`char *copy = strdup(word);
if (copy == NULL) {
    return 1;
}
copy[strlen(copy) - 1] = '!';
printf("%s %s\n", word, copy);
free(copy);`,
      hint: 'The last letter has the index `strlen(copy) - 1`. The copy comes from memory that you must give back.',
      shows: 'stop? stop!',
      again: { swap: [['"stop?"', '"go."']], shows: 'go. go!' },
      tests: [['Uses strdup', uses('strdup')]],
    }),
    inMain('easy', 'Forgotten copy', {
      prompt: 'Two copies are made, but only one is given back. Repair the program.',
      headers: M,
      starter: c`char *a = strdup("salt"), *b = strdup("pepper");
if (a == NULL || b == NULL) {
    free(a);
    free(b);
    return 1;
}
printf("%s and %s\n", a, b);
free(a);`,
      answer: c`char *a = strdup("salt"), *b = strdup("pepper");
if (a == NULL || b == NULL) {
    free(a);
    free(b);
    return 1;
}
printf("%s and %s\n", a, b);
free(a);
free(b);`,
      hint: '`strdup` contains a `malloc`, even if you don\'t see it.',
      shows: 'salt and pepper',
      again: { swap: [['"pepper"', '"sugar"']], shows: 'salt and sugar' },
    }),
    fnTask('medium', 'Your own copy', {
      prompt: 'Write a function `copy_text` that does the same as `strdup`, without using it: it returns a copy of a text in new memory, or `NULL`.',
      headers: M,
      write: c`char *copy_text(const char text[]) {
    char *copy = malloc(strlen(text) + 1);
    if (copy != NULL) {
        strcpy(copy, text);
    }
    return copy;
}`,
      main: c`char *t = copy_text("milk");
if (t == NULL) {
    return 1;
}
printf("%s\n", t);
free(t);`,
      hint: 'Ask for `strlen(text) + 1` bytes, and copy with `strcpy` if the address isn\'t `NULL`.',
      shows: 'milk',
      tests: [text('copy_text("")', ''), text('copy_text("a b c")', 'a b c'), ['Doesn\'t use strdup', '{"avoids":"strdup"}']],
    }),
    fnTask('medium', 'Two in one', {
      prompt: 'Write a function `join_texts` that returns both texts with a character between them, in new memory, or `NULL`.',
      headers: M,
      write: c`char *join_texts(const char a[], const char b[], char between) {
    int size = strlen(a) + strlen(b) + 2;
    char *result = malloc(size);
    if (result != NULL) {
        snprintf(result, size, "%s%c%s", a, between, b);
    }
    return result;
}`,
      main: c`char *t = join_texts("salt", "pepper", '&');
if (t == NULL) {
    return 1;
}
printf("%s\n", t);
free(t);`,
      hint: 'Room for both, for the character between them, and for the end: `strlen(a) + strlen(b) + 2`. Then `snprintf(result, size, "%s%c%s", …)`.',
      shows: 'salt&pepper',
      tests: [text('join_texts("", "", \'-\')', '-'), text('join_texts("a", "bc", \' \')', 'a bc')],
    }),
    fnTask('medium', 'Shout it', {
      prompt: 'Write a function `upper` that returns a copy of a text in capitals, or `NULL`. The original stays as it is.',
      headers: ['stdlib.h', 'string.h', 'ctype.h'],
      write: c`char *upper(const char text[]) {
    char *copy = strdup(text);
    if (copy == NULL) {
        return NULL;
    }
    for (int i = 0; copy[i] != '\0'; i++) {
        copy[i] = toupper(copy[i]);
    }
    return copy;
}`,
      main: c`char word[] = "hey you";
char *loud = upper(word);
if (loud == NULL) {
    return 1;
}
printf("%s %s\n", word, loud);
free(loud);`,
      hint: 'Make a copy first, with `strdup`. Then change the copy, letter by letter, with `toupper`.',
      shows: 'hey you HEY YOU',
      tests: [text('upper("a1!")', 'A1!'), text('upper("")', '')],
    }),
    fnTask('hard', 'The part in the middle', {
      prompt: 'Write a function `part` that returns `length` characters of a text from the index `start` on, in new memory, or `NULL`. If the text ends earlier, the part is shorter. `start` is never behind the end of the text.',
      headers: M,
      write: c`char *part(const char text[], int start, int length) {
    int left = strlen(text) - start;
    if (length > left) {
        length = left;
    }
    char *result = malloc(length + 1);
    if (result == NULL) {
        return NULL;
    }
    for (int i = 0; i < length; i++) {
        result[i] = text[start + i];
    }
    result[length] = '\0';
    return result;
}`,
      main: c`char *p = part("raindrop", 4, 3);
if (p == NULL) {
    return 1;
}
printf("%s\n", p);
free(p);`,
      hint: 'First make `length` smaller if there aren\'t that many characters left. When you copy one by one, you have to write the `\'\\0\'` yourself.',
      shows: 'dro',
      tests: [text('part("raindrop", 4, 99)', 'drop'), text('part("abc", 0, 2)', 'ab'), text('part("abc", 3, 2)', '')],
    }),
    fnTask('hard', 'Without this letter', {
      prompt: 'Write a function `without` that returns a copy of a text without a certain character. The memory should have exactly the size that the new text needs, so count first. Return `NULL` if there is no memory.',
      headers: M,
      write: c`char *without(const char text[], char unwanted) {
    int count = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] != unwanted) {
            count++;
        }
    }
    char *result = malloc(count + 1);
    if (result == NULL) {
        return NULL;
    }
    int next = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] != unwanted) {
            result[next] = text[i];
            next++;
        }
    }
    result[next] = '\0';
    return result;
}`,
      main: c`char *t = without("banana", 'a');
if (t == NULL) {
    return 1;
}
printf("%s\n", t);
free(t);`,
      hint: 'Count the characters that stay, ask for one more, and copy them with an index of its own. Don\'t forget the end.',
      shows: 'bnn',
      tests: [text('without("aaa", \'a\')', ''), text('without("1,000,000", \',\')', '1000000')],
    }),
    fnTask('expert', 'All words, one text', {
      prompt: 'Write a function `join_all` that puts `count` words into one new text, with a comma and a space between them. For no words at all, it is the empty text. Return `NULL` if there is no memory.',
      headers: M,
      write: c`char *join_all(const char *words[], int count) {
    int size = 1;
    for (int i = 0; i < count; i++) {
        size += strlen(words[i]) + (i > 0 ? 2 : 0);
    }
    char *result = malloc(size);
    if (result == NULL) {
        return NULL;
    }
    result[0] = '\0';
    for (int i = 0; i < count; i++) {
        if (i > 0) {
            strcat(result, ", ");
        }
        strcat(result, words[i]);
    }
    return result;
}`,
      main: c`const char *words[] = {"tea", "milk", "sugar"};
char *list = join_all(words, 3);
if (list == NULL) {
    return 1;
}
printf("%s\n", list);
free(list);`,
      hint: 'Add up all lengths first, with 2 more for each comma and space, and 1 for the end. `strcat` needs a text to begin with, so start with `result[0] = \'\\0\';`.',
      shows: 'tea, milk, sugar',
      tests: [text('join_all((const char *[]){"one"}, 1)', 'one'), text('join_all((const char *[]){"one"}, 0)', '')],
    }),
    fnTask('expert', 'Replace a word', {
      prompt: 'Write a function `replaced` that returns a copy of a text in which **every** `from` is replaced by `to`, or `NULL`. `from` is never empty, but `to` can be longer, shorter or empty. `strstr(text, from)` finds the next place, or returns `NULL`.',
      headers: M,
      write: c`char *replaced(const char text[], const char from[], const char to[]) {
    int count = 0;
    for (const char *p = strstr(text, from); p != NULL; p = strstr(p + strlen(from), from)) {
        count++;
    }
    int size = strlen(text) + count * ((int)strlen(to) - (int)strlen(from)) + 1;
    char *result = malloc(size);
    if (result == NULL) {
        return NULL;
    }
    int next = 0;
    const char *p = text;
    while (*p != '\0') {
        if (strncmp(p, from, strlen(from)) == 0) {
            strcpy(result + next, to);
            next += strlen(to);
            p += strlen(from);
        } else {
            result[next] = *p;
            next++;
            p++;
        }
    }
    result[next] = '\0';
    return result;
}`,
      main: c`char *t = replaced("red car, red bus", "red", "green");
if (t == NULL) {
    return 1;
}
printf("%s\n", t);
free(t);`,
      hint: 'Count how often `from` is in the text. Each time, the length changes by `strlen(to) - strlen(from)`. Then go through the text: at a `from`, write `to`, otherwise copy one character.',
      shows: 'green car, green bus',
      tests: [text('replaced("aaaa", "aa", "b")', 'bb'), text('replaced("a-b-c", "-", "")', 'abc'), text('replaced("hello", "x", "y")', 'hello')],
    }),
  ],
  questions: [
    mc('How many bytes does a copy of the text `t` need?', ['strlen(t) + 1', 'strlen(t)', 'sizeof(t)', 'strlen(t) - 1'], 0,
      'One more for the `\'\\0\'`.', stops(c`char *copy = malloc(strlen("abc"));
strcpy(copy, "abc");
free(copy);`, 'heap')),
    mc('What does `strdup(t)` do?', ['It asks for memory and copies the text into it', 'It copies the address', 'It doubles the text', 'It frees the text'], 0,
      'So the copy must be freed.', stops(c`char *t = strdup("abc");
printf("%s\n", t);`, 'leak')),
    mc('`char *b = a;` with `a` a text. How many texts are there?', ['One, with two pointers to it', 'Two', 'None', 'It is an error'], 0,
      'A pointer is no copy.'),
    mc('You want to join `a`, a space and `b`. How much memory?', ['strlen(a) + strlen(b) + 2', 'strlen(a) + strlen(b)', 'strlen(a) + strlen(b) + 1', 'strlen(a + b)'], 0,
      'One for the space, and one for the end.'),
    mc('Why is `snprintf` safer than `strcpy`?', ['It knows the size, and never writes more', 'It is faster', 'It frees the memory', 'It needs no memory'], 0,
      'If you give it the right size.'),
    mc('What does `strcat(result, "x")` need?', ['A text in result that already has its end', 'An empty result', 'A number', 'NULL in result'], 0,
      'It looks for the `\'\\0\'` first.', stops(c`char *t = malloc(10);
if (t == NULL) return 1;
strcat(t, "x");
free(t);`, 'empty')),
    mc('You copy letter by letter in a loop. What is easily forgotten?', ['The \'\\0\' at the end', 'The first letter', 'The header', 'The capital letters'], 0,
      'Without it, nobody knows where the text ends.'),
    mc('What is a buffer overflow?', ['Writing more than fits, into memory that isn\'t yours', 'A text that is too short', 'Too many variables', 'A NULL pointer'], 0,
      'The most famous security hole of all.'),
    qShort('How many bytes does the text "tea" need, with its end?', '4', 'Three letters and the `\'\\0\'`.', run(c`printf("%d\n", (int)sizeof("tea"));`, '4')),
  ],
})
