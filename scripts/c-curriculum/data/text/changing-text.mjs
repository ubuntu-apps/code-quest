// Text: Changing text. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, changes, example, fnExample, fnGives, fnProgram, fnTask, gives, makeTopic, mc, program, qShort, snippet } from '../_builders.mjs'

const S = ['string.h']
const removeChar = c`void remove_char(char text[], char unwanted) {
    int next = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] != unwanted) {
            text[next] = text[i];
            next++;
        }
    }
    text[next] = '\0';
}`

export default makeTopic({
  id: 'changing_text',
  title: 'Changing text',
  paragraphs: [
    'Because a text is an array, a function can change it directly. Replacing one character by another is easy:',
    example(c`char date[] = "24.12.2026";
for (int i = 0; date[i] != '\0'; i++) {
    if (date[i] == '.') {
        date[i] = '/';
    }
}
printf("%s\n", date);`),
    '**Taking characters out** is like removing values from an array. Keep two indexes: `i` reads, and `next` is the place to write to. Characters you want to keep are copied; the others are skipped.',
    fnExample(removeChar, c`char phone[] = "555-01-23";
remove_char(phone, '-');
printf("%s\n", phone);`),
    'The last line of the function is the one that is easily forgotten. The text is now shorter, so it needs a **new end mark**. Without it, the old end would still be there: `5550123` followed by `23`.',
    '**Making a text longer** needs more care. Is there room? The array must be large enough for the new text, and you start moving at the end, as you did with numbers.',
    'It is often easier to build the result in a **second** array. Then nothing gets overwritten too early. Again, close it with an end mark.',
  ],
  sandboxCode: fnProgram(removeChar, c`char text[] = "s-e-c-r-e-t";
printf("%s\n", text);
remove_char(text, '-');
printf("%s\n", text);
remove_char(text, 'e');
printf("%s\n", text);`),
  sandboxSnippets: [
    snippet('Turn it round', fnProgram(c`void reverse(char text[]) {
    int length = strlen(text);
    for (int i = 0; i < length / 2; i++) {
        char kept = text[i];
        text[i] = text[length - 1 - i];
        text[length - 1 - i] = kept;
    }
}`, c`char word[] = "stressed";
reverse(word);
printf("%s\n", word);`, S)),
    snippet('No new end mark', program(c`char text[] = "a-b-c";
int next = 0;
for (int i = 0; text[i] != '\0'; i++) {
    if (text[i] != '-') {
        text[next] = text[i];
        next++;
    }
}
// text[next] = '\0'; is missing
printf("%s\n", text);`)),
    snippet('Into a second array', program(c`char word[] = "wide";
char result[20] = "";
int next = 0;
for (int i = 0; word[i] != '\0'; i++) {
    result[next] = word[i];
    result[next + 1] = ' ';
    next += 2;
}
result[next] = '\0';
printf("%s\n", result);`)),
    snippet('Only the first word', program(c`char name[] = "Ada Lovelace";
int i = 0;
while (name[i] != '\0' && name[i] != ' ') {
    i++;
}
name[i] = '\0';
printf("%s\n", name);`)),
  ],
  readMore: CPPREF('string/byte', 'cppreference: functions for characters and text'),
  challenges: [
    fnTask('easy', 'Replace', {
      prompt: 'Write a function `replace` that takes a text and two characters, and changes every `old` one into the `new` one.',
      write: c`void replace(char text[], char old, char new) {
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] == old) {
            text[i] = new;
        }
    }
}`,
      main: c`char file[] = "my summer photo";
replace(file, ' ', '_');
printf("%s\n", file);`,
      hint: 'The parameters are `char text[], char old, char new`. Compare each character with `old`.',
      shows: 'my_summer_photo',
      tests: [changes('banana', 'replace(t, \'a\', \'o\')', 'bonono'), changes('xyz', 'replace(t, \'a\', \'o\')', 'xyz')],
    }),
    fnTask('easy', 'The end is missing', {
      prompt: 'This function takes out the spaces, but the end of the old text stays. Add the missing line.',
      starter: fnProgram(c`void remove_spaces(char text[]) {
    int next = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] != ' ') {
            text[next] = text[i];
            next++;
        }
    }
}`, c`char number[] = "12 34 56";
remove_spaces(number);
printf("%s\n", number);`),
      answer: fnProgram(c`void remove_spaces(char text[]) {
    int next = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] != ' ') {
            text[next] = text[i];
            next++;
        }
    }
    text[next] = '\0';
}`, c`char number[] = "12 34 56";
remove_spaces(number);
printf("%s\n", number);`),
      hint: 'After the loop, `next` is the length of the new text. The end mark goes there.',
      shows: '123456',
      tests: [changes(' a b ', 'remove_spaces(t)', 'ab'), changes('   ', 'remove_spaces(t)', '')],
    }),
    fnTask('easy', 'Not too long', {
      prompt: 'Write a function `shorten` that cuts a text off after `most` characters. If it is already shorter, nothing happens.',
      headers: S,
      write: c`void shorten(char text[], int most) {
    int length = strlen(text);
    if (length > most) {
        text[most] = '\0';
    }
}`,
      main: c`char title[] = "The Hitchhiker's Guide";
shorten(title, 14);
printf("%s\n", title);`,
      hint: 'Put an end mark at index `most`, but only if the text is longer than that.',
      shows: 'The Hitchhiker',
      tests: [changes('abc', 'shorten(t, 10)', 'abc'), changes('abc', 'shorten(t, 1)', 'a'), changes('abc', 'shorten(t, 0)', '')],
    }),
    fnTask('medium', 'Backwards', {
      prompt: 'Write a function `reverse` that turns the text itself round.',
      headers: S,
      write: c`void reverse(char text[]) {
    int length = strlen(text);
    for (int i = 0; i < length / 2; i++) {
        char kept = text[i];
        text[i] = text[length - 1 - i];
        text[length - 1 - i] = kept;
    }
}`,
      main: c`char word[] = "desserts";
reverse(word);
printf("%s\n", word);`,
      hint: 'Swap `text[i]` with `text[length - 1 - i]`, up to the middle. Leave the end mark where it is.',
      shows: 'stressed',
      tests: [changes('abc', 'reverse(t)', 'cba'), changes('x', 'reverse(t)', 'x'), changes('abcd', 'reverse(t)', 'dcba')],
    }),
    fnTask('medium', 'Only the letters', {
      prompt: 'Write a function `only_letters` that takes everything out of a text that isn\'t a letter.',
      headers: ['ctype.h'],
      write: c`void only_letters(char text[]) {
    int next = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (isalpha(text[i])) {
            text[next] = text[i];
            next++;
        }
    }
    text[next] = '\0';
}`,
      main: c`char text[] = "R2-D2 & C-3PO!";
only_letters(text);
printf("%s\n", text);`,
      hint: 'Copy a character to `text[next]` only if `isalpha(text[i])`. Don\'t forget the new end mark.',
      shows: 'RDCPO',
      tests: [changes('123', 'only_letters(t)', ''), changes('abc', 'only_letters(t)', 'abc')],
    }),
    fnTask('medium', 'No spaces in front', {
      prompt: 'Write a function `trim_start` that removes all the spaces at the start of a text. Spaces further on stay.',
      write: c`void trim_start(char text[]) {
    int start = 0;
    while (text[start] == ' ') {
        start++;
    }
    int i = 0;
    while (text[start + i] != '\0') {
        text[i] = text[start + i];
        i++;
    }
    text[i] = '\0';
}`,
      main: c`char text[] = "   three spaces";
trim_start(text);
printf("[%s]\n", text);`,
      hint: 'First count the spaces at the start. Then move every character that many places to the left, and close the text.',
      shows: '[three spaces]',
      tests: [changes(' a b ', 'trim_start(t)', 'a b '), changes('ab', 'trim_start(t)', 'ab'), changes('  ', 'trim_start(t)', '')],
    }),
    fnTask('hard', 'One space is enough', {
      prompt: 'Write a function `single_spaces` that makes one space out of several in a row: `too    many  spaces` becomes `too many spaces`.',
      write: c`void single_spaces(char text[]) {
    int next = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] == ' ' && next > 0 && text[next - 1] == ' ') {
            continue;
        }
        text[next] = text[i];
        next++;
    }
    text[next] = '\0';
}`,
      main: c`char text[] = "too    many  spaces";
single_spaces(text);
printf("%s\n", text);`,
      hint: 'Skip a space when the last character you **wrote**, `text[next - 1]`, is a space too. At the very start there is none yet, so check `next > 0`.',
      shows: 'too many spaces',
      tests: [changes('   a', 'single_spaces(t)', ' a'), changes('a  ', 'single_spaces(t)', 'a '), changes('abc', 'single_spaces(t)', 'abc'), changes('    ', 'single_spaces(t)', ' ')],
    }),
    fnTask('hard', 'Every letter twice', {
      prompt: 'Write a function `double_letters` that puts each character of `text` twice into `result`: `cat` becomes `ccaatt`. The array for `result` is large enough.',
      write: c`void double_letters(const char text[], char result[]) {
    int next = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        result[next] = text[i];
        result[next + 1] = text[i];
        next += 2;
    }
    result[next] = '\0';
}`,
      main: c`char result[50] = "something else entirely";
double_letters("cat", result);
printf("%s\n", result);`,
      hint: 'Write to `result[next]` and `result[next + 1]`, and then go 2 further.',
      shows: 'ccaatt',
      tests: [changes('', 'double_letters("ab", t)', 'aabb'), changes('', 'double_letters("", t)', '')],
    }),
    fnTask('expert', 'In thousands', {
      prompt: 'Write a function `with_commas` that takes a text of digits and puts it into `result` with a comma after every three digits, counted from the right: `1234567` becomes `1,234,567`.',
      headers: S,
      write: c`void with_commas(const char digits[], char result[]) {
    int length = strlen(digits);
    int next = 0;
    for (int i = 0; i < length; i++) {
        if (i > 0 && (length - i) % 3 == 0) {
            result[next] = ',';
            next++;
        }
        result[next] = digits[i];
        next++;
    }
    result[next] = '\0';
}`,
      main: c`char result[30] = "";
with_commas("1234567", result);
printf("%s\n", result);`,
      hint: 'Before a digit, look at how many are still to come: `length - i`. If you can divide that by 3, a comma goes first, except at the very start.',
      shows: '1,234,567',
      tests: [changes('', 'with_commas("999", t)', '999'), changes('', 'with_commas("1000", t)', '1,000'), changes('', 'with_commas("123456", t)', '123,456'), changes('', 'with_commas("7", t)', '7')],
    }),
    fnTask('expert', 'Squeeze it', {
      prompt: 'Repeated letters can be written shorter: `aaabccd` becomes `a3bc2d`. Write a function `squeeze` that puts the short form in `result`. A single letter gets no number. No letter comes more than 9 times in a row.',
      write: c`void squeeze(const char text[], char result[]) {
    int next = 0, i = 0;
    while (text[i] != '\0') {
        int run = 1;
        while (text[i + run] == text[i]) {
            run++;
        }
        result[next] = text[i];
        next++;
        if (run > 1) {
            result[next] = '0' + run;
            next++;
        }
        i += run;
    }
    result[next] = '\0';
}`,
      main: c`char result[50] = "";
squeeze("aaabccd", result);
printf("%s\n", result);`,
      hint: 'Count how many of the same follow: `while (text[i + run] == text[i])`. Write the letter, and the digit `\'0\' + run` if there are more than one. Then jump `run` places on.',
      shows: 'a3bc2d',
      tests: [changes('', 'squeeze("abc", t)', 'abc'), changes('', 'squeeze("zzzzzzzzz", t)', 'z9'), changes('', 'squeeze("", t)', ''), changes('', 'squeeze("aabaa", t)', 'a2ba2')],
    }),
  ],
  questions: [
    mc('You have taken some characters out of a text. What must come at the end?', ['A new end mark', 'A space', 'The old length', 'Nothing'], 0,
      'Otherwise the rest of the old text still shows.'),
    mc('What does this show?\n\n```\nchar t[] = "abcd";\nt[0] = t[3];\nprintf("%s\\n", t);\n```', ['dbcd', 'abcd', 'dbca', 'abca'], 0,
      'Only the first place changes.', gives('dbcd', c`char t[] = "abcd";
t[0] = t[3];
printf("%s\n", t);`)),
    mc('Why are there two indexes when you remove characters?', ['One reads, the other is the place to write to', 'One for letters and one for digits', 'One for each half', 'C requires it'], 0,
      'The place to write to is never ahead of the one that reads.'),
    mc('What must you check before a text gets longer?', ['That there is room in the array', 'That it has no spaces', 'That it is not const', 'That its length is even'], 0,
      'And count the end mark.'),
    mc('Up to where does the loop go when you turn a text round?', ['The middle', 'The end mark', 'The last letter', 'The first space'], 0,
      'Further on, everything would be swapped back.'),
    mc('What happens to a text after `text[0] = \'\\0\';`?', ['It is empty', 'It begins with 0', 'It is deleted from memory', 'Nothing'], 0,
      'The end mark is the very first character.', gives('[]', c`char text[] = "hello";
text[0] = '\0';
printf("[%s]\n", text);`)),
    mc('Why is a second array often easier?', ['Nothing is overwritten before you have read it', 'It saves memory', 'It needs no end mark', 'It is always larger'], 0,
      'It does need its own end mark.'),
    mc('`replace(text, \' \', \'\')` should take out the spaces. Why doesn\'t it work?', ['There is no empty character', 'Spaces can\'t be found', 'It needs double quotes', 'text is const'], 0,
      'A character is always exactly one. You have to move the others together.'),
    qShort('The text `a-b-c` loses its two `-` signs. At which index does the new end mark go?', '3', 'After a, b and c at the indexes 0, 1 and 2.', fnGives('abc 3', c`int squeeze_out(char text[]) {
    int next = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] != '-') {
            text[next] = text[i];
            next++;
        }
    }
    text[next] = '\0';
    return next;
}`, c`char t[] = "a-b-c";
int end = squeeze_out(t);
printf("%s %d\n", t, end);`)),
  ],
})
