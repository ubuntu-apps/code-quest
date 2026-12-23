// Text: Letters, digits and spaces. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, changes, exampleWith, fails, fnGives, fnProgram, fnTask, inMain, makeTopic, matches, mc, programWith, qShort, snippet } from '../_builders.mjs'

const T = ['ctype.h']
const shout = c`void shout(char text[]) {
    for (int i = 0; text[i] != '\0'; i++) {
        text[i] = toupper(text[i]);
    }
}`

export default makeTopic({
  id: 'text_characters',
  title: 'Letters, digits and spaces',
  paragraphs: [
    'Is this character a letter? A digit? A capital? You could compare codes, as in `ch >= \'a\' && ch <= \'z\'`. But C has ready functions for it in the header `<ctype.h>`:',
    '```text\nisalpha   a letter?\nisdigit   a digit, 0 to 9?\nisalnum   a letter or a digit?\nisspace   a space, tab or \\n?\nisupper   a capital?\nislower   a small letter?\nispunct   a sign, like . or !\n```',
    exampleWith(T, c`char text[] = "Room 101!";
int letters = 0, digits = 0;
for (int i = 0; text[i] != '\0'; i++) {
    if (isalpha(text[i])) {
        letters++;
    } else if (isdigit(text[i])) {
        digits++;
    }
}
printf("%d letters, %d digits\n", letters, digits);`),
    'They give 0 for no, and some other number for yes. So write `if (isalpha(ch))`, and never `if (isalpha(ch) == 1)`: "yes" isn\'t always 1.',
    '`toupper(ch)` gives the capital of a letter, and `tolower(ch)` the small letter. Anything else stays the same. They don\'t change your variable, they **give back** the new character. So you must store it:',
    exampleWith(T, c`char word[] = "hello";
word[0] = toupper(word[0]);
printf("%s\n", word);`),
    'All these functions take **one** character. For a whole text you need a loop.',
    'They only know the English letters. In a letter such as é, C sees two separate characters that aren\'t letters. For other languages, programs use special libraries.',
  ],
  sandboxCode: fnProgram(shout, c`char text[] = "Mind the gap, 2 steps!";
shout(text);
printf("%s\n", text);`, T),
  sandboxSnippets: [
    snippet('What is it?', programWith(T, c`char signs[] = "aB7 ?";
for (int i = 0; signs[i] != '\0'; i++) {
    printf("'%c' ", signs[i]);
    if (isupper(signs[i])) printf("capital\n");
    else if (islower(signs[i])) printf("small letter\n");
    else if (isdigit(signs[i])) printf("digit\n");
    else if (isspace(signs[i])) printf("space\n");
    else printf("something else\n");
}`)),
    snippet('Big or small', programWith(T, c`// Type y or Y in the Input box
char answer = 'n';
scanf(" %c", &answer);
if (tolower(answer) == 'y') {
    printf("Yes!\n");
} else {
    printf("No\n");
}`)),
    snippet('Swap them', programWith(T, c`char text[] = "Hello World";
for (int i = 0; text[i] != '\0'; i++) {
    if (isupper(text[i])) {
        text[i] = tolower(text[i]);
    } else {
        text[i] = toupper(text[i]);
    }
}
printf("%s\n", text);`)),
    snippet('Not a whole text', programWith(T, c`// Shows an error: toupper takes one character.
char word[] = "hello";
toupper(word);
printf("%s\n", word);`)),
  ],
  readMore: CPPREF('string/byte', 'cppreference: functions for characters and text'),
  challenges: [
    inMain('easy', 'Count the digits', {
      prompt: 'Show how many digits are in the text.',
      headers: T,
      given: c`char text[] = "Flight 370 at 8:45";`,
      add: c`int count = 0;
for (int i = 0; text[i] != '\0'; i++) {
    if (isdigit(text[i])) {
        count++;
    }
}
printf("%d\n", count);`,
      hint: 'In the loop: `if (isdigit(text[i]))`.',
      shows: '6',
      again: [{ swap: [['"Flight 370 at 8:45"', '"none here"']], shows: '0' }, { swap: [['"Flight 370 at 8:45"', '"1a2"']], shows: '2' }],
    }),
    inMain('easy', 'A capital first', {
      prompt: 'Read a name and show it with a capital at the start. The input is `sofia`.',
      headers: T,
      given: c`char name[30] = "";
scanf("%29s", name);`,
      add: c`name[0] = toupper(name[0]);
printf("%s\n", name);`,
      hint: 'Store the result: `name[0] = toupper(name[0]);`',
      input: 'sofia\n',
      shows: 'Sofia',
      again: { input: 'Max\n', shows: 'Max' },
    }),
    inMain('easy', 'Nothing changes', {
      prompt: 'This should show the word in capitals, but nothing changes. Fix the line in the loop.',
      headers: T,
      starter: c`char word[] = "danger";
for (int i = 0; word[i] != '\0'; i++) {
    toupper(word[i]);
}
printf("%s\n", word);`,
      answer: c`char word[] = "danger";
for (int i = 0; word[i] != '\0'; i++) {
    word[i] = toupper(word[i]);
}
printf("%s\n", word);`,
      hint: '`toupper` gives the capital back. You must store it: `word[i] = …`.',
      shows: 'DANGER',
      again: { swap: [['"danger"', '"exit 2"']], shows: 'EXIT 2' },
    }),
    fnTask('medium', 'Whisper', {
      prompt: 'Write a function `whisper` that changes all capitals in a text to small letters.',
      headers: T,
      write: c`void whisper(char text[]) {
    for (int i = 0; text[i] != '\0'; i++) {
        text[i] = tolower(text[i]);
    }
}`,
      main: c`char text[] = "STOP SHOUTING, Bob!";
whisper(text);
printf("%s\n", text);`,
      hint: 'No `const` this time, because the text changes. Use `tolower`.',
      shows: 'stop shouting, bob!',
      tests: [changes('AbC', 'whisper(t)', 'abc'), changes('123', 'whisper(t)', '123')],
    }),
    fnTask('medium', 'Only digits?', {
      prompt: 'Write a function `all_digits` that returns whether a text has only digits. An empty text doesn\'t count.',
      headers: ['ctype.h', 'stdbool.h'],
      write: c`bool all_digits(const char text[]) {
    if (text[0] == '\0') {
        return false;
    }
    for (int i = 0; text[i] != '\0'; i++) {
        if (!isdigit(text[i])) {
            return false;
        }
    }
    return true;
}`,
      main: c`printf("%s\n", all_digits("12345") ? "Good" : "Not a number");`,
      hint: 'Look for one that isn\'t a digit: `!isdigit(text[i])`. Check for the empty text first: `text[0] == \'\\0\'`.',
      shows: 'Good',
      calls: [['all_digits("12a")', false], ['all_digits("")', false], ['all_digits("7")', true], ['all_digits("-5")', false], ['all_digits("x12")', false]],
    }),
    fnTask('medium', 'Vowels', {
      prompt: 'Write a function `count_vowels` that returns how many of the letters a, e, i, o and u are in a text, big or small.',
      headers: T,
      write: c`int count_vowels(const char text[]) {
    int count = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        char ch = tolower(text[i]);
        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {
            count++;
        }
    }
    return count;
}`,
      main: c`printf("%d\n", count_vowels("An apple a day"));`,
      hint: 'Make it a small letter first, so you only have to compare with five.',
      shows: '5',
      calls: [['count_vowels("AEIOU")', 5], ['count_vowels("rhythm")', 0], ['count_vowels("")', 0], ['count_vowels("Queue")', 4]],
    }),
    fnTask('hard', 'Title', {
      prompt: 'Write a function `title` that gives every word in a text a capital, and makes all other letters small: `the LORD of the rings` becomes `The Lord Of The Rings`.',
      headers: T,
      write: c`void title(char text[]) {
    for (int i = 0; text[i] != '\0'; i++) {
        if (i == 0 || isspace(text[i - 1])) {
            text[i] = toupper(text[i]);
        } else {
            text[i] = tolower(text[i]);
        }
    }
}`,
      main: c`char text[] = "the LORD of the rings";
title(text);
printf("%s\n", text);`,
      hint: 'A letter begins a word when it is the very first, or when there is a space before it: `i == 0 || isspace(text[i - 1])`.',
      shows: 'The Lord Of The Rings',
      tests: [changes('a b', 'title(t)', 'A B'), changes('xYZ', 'title(t)', 'Xyz'), changes(' two  spaces', 'title(t)', ' Two  Spaces')],
    }),
    fnTask('hard', 'A strong password', {
      prompt: 'Write a function `is_strong` that returns whether a password has at least 8 characters, a capital, a small letter and a digit.',
      headers: ['ctype.h', 'stdbool.h', 'string.h'],
      write: c`bool is_strong(const char password[]) {
    bool upper = false, lower = false, digit = false;
    for (int i = 0; password[i] != '\0'; i++) {
        if (isupper(password[i])) {
            upper = true;
        } else if (islower(password[i])) {
            lower = true;
        } else if (isdigit(password[i])) {
            digit = true;
        }
    }
    return strlen(password) >= 8 && upper && lower && digit;
}`,
      main: c`printf("%s\n", is_strong("Tr0ub4dor") ? "Strong" : "Weak");`,
      hint: 'Use three flags that start as `false`. One round through the text can set them all.',
      shows: 'Strong',
      calls: [['is_strong("Abc12")', false], ['is_strong("alllower123")', false], ['is_strong("ALLUPPER123")', false], ['is_strong("NoDigitsHere")', false], ['is_strong("Abcdefg8")', true]],
    }),
    fnTask('expert', 'Hide the number', {
      prompt: 'Write a function `mask` that changes every digit of a card number to `*`, except the last four digits. Spaces stay: `1234 5678 9012` becomes `**** **** 9012`.',
      headers: T,
      write: c`void mask(char card[]) {
    int digits = 0;
    for (int i = 0; card[i] != '\0'; i++) {
        if (isdigit(card[i])) {
            digits++;
        }
    }
    for (int i = 0; card[i] != '\0'; i++) {
        if (isdigit(card[i])) {
            if (digits > 4) {
                card[i] = '*';
            }
            digits--;
        }
    }
}`,
      main: c`char card[] = "1234 5678 9012";
mask(card);
printf("%s\n", card);`,
      hint: 'First count all the digits. In a second loop, hide a digit while there are still more than 4 to come, and count down.',
      shows: '**** **** 9012',
      tests: [changes('123456', 'mask(t)', '**3456'), changes('12 34', 'mask(t)', '12 34'), changes('1-2-3-4-5', 'mask(t)', '*-2-3-4-5')],
    }),
    fnTask('expert', 'Palindrome sentence', {
      prompt: '`Was it a car or a cat I saw?` reads the same from both sides if you only look at the letters, and don\'t care whether they are big or small. Write `is_palindrome` for sentences like this.',
      headers: ['ctype.h', 'stdbool.h', 'string.h'],
      write: c`bool is_palindrome(const char text[]) {
    int left = 0, right = strlen(text) - 1;
    while (left < right) {
        if (!isalpha(text[left])) {
            left++;
        } else if (!isalpha(text[right])) {
            right--;
        } else {
            if (tolower(text[left]) != tolower(text[right])) {
                return false;
            }
            left++;
            right--;
        }
    }
    return true;
}`,
      main: c`printf("%s\n", is_palindrome("Was it a car or a cat I saw?") ? "Yes" : "No");`,
      hint: 'Use two indexes, one from each side. If one isn\'t on a letter, only move that one. If both are, compare them.',
      shows: 'Yes',
      calls: [['is_palindrome("No lemon, no melon")', true], ['is_palindrome("Hello")', false], ['is_palindrome("?!")', true], ['is_palindrome("ab, a!")', true], ['is_palindrome("ab, b!")', false]],
    }),
  ],
  questions: [
    mc('What does `isdigit(\'7\')` give?', ['A number that isn\'t 0 (yes)', '0 (no)', '7', 'The next digit'], 0,
      'Use it directly in an `if`.', fnGives('yes', '#include <ctype.h>', c`printf("%s\n", isdigit('7') ? "yes" : "no");`)),
    mc('Why not write `if (isalpha(ch) == 1)`?', ['Yes may be another number than 1', '1 is a letter', 'It is slower', 'isalpha gives a text'], 0,
      'Any number except 0 means yes. Write `if (isalpha(ch))`.'),
    mc('What is `toupper(\'5\')`?', ['5', 'An error', 'A space', '0'], 0,
      'Everything that isn\'t a small letter stays the same.', fnGives('5', '#include <ctype.h>', c`printf("%c\n", toupper('5'));`)),
    mc('What does this show?\n\n```\nchar w[] = "ok";\nchar big = toupper(w[0]);\nprintf("%s %c\\n", w, big);\n```', ['ok O', 'Ok O', 'OK O', 'O ok'], 0,
      '`toupper` gives the capital back. The text itself stays the same.', fnGives('ok O', '#include <ctype.h>', c`char w[] = "ok";
char big = toupper(w[0]);
printf("%s %c\n", w, big);`)),
    mc('How do you change a whole text to capitals?', ['A loop with toupper for each character', 'toupper(text);', 'text = toupper;', 'printf("%S")'], 0,
      'The functions in `<ctype.h>` take one character.'),
    mc('Which function finds spaces and `\\n`?', ['isspace', 'isalpha', 'isblankline', 'isempty'], 0,
      'Also tabs.'),
    mc('How do you check for y or Y in one comparison?', ['tolower(ch) == \'y\'', 'ch == "yY"', 'ch == \'y\' \'Y\'', 'isalpha(ch)'], 0,
      'Make it small first, then compare.'),
    mc('What is `isalnum(\'_\')`?', ['No', 'Yes', 'It depends on the text', 'An error'], 0,
      'Only letters and digits count.', fnGives('no', '#include <ctype.h>', c`printf("%s\n", isalnum('_') ? "yes" : "no");`)),
    qShort('Which header do you include for `isalpha` and `toupper`?', 'ctype.h', '`#include <ctype.h>`', fails('undeclared library function', c`printf("%c\n", toupper('a'));`)),
  ],
})
