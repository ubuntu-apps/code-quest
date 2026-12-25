// Pointers: Pointers into a text. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, changes, exampleWith, fails, fnExample, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, programWith, qShort, snippet } from '../_builders.mjs'

const S = ['string.h']
const CT = ['ctype.h']
const length = c`int length(const char *text) {
    const char *p = text;
    while (*p != '\0') {
        p++;
    }
    return p - text;
}`
const skip = c`const char *skip_spaces(const char *text) {
    while (isspace(*text)) {
        text++;
    }
    return text;
}`

export default makeTopic({
  id: 'text_pointers',
  title: 'Pointers into a text',
  paragraphs: [
    'A text is an array of characters, so a pointer can point into it: a `char *`. When you show it with `%s`, C starts at that place and goes on to the end mark. So you can show the **rest** of a text without copying anything:',
    exampleWith(S, c`char file[] = "holiday.jpg";
char *dot = strchr(file, '.');
if (dot != NULL) {
    printf("%s\n", dot);
    printf("%s\n", dot + 1);
}`),
    '`strchr(text, \'.\')` looks for a **character**, and gives a pointer to the first one. `strrchr` gives the last one. `strstr(text, "day")` looks for a whole **text**. All three give `NULL` when there is nothing to find, so check that first.',
    'If you want the index, subtract the start: `int index = dot - file;`. And with `*dot = \'\\0\';` you cut the text off at that place.',
    'Many functions for text walk with a pointer. This is how `strlen` could look:',
    fnExample(length, c`printf("%d\n", length("elephant"));`),
    'There are two ways to make a text, and they are quite different:',
    '```c\nchar a[] = "hello";         // your own array\nconst char *b = "hello";    // points at a fixed text\n```',
    'You may change the characters in `a`. The text behind `b` belongs to the program and must **not** be changed. That is why you should always write `const` there: then C tells you at once when you try.',
    'On the other hand, `b` can point at another text at any time: `b = "goodbye";`. With an array, that is impossible.',
  ],
  sandboxCode: programWith(S, c`char email[] = "ann@school.org";
char *at = strchr(email, '@');

if (at == NULL) {
    printf("Not an email address\n");
} else {
    int index = at - email;
    printf("The @ has index %d\n", index);
    printf("Place: %s\n", at + 1);
    *at = '\0';
    printf("Name: %s\n", email);
}`),
  sandboxSnippets: [
    snippet('Shorter and shorter', programWith(S, c`const char *word = "house";
for (const char *p = word; *p != '\0'; p++) {
    printf("%s\n", p);
}`)),
    snippet('Find them all', programWith(S, c`const char *text = "banana split";
int count = 0;
for (const char *p = strstr(text, "an"); p != NULL; p = strstr(p + 1, "an")) {
    printf("%s\n", p);
    count++;
}
printf("%d times\n", count);`)),
    snippet('Another text', programWith(S, c`const char *mood = "tired";
printf("I am %s\n", mood);
mood = "awake";
printf("I am %s\n", mood);`)),
    snippet('A fixed text', programWith(S, c`// Shows an error: this text can't be changed.
const char *word = "cat";
word[0] = 'b';
printf("%s\n", word);`)),
  ],
  readMore: CPPREF('string/byte/strchr', 'cppreference: strchr'),
  challenges: [
    inMain('easy', 'The rest of the text', {
      prompt: 'Show the text without its first four characters. Don\'t copy anything: use `%s` and a pointer.',
      given: c`const char *text = "The elephant";`,
      add: c`printf("%s\n", text + 4);`,
      hint: '`text + 4` points at the fifth character.',
      shows: 'elephant',
      again: { swap: [['"The elephant"', '"One mouse"']], shows: 'mouse' },
    }),
    inMain('easy', 'After the colon', {
      prompt: 'Find the `:` in the text, and show everything after it. There is always one.',
      headers: S,
      given: c`const char *line = "Colour:green";`,
      add: c`const char *colon = strchr(line, ':');
printf("%s\n", colon + 1);`,
      hint: '`strchr(line, \':\')` points at the `:`. The rest starts one place later.',
      shows: 'green',
      again: { swap: [['Colour:green', 'Size:42']], shows: '42' },
    }),
    inMain('easy', 'Is it in there?', {
      prompt: 'Show `yes` if the text contains the word `sun`, and `no` otherwise.',
      headers: S,
      given: c`const char *text = "On sunday we rest";`,
      add: c`if (strstr(text, "sun") != NULL) {
    printf("yes\n");
} else {
    printf("no\n");
}`,
      hint: '`strstr(text, "sun")` gives `NULL` if the word isn\'t there.',
      shows: 'yes',
      again: { swap: [['sunday', 'monday']], shows: 'no' },
    }),
    fnTask('medium', 'Your own strlen', {
      prompt: 'Write a function `length` that returns the length of a text. Let a pointer walk to the end mark, and subtract the start. Don\'t use `strlen`.',
      write: length,
      main: c`printf("%d\n", length("giraffe"));`,
      hint: 'Start with `const char *p = text;`. While `*p != \'\\0\'`, move on. Then return `p - text`.',
      shows: '7',
      calls: [['length("")', 0], ['length("a b")', 3]],
      tests: [['Without strlen', JSON.stringify({ avoids: 'strlen' })]],
    }),
    inMain('medium', 'Cut it off', {
      prompt: 'Cut the text off at the first comma, by putting an end mark there. Without a comma, the text stays as it is. Then show it.',
      headers: S,
      given: c`char text[] = "Paris, France";`,
      add: c`char *comma = strchr(text, ',');
if (comma != NULL) {
    *comma = '\0';
}
printf("%s\n", text);`,
      hint: 'Find the comma with `strchr`. If it isn\'t `NULL`, write `*comma = \'\\0\';`.',
      shows: 'Paris',
      again: [{ swap: [['Paris, France', 'Rome']], shows: 'Rome' }, { swap: [['Paris, France', 'a,b,c']], shows: 'a' }],
    }),
    fnTask('medium', 'Skip the spaces', {
      prompt: 'Write a function `skip_spaces` that returns a pointer to the first character of a text that isn\'t a space.',
      headers: CT,
      write: skip,
      main: c`printf("[%s]\n", skip_spaces("   hello you"));`,
      hint: 'You may move the parameter itself: `while (isspace(*text)) { text++; }`. It is only a copy of the address.',
      shows: '[hello you]',
      tests: [
        ['skip_spaces("abc") gives the start', JSON.stringify({ expr: '({ const char *t = "abc"; skip_spaces(t) == t; })' })],
        ['skip_spaces("  ") gives the empty end', JSON.stringify({ expr: '({ const char *t = "  "; skip_spaces(t) == t + 2; })' })],
      ],
    }),
    fnTask('hard', 'The file type', {
      prompt: 'Write a function `file_type` that returns a pointer to what comes after the **last** dot: `jpg` for `my.photo.jpg`. Without a dot, it returns `"none"`.',
      headers: S,
      write: c`const char *file_type(const char *name) {
    const char *dot = strrchr(name, '.');
    if (dot == NULL) {
        return "none";
    }
    return dot + 1;
}`,
      main: c`printf("%s\n", file_type("my.photo.jpg"));
printf("%s\n", file_type("notes"));`,
      hint: '`strrchr` finds the last dot. Returning `"none"` is fine: a fixed text doesn\'t disappear when the function ends.',
      shows: 'jpg\nnone',
      calls: [['strcmp(file_type("a.b.c"), "c")', 0], ['strcmp(file_type("end."), "")', 0]],
    }),
    fnTask('hard', 'How many times?', {
      prompt: 'Write a function `count_text` that returns how often a short text is found in a longer one. After each find, go on right **behind** it, so `aa` is found twice in `aaaa`. The short text is never empty.',
      headers: S,
      write: c`int count_text(const char *text, const char *wanted) {
    int count = 0;
    const char *p = strstr(text, wanted);
    while (p != NULL) {
        count++;
        p = strstr(p + strlen(wanted), wanted);
    }
    return count;
}`,
      main: c`printf("%d\n", count_text("the cat and the dog", "the"));`,
      hint: 'Start with `p = strstr(text, wanted)`. While it isn\'t `NULL`, count, and look again from `p + strlen(wanted)`.',
      shows: '2',
      calls: [['count_text("aaaa", "aa")', 2], ['count_text("abc", "x")', 0], ['count_text("", "x")', 0], ['count_text("no no no", "no")', 3]],
    }),
    fnTask('expert', 'Without spaces around it', {
      prompt: 'Write a function `trim` that takes away all spaces at the beginning **and** at the end of a text, but not in the middle. It changes the text itself.',
      headers: ['ctype.h', 'string.h'],
      write: c`void trim(char *text) {
    char *start = text;
    while (isspace(*start)) {
        start++;
    }
    char *end = start + strlen(start);
    while (end > start && isspace(*(end - 1))) {
        end--;
    }
    *end = '\0';
    char *to = text;
    while (*start != '\0') {
        *to = *start;
        to++;
        start++;
    }
    *to = '\0';
}`,
      main: c`char text[] = "   two words  ";
trim(text);
printf("[%s]\n", text);`,
      hint: 'First move a pointer `start` over the spaces. Then find the end and go back while there is a space **before** it, and put an end mark there. At last, copy everything from `start` to the beginning.',
      shows: '[two words]',
      tests: [changes(' a ', 'trim(t)', 'a'), changes('   ', 'trim(t)', ''), changes('a b', 'trim(t)', 'a b')],
    }),
    fnTask('expert', 'Read a setting', {
      prompt: 'A line of settings looks like `name=value`. Write a function `split_setting` that cuts the line at the first `=`. The line then holds only the name, and the function returns a pointer to the value. Without an `=`, it changes nothing and returns `NULL`.',
      headers: S,
      write: c`char *split_setting(char *line) {
    char *equals = strchr(line, '=');
    if (equals == NULL) {
        return NULL;
    }
    *equals = '\0';
    return equals + 1;
}`,
      main: c`char line[100] = "";
while (scanf("%99s", line) == 1) {
    char *value = split_setting(line);
    if (value == NULL) {
        printf("%s has no value\n", line);
    } else {
        printf("%s is %s\n", line, value);
    }
}`,
      hint: 'Put an end mark where the `=` was. The value starts one place after it.',
      input: 'colour=red\nsize=12\nfast\n',
      shows: 'colour is red\nsize is 12\nfast has no value',
      again: { input: 'sum=1=1\nempty=\n', shows: 'sum is 1=1\nempty is' },
    }),
  ],
  questions: [
    mc('`const char *t = "sunflower";` What does `printf("%s\\n", t + 3);` show?', ['flower', 'sun', 'f', 'sunflower'], 0,
      'From the fourth character to the end.', gives('flower', c`const char *t = "sunflower";
printf("%s\n", t + 3);`)),
    mc('What does `strchr("cat", \'z\')` give?', ['NULL', '-1', '0 letters', 'An error'], 0,
      'There is no z in it.', { code: programWith(S, 'printf("%d\\n", strchr("cat", \'z\') == NULL);'), output: '1' }),
    mc('Which function finds the word `cat` in a text?', ['strstr', 'strchr', 'strcmp', 'strcat'], 0,
      '`strchr` finds only one character.'),
    mc('Which text may you change?', ['char a[] = "hi";', 'const char *a = "hi";', 'char *a = "hi";', 'All of them'], 0,
      'Only the array is your own copy. The others point at a fixed text.', fails('read-only', c`const char *a = "hi";
a[0] = 'H';`)),
    mc('Why should you write `const char *word = "cat";` and not only `char *`?', ['C then warns you when you try to change it', 'It is shorter', 'It makes a copy', 'Otherwise it has no end mark'], 0,
      'A fixed text must not be changed.'),
    mc('What happens after `*dot = \'\\0\';`, when `dot` points at the dot in `photo.jpg`?', ['The text is photo', 'The text is .jpg', 'The text is jpg', 'The text is empty'], 0,
      'It now ends where the dot was.', { code: programWith(S, c`char t[] = "photo.jpg";
char *dot = strchr(t, '.');
*dot = '\0';
printf("%s\n", t);`), output: 'photo' }),
    mc('`p` points at a character of `text`. How do you get its index?', ['p - text', 'text - p', '*p', 'strlen(p)'], 0,
      'The number of places from the start.', { code: programWith(S, c`const char *text = "abcd";
const char *p = strchr(text, 'c');
int index = p - text;
printf("%d\n", index);`), output: '2' }),
    mc('A function returns `"none"`. Why is that allowed, but returning its own `char t[10]` is not?', ['A fixed text stays, its own array disappears', '"none" is shorter', 'Arrays can\'t hold text', 'Both are allowed'], 0,
      'The function\'s own variables are gone when it ends.', fnGives('none', 'const char *answer(void) { return "none"; }', 'printf("%s\\n", answer());')),
    qShort('Which character does `*p` have when `p` has reached the end of a text? Write it in single quotes.', '\'\\0\'', 'The end mark.'),
  ],
})
