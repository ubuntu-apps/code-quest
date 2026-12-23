// Functions: Your own functions. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'first_functions',
  title: 'Your own functions',
  paragraphs: [
    'A **function** is a piece of code with a name. You have used ready-made ones, such as `printf` and `sqrt`. Now you will write your own.',
    fnExample(c`void greet(void) {
    printf("Hello!\n");
    printf("Nice to see you.\n");
}`, c`greet();
greet();`),
    'The first line gives the function its name, `greet`. The lines between the curly brackets are its **body**. They only run when you **call** the function: `greet();`. Here it is called twice, so its lines run twice.',
    '`void` means "nothing". The first `void` says that the function gives nothing back. The one in the round brackets says that it needs nothing. Both will change in the next stages.',
    'The program always starts at `main`, wherever that is in the file. At a call, it jumps to the function, runs its body, and goes on after the call.',
    'Write a function **above** the code that calls it, and never inside `main` or another function. There is no semicolon after its first line, but there is one after a call.',
    'Functions save you from writing the same lines again. And a good name tells what the lines do, so `main` becomes easy to read. Function names usually start with a verb: `show_menu`, `draw_line`.',
  ],
  sandboxCode: fnProgram(c`void draw_line(void) {
    printf("----------\n");
}`, c`draw_line();
printf("  Menu\n");
draw_line();`),
  sandboxSnippets: [
    snippet('Call it in a loop', fnProgram(c`void cheer(void) {
    printf("Go, team!\n");
}`, c`for (int i = 0; i < 3; i++) {
    cheer();
}`)),
    snippet('Two functions', fnProgram(c`void show_open(void) {
    printf("We are open\n");
}

void show_closed(void) {
    printf("We are closed\n");
}`, c`int hour = 20;
if (hour >= 9 && hour < 17) {
    show_open();
} else {
    show_closed();
}`)),
    snippet('Written, not called', fnProgram(c`void secret(void) {
    printf("Nobody sees this\n");
}`, c`printf("The function above never runs\n");`)),
    snippet('In the wrong place', c`// Shows an error: C reads from top to bottom.
#include <stdio.h>

int main(void) {
    greet();
    return 0;
}

void greet(void) {
    printf("Hello!\n");
}`),
  ],
  readMore: CPPREF('language/functions', 'cppreference: functions'),
  challenges: [
    fnTask('easy', 'Say hello', {
      prompt: 'Write a function `greet` that shows `Hello!`. `main` already calls it.',
      write: c`void greet(void) {
    printf("Hello!\n");
}`,
      main: 'greet();',
      hint: '`void greet(void) {`, then a `printf`, then `}`.',
      shows: 'Hello!',
      again: { swap: [['    greet();', '    greet();\n    greet();']], shows: 'Hello!\nHello!' },
    }),
    fnTask('easy', 'Call it', {
      prompt: 'The function is there, but nothing happens. Call it twice in `main`.',
      starter: fnProgram(c`void knock(void) {
    printf("Knock, knock\n");
}`, '// Call knock here'),
      answer: fnProgram(c`void knock(void) {
    printf("Knock, knock\n");
}`, c`knock();
knock();`),
      hint: 'A call is the name with round brackets and a semicolon: `knock();`',
      shows: 'Knock, knock\nKnock, knock',
      again: { swap: [['"Knock, knock', '"Tap']], shows: 'Tap\nTap' },
    }),
    fnTask('easy', 'A line', {
      prompt: 'Write a function `draw_line` that shows 10 dashes and a new line.',
      write: c`void draw_line(void) {
    printf("----------\n");
}`,
      main: c`draw_line();
printf("Title\n");
draw_line();`,
      hint: 'One `printf` with 10 dashes and `\\n` is enough.',
      shows: '----------\nTitle\n----------',
      again: { swap: [['"Title', '"Other']], shows: '----------\nOther\n----------' },
    }),
    fnTask('medium', 'In the right place', {
      prompt: 'This gives an error, because `main` calls a function that comes later. Move the function to the right place.',
      starter: c`#include <stdio.h>

int main(void) {
    say_goodbye();
    return 0;
}

void say_goodbye(void) {
    printf("Goodbye!\n");
}`,
      answer: fnProgram(c`void say_goodbye(void) {
    printf("Goodbye!\n");
}`, 'say_goodbye();'),
      hint: 'Put the whole function between `#include <stdio.h>` and `int main(void)`.',
      shows: 'Goodbye!',
      again: { swap: [['"Goodbye!', '"See you!']], shows: 'See you!' },
    }),
    fnTask('medium', 'Two functions', {
      prompt: 'Write two functions: `show_day`, which shows `Good morning`, and `show_night`, which shows `Good night`.',
      write: c`void show_day(void) {
    printf("Good morning\n");
}

void show_night(void) {
    printf("Good night\n");
}`,
      main: c`int hour = 23;
if (hour < 12) {
    show_day();
} else {
    show_night();
}`,
      hint: 'Write them one below the other. Each has its own curly brackets.',
      shows: 'Good night',
      again: { swap: [['hour = 23', 'hour = 8']], shows: 'Good morning' },
    }),
    fnTask('medium', 'No more repeating', {
      prompt: 'The same two lines are here three times. Put them in a function `show_break`, and call that instead. The output stays the same.',
      starter: fnProgram('// Write show_break here', c`printf("Part 1\n");
printf("* * *\n");
printf("\n");
printf("Part 2\n");
printf("* * *\n");
printf("\n");
printf("Part 3\n");
printf("* * *\n");
printf("\n");`),
      answer: fnProgram(c`void show_break(void) {
    printf("* * *\n");
    printf("\n");
}`, c`printf("Part 1\n");
show_break();
printf("Part 2\n");
show_break();
printf("Part 3\n");
show_break();`),
      hint: 'Move the line with stars and the empty line into the function. Then replace each pair with `show_break();`.',
      shows: 'Part 1\n* * *\n\nPart 2\n* * *\n\nPart 3\n* * *',
      again: { swap: [['"* * *', '"~ ~ ~']], shows: 'Part 1\n~ ~ ~\n\nPart 2\n~ ~ ~\n\nPart 3\n~ ~ ~' },
      tests: [['Has the function show_break', matches('void\\s+show_break\\s*\\(')], ['Has the stars or waves only once', matches('^(?:(?!\\* \\* \\*)[\\s\\S])*\\* \\* \\*(?:(?!\\* \\* \\*)[\\s\\S])*$')]],
    }),
    fnTask('hard', 'A loop inside', {
      prompt: 'Write a function `count_down` that shows 3, 2 and 1, each on its own line, and then `Go!`. Use a loop in it.',
      write: c`void count_down(void) {
    for (int i = 3; i > 0; i--) {
        printf("%d\n", i);
    }
    printf("Go!\n");
}`,
      main: 'count_down();',
      hint: 'Anything you can write in `main` also works in a function: `for (int i = 3; i > 0; i--)`.',
      shows: '3\n2\n1\nGo!',
      again: { swap: [['    count_down();', '    count_down();\n    count_down();']], shows: '3\n2\n1\nGo!\n3\n2\n1\nGo!' },
      tests: [['Uses a loop', matches('\\b(?:for|while)\\s*\\(')]],
    }),
    fnTask('hard', 'Find the three mistakes', {
      prompt: 'This program has three mistakes. Fix them, so that it shows `Tea is ready`.',
      starter: c`#include <stdio.h>

void make_tea(void);
{
    printf("Tea is ready\n");

int main(void) {
    make_tea;
    return 0;
}`,
      answer: fnProgram(c`void make_tea(void) {
    printf("Tea is ready\n");
}`, 'make_tea();'),
      hint: 'Look for a semicolon that shouldn\'t be there, a missing curly bracket, and a call without round brackets.',
      shows: 'Tea is ready',
      again: { swap: [['"Tea', '"Coffee']], shows: 'Coffee is ready' },
    }),
    fnTask('expert', 'Functions that call functions', {
      prompt: 'Two functions show the parts of a house. Write a third one, `draw_house`, that calls both: first the roof, then the walls.',
      above: c`void draw_roof(void) {
    printf("  /\\\n");
    printf(" /  \\\n");
}

void draw_walls(void) {
    printf(" |  |\n");
    printf(" |__|\n");
}`,
      write: c`void draw_house(void) {
    draw_roof();
    draw_walls();
}`,
      main: 'draw_house();',
      hint: 'The body of `draw_house` is two calls.',
      shows: '  /\\\n /  \\\n |  |\n |__|',
      again: { swap: [['    draw_house();', '    draw_house();\n    draw_house();']], shows: '  /\\\n /  \\\n |  |\n |__|\n  /\\\n /  \\\n |  |\n |__|' },
      tests: [['draw_house calls draw_roof', matches('draw_house\\s*\\(\\s*(?:void)?\\s*\\)\\s*\\{[^}]*draw_roof\\s*\\(\\s*\\)')]],
    }),
    fnTask('expert', 'Tidy up main', {
      prompt: 'Everything is in `main`. Write a function `show_menu` with the three lines of the menu, and one called `show_help` with the line for help. `main` keeps the `if`. The output stays the same.',
      starter: fnProgram('// Write show_menu and show_help here', c`int choice = 9;
printf("1 Play\n");
printf("2 Scores\n");
printf("9 Help\n");
if (choice == 9) {
    printf("Type a number and press Enter\n");
}`),
      answer: fnProgram(c`void show_menu(void) {
    printf("1 Play\n");
    printf("2 Scores\n");
    printf("9 Help\n");
}

void show_help(void) {
    printf("Type a number and press Enter\n");
}`, c`int choice = 9;
show_menu();
if (choice == 9) {
    show_help();
}`),
      hint: 'Move the lines into the two functions, and put a call where they used to be.',
      shows: '1 Play\n2 Scores\n9 Help\nType a number and press Enter',
      again: { swap: [['choice = 9', 'choice = 1']], shows: '1 Play\n2 Scores\n9 Help' },
      tests: [['main has no printf', matches('^(?![\\s\\S]*main\\s*\\([\\s\\S]*printf)[\\s\\S]*show_menu\\s*\\([\\s\\S]*show_help\\s*\\(')]],
    }),
  ],
  questions: [
    mc('When do the lines in a function run?', ['When the function is called', 'When the program starts', 'As soon as they are written', 'After main ends'], 0,
      'Without a call, they never run.', fnGives('main', c`void f(void) {
    printf("f\n");
}`, c`printf("main\n");`)),
    mc('Where does a C program start?', ['In main', 'At the first function in the file', 'At the first line', 'At the last function'], 0,
      'Wherever `main` is in the file.'),
    mc('What does the first `void` in `void greet(void)` mean?', ['The function gives nothing back', 'The function is empty', 'The function never runs', 'The function has no name'], 0,
      'The one in the round brackets means that it needs nothing.'),
    mc('How do you call the function `greet`?', ['greet();', 'greet;', 'void greet(void);', 'call greet'], 0,
      'The round brackets make it a call.', fnGives('Hi', c`void greet(void) {
    printf("Hi\n");
}`, 'greet();')),
    mc('What happens when `main` calls a function that is written below `main`?', ['An error: C doesn\'t know it yet', 'It works as usual', 'It runs twice', 'It is skipped'], 0,
      'C reads the file from top to bottom.', { code: c`#include <stdio.h>
int main(void) {
    later();
    return 0;
}
void later(void) {
    printf("x\n");
}`, error: 'undeclared function' }),
    mc('What does this show?\n\n```\nvoid a(void) {\n    printf("A");\n}\n\nint main(void) {\n    printf("1");\n    a();\n    printf("2");\n    return 0;\n}\n```', ['1A2', 'A12', '12A', '12'], 0,
      'The program jumps to `a` at the call and then comes back.', fnGives('1A2', c`void a(void) {
    printf("A");
}`, c`printf("1");
a();
printf("2");`)),
    mc('Can you write a function inside `main`?', ['No, each function stands on its own', 'Yes, at the top', 'Yes, at the end', 'Only a short one'], 0,
      'Write it above `main`.', fnFails('not allowed here', '', c`void f(void) {
}
f();`)),
    mc('Which is a good name for a function that shows the score?', ['show_score', 'x', 'function1', '2score'], 0,
      'A verb and what it works on. A name can\'t start with a digit.'),
    qShort('Which word stands for "nothing" in `… greet(…)`?', 'void', 'It gives nothing back and needs nothing.'),
  ],
})
