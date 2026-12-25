// First steps: Your first program. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, avoids, c, example, fails, gives, inMain, makeTopic, matches, mc, prints, program, qShort, snippet, task, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'first_program',
  title: 'Your first program',
  paragraphs: [
    'C is one of the oldest languages still in everyday use. Operating systems, the Python interpreter and the small computers in cars and washing machines are written in it. Learning C shows you what a computer really does with your code.',
    'Here is a complete C program. Press **Try it**, then **Run**.',
    example(c`printf("Hello, C!\n");`),
    '`#include <stdio.h>` makes `printf` available, which shows text. `int main(void) { … }` is the **main function**: every C program starts there and runs the lines between the curly brackets from top to bottom. `return 0;` ends the program and reports that all went well.',
    'Text goes in double quotes. `\\n` inside the text means **new line**. `printf` never starts a new line by itself, so without `\\n` the next text continues on the same one.',
    'Almost every instruction ends with a semicolon `;`. Lines that start with `#`, and the lines with the curly brackets, don\'t get one.',
    'C is a **compiled** language. A program called a compiler reads all your code first and turns it into instructions for the computer. If it finds a mistake, nothing runs, and you get a message with the line number. A forgotten semicolon is often reported at the end of its line, or on the line below.',
    'Text after `//` is a **comment**: a note for people, which the compiler skips. `/* … */` makes a comment that can cover several lines.',
    example(c`// Say hello, then goodbye
printf("Hello!\n"); // shows Hello!
printf("Goodbye!\n");`),
    'C cares about capitals: `printf` works, `Printf` doesn\'t. The challenges compare your output letter by letter, so spelling and punctuation count there too.',
  ],
  sandboxCode: program(c`printf("Hello, C!\n");
printf("I am learning to code.\n");`),
  sandboxSnippets: [
    snippet('Hello', program(c`printf("Hello, C!\n");`)),
    snippet('With and without \\n', program(c`printf("One ");
printf("line\n");
printf("Another line\n");`)),
    snippet('Comments', program(c`// This whole line is a comment
printf("Comments are skipped\n"); // and so is this part`)),
    snippet('Read an error', program(c`// Shows an error: the semicolon is missing. Add it and run again.
printf("Hello\n")`)),
  ],
  readMore: CPPREF('language/main_function', 'cppreference: the main function'),
  challenges: [
    inMain('easy', 'Say hello', {
      prompt: 'Show exactly `Hello, world!`',
      starter: c`printf("");`,
      answer: c`printf("Hello, world!\n");`,
      hint: 'Put the text between the quotes, with `\\n` at the end.',
      shows: 'Hello, world!',
      typedOk: true,
    }),
    inMain('easy', 'Two lines', {
      prompt: 'Show `Ready` on one line and `Set` on the next.',
      given: c`printf("Ready\n");`,
      add: c`printf("Set\n");`,
      hint: 'Add a second `printf`, also with `\\n` at the end of its text.',
      shows: 'Ready\nSet',
      typedOk: true,
    }),
    inMain('easy', 'A new line in the middle', {
      prompt: 'Show `Tea` and `Coffee` on two lines, using only one `printf`.',
      hint: '`\\n` can go anywhere in the text: `"Tea\\nCoffee\\n"`.',
      add: c`printf("Tea\nCoffee\n");`,
      shows: 'Tea\nCoffee',
      tests: [['Uses one printf', matches('^(?:(?!printf)[\\s\\S])*printf(?:(?!printf)[\\s\\S])*$')]],
      typedOk: true,
    }),
    inMain('medium', 'The missing semicolon', {
      prompt: 'This program doesn\'t compile. Fix it so it shows `Fixed!`',
      starter: c`printf("Fixed!\n")`,
      answer: c`printf("Fixed!\n");`,
      hint: 'Every `printf(…)` ends with `;`.',
      shows: 'Fixed!',
      typedOk: true,
    }),
    inMain('medium', 'One line from two', {
      prompt: 'This shows `Loading` and `done` on two lines. Change it to show `Loading...done` on one line, keeping both `printf` lines.',
      starter: c`printf("Loading\n");
printf("done\n");`,
      answer: c`printf("Loading...");
printf("done\n");`,
      hint: 'Take the first `\\n` away and put `...` in its place.',
      shows: 'Loading...done',
      tests: [['Uses two printf lines', matches('printf[\\s\\S]*printf')]],
      typedOk: true,
    }),
    inMain('medium', 'Switch a line off', {
      prompt: 'Turn the second `printf` into a comment, so the program shows only `Start` and `End`.',
      starter: c`printf("Start\n");
printf("Testing\n");
printf("End\n");`,
      answer: c`printf("Start\n");
// printf("Testing\n");
printf("End\n");`,
      hint: 'Put `//` at the start of the line that shows `Testing`.',
      shows: 'Start\nEnd',
      typedOk: true,
    }),
    inMain('hard', 'Three mistakes', {
      prompt: 'There are three mistakes here. Fix them so the program shows `One`, `Two` and `Three` on three lines.',
      starter: c`Printf("One\n");
printf("Two\n);
printf("Three\n")`,
      answer: c`printf("One\n");
printf("Two\n");
printf("Three\n");`,
      hint: 'Fix the first error in the list, then check again. Look for a capital letter, a missing quote and a missing semicolon.',
      shows: 'One\nTwo\nThree',
      typedOk: true,
    }),
    inMain('hard', 'Draw a flag', {
      prompt: 'Show this flag:\n\n```text\n|####\n|####\n|\n```',
      hint: 'Use one `printf` for each line. The last line is just `|`.',
      add: c`printf("|####\n");
printf("|####\n");
printf("|\n");`,
      shows: '|####\n|####\n|',
      typedOk: true,
    }),
    task('expert', 'From an empty page', {
      prompt: 'Write a whole program, from `#include` to the last curly bracket, that shows `I wrote this myself.`',
      starter: '',
      hint: 'You need `#include <stdio.h>`, then `int main(void) {`, a `printf`, `return 0;` and `}`.',
      solution: program(c`printf("I wrote this myself.\n");`),
      tests: [['Shows the sentence', prints('I wrote this myself.')], ['Has a main function', matches('\\bmain\\s*\\(')]],
      typedOk: true,
    }),
    task('expert', 'Put it back together', {
      prompt: 'The lines of this program are in the wrong order. Put them right, so it shows `Good morning` and then `Good night`.',
      starter: c`int main(void) {
    return 0;
    printf("Good night\n");
    printf("Good morning\n");
}
#include <stdio.h>`,
      hint: '`#include` goes first and `return 0;` last inside `main`. Nothing after `return` runs.',
      solution: program(c`printf("Good morning\n");
printf("Good night\n");`),
      tests: [['Shows the greetings in order', prints('Good morning', 'Good night')], ['Keeps return 0', uses('return 0;')], ['Has no comments in the way', avoids('//')]],
      typedOk: true,
    }),
  ],
  questions: [
    mc('Where does a C program start running?', ['In the main function', 'At the first line of the file', 'At the first printf', 'In stdio.h'], 0,
      'Every C program starts in `main`, wherever it is in the file.'),
    mc('What does `\\n` do inside a text?', ['Starts a new line', 'Shows the letter n', 'Ends the program', 'Adds a space'], 0,
      '`\\n` is the new line character. `printf` only starts a new line where you put one.'),
    mc('What does `printf("A"); printf("B\\n");` show?', ['AB on one line', 'A and B on two lines', 'A only', 'An error'], 0,
      'The first text has no `\\n`, so B continues on the same line.', gives('AB', c`printf("A"); printf("B\n");`)),
    mc('What is missing in `printf("Hi\\n")`?', ['A semicolon at the end', 'A second quote', 'A capital P', 'Nothing'], 0,
      'Instructions like this one end with `;`.', fails("expected ';'", c`printf("Hi\n")`)),
    mc('What does `#include <stdio.h>` do?', ['Makes printf available', 'Starts the program', 'Shows text', 'Adds a comment'], 0,
      '`stdio.h` describes the input and output functions, such as `printf`.'),
    mc('What does the compiler do when it finds a mistake?', ['It gives a message, and nothing runs', 'It runs the lines before the mistake', 'It skips the line with the mistake', 'It fixes the mistake'], 0,
      'All the code has to compile before any of it runs.'),
    mc('What does `// printf("Hi\\n");` show?', ['Nothing', 'Hi', '// Hi', 'An error'], 0,
      'Everything after `//` is a comment, so it doesn\'t run.', gives('', c`// printf("Hi\n");`)),
    mc('Which line is written correctly?', ['printf("Hi\\n");', 'Printf("Hi\\n");', 'printf(\'Hi\\n\');', 'printf(Hi\\n);'], 0,
      'The name has no capitals, and text goes in double quotes.', gives('Hi', c`printf("Hi\n");`)),
    qShort('Which character ends most instructions in C? Type the character.', ';', 'The semicolon.'),
  ],
})
