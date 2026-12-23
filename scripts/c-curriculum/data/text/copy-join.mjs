// Text: Copying and joining. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, changes, exampleWith, fails, fnGives, fnProgram, fnTask, inMain, makeTopic, matches, mc, programWith, qShort, snippet } from '../_builders.mjs'

const S = ['string.h']

export default makeTopic({
  id: 'copy_join',
  title: 'Copying and joining',
  paragraphs: [
    'You can\'t write `b = a;` or `a + b` with text. The header `<string.h>` has functions for that. The first one copies:',
    exampleWith(S, c`char name[20] = "Ada";
char copy[20] = "";
strcpy(copy, name);
name[0] = 'I';
printf("%s %s\n", name, copy);`),
    '`strcpy(to, from)` works like `to = from`: the array that changes comes first. You also use it to give a text a new value: `strcpy(name, "Grace");`.',
    '`strcat(text, more)` puts a text **behind** another one:',
    exampleWith(S, c`char path[50] = "home";
strcat(path, "/");
strcat(path, "ada");
printf("%s\n", path);`),
    'Now the great danger. These functions don\'t check whether there is room. If the text is too long, it is written over whatever comes after the array. CodeQuest stops the program for you in most cases, but other compilers don\'t. Before you copy, ask yourself: what is the longest text that could come? And count the end mark.',
    'A safer way is `snprintf`. It works like `printf`, but writes into an array. You give it the size, and it never writes more than that:',
    exampleWith([], c`char label[20] = "";
int number = 7;
snprintf(label, 20, "%s-%03d", "room", number);
printf("%s\n", label);`),
    'It joins texts and numbers in one go. If something is too long, the end is cut off, but nothing else is damaged. Use it when you build a text from several parts.',
  ],
  sandboxCode: programWith(S, c`char first[20] = "Grace";
char family[20] = "Hopper";
char full[50] = "";

strcpy(full, first);
strcat(full, " ");
strcat(full, family);
printf("%s\n", full);

snprintf(full, 50, "%s, %s", family, first);
printf("%s\n", full);`),
  sandboxSnippets: [
    snippet('A new value', programWith(S, c`char color[10] = "red";
printf("%s\n", color);
strcpy(color, "blue");
printf("%s\n", color);`)),
    snippet('Too long', programWith(S, c`// Shows an error: 9 places are needed, and there are 5.
char small[5] = "";
char animal[20] = "elephant";
strcpy(small, animal);
printf("%s\n", small);`)),
    snippet('Cut off', programWith(S, c`char small[5] = "";
char animal[20] = "elephant";
snprintf(small, 5, "%s", animal);
printf("%s\n", small);`)),
    snippet('Build it in a loop', programWith(S, c`char line[50] = "";
for (int i = 1; i <= 5; i++) {
    strcat(line, "=-");
}
printf("%s\n", line);`)),
  ],
  readMore: CPPREF('string/byte/strcpy', 'cppreference: strcpy'),
  challenges: [
    inMain('easy', 'A copy', {
      prompt: 'Copy `original` into `copy`. The program then changes the original, but the copy must stay the same.',
      headers: S,
      starter: c`char original[20] = "sunny";
char copy[20] = "";

original[0] = 'f';
printf("%s %s\n", original, copy);`,
      answer: c`char original[20] = "sunny";
char copy[20] = "";
strcpy(copy, original);
original[0] = 'f';
printf("%s %s\n", original, copy);`,
      hint: 'The one that changes comes first: `strcpy(copy, original);`',
      shows: 'funny sunny',
      again: { swap: [['"sunny"', '"pan"']], shows: 'fan pan' },
    }),
    inMain('easy', 'Make it longer', {
      prompt: 'Put `.txt` behind the file name, and show it.',
      headers: S,
      given: c`char file[30] = "letter";`,
      add: c`strcat(file, ".txt");
printf("%s\n", file);`,
      hint: '`strcat(file, ".txt");`',
      shows: 'letter.txt',
      again: { swap: [['"letter"', '"notes"'], ], shows: 'notes.txt' },
    }),
    inMain('easy', 'Good, better', {
      prompt: 'This gives an error, because text can\'t get a new value with `=`. Fix that line.',
      headers: S,
      starter: c`char mood[10] = "good";
printf("%s\n", mood);
mood = "better";
printf("%s\n", mood);`,
      answer: c`char mood[10] = "good";
printf("%s\n", mood);
strcpy(mood, "better");
printf("%s\n", mood);`,
      hint: 'Use `strcpy(mood, "better");`.',
      shows: 'good\nbetter',
      again: { swap: [['"good"', '"fine"'], ['"better"', '"great"']], shows: 'fine\ngreat' },
    }),
    inMain('medium', 'Not enough room', {
      prompt: 'This program stops because the text doesn\'t fit. Make the array for `full` exactly as large as it needs to be for these names.',
      headers: S,
      starter: c`char first[] = "Katherine";
char family[] = "Johnson";
char full[10] = "";
strcpy(full, first);
strcat(full, " ");
strcat(full, family);
printf("%s (%d)\n", full, (int)sizeof(full));`,
      answer: c`char first[] = "Katherine";
char family[] = "Johnson";
char full[18] = "";
strcpy(full, first);
strcat(full, " ");
strcat(full, family);
printf("%s (%d)\n", full, (int)sizeof(full));`,
      hint: '9 letters, a space, 7 letters, and the end mark.',
      shows: 'Katherine Johnson (18)',
      again: { swap: [['"Katherine"', '"Ann"']], shows: 'Ann Johnson (18)' },
    }),
    inMain('medium', 'File names', {
      prompt: 'Read a word and a number, and build the file name in `file` with `snprintf`: `photo` and `7` become `photo_007.jpg`. Then show it.',
      given: c`char name[20] = "";
int number = 0;
char file[40] = "";
scanf("%19s %d", name, &number);`,
      add: c`snprintf(file, 40, "%s_%03d.jpg", name, number);
printf("%s\n", file);`,
      hint: '`snprintf(file, 40, "…", name, number);` with `%s` for the word and `%03d` for the number with zeros in front.',
      input: 'photo 7\n',
      shows: 'photo_007.jpg',
      again: { input: 'cat 125\n', shows: 'cat_125.jpg' },
      tests: [['Uses snprintf', matches('snprintf\\s*\\(\\s*file')]],
    }),
    fnTask('medium', 'Greeting', {
      prompt: 'A function can\'t return an array, but it can fill one. Write a function `greet` that takes a name and an array `result` with 50 places, and puts `Dear Ada,` in it (for the name Ada).',
      headers: S,
      write: c`void greet(const char name[], char result[]) {
    snprintf(result, 50, "Dear %s,", name);
}`,
      main: c`char text[50] = "";
greet("Ada", text);
printf("%s\n", text);`,
      hint: 'Use `snprintf(result, 50, …)`, or `strcpy` and then `strcat` twice.',
      shows: 'Dear Ada,',
      tests: [changes('', 'greet("Bo", t)', 'Dear Bo,', 50)],
    }),
    fnTask('hard', 'A row of signs', {
      prompt: 'Write a function `repeat` that puts a text a number of times into `result`: `repeat("ab", 3, line)` gives `ababab`. Whatever was in `result` before must disappear.',
      headers: S,
      write: c`void repeat(const char text[], int times, char result[]) {
    strcpy(result, "");
    for (int i = 0; i < times; i++) {
        strcat(result, text);
    }
}`,
      main: c`char line[50] = "old text";
repeat("ab", 3, line);
printf("%s\n", line);`,
      hint: 'First make `result` empty: `strcpy(result, "");`. Then use `strcat` in a loop.',
      shows: 'ababab',
      tests: [changes('', 'repeat("-", 5, t)', '-----'), changes('', 'repeat("x", 0, t)', ''), changes('', 'repeat("Ho ", 2, t)', 'Ho Ho ')],
    }),
    fnTask('hard', 'Copy it yourself', {
      prompt: 'How does `strcpy` work? Write your own: a function `copy_text` that takes `to` and `from`, and copies one character after the other. Don\'t use any function from `string.h`, and don\'t forget the end.',
      write: c`void copy_text(char to[], const char from[]) {
    int i = 0;
    while (from[i] != '\0') {
        to[i] = from[i];
        i++;
    }
    to[i] = '\0';
}`,
      main: c`char word[20] = "something long";
copy_text(word, "short");
printf("%s\n", word);`,
      hint: 'After the loop, `i` is the length of the text. Put the end mark there: `to[i] = \'\\0\';`',
      shows: 'short',
      tests: [changes('', 'copy_text(t, "abc")', 'abc'), changes('xyz', 'copy_text(t, "")', ''), ['Does it without strcpy', matches('^(?![\\s\\S]*\\b(?:strcpy|strncpy|snprintf|memcpy)\\s*\\()')]],
    }),
    fnTask('expert', 'Only if it fits', {
      prompt: 'Write a function `add_text` that puts `more` behind `text`, but only if there is room for all of it. `size` is the size of the array. It returns `true` if it worked. Otherwise it changes nothing and returns `false`.',
      headers: ['stdbool.h', 'string.h'],
      write: c`bool add_text(char text[], int size, const char more[]) {
    int needed = strlen(text) + strlen(more) + 1;
    if (needed > size) {
        return false;
    }
    strcat(text, more);
    return true;
}`,
      main: c`char word[8] = "sun";
printf("%d\n", add_text(word, 8, "rise"));
printf("%d\n", add_text(word, 8, "s"));
printf("%s\n", word);`,
      hint: 'You need both lengths and one place for the end mark: `strlen(text) + strlen(more) + 1`.',
      shows: '1\n0\nsunrise',
      tests: [changes('ab', 'add_text(t, 5, "cd")', 'abcd'), changes('ab', 'add_text(t, 4, "cd")', 'ab'), changes('ab', 'add_text(t, 3, "")', 'ab')],
    }),
    inMain('expert', 'A sentence from words', {
      prompt: 'Read all the words and join them in `line`, with a comma and a space between them, and `and` before the last: `tea, milk and sugar`. There are at least two words, and there is enough room. The input is `tea milk sugar`.',
      headers: S,
      given: c`char line[500] = "";
char word[30] = "";
char next[30] = "";
scanf("%29s", line);
scanf("%29s", word);`,
      add: c`while (scanf("%29s", next) == 1) {
    strcat(line, ", ");
    strcat(line, word);
    strcpy(word, next);
}
strcat(line, " and ");
strcat(line, word);
printf("%s\n", line);`,
      hint: 'You only know that a word is the last one when no other follows. So always read one ahead, into `next`. While there is one, add `word` with a comma, and then copy `next` to `word`.',
      input: 'tea milk sugar\n',
      shows: 'tea, milk and sugar',
      again: [{ input: 'salt pepper\n', shows: 'salt and pepper' }, { input: 'a b c d e\n', shows: 'a, b, c, d and e' }],
    }),
  ],
  questions: [
    mc('How do you copy the text `a` into the array `b`?', ['strcpy(b, a);', 'strcpy(a, b);', 'b = a;', 'copy(a, b);'], 0,
      'The array that changes comes first.', fnGives('hi', '#include <string.h>', c`char a[5] = "hi", b[5] = "";
strcpy(b, a);
printf("%s\n", b);`)),
    mc('What does `strcat(x, y)` do?', ['It puts y behind x', 'It puts x behind y', 'It compares them', 'It copies x to y'], 0,
      '`x` gets longer, `y` stays the same.', fnGives('sunset set', '#include <string.h>', c`char x[10] = "sun", y[10] = "set";
strcat(x, y);
printf("%s %s\n", x, y);`)),
    mc('What does `strcpy` do when the array is too small?', ['It writes past the end of the array', 'It makes the array larger', 'It cuts the text off', 'It does nothing'], 0,
      'CodeQuest stops the program in most cases. Elsewhere, anything can happen.'),
    mc('What does `snprintf` do when the array is too small?', ['It cuts the text off', 'It writes past the end', 'It makes the array larger', 'It stops the program'], 0,
      'It never writes more than the size you give.', fnGives('ele', '', c`char s[4] = "";
char animal[] = "elephant";
snprintf(s, 4, "%s", animal);
printf("%s\n", s);`)),
    mc('How large must the array be to join `"foot"` and `"ball"`?', ['9', '8', '10', '4'], 0,
      '4 + 4 and one end mark.'),
    mc('What is the second value in `snprintf(text, 30, "%d", n)`?', ['The size of the array', 'The number to show', 'The number of digits', 'The first index'], 0,
      'It writes at most 29 characters and the end mark.'),
    mc('How do you make a text empty?', ['strcpy(text, "");', 'text = "";', 'text = 0;', 'delete text;'], 0,
      'Or `text[0] = \'\\0\';`, which does the same.', fails('not assignable', c`char text[5] = "hi";
text = "";`)),
    mc('A function should "return" a text. What do you do?', ['Pass an array that it fills', 'return text[];', 'Use a global char', 'return "%s";'], 0,
      'As with any array.'),
    qShort('Which function puts one text behind another?', 'strcat', 'cat is short for concatenate, which means joining.'),
  ],
})
