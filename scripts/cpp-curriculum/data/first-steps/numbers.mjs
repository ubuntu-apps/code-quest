// First steps: Whole-number arithmetic. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, fails, gives, inMain, makeTopic, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'numbers',
  title: 'Whole-number arithmetic',
  paragraphs: [
    'You calculate with `+`, `-`, `*` and `/`. There is one surprise: dividing two whole numbers gives a whole number. The part after the point is dropped, not rounded.',
    example(cpp`std::cout << 17 / 5 << "\n";
std::cout << 17 % 5 << "\n";`),
    '`17 / 5` is 3, because 5 fits into 17 three times. `%` gives the **remainder**, what is left over: 17 is 3 times 5, plus 2.',
    'The two together split things up: 135 minutes are `135 / 60` hours and `135 % 60` minutes. `n % 2` is 0 for even numbers, and `n % 10` is the last digit.',
    'Changing a variable by some amount is so common that there is a short way: `score += 10` is the same as `score = score + 10`. There are `-=`, `*=`, `/=` and `%=` too.',
    example(cpp`int coins = 20;
coins += 5;
coins *= 2;
coins++;
std::cout << coins << "\n";`),
    '`coins++` adds 1, and `coins--` takes 1 away. The name of the language comes from this: C++ is "C, one step further".',
    'Dividing a whole number by zero has no answer. CodeQuest stops the program there and tells you the line.',
  ],
  sandboxCode: program(cpp`int minutes = 135;
std::cout << minutes / 60 << " h " << minutes % 60 << " min\n";`),
  sandboxSnippets: [
    snippet('Divide and remainder', program(cpp`std::cout << 20 / 6 << "\n";
std::cout << 20 % 6 << "\n";`)),
    snippet('Last digit', program(cpp`int n = 7349;
std::cout << n % 10 << "\n";
std::cout << n / 10 << "\n";`)),
    snippet('Short forms', program(cpp`int n = 10;
n -= 3;
n *= 4;
n--;
std::cout << n << "\n";`)),
    snippet('Divide by zero', program(cpp`// Shows an error: there is no answer.
int people = 0;
std::cout << 12 / people << "\n";`)),
  ],
  readMore: CPPREF('language/operator_arithmetic', 'cppreference: arithmetic operators'),
  challenges: [
    inMain('easy', 'Full boxes', {
      prompt: 'Each box holds `size` eggs. Show how many boxes you can fill completely with `eggs` eggs.',
      given: cpp`int eggs = 50;
int size = 6;`,
      add: cpp`std::cout << eggs / size << "\n";`,
      hint: 'Dividing whole numbers drops the rest, which is just what you need here.',
      shows: '8',
      again: { swap: [['eggs = 50', 'eggs = 23'], ['size = 6', 'size = 10']], shows: '2' },
    }),
    inMain('easy', 'Eggs left over', {
      prompt: 'Now show how many eggs are left over when all the full boxes are packed.',
      given: cpp`int eggs = 50;
int size = 6;`,
      add: cpp`std::cout << eggs % size << "\n";`,
      hint: '`%` gives the remainder.',
      shows: '2',
      again: { swap: [['eggs = 50', 'eggs = 23'], ['size = 6', 'size = 10']], shows: '3' },
    }),
    inMain('easy', 'The short way', {
      prompt: 'Double `coins` with `*=`, then add 1 with `++`. Show the result.',
      given: cpp`int coins = 21;`,
      add: cpp`coins *= 2;
coins++;
std::cout << coins << "\n";`,
      hint: '`coins *= 2;` and `coins++;`',
      shows: '43',
      again: { swap: [['coins = 21', 'coins = 5']], shows: '11' },
      tests: [['Uses *=', uses('*=')], ['Uses ++', uses('++')]],
    }),
    inMain('medium', 'Hours and minutes', {
      prompt: 'Show `minutes` as hours and minutes, like `2 h 15 min`.',
      given: cpp`int minutes = 135;`,
      add: cpp`std::cout << minutes / 60 << " h " << minutes % 60 << " min\n";`,
      hint: '`minutes / 60` gives the hours, `minutes % 60` the rest.',
      shows: '2 h 15 min',
      again: { swap: [['minutes = 135', 'minutes = 604']], shows: '10 h 4 min' },
    }),
    inMain('medium', 'The last two digits', {
      prompt: 'Show the last two digits of `number` as a number. For 7349 that is `49`.',
      given: cpp`int number = 7349;`,
      add: cpp`std::cout << number % 100 << "\n";`,
      hint: 'The remainder after dividing by 100.',
      shows: '49',
      again: { swap: [['number = 7349', 'number = 1286']], shows: '86' },
    }),
    inMain('medium', 'Average too small', {
      prompt: 'The average of 4 and 9, without the part after the point, is 6. This program shows `8`. Repair it.',
      starter: cpp`int a = 4;
int b = 9;
std::cout << a + b / 2 << "\n";`,
      answer: cpp`int a = 4;
int b = 9;
std::cout << (a + b) / 2 << "\n";`,
      hint: '`/` comes before `+`. Put the sum in brackets.',
      shows: '6',
      again: { swap: [['a = 4', 'a = 20'], ['b = 9', 'b = 30']], shows: '25' },
    }),
    inMain('hard', 'Enough buses', {
      prompt: 'A bus holds `seats` people. Show how many buses are needed for `people` people. A bus that is only partly full counts too: 95 people need 2 buses of 50, and 100 also need 2.',
      given: cpp`int people = 95;
int seats = 50;`,
      add: cpp`std::cout << (people + seats - 1) / seats << "\n";`,
      hint: 'Add `seats - 1` before you divide. That pushes every started bus up to the next whole number, but leaves exactly full ones alone.',
      shows: '2',
      again: [
        { swap: [['people = 95', 'people = 100']], shows: '2' },
        { swap: [['people = 95', 'people = 101']], shows: '3' },
      ],
    }),
    inMain('hard', 'Turn it round', {
      prompt: '`number` has three digits. Show them the other way round, with nothing between: for 482, `284`.',
      given: cpp`int number = 482;`,
      add: cpp`std::cout << number % 10 << number / 10 % 10 << number / 100 << "\n";`,
      hint: 'The last digit is `number % 10`, the middle one `number / 10 % 10`, the first one `number / 100`.',
      shows: '284',
      again: { swap: [['number = 482', 'number = 150']], shows: '051' },
    }),
    inMain('expert', 'Fewest coins', {
      prompt: 'Pay `cents` with as few coins as possible: 25s, 10s, 5s and 1s. Show how many of each, like `3 1 0 4` for 89.',
      given: cpp`int cents = 89;`,
      add: cpp`std::cout << cents / 25 << " ";
cents %= 25;
std::cout << cents / 10 << " ";
cents %= 10;
std::cout << cents / 5 << " " << cents % 5 << "\n";`,
      hint: 'Take the largest coins first: `cents / 25`. Then go on with the rest: `cents %= 25;`.',
      shows: '3 1 0 4',
      again: { swap: [['cents = 89', 'cents = 41']], shows: '1 1 1 1' },
    }),
    inMain('expert', 'Which day will it be?', {
      prompt: 'The days are numbered 0 (Sunday) to 6 (Saturday). Today is `today`. Show the number of the day `ahead` days from now, and on the next line the day `ahead` days **ago**. `ahead` is never more than 700.',
      given: cpp`int today = 3;
int ahead = 100;`,
      add: cpp`std::cout << (today + ahead) % 7 << "\n";
std::cout << (today - ahead + 700) % 7 << "\n";`,
      hint: 'Going forward: `(today + ahead) % 7`. Going back, the number would get below zero, and so would the remainder. Add 700 first, which is exactly 100 weeks.',
      shows: '5\n1',
      again: { swap: [['today = 3', 'today = 0'], ['ahead = 100', 'ahead = 8']], shows: '1\n6' },
    }),
  ],
  questions: [
    mc('What does `std::cout << 7 / 2;` show?', ['3', '3.5', '4', '1'], 0, 'Two whole numbers give a whole number, and the rest is dropped.', gives('3', cpp`std::cout << 7 / 2;`)),
    mc('What is `7 % 2`?', ['1', '3', '3.5', '0'], 0, '7 is 3 times 2, with 1 left over.', gives('1', cpp`std::cout << 7 % 2;`)),
    mc('What is `n % 2` for an even number?', ['0', '1', '2', 'n'], 0, 'Even numbers leave nothing over.', gives('0', cpp`int n = 48;
std::cout << n % 2;`)),
    mc('After `int n = 5;` and `n += 3;`, what is `n`?', ['8', '3', '53', '5'], 0, '`n += 3` is short for `n = n + 3`.', gives('8', cpp`int n = 5;
n += 3;
std::cout << n;`)),
    mc('What does `n--` do?', ['It takes 1 away from n', 'It takes 2 away from n', 'It makes n negative', 'It sets n to 0'], 0, 'And `n++` adds 1.', gives('4', cpp`int n = 5;
n--;
std::cout << n;`)),
    mc('What is `3 / 5`?', ['0', '0.6', '1', 'An error'], 0, '5 fits into 3 no times at all.', gives('0', cpp`std::cout << 3 / 5;`)),
    mc('What happens at `10 / people` when `people` is 0?', ['The program stops with an error', 'It gives 0', 'It gives 10', 'It gives a very large number'], 0, 'There is no answer to a division by zero.', fails('divide', cpp`int people = 0;
std::cout << 10 / people;`)),
    mc('What does `std::cout << 2 * 3 % 4;` show?', ['2', '6', '1.5', '0'], 0, '`*` and `%` have the same rank and go from left to right: 6, and then the remainder by 4.', gives('2', cpp`std::cout << 2 * 3 % 4;`)),
    qShort('What is `29 % 10`?', '9', 'The remainder by 10 is the last digit.', gives('9', cpp`std::cout << 29 % 10;`)),
  ],
})
