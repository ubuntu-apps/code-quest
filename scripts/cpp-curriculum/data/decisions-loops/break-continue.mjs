// Decisions and loops: break and continue. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, exampleWith, gives, inMain, makeTopic, mc, program, programWith, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'break_continue',
  title: 'break and continue',
  paragraphs: [
    '`break` leaves a loop at once. It is useful when you have found what you were looking for.',
    example(cpp`int number = 91;
for (int i = 2; i < number; i++) {
    if (number % i == 0) {
        std::cout << i << " divides " << number << "\n";
        break;
    }
}`),
    '`continue` skips the rest of **this** round and goes on with the next one. It is good for things you want to leave out.',
    example(cpp`for (int i = 1; i <= 6; i++) {
    if (i == 4) {
        continue;
    }
    std::cout << i << " ";
}
std::cout << "\n";`),
    '`while (true)` never ends by itself. Together with `break`, you can check in the middle of the loop, which suits questions that are repeated until the answer is good.',
    exampleWith(['string'], cpp`std::string word;
while (true) {
    if (!(std::cin >> word) || word == "stop") {
        break;
    }
    std::cout << word << "!\n";
}`),
    'Check that the input hasn\'t ended, as this example does. Otherwise the loop would go on for ever.',
    'In a `for` loop, `i++` still runs after `continue`. In a `while` loop there is no such step: if your `n++` stands below the `continue`, it is skipped too, and the loop hangs.',
    '`break` leaves only the innermost loop, or the innermost `switch`.',
  ],
  sandboxCode: program(cpp`for (int i = 1; i <= 100; i++) {
    if (i * i > 50) {
        std::cout << "The first square above 50: " << i * i << "\n";
        break;
    }
}`),
  sandboxSnippets: [
    snippet('Leave some out', program(cpp`for (int i = 1; i <= 10; i++) {
    if (i % 3 == 0) {
        continue;
    }
    std::cout << i << " ";
}
std::cout << "\n";`)),
    snippet('Until stop', programWith(['string'], cpp`std::string word;
int count = 0;
while (std::cin >> word) {
    if (word == "stop") {
        break;
    }
    count++;
}
std::cout << count << " words\n";`)),
    snippet('A loop that hangs', program(cpp`// Shows an error: it never ends, because continue skips n++.
int n = 0;
while (n < 5) {
    if (n == 2) {
        continue;
    }
    std::cout << n << "\n";
    n++;
}`)),
  ],
  readMore: CPPREF('language/break', 'cppreference: break statement'),
  challenges: [
    inMain('easy', 'Stop at the first', {
      prompt: 'Read numbers and show the first negative one. Then stop. There is always one.',
      add: cpp`int n = 0;
while (std::cin >> n) {
    if (n < 0) {
        std::cout << n << "\n";
        break;
    }
}`,
      hint: 'Show the number when `n < 0`, and leave the loop with `break;`.',
      input: '5 0 -3 8 -9\n',
      shows: '-3',
      again: { input: '-1 -2\n', shows: '-1' },
    }),
    inMain('easy', 'Without thirteen', {
      prompt: 'A hotel has floors 1 to `top`, but no floor 13. Show all floors with a space after each, using `continue`.',
      given: cpp`int top = 15;`,
      add: cpp`for (int floor = 1; floor <= top; floor++) {
    if (floor == 13) {
        continue;
    }
    std::cout << floor << " ";
}
std::cout << "\n";`,
      hint: 'If `floor == 13`, `continue;` jumps to the next one.',
      shows: '1 2 3 4 5 6 7 8 9 10 11 12 14 15',
      again: { swap: [['top = 15', 'top = 5']], shows: '1 2 3 4 5' },
      tests: [['Uses continue', uses('continue')]],
    }),
    inMain('easy', 'Sum until stop', {
      prompt: 'Read words. Count them until `stop` comes, and show the count. `stop` itself doesn\'t count.',
      headers: ['string'],
      add: cpp`std::string word;
int count = 0;
while (std::cin >> word) {
    if (word == "stop") {
        break;
    }
    count++;
}
std::cout << count << "\n";`,
      hint: 'Check for `"stop"` before you count.',
      input: 'red blue green stop yellow\n',
      shows: '3',
      again: [{ input: 'stop\n', shows: '0' }, { input: 'a b\n', shows: '2' }],
    }),
    inMain('medium', 'Only the positive ones', {
      prompt: 'Read numbers and add up only those above 0. Skip the others with `continue`.',
      add: cpp`int n = 0, sum = 0;
while (std::cin >> n) {
    if (n <= 0) {
        continue;
    }
    sum += n;
}
std::cout << sum << "\n";`,
      hint: 'If `n <= 0`, `continue;`. Below it, add.',
      input: '5 -3 10 0 -8 1\n',
      shows: '16',
      again: { input: '-1 -1\n', shows: '0' },
      tests: [['Uses continue', uses('continue')]],
    }),
    inMain('medium', 'The hanging loop', {
      prompt: 'This should show 0 1 3 4, but it hangs at 2. Repair it. You may turn it into a `for` loop.',
      starter: cpp`int skip = 2;
int n = 0;
while (n < 5) {
    if (n == skip) {
        continue;
    }
    std::cout << n << " ";
    n++;
}
std::cout << "\n";`,
      answer: cpp`int skip = 2;
for (int n = 0; n < 5; n++) {
    if (n == skip) {
        continue;
    }
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'In a `for` loop, `n++` runs even after `continue`.',
      shows: '0 1 3 4',
      again: { swap: [['skip = 2', 'skip = 0']], shows: '1 2 3 4' },
    }),
    inMain('medium', 'Three tries', {
      prompt: 'The PIN is `4711`. Read up to three tries. Show `wrong` for each wrong one. When it is right, show `open` and stop. After three wrong ones, show `blocked`.',
      given: cpp`int pin = 4711;`,
      add: cpp`bool open = false;
for (int i = 0; i < 3; i++) {
    int guess = 0;
    std::cin >> guess;
    if (guess == pin) {
        open = true;
        break;
    }
    std::cout << "wrong\n";
}
std::cout << (open ? "open" : "blocked") << "\n";`,
      hint: 'Remember with a `bool` whether it was right, so that you know after the loop which word to show.',
      input: '1234 4711 9999\n',
      shows: 'wrong\nopen',
      again: [{ input: '1 2 3\n', shows: 'wrong\nwrong\nwrong\nblocked' }, { input: '4711\n', shows: 'open' }],
    }),
    inMain('hard', 'Is it a prime?', {
      prompt: 'Read a number. Show `prime` if only 1 and itself divide it, otherwise `not prime`. 0 and 1 aren\'t primes. It is enough to try as long as `i * i <= n`.',
      add: cpp`int n = 0;
std::cin >> n;
bool prime = n >= 2;
for (int i = 2; i * i <= n; i++) {
    if (n % i == 0) {
        prime = false;
        break;
    }
}
std::cout << (prime ? "prime" : "not prime") << "\n";`,
      hint: 'Start with `bool prime = n >= 2;`. As soon as something divides `n`, it is false, and you can stop.',
      input: '97\n',
      shows: 'prime',
      again: [{ input: '91\n', shows: 'not prime' }, { input: '1\n', shows: 'not prime' }, { input: '2\n', shows: 'prime' }, { input: '25\n', shows: 'not prime' }],
    }),
    inMain('hard', 'Where is it?', {
      prompt: 'Read a word and a letter. Show the index where the letter comes first, or `-1` if it isn\'t in the word.',
      headers: ['string'],
      given: cpp`std::string word;
char letter = ' ';
std::cin >> word >> letter;`,
      add: cpp`int found = -1;
for (std::size_t i = 0; i < word.size(); i++) {
    if (word[i] == letter) {
        found = static_cast<int>(i);
        break;
    }
}
std::cout << found << "\n";`,
      hint: 'Start with `int found = -1;`. When you find the letter, store the index and stop with `break`.',
      input: 'banana n\n',
      shows: '2',
      again: [{ input: 'tea x\n', shows: '-1' }, { input: 'tea t\n', shows: '0' }],
    }),
    inMain('expert', 'The cash box', {
      prompt: 'Read commands: `in 50` adds money, `out 20` takes some, `end` stops. If there isn\'t enough, show `not enough` and take nothing. Skip amounts that are not above 0. At the end show the balance.',
      headers: ['string'],
      add: cpp`std::string command;
int balance = 0;
while (std::cin >> command) {
    if (command == "end") {
        break;
    }
    int amount = 0;
    std::cin >> amount;
    if (amount <= 0) {
        continue;
    }
    if (command == "in") {
        balance += amount;
    } else if (amount > balance) {
        std::cout << "not enough\n";
    } else {
        balance -= amount;
    }
}
std::cout << balance << "\n";`,
      hint: 'First check for `end`. Then read the amount and `continue` if it is 0 or less. After that, handle `in` and `out`.',
      input: 'in 50\nout 20\nout 40\nin -5\nend\nin 99\n',
      shows: 'not enough\n30',
      again: [{ input: 'end\n', shows: '0' }, { input: 'in 10\nout 10\nend\n', shows: '0' }],
    }),
    inMain('expert', 'All primes up to n', {
      prompt: 'Read `n` and show all primes up to `n` with a space after each. For 20: `2 3 5 7 11 13 17 19`.',
      add: cpp`int n = 0;
std::cin >> n;
for (int number = 2; number <= n; number++) {
    bool prime = true;
    for (int i = 2; i * i <= number; i++) {
        if (number % i == 0) {
            prime = false;
            break;
        }
    }
    if (prime) {
        std::cout << number << " ";
    }
}
std::cout << "\n";`,
      hint: 'A loop over the numbers, and in it your prime check with a loop of its own. `break` leaves only the inner one.',
      input: '20\n',
      shows: '2 3 5 7 11 13 17 19',
      again: [{ input: '2\n', shows: '2' }, { input: '30\n', shows: '2 3 5 7 11 13 17 19 23 29' }],
    }),
  ],
  questions: [
    mc('What does `break` do in a loop?', ['It ends the loop', 'It ends the round', 'It ends the program', 'It pauses the loop'], 0, 'The program goes on after the loop.'),
    mc('What does `continue` do?', ['It goes on with the next round', 'It ends the loop', 'It repeats the round', 'Nothing'], 0, 'Only the rest of this round is skipped.'),
    mc('What does this show?\n```\nfor (int i = 1; i <= 5; i++) {\n    if (i == 3) {\n        break;\n    }\n    std::cout << i;\n}\n```', ['12', '1245', '123', '345'], 0, 'At 3 the loop is over.', gives('12', cpp`for (int i = 1; i <= 5; i++) {
    if (i == 3) {
        break;
    }
    std::cout << i;
}`)),
    mc('And with `continue` instead of `break`?', ['1245', '12', '12345', '3'], 0, 'Only the 3 is left out.', gives('1245', cpp`for (int i = 1; i <= 5; i++) {
    if (i == 3) {
        continue;
    }
    std::cout << i;
}`)),
    mc('How does a `while (true)` loop end?', ['With break', 'By itself', 'With continue', 'With else'], 0, 'Its condition never becomes false.'),
    mc('Two loops, one inside the other. What does `break` in the inner one leave?', ['Only the inner loop', 'Both loops', 'Only the outer loop', 'The program'], 0, 'The outer one goes on with its next round.', gives('11', cpp`for (int a = 0; a < 2; a++) {
    for (int b = 0; b < 5; b++) {
        std::cout << 1;
        break;
    }
}`)),
    mc('Why is `continue` risky in a `while` loop?', ['The step below it is skipped too', 'It is slow', 'It ends the loop', 'It isn\'t allowed'], 0, 'If `n++` is skipped, the loop can hang.'),
    mc('Does `i++` run after `continue` in a `for` loop?', ['Yes', 'No', 'Only in the first round', 'Only with break'], 0, 'The step belongs to the loop itself.'),
    qShort('Which word leaves a loop at once?', 'break', 'The same word also ends a case in `switch`.'),
  ],
})
