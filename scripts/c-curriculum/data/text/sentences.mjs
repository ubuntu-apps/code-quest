// Text: Taking sentences apart. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, changes, example, fnExample, fnGives, fnProgram, fnTask, inMain, makeTopic, mc, program, qShort, snippet } from '../_builders.mjs'

const T = ['ctype.h']
const countWords = c`int count_words(const char text[]) {
    int count = 0;
    bool inside = false;
    for (int i = 0; text[i] != '\0'; i++) {
        if (isspace(text[i])) {
            inside = false;
        } else if (!inside) {
            inside = true;
            count++;
        }
    }
    return count;
}`

export default makeTopic({
  id: 'sentences',
  title: 'Taking sentences apart',
  paragraphs: [
    'A sentence, a line from a table, a web address: all of them are texts made of parts. To get at the parts, go through the text and remember where you are.',
    '**Counting words.** Counting the spaces isn\'t enough: there can be two in a row. Remember in a flag whether you are inside a word. A new word begins when a letter comes and you weren\'t inside one yet.',
    fnExample(countWords, c`printf("%d\n", count_words("  two   words "));`, ['ctype.h', 'stdbool.h']),
    '**Cutting out a part.** Copy the characters from where the part starts to where it ends into a second array, and close it with an end mark. The part goes from `start` up to, but not including, `end`.',
    example(c`char date[] = "2026-12-23";
char month[10] = "";
int next = 0;
for (int i = 5; i < 7; i++) {
    month[next] = date[i];
    next++;
}
month[next] = '\0';
printf("%s\n", month);`),
    '**Splitting at a sign.** Lines such as `Ada,36,London` are used everywhere to store tables. Collect characters until a comma comes. Then the part is complete: use it, and start again with an empty one. Don\'t forget the last part. No comma comes after it, but the end mark does.',
    'In a loop that goes up to **and including** the end mark, you can treat both in the same way: "is this a comma or the end?".',
  ],
  sandboxCode: program(c`char line[] = "Ada,36,London";
char part[30] = "";
int next = 0;
for (int i = 0; ; i++) {
    if (line[i] == ',' || line[i] == '\0') {
        part[next] = '\0';
        printf("[%s]\n", part);
        next = 0;
        if (line[i] == '\0') {
            break;
        }
    } else {
        part[next] = line[i];
        next++;
    }
}`),
  sandboxSnippets: [
    snippet('Initials', fnProgram('// The first letter of each word', c`char name[] = "Grace Brewster Hopper";
for (int i = 0; name[i] != '\0'; i++) {
    if (name[i] != ' ' && (i == 0 || name[i - 1] == ' ')) {
        printf("%c.", name[i]);
    }
}
printf("\n");`)),
    snippet('Before and after', program(c`char setting[] = "color=blue";
int at = 0;
while (setting[at] != '\0' && setting[at] != '=') {
    at++;
}
for (int i = 0; i < at; i++) {
    printf("%c", setting[i]);
}
printf(" is ");
for (int i = at + 1; setting[i] != '\0'; i++) {
    printf("%c", setting[i]);
}
printf("\n");`)),
    snippet('With sscanf', program(c`char line[] = "Ada 36 London";
char name[20] = "", town[20] = "";
int age = 0;
if (sscanf(line, "%19s %d %19s", name, &age, town) == 3) {
    printf("%s lives in %s\n", name, town);
}`)),
    snippet('Lengths of words', fnProgram('// One number for each word', c`char text[] = "how long are these";
int length = 0;
for (int i = 0; text[i] != '\0'; i++) {
    if (text[i] == ' ') {
        printf("%d ", length);
        length = 0;
    } else {
        length++;
    }
}
printf("%d\n", length);`)),
  ],
  readMore: CPPREF('string/byte', 'cppreference: functions for characters and text'),
  challenges: [
    inMain('easy', 'The user name', {
      prompt: 'Show the part of the address before the `@`.',
      given: c`char address[] = "mia.berg@example.org";`,
      add: c`for (int i = 0; address[i] != '\0' && address[i] != '@'; i++) {
    printf("%c", address[i]);
}
printf("\n");`,
      hint: 'Show one character after the other, until `\'@\'` comes.',
      shows: 'mia.berg',
      again: { swap: [['"mia.berg@example.org"', '"tom@home"']], shows: 'tom' },
    }),
    inMain('easy', 'Words on their own lines', {
      prompt: 'Show the sentence with each word on its own line. There is exactly one space between two words.',
      given: c`char text[] = "one step at a time";`,
      add: c`for (int i = 0; text[i] != '\0'; i++) {
    if (text[i] == ' ') {
        printf("\n");
    } else {
        printf("%c", text[i]);
    }
}
printf("\n");`,
      hint: 'Show a `\\n` in place of each space.',
      shows: 'one\nstep\nat\na\ntime',
      again: { swap: [['"one step at a time"', '"so be it"']], shows: 'so\nbe\nit' },
    }),
    inMain('easy', 'The year', {
      prompt: 'Copy the year, the first 4 characters of the date, into `year`, and show it. Don\'t forget the end mark.',
      starter: c`char date[] = "1969-07-20";
char year[5] = "????";

printf("%s\n", year);`,
      answer: c`char date[] = "1969-07-20";
char year[5] = "????";
for (int i = 0; i < 4; i++) {
    year[i] = date[i];
}
year[4] = '\0';
printf("%s\n", year);`,
      hint: 'Copy the indexes 0 to 3 in a loop, and put `\'\\0\'` at index 4.',
      shows: '1969',
      again: { swap: [['"1969-07-20"', '"2026-12-23"']], shows: '2026' },
    }),
    fnTask('medium', 'Count the words', {
      prompt: 'Write a function `count_words` that counts the words in a text. There may be several spaces in a row, also at the start and the end.',
      headers: ['ctype.h', 'stdbool.h'],
      write: countWords,
      main: c`printf("%d\n", count_words("  hello   big world "));`,
      hint: 'Keep a flag `inside`. A space sets it to `false`. Another character begins a new word if the flag is `false`.',
      shows: '3',
      calls: [['count_words("")', 0], ['count_words("   ")', 0], ['count_words("one")', 1], ['count_words("a b c d")', 4]],
    }),
    fnTask('medium', 'Initials', {
      prompt: 'Write a function `initials` that puts the first letter of each word into `result`, as capitals: `ada king lovelace` gives `AKL`.',
      headers: T,
      write: c`void initials(const char name[], char result[]) {
    int next = 0;
    for (int i = 0; name[i] != '\0'; i++) {
        if (name[i] != ' ' && (i == 0 || name[i - 1] == ' ')) {
            result[next] = toupper(name[i]);
            next++;
        }
    }
    result[next] = '\0';
}`,
      main: c`char result[20] = "";
initials("ada king lovelace", result);
printf("%s\n", result);`,
      hint: 'A letter begins a word when `i` is 0 or when there is a space before it.',
      shows: 'AKL',
      tests: [changes('', 'initials("World Wide Web", t)', 'WWW'), changes('', 'initials("x", t)', 'X'), changes('', 'initials("  a  b", t)', 'AB')],
    }),
    fnTask('medium', 'Cut out a part', {
      prompt: 'Write a function `part` that copies the characters from index `start` up to, but not including, index `end` into `result`: `part("notebook", 4, 8, result)` gives `book`.',
      write: c`void part(const char text[], int start, int end, char result[]) {
    int next = 0;
    for (int i = start; i < end; i++) {
        result[next] = text[i];
        next++;
    }
    result[next] = '\0';
}`,
      main: c`char result[20] = "";
part("notebook", 4, 8, result);
printf("%s\n", result);`,
      hint: '`i` goes from `start` to `end`, and `next` starts at 0.',
      shows: 'book',
      tests: [changes('', 'part("notebook", 0, 4, t)', 'note'), changes('', 'part("notebook", 3, 3, t)', '')],
    }),
    fnTask('hard', 'The longest word', {
      prompt: 'Write a function `longest_word` that puts the longest word of a text into `result`. When two are equally long, the first one counts. Between two words there is at least one space.',
      write: c`void longest_word(const char text[], char result[]) {
    int best_start = 0, best_length = 0, start = 0;
    for (int i = 0; ; i++) {
        if (text[i] == ' ' || text[i] == '\0') {
            if (i - start > best_length) {
                best_length = i - start;
                best_start = start;
            }
            start = i + 1;
        }
        if (text[i] == '\0') {
            break;
        }
    }
    for (int i = 0; i < best_length; i++) {
        result[i] = text[best_start + i];
    }
    result[best_length] = '\0';
}`,
      main: c`char result[50] = "";
longest_word("the quick brown fox jumped", result);
printf("%s\n", result);`,
      hint: 'Remember where the current word started. At a space or at the end mark, it is `i - start` letters long. Keep the start and length of the longest one, and copy it at the end.',
      shows: 'jumped',
      tests: [changes('', 'longest_word("ab cd", t)', 'ab'), changes('', 'longest_word("one", t)', 'one'), changes('', 'longest_word("a  bcd ", t)', 'bcd'), changes('', 'longest_word("", t)', '')],
    }),
    inMain('hard', 'Sum of a line', {
      prompt: 'The line has whole numbers with commas between them. Show their sum. All are 0 or higher.',
      given: c`char line[] = "12,5,30,3";`,
      add: c`int total = 0, number = 0;
for (int i = 0; line[i] != '\0'; i++) {
    if (line[i] == ',') {
        total += number;
        number = 0;
    } else {
        number = number * 10 + (line[i] - '0');
    }
}
total += number;
printf("%d\n", total);`,
      hint: 'Build the current number digit by digit. At a comma, add it to the total and start again with 0. After the loop, the last one is still missing.',
      shows: '50',
      again: [{ swap: [['"12,5,30,3"', '"7"']], shows: '7' }, { swap: [['"12,5,30,3"', '"100,200,0,1"']], shows: '301' }],
    }),
    fnTask('expert', 'One column', {
      prompt: 'Write a function `column` that takes a line with commas, a number and an array `result`. It puts the part with that number (starting at 0) into `result`: column 2 of `Ada,36,London` is `London`. If there is no such column, `result` becomes empty.',
      write: c`void column(const char line[], int wanted, char result[]) {
    int at = 0, next = 0;
    for (int i = 0; line[i] != '\0'; i++) {
        if (line[i] == ',') {
            at++;
        } else if (at == wanted) {
            result[next] = line[i];
            next++;
        }
    }
    result[next] = '\0';
}`,
      main: c`char result[30] = "old";
column("Ada,36,London", 2, result);
printf("%s\n", result);`,
      hint: 'Count the commas to know in which column you are. Only copy characters while that is the wanted one.',
      shows: 'London',
      tests: [changes('', 'column("Ada,36,London", 0, t)', 'Ada'), changes('', 'column("a,,c", 1, t)', ''), changes('', 'column("a,b", 5, t)', ''), changes('', 'column("a,b,c", 1, t)', 'b')],
    }),
    fnTask('expert', 'Words the other way round', {
      prompt: 'Write a function `reverse_words` that turns the **order** of the words round, but not the words themselves: `you can do it` becomes `it do can you`. There is one space between two words. A ready function `reverse` turns a part of a text round, from index `first` to index `last`.',
      headers: ['string.h'],
      above: c`void reverse(char text[], int first, int last) {
    while (first < last) {
        char kept = text[first];
        text[first] = text[last];
        text[last] = kept;
        first++;
        last--;
    }
}`,
      write: c`void reverse_words(char text[]) {
    int length = strlen(text);
    reverse(text, 0, length - 1);
    int start = 0;
    for (int i = 0; i <= length; i++) {
        if (text[i] == ' ' || text[i] == '\0') {
            reverse(text, start, i - 1);
            start = i + 1;
        }
    }
}`,
      main: c`char text[] = "you can do it";
reverse_words(text);
printf("%s\n", text);`,
      hint: 'There is a beautiful trick: turn the whole text round. Then the words are in the right order, but each one is backwards. So turn every word round once more.',
      shows: 'it do can you',
      tests: [changes('one', 'reverse_words(t)', 'one'), changes('ab cd', 'reverse_words(t)', 'cd ab'), changes('a b c', 'reverse_words(t)', 'c b a')],
    }),
  ],
  questions: [
    mc('Why isn\'t counting spaces enough to count words?', ['There may be several spaces in a row', 'Spaces have no code', 'Words may be too long', 'strlen doesn\'t count spaces'], 0,
      'There may also be some at the start or the end.'),
    mc('When does a new word begin?', ['A letter comes and you weren\'t inside a word', 'At every letter', 'At every space', 'At the end mark'], 0,
      'That is what the flag `inside` is for.'),
    mc('You split `a,b,c` at the commas. Which part is easily forgotten?', ['The last one', 'The first one', 'The middle one', 'None'], 0,
      'No comma comes after it, only the end mark.'),
    mc('A part goes from `start` up to, but not including, `end`. How long is it?', ['end - start', 'end - start + 1', 'end', 'end + start'], 0,
      'For example 4 to 8 is 4 characters.'),
    mc('What does this show?\n\n```\nchar t[] = "red-blue";\nint i = 0;\nwhile (t[i] != \'-\') {\n    i++;\n}\nprintf("%d\\n", i);\n```', ['3', '4', '-', '8'], 0,
      'The index of the first `-`.', fnGives('3', '', c`char t[] = "red-blue";
int i = 0;
while (t[i] != '-') {
    i++;
}
printf("%d\n", i);`)),
    mc('What could go wrong with that loop for the text `red`?', ['It runs past the end of the text', 'It never starts', 'It finds the d', 'Nothing'], 0,
      'So also check for the end mark: `t[i] != \'\\0\' && t[i] != \'-\'`.'),
    mc('How do you start again with an empty part?', ['Set the place to write to back to 0', 'Make a new array', 'Use strlen', 'Go back to i = 0'], 0,
      'The new part then overwrites the old one, and gets its own end mark.'),
    mc('Which is the easiest way to read `Ada 36` from a text?', ['sscanf(line, "%19s %d", name, &age)', 'atoi(line)', 'strcmp(line, "%s %d")', 'strcat(line, name)'], 0,
      '`sscanf` splits at spaces by itself.'),
    qShort('Into how many parts do you split `red,,blue` at the commas?', '3', 'The one in the middle is empty, but it counts.'),
  ],
})
