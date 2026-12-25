// Pointers side quest (medium): The command reader. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, isTrue, makeProject, mc, programWith, snippet } from '../_builders.mjs'

const H = ['ctype.h', 'string.h']
const HB = ['ctype.h', 'stdbool.h', 'stdlib.h', 'string.h']
const skip = c`char *skip_spaces(char *p) {
    while (isspace(*p)) {
        p++;
    }
    return p;
}`
const end = c`char *end_of_word(char *p) {
    while (*p != '\0' && !isspace(*p)) {
        p++;
    }
    return p;
}`
const split = c`int split(char *line, char *words[], int most) {
    int count = 0;
    char *p = skip_spaces(line);
    while (*p != '\0' && count < most) {
        words[count] = p;
        count++;
        p = end_of_word(p);
        if (*p != '\0') {
            *p = '\0';
            p++;
        }
        p = skip_spaces(p);
    }
    return count;
}`
const option = c`const char *option(char *words[], int count, const char *name) {
    for (int i = 0; i + 1 < count; i++) {
        if (strcmp(words[i], name) == 0) {
            return words[i + 1];
        }
    }
    return NULL;
}`
const toNumber = c`bool to_number(const char *text, int *number) {
    char *end = NULL;
    long value = strtol(text, &end, 10);
    if (end == text || *end != '\0') {
        return false;
    }
    *number = value;
    return true;
}`
const words = (line, check) => `({ char l[] = ${JSON.stringify(line)}; char *w[4] = {NULL}; int n = split(l, w, 4); ${check}; })`

