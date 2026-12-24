// Decisions and loops: switch. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, fails, gives, inMain, makeTopic, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'switch',
  title: 'switch',
  paragraphs: [
    '`switch` compares one value with a list of fixed ones. It is handy for menus, days, months and single letters.',
    example(cpp`int day = 6;
switch (day) {
    case 6:
        std::cout << "Saturday\n";
        break;
    case 7:
        std::cout << "Sunday\n";
        break;
    default:
        std::cout << "a working day\n";
}`),
    'The program jumps to the `case` that fits, or to `default` if none does. `break` then leaves the `switch`.',
    'Without `break`, it simply runs on into the next case. That is often a mistake, but it is useful when several values share the same code: write their cases one below the other.',
    example(cpp`char letter = 'e';
switch (letter) {
    case 'a':
    case 'e':
    case 'i':
    case 'o':
    case 'u':
        std::cout << "vowel\n";
        break;
    default:
        std::cout << "consonant\n";
}`),
    '`switch` works with whole numbers and with a `char`, but not with a `std::string` or a `double`. After `case` there must be a fixed value, not a condition such as `> 5`.',
    'If you need a new variable in a case, put `{ }` around the code of that case.',
  ],
  sandboxCode: program(cpp`int choice = 2;
switch (choice) {
    case 1:
        std::cout << "New game\n";
        break;
    case 2:
        std::cout << "Load game\n";
        break;
    default:
        std::cout << "Unknown choice\n";
}`),
  sandboxSnippets: [
    snippet('break forgotten', program(cpp`int n = 1;
switch (n) {
    case 1:
        std::cout << "one\n";
    case 2:
        std::cout << "two\n";
        break;
    default:
        std::cout << "many\n";
}`)),
    snippet('A calculator key', program(cpp`char key = '*';
int a = 6, b = 7;
switch (key) {
    case '+':
        std::cout << a + b << "\n";
        break;
    case '*':
        std::cout << a * b << "\n";
        break;
}`)),
    snippet('Not with texts', program(cpp`// Shows an error: switch can't compare texts.
std::string word = "yes";
switch (word) {
    case "yes":
        std::cout << "Good\n";
}`).replace('#include <iostream>', '#include <iostream>\n#include <string>')),
  ],
  readMore: CPPREF('language/switch', 'cppreference: switch statement'),
  challenges: [
    inMain('easy', 'The medal', {
      prompt: 'Read a place. Show `gold` for 1, `silver` for 2, `bronze` for 3, and `no medal` for all others. Use `switch`.',
      given: cpp`int place = 0;
std::cin >> place;`,
      add: cpp`switch (place) {
    case 1:
        std::cout << "gold\n";
        break;
    case 2:
        std::cout << "silver\n";
        break;
    case 3:
        std::cout << "bronze\n";
        break;
    default:
        std::cout << "no medal\n";
}`,
      hint: 'Three cases, each with `break;`, and a `default`.',
      input: '2\n',
      shows: 'silver',
      again: [{ input: '1\n', shows: 'gold' }, { input: '3\n', shows: 'bronze' }, { input: '9\n', shows: 'no medal' }],
      tests: [['Uses switch', uses('switch')]],
    }),
    inMain('easy', 'It runs on', {
      prompt: 'For 1, this shows `small`, `medium` and `large`. Add what is missing, so that only one size is shown.',
      starter: cpp`int size = 1;
switch (size) {
    case 1:
        std::cout << "small\n";
    case 2:
        std::cout << "medium\n";
    case 3:
        std::cout << "large\n";
}`,
      answer: cpp`int size = 1;
switch (size) {
    case 1:
        std::cout << "small\n";
        break;
    case 2:
        std::cout << "medium\n";
        break;
    case 3:
        std::cout << "large\n";
        break;
}`,
      hint: 'Every case needs a `break;` at its end.',
      shows: 'small',
      again: [{ swap: [['size = 1', 'size = 2']], shows: 'medium' }, { swap: [['size = 1', 'size = 3']], shows: 'large' }],
    }),
    inMain('easy', 'Nothing fits', {
      prompt: 'Add a `default` that shows `unknown key`.',
      starter: cpp`char key = 'x';
switch (key) {
    case 'w':
        std::cout << "forward\n";
        break;
    case 's':
        std::cout << "back\n";
        break;
}`,
      answer: cpp`char key = 'x';
switch (key) {
    case 'w':
        std::cout << "forward\n";
        break;
    case 's':
        std::cout << "back\n";
        break;
    default:
        std::cout << "unknown key\n";
}`,
      hint: '`default:` goes at the end, before the closing bracket.',
      shows: 'unknown key',
      again: { swap: [["key = 'x'", "key = 's'"]], shows: 'back' },
    }),
    inMain('medium', 'Vowel or consonant', {
      prompt: 'Read a small letter. Show `vowel` for a, e, i, o and u, otherwise `consonant`. Let the five cases share one block.',
      given: cpp`char letter = ' ';
std::cin >> letter;`,
      add: cpp`switch (letter) {
    case 'a':
    case 'e':
    case 'i':
    case 'o':
    case 'u':
        std::cout << "vowel\n";
        break;
    default:
        std::cout << "consonant\n";
}`,
      hint: 'Write `case \'a\':` to `case \'u\':` one below the other, with the code only after the last one.',
      input: 'o\n',
      shows: 'vowel',
      again: [{ input: 't\n', shows: 'consonant' }, { input: 'a\n', shows: 'vowel' }, { input: 'u\n', shows: 'vowel' }],
      tests: [['Uses switch', uses('switch')]],
    }),
    inMain('medium', 'Days in a month', {
      prompt: 'Read a month (1 to 12) and show how many days it has. February has 28 here.',
      given: cpp`int month = 0;
std::cin >> month;`,
      add: cpp`int days = 31;
switch (month) {
    case 2:
        days = 28;
        break;
    case 4:
    case 6:
    case 9:
    case 11:
        days = 30;
        break;
}
std::cout << days << "\n";`,
      hint: 'Start with 31, and change it only for February and the four months with 30 days.',
      input: '9\n',
      shows: '30',
      again: [{ input: '2\n', shows: '28' }, { input: '12\n', shows: '31' }, { input: '4\n', shows: '30' }],
      tests: [['Uses switch', uses('switch')]],
    }),
    inMain('medium', 'Turn left', {
      prompt: 'A robot looks to `N`, `E`, `S` or `W`. Read its direction and show where it looks after a quarter turn to the **left**.',
      given: cpp`char direction = ' ';
std::cin >> direction;`,
      add: cpp`switch (direction) {
    case 'N':
        direction = 'W';
        break;
    case 'W':
        direction = 'S';
        break;
    case 'S':
        direction = 'E';
        break;
    case 'E':
        direction = 'N';
        break;
}
std::cout << direction << "\n";`,
      hint: 'From north a left turn goes to west, then south, east, and north again.',
      input: 'N\n',
      shows: 'W',
      again: [{ input: 'W\n', shows: 'S' }, { input: 'S\n', shows: 'E' }, { input: 'E\n', shows: 'N' }],
    }),
    inMain('hard', 'A small calculator', {
      prompt: 'Read a calculation such as `8 * 5` and show the result. It must know `+`, `-` and `*`. For any other sign show `?`.',
      given: cpp`int a = 0, b = 0;
char sign = ' ';
std::cin >> a >> sign >> b;`,
      add: cpp`switch (sign) {
    case '+':
        std::cout << a + b << "\n";
        break;
    case '-':
        std::cout << a - b << "\n";
        break;
    case '*':
        std::cout << a * b << "\n";
        break;
    default:
        std::cout << "?\n";
}`,
      hint: '`switch (sign)` with `case \'+\':` and so on.',
      input: '8 * 5\n',
      shows: '40',
      again: [{ input: '8 - 11\n', shows: '-3' }, { input: '7+2\n', shows: '9' }, { input: '9 & 2\n', shows: '?' }],
    }),
    inMain('hard', 'Roman digits', {
      prompt: 'Read one Roman digit and show its value: I is 1, V 5, X 10, L 50, C 100, D 500, M 1000. Small letters count too.',
      headers: ['cctype'],
      given: cpp`char digit = ' ';
std::cin >> digit;`,
      add: cpp`int value = 0;
switch (std::toupper(digit)) {
    case 'I': value = 1; break;
    case 'V': value = 5; break;
    case 'X': value = 10; break;
    case 'L': value = 50; break;
    case 'C': value = 100; break;
    case 'D': value = 500; break;
    case 'M': value = 1000; break;
}
std::cout << value << "\n";`,
      hint: '`switch (std::toupper(digit))` turns small letters into capitals first. Short cases may stand on one line.',
      input: 'x\n',
      shows: '10',
      again: [{ input: 'M\n', shows: '1000' }, { input: 'd\n', shows: '500' }, { input: 'I\n', shows: '1' }, { input: 'L\n', shows: '50' }, { input: 'v\n', shows: '5' }, { input: 'C\n', shows: '100' }],
    }),
    inMain('expert', 'The twelve days', {
      prompt: 'Use the running on: for day 3 the song lists `three hens`, `two doves`, `one partridge`. Read a day from 1 to 4 (4 begins with `four birds`) and show all gifts from that day down to 1, one per line.',
      given: cpp`int day = 0;
std::cin >> day;`,
      add: cpp`switch (day) {
    case 4:
        std::cout << "four birds\n";
        [[fallthrough]];
    case 3:
        std::cout << "three hens\n";
        [[fallthrough]];
    case 2:
        std::cout << "two doves\n";
        [[fallthrough]];
    case 1:
        std::cout << "one partridge\n";
}`,
      hint: 'Begin with `case 4:` and go down to `case 1:`, without `break`. Writing `[[fallthrough]];` at the end of a case tells readers and the compiler that you mean it.',
      input: '3\n',
      shows: 'three hens\ntwo doves\none partridge',
      again: [{ input: '1\n', shows: 'one partridge' }, { input: '4\n', shows: 'four birds\nthree hens\ntwo doves\none partridge' }],
      tests: [['Uses switch', uses('switch')]],
    }),
    inMain('expert', 'The school mark in words', {
      prompt: 'Read points from 0 to 100. Divide by 10 to get a few fixed values for a `switch`: from 90 `very good`, from 70 `good`, from 50 `passed`, below `failed`.',
      given: cpp`int points = 0;
std::cin >> points;`,
      add: cpp`switch (points / 10) {
    case 10:
    case 9:
        std::cout << "very good\n";
        break;
    case 8:
    case 7:
        std::cout << "good\n";
        break;
    case 6:
    case 5:
        std::cout << "passed\n";
        break;
    default:
        std::cout << "failed\n";
}`,
      hint: '`points / 10` is 10 for 100, 9 for 90 to 99, and so on. Cases can share a block.',
      input: '100\n',
      shows: 'very good',
      again: [{ input: '89\n', shows: 'good' }, { input: '50\n', shows: 'passed' }, { input: '49\n', shows: 'failed' }, { input: '90\n', shows: 'very good' }, { input: '70\n', shows: 'good' }],
      tests: [['Uses switch', uses('switch')]],
    }),
  ],
  questions: [
    mc('What does `break` do in a `switch`?', ['It leaves the switch', 'It stops the program', 'It jumps to the next case', 'It goes back to the start'], 0, 'Without it, the program runs on into the next case.'),
    mc('When does `default` run?', ['When no case fits', 'Always first', 'After every case', 'When there is an error'], 0, 'Like the last `else`.'),
    mc('What does this show for `n = 2`?\n```\nswitch (n) {\n    case 1: std::cout << "A";\n    case 2: std::cout << "B";\n    case 3: std::cout << "C";\n}\n```', ['BC', 'B', 'ABC', 'C'], 0, 'It jumps to case 2 and then runs on, because there is no `break`.'),
    mc('Which type can\'t be used in a `switch`?', ['std::string', 'int', 'char', 'A whole number read from the input'], 0, 'For texts, use `if` and `else if`.', fails('integer type', cpp`std::string s = "a";
switch (s) {
    default: break;
}`, ['string'])),
    mc('Which line is allowed?', ['case 5:', 'case > 5:', 'case n > 5:', 'case 5 to 9:'], 0, 'Only fixed single values can follow `case`.'),
    mc('How do two values share one block?', ['case 1: and case 2: directly below each other', 'case 1, 2:', 'case 1 && 2:', 'case 1 or 2:'], 0, 'The first one runs on into the second.', gives('x', cpp`int n = 1;
switch (n) {
    case 1:
    case 2:
        std::cout << "x";
}`)),
    mc('What happens when no case fits and there is no `default`?', ['Nothing, the program goes on after the switch', 'The first case runs', 'The last case runs', 'An error'], 0, 'Just like an `if` without an `else`.', gives('end', cpp`int n = 9;
switch (n) {
    case 1:
        std::cout << "one";
}
std::cout << "end";`)),
    mc('What does `[[fallthrough]];` say?', ['Running on into the next case is intended', 'The switch ends here', 'The case is skipped', 'An error was found'], 0, 'It changes nothing, but tells readers and the compiler.'),
    qShort('Which word is used for all values that no case names?', 'default', 'Usually it stands at the end.'),
  ],
})
