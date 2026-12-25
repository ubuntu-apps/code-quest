// Text: Text is an array. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'text_arrays',
  title: 'Text is an array',
  paragraphs: [
    'C has no special type for text. A text is an **array of characters**. You give it its value in double quotes, and show it with `%s`:',
    example(c`char word[] = "hello";
printf("%s\n", word);
printf("%c\n", word[0]);`),
    'Everything you know about arrays works here. `word[0]` is the first character, and `word[0] = \'j\';` changes it. Look at the quotes: `"hello"` is a text, `\'h\'` is one character.',
    'How does `printf` know where the text ends? C puts a special character after it: `\'\\0\'`, the **end mark**. It has the code 0. You don\'t see it, but it takes up a place.',
    'So `"hello"` has 5 characters, but needs an array of **6**. Without a size, C counts for you. When you write a size yourself, always add one:',
    example(c`char word[6] = "hello";
printf("%d places\n", (int)sizeof(word));`),
    'The array may be larger than the text. In `char name[20] = "Ada";` the text is 3 characters long, and the other places are free for a longer name.',
    'Because of the end mark, you can also cut a text off: after `word[2] = \'\\0\';`, `printf` stops at place 2 and shows only `he`.',
    'As with all arrays, you can\'t give a text a new value with `=` later on, and you can\'t compare two with `==`. There are functions for that, which come a few stages from here.',
  ],
  sandboxCode: program(c`char word[] = "hello";
printf("%s\n", word);
word[0] = 'j';
printf("%s\n", word);
word[4] = 'y';
printf("%s\n", word);
printf("The third one is %c\n", word[2]);`),
  sandboxSnippets: [
    snippet('Cut it off', program(c`char word[] = "football";
word[4] = '\0';
printf("%s\n", word);`)),
    snippet('The codes', program(c`char word[] = "Hi!";
for (int i = 0; i < 4; i++) {
    printf("%d ", word[i]);
}
printf("\n");`)),
    snippet('In columns', program(c`char name[] = "Ada";
printf("|%s|\n", name);
printf("|%10s|\n", name);
printf("|%-10s|\n", name);`)),
    snippet('No room', program(c`// Shows an error: "cat" needs 4 places.
char pet[3] = "cat";
printf("%s\n", pet);`)),
  ],
  readMore: CPPREF('language/string_literal', 'cppreference: string literals'),
  challenges: [
    inMain('easy', 'Your first text', {
      prompt: 'Make a text `city` with the value `Paris`. The program then shows it.',
      starter: c`// Make the text here
printf("I love %s\n", city);`,
      answer: c`char city[] = "Paris";
printf("I love %s\n", city);`,
      hint: '`char city[] = "Paris";` with double quotes.',
      shows: 'I love Paris',
      again: { swap: [['"I love %s\\n", city', '"%s, %s!\\n", city, city']], shows: 'Paris, Paris!' },
    }),
    inMain('easy', 'First and last letter', {
      prompt: 'Show the first and the last letter of the word, each on its own line.',
      given: c`char word[] = "tiger";`,
      add: c`printf("%c\n", word[0]);
printf("%c\n", word[4]);`,
      hint: 'One character is shown with `%c`. The last of 5 letters has index 4.',
      shows: 't\nr',
      again: { swap: [['"tiger"', '"horse"']], shows: 'h\ne' },
    }),
    inMain('easy', 'One letter', {
      prompt: 'Change the first letter, so the program shows `house`. Use an assignment.',
      starter: c`char word[] = "mouse";

printf("%s\n", word);`,
      answer: c`char word[] = "mouse";
word[0] = 'h';
printf("%s\n", word);`,
      hint: 'One character goes in single quotes: `word[0] = \'h\';`',
      shows: 'house',
      again: { swap: [['"mouse"', '"beart"']], shows: 'heart' },
    }),
    inMain('medium', 'Room for the end', {
      prompt: 'This gives an error, because there is no room for the end mark. Fix the size of the array.',
      starter: c`char day[6] = "Monday";
printf("%s has %d places\n", day, (int)sizeof(day));`,
      answer: c`char day[7] = "Monday";
printf("%s has %d places\n", day, (int)sizeof(day));`,
      hint: 'Six letters and the end mark make 7. The exact size matters here.',
      shows: 'Monday has 7 places',
      again: { swap: [['"Monday"', '"Friday"']], shows: 'Friday has 7 places' },
    }),
    inMain('medium', 'Shorter', {
      prompt: 'Cut the word off after the third letter, by putting an end mark in the right place. Then show it.',
      given: c`char month[] = "November";`,
      add: c`month[3] = '\0';
printf("%s\n", month);`,
      hint: 'The first three letters have the indexes 0, 1 and 2. Put `\'\\0\'` at index 3.',
      shows: 'Nov',
      again: { swap: [['"November"', '"September"']], shows: 'Sep' },
      tests: [['Puts an end mark in the text', matches("month\\s*\\[\\s*3\\s*\\]\\s*=\\s*(?:'\\\\0'|0)")]],
    }),
    inMain('medium', 'Name tag', {
      prompt: 'Show both texts and the number on one line, like `Ada Lovelace (36)`.',
      given: c`char first[] = "Ada";
char last[] = "Lovelace";
int age = 36;`,
      add: c`printf("%s %s (%d)\n", first, last, age);`,
      hint: 'Use `%s` twice and `%d` once.',
      shows: 'Ada Lovelace (36)',
      again: { swap: [['"Ada"', '"Alan"'], ['"Lovelace"', '"Turing"'], ['36', '41']], shows: 'Alan Turing (41)' },
    }),
    inMain('hard', 'The ends change places', {
      prompt: 'Swap the first and the last letter of the word, and show it. The number of letters is in `length`.',
      given: c`char word[] = "dear";
int length = 4;`,
      add: c`char kept = word[0];
word[0] = word[length - 1];
word[length - 1] = kept;
printf("%s\n", word);`,
      hint: 'The last letter is at `length - 1`. At `length` itself is the end mark; leave it there.',
      shows: 'read',
      again: { swap: [['"dear"', '"lapes"'], ['length = 4', 'length = 5']], shows: 'sapel' },
    }),
    inMain('hard', 'A price list', {
      prompt: 'Show both lines so that the prices line up: the name on the left in 10 places, then the price in 6 places with 2 decimals.',
      given: c`char first[] = "Tea";
char second[] = "Lemonade";
double price_1 = 2.5;
double price_2 = 13.75;`,
      add: c`printf("%-10s%6.2f\n", first, price_1);
printf("%-10s%6.2f\n", second, price_2);`,
      hint: '`%-10s` fills up with spaces on the right, and `%6.2f` on the left.',
      shows: 'Tea         2.50\nLemonade   13.75',
      again: { swap: [['"Tea"', '"Water"'], ['13.75', '100']], shows: 'Water       2.50\nLemonade  100.00' },
    }),
    inMain('expert', 'Letter by letter', {
      prompt: 'Build the text yourself: give `code` a letter, a digit and a letter, taken from the three variables, and make sure it ends properly. Then show it with `%s`.',
      given: c`char code[4];
char a = 'K';
int number = 7;
char b = 'X';`,
      add: c`code[0] = a;
code[1] = '0' + number;
code[2] = b;
code[3] = '\0';
printf("%s\n", code);`,
      hint: 'The character for a digit is `\'0\' + number`. The last place gets `\'\\0\'`: without it, `printf` doesn\'t know where to stop.',
      shows: 'K7X',
      again: { swap: [["'K'", "'B'"], ['number = 7', 'number = 0']], shows: 'B0X' },
      tests: [['Ends the text', matches("code\\s*\\[\\s*3\\s*\\]\\s*=\\s*(?:'\\\\0'|0)")]],
    }),
    inMain('expert', 'Growing word', {
      prompt: 'Show the word as a staircase: first one letter, then two, up to the whole word. Don\'t change the word. The number of letters is in `length`.',
      given: c`char word[] = "code";
int length = 4;`,
      add: c`for (int end = 1; end <= length; end++) {
    for (int i = 0; i < end; i++) {
        printf("%c", word[i]);
    }
    printf("\n");
}`,
      hint: 'Use a loop inside a loop. The outer one counts how many letters to show, and the inner one shows them with `%c`.',
      shows: 'c\nco\ncod\ncode',
      again: { swap: [['"code"', '"cup"'], ['length = 4', 'length = 3']], shows: 'c\ncu\ncup' },
    }),
  ],
  questions: [
    mc('What is a text in C?', ['An array of characters', 'A type called string', 'One very large number', 'A kind of comment'], 0,
      'So everything about arrays also holds for text.'),
    mc('How many places does the text `"sun"` need?', ['4', '3', '5', '2'], 0,
      'Three letters and the end mark.', gives('4', c`char s[] = "sun";
printf("%d\n", (int)sizeof(s));`)),
    mc('What comes after the last character of every text?', ['\'\\0\'', 'A space', '\'0\'', 'A full stop'], 0,
      'The end mark, with the code 0. The digit \'0\' has the code 48.', gives('0 48', c`char s[] = "a";
printf("%d %d\n", s[1], '0');`)),
    mc('What is the difference between `"a"` and `\'a\'`?', ['"a" is a text, \'a\' is one character', 'Nothing', '\'a\' is a text, "a" is one character', '"a" is faster'], 0,
      '`"a"` even takes 2 places, because of the end mark.', fails('incompatible pointer to integer', c`char x = "a";`)),
    mc('What does this show?\n\n```\nchar w[] = "sunshine";\nw[3] = \'\\0\';\nprintf("%s\\n", w);\n```', ['sun', 'suns', 'sunshine', 'su'], 0,
      '`printf` stops at the end mark.', gives('sun', c`char w[] = "sunshine";
w[3] = '\0';
printf("%s\n", w);`)),
    mc('Which one shows a whole text?', ['%s', '%c', '%d', '%t'], 0,
      '`%c` shows one character.'),
    mc('What is `word[1]` after `char word[] = "lamp";`?', ['a', 'l', 'm', '"la"'], 0,
      'Indexes start at 0.', gives('a', c`char word[] = "lamp";
printf("%c\n", word[1]);`)),
    mc('What happens with `char pet[3] = "cat";`?', ['There is no room for the end mark', 'It works well', 'The text becomes "ca"', 'C makes the array larger'], 0,
      'CodeQuest reports an error. Many compilers say nothing, and then `printf` doesn\'t know where to stop.', fails('too long', c`char pet[3] = "cat";
printf("%s\n", pet);`)),
    qShort('How large must the array be, at least, for the text `January`?', '8', 'Seven letters and one end mark.', gives('8', c`char s[] = "January";
printf("%d\n", (int)sizeof(s));`)),
  ],
})
