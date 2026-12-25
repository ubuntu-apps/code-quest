// Decisions and loops: Totals, counts and the best. Lesson, Try-it snippets, challenges and quiz.
import { avoids, cpp, CPPREF, example, gives, inMain, makeTopic, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'loop_patterns',
  title: 'Totals, counts and the best',
  paragraphs: [
    'A few patterns come back in nearly every program. All of them have a variable that is made **before** the loop and changed inside it.',
    '**Total**: start at 0 and add. **Count**: start at 0 and add 1 whenever something is true.',
    example(cpp`int n = 0, total = 0, large = 0;
while (std::cin >> n) {
    total += n;
    if (n > 100) {
        large++;
    }
}
std::cout << total << " in all, " << large << " above 100\n";`),
    'For a **product**, start at 1. With 0, everything would stay 0.',
    '**The largest** or the smallest: take the first value as the best so far, and change it whenever something better comes. Starting at 0 would be wrong when all values are negative.',
    example(cpp`int best = 0;
std::cin >> best;
int n = 0;
while (std::cin >> n) {
    if (n > best) {
        best = n;
    }
}
std::cout << "Best: " << best << "\n";`),
    '**Found or not**: a `bool` that starts as `false` and becomes `true` when it happens. It never goes back.',
    'An `int` holds numbers up to about 2 billion (2147483647). Products grow fast, so take `long long` for them: it goes up to about 9 with 18 zeros. CodeQuest tells you when an `int` gets too large.',
  ],
  sandboxCode: program(cpp`long long product = 1;
for (int i = 1; i <= 15; i++) {
    product *= i;
    std::cout << i << ": " << product << "\n";
}`),
  sandboxSnippets: [
    snippet('Count some', program(cpp`int count = 0;
for (int i = 1; i <= 100; i++) {
    if (i % 7 == 0) {
        count++;
    }
}
std::cout << count << "\n";`)),
    snippet('Was there one?', program(cpp`int n = 0;
bool negative = false;
while (std::cin >> n) {
    if (n < 0) {
        negative = true;
    }
}
std::cout << std::boolalpha << negative << "\n";`)),
    snippet('Too large for int', program(cpp`// Shows an error: the product gets too large for an int.
int product = 1;
for (int i = 1; i <= 15; i++) {
    product *= i;
}
std::cout << product << "\n";`)),
  ],
  readMore: CPPREF('language/types', 'cppreference: the sizes of the number types'),
  challenges: [
    inMain('easy', 'How many passed?', {
      prompt: 'Read points until the input ends. Show how many of them are 50 or more.',
      add: cpp`int points = 0, passed = 0;
while (std::cin >> points) {
    if (points >= 50) {
        passed++;
    }
}
std::cout << passed << "\n";`,
      hint: 'Start `passed` at 0, and add 1 inside an `if`.',
      input: '72 49 50 12 95\n',
      shows: '3',
      again: [{ input: '10 20\n', shows: '0' }, { input: '50\n', shows: '1' }],
    }),
    inMain('easy', 'All multiplied', {
      prompt: 'Read numbers until the input ends and show them multiplied together. Only the starting value is wrong here.',
      starter: cpp`int n = 0;
int product = 0;
while (std::cin >> n) {
    product *= n;
}
std::cout << product << "\n";`,
      answer: cpp`int n = 0;
int product = 1;
while (std::cin >> n) {
    product *= n;
}
std::cout << product << "\n";`,
      hint: '0 times anything stays 0. Start at 1.',
      input: '2 5 7\n',
      shows: '70',
      again: { input: '3 -4\n', shows: '-12' },
    }),
    inMain('easy', 'Sum of the even ones', {
      prompt: 'Show the sum of all **even** numbers from 1 to `n`.',
      given: cpp`int n = 10;`,
      add: cpp`int sum = 0;
for (int i = 2; i <= n; i += 2) {
    sum += i;
}
std::cout << sum << "\n";`,
      hint: 'Count in steps of 2, starting at 2. Or check `i % 2 == 0` in every round.',
      shows: '30',
      again: [{ swap: [['n = 10', 'n = 7']], shows: '12' }, { swap: [['n = 10', 'n = 1']], shows: '0' }],
    }),
    inMain('medium', 'The coldest day', {
      prompt: 'Read temperatures and show the lowest. There is at least one, and all of them may be above 0.',
      add: cpp`int lowest = 0;
std::cin >> lowest;
int n = 0;
while (std::cin >> n) {
    if (n < lowest) {
        lowest = n;
    }
}
std::cout << lowest << "\n";`,
      hint: 'Read the first temperature straight into `lowest`, then the others in a loop.',
      input: '12 7 9 15\n',
      shows: '7',
      again: [{ input: '-3 4 -11 0\n', shows: '-11' }, { input: '21\n', shows: '21' }],
    }),
    inMain('medium', 'The average', {
      prompt: 'Read whole numbers and show their average with 2 decimals. If there are none, show `no numbers`.',
      headers: ['iomanip'],
      add: cpp`int n = 0, sum = 0, count = 0;
while (std::cin >> n) {
    sum += n;
    count++;
}
if (count == 0) {
    std::cout << "no numbers\n";
} else {
    std::cout << std::fixed << std::setprecision(2) << static_cast<double>(sum) / count << "\n";
}`,
      hint: 'You need the sum **and** the count. Check that the count isn\'t 0 before you divide, and divide as `double`.',
      input: '4 8 9\n',
      shows: '7.00',
      again: [{ input: '1 2\n', shows: '1.50' }, { input: '', shows: 'no numbers' }],
    }),
    inMain('medium', 'Did it rain?', {
      prompt: 'Read the rain of each day in mm. Show `yes` if at least one day had more than 0, otherwise `no`.',
      add: cpp`double rain = 0;
bool wet = false;
while (std::cin >> rain) {
    if (rain > 0) {
        wet = true;
    }
}
std::cout << (wet ? "yes" : "no") << "\n";`,
      hint: 'Start with `bool wet = false;`, set it to `true` when it rains, and never back to `false`.',
      input: '0 0 1.5 0\n',
      shows: 'yes',
      again: [{ input: '0 0 0\n', shows: 'no' }, { input: '3 0\n', shows: 'yes' }],
    }),
    inMain('hard', 'Factorial', {
      prompt: 'Read `n` (up to 20) and show 1 times 2 times 3 and so on up to `n`. For 20 this is `2432902008176640000`, far too large for an `int`.',
      add: cpp`int n = 0;
std::cin >> n;
long long product = 1;
for (int i = 2; i <= n; i++) {
    product *= i;
}
std::cout << product << "\n";`,
      hint: 'Use `long long product = 1;`.',
      input: '20\n',
      shows: '2432902008176640000',
      again: [{ input: '5\n', shows: '120' }, { input: '0\n', shows: '1' }],
      tests: [['Works it out', avoids('2432902008176640000')]],
    }),
    inMain('hard', 'Best player', {
      prompt: 'Read pairs of a name and points until the input ends. Show the player with the most points, like `Kim with 88`. If two have the same, the first one counts.',
      headers: ['string'],
      add: cpp`std::string best;
int most = 0;
std::cin >> best >> most;
std::string name;
int points = 0;
while (std::cin >> name >> points) {
    if (points > most) {
        most = points;
        best = name;
    }
}
std::cout << best << " with " << most << "\n";`,
      hint: 'Two variables for the best so far: the name and the points. Change both together. `while (std::cin >> name >> points)` reads one pair per round.',
      input: 'Ana 71\nKim 88\nBen 88\nOmar 64\n',
      shows: 'Kim with 88',
      again: { input: 'Eva 5\nJo 3\n', shows: 'Eva with 5' },
    }),
    inMain('expert', 'The second best', {
      prompt: 'Read at least two different numbers and show the second largest value. `9 4 9 7` gives `7`: the 9 counts only once.',
      add: cpp`int first = 0, second = 0, n = 0;
std::cin >> first;
bool has_second = false;
while (std::cin >> n) {
    if (n > first) {
        second = first;
        has_second = true;
        first = n;
    } else if (n < first && (!has_second || n > second)) {
        second = n;
        has_second = true;
    }
}
std::cout << second << "\n";`,
      hint: 'When a new best comes, the old best becomes the second. Otherwise, a number below the best may still be better than the second. Remember with a `bool` whether there is a second one yet.',
      input: '9 4 9 7\n',
      shows: '7',
      again: [{ input: '1 2 3\n', shows: '2' }, { input: '-5 -9\n', shows: '-9' }, { input: '8 8 3\n', shows: '3' }],
    }),
    inMain('expert', 'The longest run', {
      prompt: 'Read numbers and show how many times the same number came in a row, at most. `4 4 7 7 7 4` gives `3`. An empty input gives 0.',
      add: cpp`int n = 0, last = 0, run = 0, longest = 0;
while (std::cin >> n) {
    if (run > 0 && n == last) {
        run++;
    } else {
        run = 1;
    }
    if (run > longest) {
        longest = run;
    }
    last = n;
}
std::cout << longest << "\n";`,
      hint: 'Keep the last number and the length of the run right now. If the number is the same, the run grows, otherwise it begins again at 1. After each step, compare with the longest so far.',
      input: '4 4 7 7 7 4\n',
      shows: '3',
      again: [{ input: '1 2 3\n', shows: '1' }, { input: '0 0 0 0\n', shows: '4' }, { input: '', shows: '0' }],
    }),
  ],
  questions: [
    mc('Where does the variable for a total belong?', ['Before the loop', 'Inside the loop', 'After the loop', 'In the condition'], 0, 'Inside, it would begin again at 0 in every round.'),
    mc('Which start value is right for a product?', ['1', '0', '-1', '2'], 0, '1 times something changes nothing.'),
    mc('Why shouldn\'t the largest value start at 0?', ['If all values are negative, 0 would win', '0 is not a number', 'It would count twice', 'It should'], 0, 'Take the first value instead.'),
    mc('What does this show?\n```\nint count = 0;\nfor (int i = 1; i <= 9; i++) {\n    if (i % 4 == 0) {\n        count++;\n    }\n}\nstd::cout << count;\n```', ['2', '4', '9', '3'], 0, 'Only 4 and 8.', gives('2', cpp`int count = 0;
for (int i = 1; i <= 9; i++) {
    if (i % 4 == 0) {
        count++;
    }
}
std::cout << count;`)),
    mc('About how large can an `int` get?', ['2 billion', '32000', '1 million', 'There is no limit'], 0, 'Exactly 2147483647. For more, use `long long`.'),
    mc('What is a `bool` like `found` good for?', ['To remember that something has happened', 'To count', 'To add', 'To end the program'], 0, 'It starts as false and becomes true.'),
    mc('What does this show?\n```\nint total = 0;\nfor (int i = 1; i <= 4; i++) {\n    total += i * i;\n}\nstd::cout << total;\n```', ['30', '10', '16', '24'], 0, '1 + 4 + 9 + 16.', gives('30', cpp`int total = 0;
for (int i = 1; i <= 4; i++) {
    total += i * i;
}
std::cout << total;`)),
    mc('What must you check before you work out an average?', ['That there is at least one number', 'That the sum is positive', 'That all numbers are even', 'Nothing'], 0, 'Otherwise you divide by zero.'),
    qShort('Which type holds much larger whole numbers than `int`?', 'long long', 'Two words, up to about 9 with 18 zeros.'),
  ],
})