export default makeProject('medium', {
  id: 'proj_command_reader',
  title: 'The command reader',
  paragraphs: [
    'In a terminal you type commands such as `copy holiday.jpg backup`. The program first has to take the line apart: the command is `copy`, and the other words tell it what to work with. You will build that part.',
    'You won\'t copy a single letter. The line is already in memory. You put an end mark behind each word, and keep a list of pointers to where the words **begin**:',
    '```text\nbefore:  c o p y _ a . t x t _ b\nafter:   c o p y 0 a . t x t 0 b\n         ^         ^           ^\n      words[0]  words[1]    words[2]\n```',
    'Two small helpers do the walking. One skips spaces, and the other goes to the end of a word. Both take a pointer and return a new one.',
    'Real C programs get their words in exactly this way: `int main(int argc, char *argv[])` has the number of words, and a list of pointers to them.',
    'At the end, your program understands commands such as `box -w 4 -h 2`, where `-w` and `-h` are options that have a value behind them.',
  ],
  sandboxCode: programWith(H, c`char line[] = "copy a.txt b";
char *words[3] = {line, NULL, NULL};

char *space = strchr(line, ' ');
*space = '\0';
words[1] = space + 1;

printf("%s\n", words[0]);
printf("%s\n", words[1]);`),
  sandboxSnippets: [
    snippet('One line, many texts', programWith(H, c`char line[] = "one two";
line[3] = '\0';
printf("%s\n", line);
printf("%s\n", line + 4);`)),
    snippet('strtol', programWith(['stdlib.h'], c`// strtol reads a number, and says where it stopped
const char *text = "42cm";
char *end = NULL;
int number = strtol(text, &end, 10);
printf("%d, then \"%s\"\n", number, end);`)),
  ],
  challenges: [
    fnTask('easy', 'Two helpers', {
      prompt: '`skip_spaces` is ready. Write `end_of_word`, which walks on until there is a space or the end mark, and returns a pointer to that place.',
      headers: H,
      above: skip,
      write: end,
      main: c`char line[] = "  hello you";
char *start = skip_spaces(line);
char *end = end_of_word(start);
printf("%d letters\n", (int)(end - start));`,
      hint: 'Go on while `*p != \'\\0\' && !isspace(*p)`.',
      shows: '5 letters',
      tests: [
        ['At the last word, it finds the end mark', isTrue('({ char t[] = "ab"; end_of_word(t) == t + 2; })')],
        ['On a space, it stays where it is', isTrue('({ char t[] = " ab"; end_of_word(t) == t; })')],
      ],
    }),
    fnTask('medium', 'Take the line apart', {
      prompt: 'Write a function `split`. It puts an end mark behind each word of the line, and a pointer to each word into the list `words`. It returns the number of words, and stops when there are `most` of them. Use both helpers.',
      headers: H,
      above: `${skip}\n\n${end}`,
      write: split,
      main: c`char line[] = "copy  holiday.jpg backup";
char *words[10] = {NULL};
int count = split(line, words, 10);
for (int i = 0; i < count; i++) {
    printf("%d: %s\n", i, words[i]);
}`,
      hint: 'Skip the spaces. As long as you aren\'t at the end mark: keep the pointer in the list, go to the end of the word, put an end mark there (if there isn\'t one already) and go one place further. Then skip the spaces again.',
      shows: '0: copy\n1: holiday.jpg\n2: backup',
      tests: [
        ['An empty line has 0 words', isTrue(words('   ', 'n == 0'))],
        ['Spaces around the words do no harm', isTrue(words(' a  b ', 'n == 2 && strcmp(w[0], "a") == 0 && strcmp(w[1], "b") == 0'))],
        ['It stops at the largest number', isTrue(words('a b c d e f', 'n == 4 && strcmp(w[3], "d") == 0'))],
        ['The words are in the line itself', isTrue(words('ab cd', 'n == 2 && w[0] == l && w[1] == l + 3'))],
      ],
    }),
    fnTask('medium', 'Find an option', {
      prompt: 'Write a function `option` that looks for a name such as `-w` in the list of words, and returns the word **behind** it. If the name isn\'t there, or nothing comes after it, it returns `NULL`.',
      headers: H,
      write: option,
      main: c`char *words[5] = {"box", "-w", "4", "-h", "2"};
const char *width = option(words, 5, "-w");
const char *depth = option(words, 5, "-d");
printf("%s\n", width == NULL ? "no width" : width);
printf("%s\n", depth == NULL ? "no depth" : depth);`,
      hint: 'Compare with `strcmp`. Let the loop run while `i + 1 < count`, so there is always a word behind.',
      shows: '4\nno depth',
      tests: [
        ['A name at the very end has no value', isTrue('({ char *w[2] = {"a", "-x"}; option(w, 2, "-x") == NULL; })')],
        ['With no words, it returns NULL', isTrue('({ char *w[1] = {NULL}; option(w, 0, "-x") == NULL; })')],
      ],
    }),
    fnTask('hard', 'Is it a number?', {
      prompt: 'Write a function `to_number` that turns a whole word into a number. It returns `true` if that worked. For `12cm`, `abc` or an empty text, it returns `false` and leaves the caller\'s variable alone. Use `strtol(text, &end, 10)`: it reads a number and makes `end` point at the place where it stopped.',
      headers: ['stdbool.h', 'stdlib.h'],
      write: toNumber,
      main: c`int number = 0;
printf("%d\n", to_number("250", &number));
printf("%d\n", number);
printf("%d\n", to_number("12cm", &number));`,
      hint: 'Make a `char *end = NULL;`. After the call, it is wrong if `end == text` (nothing was read) or `*end != \'\\0\'` (something is left over).',
      shows: '1\n250\n0',
      tests: [
        ['to_number("-7", &n) works', isTrue('({ int n = 0; to_number("-7", &n) && n == -7; })')],
        ['to_number("", &n) is false', isTrue('({ int n = 5; !to_number("", &n) && n == 5; })')],
        ['to_number("12cm", &n) leaves n alone', isTrue('({ int n = 5; !to_number("12cm", &n) && n == 5; })')],
        ['to_number("0", &n) is true', isTrue('({ int n = 5; to_number("0", &n) && n == 0; })')],
      ],
    }),
    fnTask('hard', 'Draw a box', {
      prompt: 'Now put it together. Read one line, such as `box -w 4 -h 2`, and draw a box of `#` with that width and height. When an option is missing or isn\'t a number, use 3. All functions are ready.',
      headers: HB,
      starter: fnProgram([skip, end, split, option, toNumber].join('\n\n'), c`char line[200] = "";
char *words[20] = {NULL};
int width = 3, height = 3;
fgets(line, 200, stdin);
int count = split(line, words, 20);
// Find the options, then draw the box`, HB),
      answer: fnProgram([skip, end, split, option, toNumber].join('\n\n'), c`char line[200] = "";
char *words[20] = {NULL};
int width = 3, height = 3;
fgets(line, 200, stdin);
int count = split(line, words, 20);
const char *w = option(words, count, "-w");
const char *h = option(words, count, "-h");
if (w != NULL) {
    to_number(w, &width);
}
if (h != NULL) {
    to_number(h, &height);
}
for (int row = 0; row < height; row++) {
    for (int i = 0; i < width; i++) {
        printf("#");
    }
    printf("\n");
}`, HB),
      hint: 'Get each option with `option`. If it isn\'t `NULL`, call `to_number(w, &width)`. If that fails, `width` keeps its 3, so you don\'t need to do anything else.',
      input: 'box -w 4 -h 2\n',
      shows: '####\n####',
      again: [{ input: 'box -h 1\n', shows: '###' }, { input: 'box -w big -h 2\n', shows: '###\n###' }],
    }),
    fnTask('expert', 'Several commands', {
      prompt: 'Read lines until the input ends. `add 3 4 5` shows the sum of all its numbers, and words that aren\'t numbers are skipped. `echo a b` shows its words again, with one space between them. For any other command show `Unknown: ` and its name. Do nothing for an empty line, and stop at `quit`.',
      headers: HB,
      starter: fnProgram([skip, end, split, toNumber].join('\n\n'), c`char line[200] = "";
char *words[20] = {NULL};
while (fgets(line, 200, stdin) != NULL) {
    int count = split(line, words, 20);
    // Do what words[0] says
}`, HB),
      answer: fnProgram([skip, end, split, toNumber].join('\n\n'), c`char line[200] = "";
char *words[20] = {NULL};
while (fgets(line, 200, stdin) != NULL) {
    int count = split(line, words, 20);
    if (count == 0) {
        continue;
    }
    if (strcmp(words[0], "quit") == 0) {
        break;
    }
    if (strcmp(words[0], "add") == 0) {
        int sum = 0, number = 0;
        for (int i = 1; i < count; i++) {
            if (to_number(words[i], &number)) {
                sum += number;
            }
        }
        printf("%d\n", sum);
    } else if (strcmp(words[0], "echo") == 0) {
        for (int i = 1; i < count; i++) {
            printf("%s%s", i > 1 ? " " : "", words[i]);
        }
        printf("\n");
    } else {
        printf("Unknown: %s\n", words[0]);
    }
}`, HB),
      hint: 'First check `count == 0`: then there is no `words[0]`, so `continue`. Compare `words[0]` with `strcmp`. The numbers start at `words[1]`.',
      input: 'add 3 4 5\necho  hello   you\n\nfly\nquit\nadd 1\n',
      shows: '12\nhello you\nUnknown: fly',
      again: { input: 'add\nadd 1 x 2\necho one\n', shows: '0\n3\none' },
    }),
  ],
  questions: [
    mc('Why does `split` put end marks into the line?', ['So each word ends where it should', 'To make the line shorter', 'To count the words', 'To delete the spaces'], 0,
      'With `%s`, C would otherwise go on to the end of the line.', fnGives('one', '// One line, two texts', c`char line[] = "one two";
line[3] = '\0';
printf("%s\n", line);`)),
    mc('What is in the list `words`?', ['Addresses of places in the line', 'Copies of the words', 'The lengths of the words', 'The first letters'], 0,
      'No letter is copied.'),
    mc('What happens to the words if you read the next line into the same array?', ['They change, because they point into it', 'Nothing', 'They become NULL', 'They move'], 0,
      'So use them before you read the next line.'),
    mc('Why does `option` stop at `i + 1 < count`?', ['There must be a word behind the name', 'The first word is the command', 'To save time', 'Because of the end mark'], 0,
      'Otherwise it would look outside the list.'),
    mc('After `strtol("12cm", &end, 10)`, what does `end` point at?', ['cm', '12', '2cm', 'NULL'], 0,
      'At the first character that isn\'t part of the number.', { code: programWith(['stdlib.h'], c`char *end = NULL;
int n = strtol("12cm", &end, 10);
printf("%s %d\n", end, n);`), output: 'cm 12' }),
    mc('In `int main(int argc, char *argv[])`, what is `argv`?', ['A list of pointers to the words of the command', 'One long text', 'The number of words', 'The name of the program'], 0,
      'And `argc` is how many there are.'),
  ],
})
