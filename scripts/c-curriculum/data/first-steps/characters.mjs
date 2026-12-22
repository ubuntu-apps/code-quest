// First steps: Characters. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, avoids, c, example, exampleWith, gives, inMain, makeTopic, matches, mc, program, programWith, qShort, snippet, uses } from '../_builders.mjs'

const CT = ['ctype.h']

export default makeTopic({
  id: 'characters',
  title: 'Characters',
  paragraphs: [
    'The type `char` holds one character: a letter, a digit or a sign. It goes in **single** quotes, and `printf` shows it with `%c`.',
    example(c`char grade = 'A';
printf("%c\n", grade);`),
    'Single and double quotes mean different things in C. `\'A\'` is one character, and `"A"` is a text.',
    'Inside the computer a character is a number. Every letter has its own code: `\'A\'` is 65, `\'B\'` is 66, and so on. `\'a\'` is 97 and `\'0\'` is 48. The list is called ASCII. The format decides what you see: `%c` shows the character and `%d` its number.',
    example(c`char letter = 'A';
printf("%c %d\n", letter, letter);
printf("%c\n", letter + 1);`),
    'Because letters are numbers in order, you can calculate with them. `\'A\' + 2` is `\'C\'`, and `letter - \'A\'` tells you how far a letter is into the alphabet, starting at 0.',
    'The digit `\'7\'` is not the number 7: its code is 55. To get the number, take away `\'0\'`: `\'7\' - \'0\'` is 7.',
    '`#include <ctype.h>` gives you functions for characters: `toupper(\'b\')` gives `\'B\'` and `tolower(\'B\')` gives `\'b\'`. Characters that aren\'t letters stay the same.',
    exampleWith(CT, c`char first = 'm';
printf("%c\n", toupper(first));`),
    '`scanf(" %c", &letter)` reads one character. The space before `%c` skips spaces and new lines that are still waiting in the input.',
  ],
  sandboxCode: program(c`char letter = 'A';
printf("%c has the code %d\n", letter, letter);
printf("After it comes %c\n", letter + 1);`),
  sandboxSnippets: [
    snippet('Codes', program(c`printf("%c is %d\n", 'A', 'A');
printf("%c is %d\n", 'a', 'a');
printf("%c is %d\n", '0', '0');`)),
    snippet('Digit to number', program(c`char digit = '7';
int value = digit - '0';
printf("%d\n", value * 2);`)),
    snippet('Capitals', programWith(CT, c`printf("%c%c\n", toupper('h'), tolower('I'));`)),
    snippet('Read a letter', program(c`// Type a letter in the Input box
char letter = '?';
scanf(" %c", &letter);
printf("You typed %c\n", letter);`)),
  ],
  readMore: CPPREF('language/ascii', 'cppreference: the ASCII table'),
  challenges: [
    inMain('easy', 'One letter', {
      prompt: 'Make a `char` called `size` with the letter `M`, then show it like `Size: M`.',
      hint: '`char size = \'M\';` with single quotes, then `%c`.',
      add: c`char size = 'M';
printf("Size: %c\n", size);`,
      shows: 'Size: M',
      tests: [['Makes the char size', matches('\\bchar\\s+size\\b')], ['Uses %c', uses('%c')]],
      typedOk: true,
    }),
    inMain('easy', 'Initials', {
      prompt: 'Show both initials with a dot after each, like `J.S.`',
      given: c`char first = 'J';
char last = 'S';`,
      add: c`printf("%c.%c.\n", first, last);`,
      hint: 'The format is `"%c.%c.\\n"`.',
      shows: 'J.S.',
      again: { swap: [["first = 'J'", "first = 'A'"], ["last = 'S'", "last = 'K'"]], shows: 'A.K.' },
    }),
    inMain('easy', 'The code of a letter', {
      prompt: 'Show the character and its code, like `Q is 81`.',
      given: c`char letter = 'Q';`,
      add: c`printf("%c is %d\n", letter, letter);`,
      hint: 'Give `letter` twice: once for `%c` and once for `%d`.',
      shows: 'Q is 81',
      again: { swap: [["letter = 'Q'", "letter = 'b'"]], shows: 'b is 98' },
    }),
    inMain('medium', 'The next letter', {
      prompt: 'Show the letter that comes after `letter` in the alphabet.',
      given: c`char letter = 'F';`,
      add: c`printf("%c\n", letter + 1);`,
      hint: 'Letters are numbers in order, so add 1 and show it with `%c`.',
      shows: 'G',
      again: { swap: [["letter = 'F'", "letter = 'p'"]], shows: 'q' },
    }),
    inMain('medium', 'Make it a capital', {
      prompt: 'Show the letter as a capital.',
      headers: CT,
      given: c`char letter = 'k';`,
      add: c`printf("%c\n", toupper(letter));`,
      hint: '`toupper(letter)` gives the capital.',
      shows: 'K',
      again: { swap: [["letter = 'k'", "letter = 'w'"]], shows: 'W' },
    }),
    inMain('medium', 'From digit to number', {
      prompt: 'Turn the digit into a number and show it times 10.',
      given: c`char digit = '6';`,
      add: c`int number = digit - '0';
printf("%d\n", number * 10);`,
      hint: '`digit - \'0\'` gives the number.',
      shows: '60',
      again: { swap: [["digit = '6'", "digit = '3'"]], shows: '30' },
    }),
    inMain('hard', 'Place in the alphabet', {
      prompt: 'Show the place of the capital letter in the alphabet: A is 1, B is 2 and Z is 26.',
      given: c`char letter = 'H';`,
      add: c`printf("%d\n", letter - 'A' + 1);`,
      hint: '`letter - \'A\'` is 0 for A, so add 1.',
      shows: '8',
      again: { swap: [["letter = 'H'", "letter = 'Z'"]], shows: '26' },
    }),
    inMain('hard', 'Read a grade', {
      prompt: 'Read a letter, which can be small or a capital, and show it as a capital, like `Grade: B`. The input is `b`.',
      headers: CT,
      given: c`char grade = '?';`,
      add: c`scanf(" %c", &grade);
printf("Grade: %c\n", toupper(grade));`,
      hint: 'Read with `scanf(" %c", &grade);` and show `toupper(grade)`.',
      input: 'b\n',
      shows: 'Grade: B',
      again: { input: '  C\n', shows: 'Grade: C' },
    }),
    inMain('expert', 'A secret letter', {
      prompt: 'Move the capital letter `shift` places on in the alphabet. After Z it starts again at A, so Y moved 3 places is B.',
      given: c`char letter = 'Y';
int shift = 3;`,
      add: c`int place = (letter - 'A' + shift) % 26;
printf("%c\n", 'A' + place);`,
      hint: 'Get the place from 0 to 25, add the shift and take `% 26`. Then add `\'A\'` again.',
      shows: 'B',
      again: { swap: [["letter = 'Y'", "letter = 'C'"], ['shift = 3', 'shift = 5']], shows: 'H' },
    }),
    inMain('expert', 'Add up the digits', {
      prompt: 'The two characters are digits. Show `4 + 9 = 13`, with the sum worked out.',
      given: c`char left = '4';
char right = '9';`,
      add: c`printf("%c + %c = %d\n", left, right, (left - '0') + (right - '0'));`,
      hint: 'Turn each one into a number with `- \'0\'` before adding.',
      shows: '4 + 9 = 13',
      again: { swap: [["left = '4'", "left = '8'"], ["right = '9'", "right = '7'"]], shows: '8 + 7 = 15' },
      tests: [['Doesn\'t type in the sum', avoids('13')]],
    }),
  ],
  questions: [
    mc('Which one is a single character in C?', ['\'x\'', '"x"', 'x', '(x)'], 0,
      'A `char` goes in single quotes. Double quotes make a text.'),
    mc('Which format shows a `char` as a character?', ['%c', '%d', '%s', '%h'], 0,
      '`%c` shows the character; `%d` shows its code.', gives('x', c`printf("%c\n", 'x');`)),
    mc('What does `printf("%d\\n", \'A\');` show?', ['65', 'A', '1', 'An error'], 0,
      'A character is a number inside the computer. The code of A is 65.', gives('65', c`printf("%d\n", 'A');`)),
    mc('What does `printf("%c\\n", \'C\' + 2);` show?', ['E', 'C2', 'D', '69'], 0,
      'Two letters after C comes E.', gives('E', c`printf("%c\n", 'C' + 2);`)),
    mc('What does `\'8\' - \'0\'` give?', ['8', '80', '0', '56'], 0,
      'The digits have codes in order, so this gives the number itself.', gives('8', c`printf("%d\n", '8' - '0');`)),
    mc('What does `toupper(\'g\')` give?', ['\'G\'', '\'g\'', '\'h\'', '7'], 0,
      'It gives the capital letter.', gives('G', c`printf("%c\n", toupper('g'));`, CT)),
    mc('What does `toupper(\'5\')` give?', ['\'5\'', '\'%\'', '\'6\'', 'An error'], 0,
      'Characters that aren\'t letters stay the same.', gives('5', c`printf("%c\n", toupper('5'));`, CT)),
    mc('Why the space in `scanf(" %c", &letter)`?', ['It skips spaces and new lines before the character', 'It reads a space', 'It reads two characters', 'It is only for looks'], 0,
      'Without it, `%c` could read a leftover new line instead of the letter.'),
    qShort('What does `\'F\' - \'A\'` give?', '5', 'F is 5 letters after A.', gives('5', c`printf("%d\n", 'F' - 'A');`)),
  ],
})
