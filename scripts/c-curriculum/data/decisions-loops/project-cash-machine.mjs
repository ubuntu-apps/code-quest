// Decisions and loops side quest (medium): A cash machine. Lesson, Try-it snippets, challenges and quiz.
import { c, gives, inMain, makeProject, mc, program, snippet, uses } from '../_builders.mjs'

const session = 'Balance: 200\nPaid in 50\nTook out 100\nNot enough money\nUnknown command\nBalance: 150\nBye'

export default makeProject('medium', {
  id: 'proj_cash_machine',
  title: 'A cash machine',
  paragraphs: [
    'Build a cash machine that follows commands. Each command is one letter: `b` shows the balance, `p` pays money in, `t` takes money out and `q` quits. After `p` and `t` comes an amount.',
    'The account starts with 200. For the input `b p 50 t 100 t 500 x b q` the finished program shows:',
    `\`\`\`text\n${session}\n\`\`\``,
    'This is a common design: a loop that reads a command, and a `switch` that decides what to do with it. Many real programs are built around such a loop.',
    'Remember that `break` inside a `switch` ends only the `switch`. To end the loop you need something else, such as a variable `running` that becomes 0.',
    'Do it step by step. The last challenge puts the machine together.',
  ],
  sandboxCode: program(c`// Type commands in the Input box, such as b x q
char command = '?';
int running = 1;
while (running && scanf(" %c", &command) == 1) {
    switch (command) {
        case 'b':
            printf("Balance: 200\n");
            break;
        case 'q':
            printf("Bye\n");
            running = 0;
            break;
        default:
            printf("Unknown command\n");
    }
}`),
  sandboxSnippets: [
    snippet('Take money out', program(c`int balance = 200, amount = 250;
if (amount <= balance) {
    balance -= amount;
    printf("Took out %d\n", amount);
} else {
    printf("Not enough money\n");
}`)),
    snippet('Letter and number', program(c`// Type p 50 in the Input box
char command = '?';
int amount = 0;
scanf(" %c %d", &command, &amount);
printf("Command %c with %d\n", command, amount);`)),
  ],
  challenges: [
    inMain('easy', 'Take money out', {
      prompt: 'If `amount` isn\'t more than `balance`, take it out and show `Took out 100`. Otherwise show `Not enough money`. Then always show the balance, like `Balance: 100`.',
      given: c`int balance = 200;
int amount = 100;`,
      add: c`if (amount <= balance) {
    balance -= amount;
    printf("Took out %d\n", amount);
} else {
    printf("Not enough money\n");
}
printf("Balance: %d\n", balance);`,
      hint: 'Check `amount <= balance` before you change the balance.',
      shows: 'Took out 100\nBalance: 100',
      again: [{ swap: [['amount = 100', 'amount = 201']], shows: 'Not enough money\nBalance: 200' }, { swap: [['amount = 100', 'amount = 200']], shows: 'Took out 200\nBalance: 0' }],
    }),
    inMain('easy', 'Which command?', {
      prompt: 'Use `switch` to show `Balance` for `b`, `Pay in` for `p`, `Take out` for `t`, `Bye` for `q`, and `Unknown command` for anything else.',
      given: c`char command = 'p';`,
      add: c`switch (command) {
    case 'b':
        printf("Balance\n");
        break;
    case 'p':
        printf("Pay in\n");
        break;
    case 't':
        printf("Take out\n");
        break;
    case 'q':
        printf("Bye\n");
        break;
    default:
        printf("Unknown command\n");
}`,
      hint: 'Each `case` is a character in single quotes and ends with `break;`.',
      shows: 'Pay in',
      again: [{ swap: [["command = 'p'", "command = 't'"]], shows: 'Take out' }, { swap: [["command = 'p'", "command = 'z'"]], shows: 'Unknown command' }],
      tests: [['Uses switch', uses('switch')]],
    }),
    inMain('medium', 'Until q', {
      prompt: 'Read commands and show each one, like `Command b`, until `q` comes. For `q` show `Bye` and stop. The input is `b x q b`.',
      given: c`char command = '?';`,
      add: c`while (scanf(" %c", &command) == 1) {
    if (command == 'q') {
        printf("Bye\n");
        break;
    }
    printf("Command %c\n", command);
}`,
      hint: 'Read with `scanf(" %c", &command) == 1` in the condition, and use `break` for `q`.',
      input: 'b x q b\n',
      shows: 'Command b\nCommand x\nBye',
      again: { input: 'q\n', shows: 'Bye' },
    }),
    inMain('medium', 'Pay in', {
      prompt: 'Read a letter and, if it is `p`, an amount. Add the amount to the balance and show `Paid in 50`. Then show the balance for every letter, like `Balance: 250`. The input is `p 50`.',
      given: c`int balance = 200;
char command = '?';
scanf(" %c", &command);`,
      add: c`if (command == 'p') {
    int amount = 0;
    scanf("%d", &amount);
    balance += amount;
    printf("Paid in %d\n", amount);
}
printf("Balance: %d\n", balance);`,
      hint: 'Read the amount inside the `if`, because only `p` has one.',
      input: 'p 50\n',
      shows: 'Paid in 50\nBalance: 250',
      again: { input: 'b\n', shows: 'Balance: 200' },
    }),
    inMain('hard', 'End the loop from a switch', {
      prompt: 'Read commands in a loop with a `switch` inside. Show `Beep` for `b`, and `Bye` for `q`, which also ends the loop. Ignore other letters. The input is `b z b q b`.',
      given: c`char command = '?';
int running = 1;`,
      add: c`while (running && scanf(" %c", &command) == 1) {
    switch (command) {
        case 'b':
            printf("Beep\n");
            break;
        case 'q':
            printf("Bye\n");
            running = 0;
            break;
    }
}`,
      hint: 'Repeat while `running && scanf(" %c", &command) == 1`. In `case \'q\'`, set `running = 0;`.',
      input: 'b z b q b\n',
      shows: 'Beep\nBeep\nBye',
      again: { input: 'q b\n', shows: 'Bye' },
      tests: [['Uses switch', uses('switch')]],
    }),
    inMain('expert', 'The whole machine', {
      prompt: `Put it all together. The balance starts at 200. For the input \`b p 50 t 100 t 500 x b q\`:\n\n\`\`\`text\n${session}\n\`\`\``,
      given: c`int balance = 200;
int running = 1;
char command = '?';
int amount = 0;`,
      add: c`while (running && scanf(" %c", &command) == 1) {
    switch (command) {
        case 'b':
            printf("Balance: %d\n", balance);
            break;
        case 'p':
            scanf("%d", &amount);
            balance += amount;
            printf("Paid in %d\n", amount);
            break;
        case 't':
            scanf("%d", &amount);
            if (amount <= balance) {
                balance -= amount;
                printf("Took out %d\n", amount);
            } else {
                printf("Not enough money\n");
            }
            break;
        case 'q':
            printf("Bye\n");
            running = 0;
            break;
        default:
            printf("Unknown command\n");
    }
}`,
      hint: 'Start with the loop and the `switch` from the challenge before. Then fill in each `case` with the parts you have already written.',
      input: 'b p 50 t 100 t 500 x b q\n',
      shows: session,
      again: { input: 't 200 b t 1 p 5 b q b\n', shows: 'Took out 200\nBalance: 0\nNot enough money\nPaid in 5\nBalance: 5\nBye' },
    }),
  ],
  questions: [
    mc('What does `break` end in a `switch` inside a loop?', ['Only the switch', 'The loop', 'Both', 'The program'], 0,
      'That is why the machine uses the variable `running`.'),
    mc('Why the space in `scanf(" %c", &command)`?', ['It skips spaces and new lines between commands', 'It reads two letters', 'It is only for looks', 'It reads a number'], 0,
      'Otherwise the space between two commands would be read as a command.'),
    mc('What does `running && scanf(…) == 1` do when `running` is 0?', ['It doesn\'t read any more', 'It reads one more command', 'It gives an error', 'It starts again'], 0,
      'With `&&`, the right side isn\'t looked at when the left side is false.'),
    mc('Which condition lets you take out everything you have?', ['amount <= balance', 'amount < balance', 'amount >= balance', 'amount != balance'], 0,
      'It also has to be allowed when both are equal.', gives('1', c`int amount = 200, balance = 200;
printf("%d\n", amount <= balance);`)),
    mc('Where is an unknown letter handled?', ['In default', 'In case x', 'After the loop', 'In the condition'], 0,
      '`default` is for everything that has no `case`.'),
    mc('Why is the amount read inside `case \'p\'`?', ['Only some commands have an amount', 'A switch can\'t use variables', 'It is faster', 'scanf only works there'], 0,
      '`b` and `q` have no number after them.'),
  ],
})
