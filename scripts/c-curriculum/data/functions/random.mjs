// Functions: Random numbers. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, exampleWith, fnExample, fnGives, fnProgram, fnTask, gives, isTrue, makeTopic, matches, mc, programWith, qShort, snippet } from '../_builders.mjs'

const S = ['stdlib.h']
const ST = ['stdlib.h', 'time.h']

/** True when `call` always lies from low to high in many tries, and both limits come up. */
const covers = (call, low, high) => isTrue(`({ int ok = 1, min = 0, max = 0; for (int i = 0; i < 5000; i++) { int r = ${call}; if (r < ${low} || r > ${high}) ok = 0; if (r == ${low}) min = 1; if (r == ${high}) max = 1; } ok && min && max; })`)

export default makeTopic({
  id: 'random_numbers',
  title: 'Random numbers',
  paragraphs: [
    'For a game you need a die, a shuffled deck or a surprise. The function `rand()` from `stdlib.h` gives a random whole number, from 0 up to a very large one.',
    exampleWith(S, c`printf("%d\n", rand());
printf("%d\n", rand());`),
    'You rarely want such large numbers. The remainder helps: `rand() % 6` is always 0 to 5. Add 1, and you have a die: 1 to 6.',
    'Put that in a function, and you never have to think about it again:',
    fnExample(c`int roll(int sides) {
    return rand() % sides + 1;
}`, c`for (int i = 0; i < 5; i++) {
    printf("%d ", roll(6));
}
printf("\n");`, S),
    'Run it again: you get the **same** numbers! `rand` isn\'t really random. It calculates each number from the one before, and always begins at the same place. For testing, that is handy.',
    'For a real game, choose another starting place with `srand`. The current time is different at every run, so use that: `srand(time(NULL));`. `time` needs `#include <time.h>`. Do this **once**, at the start of `main`, and not before every `rand()`.',
    fnExample(c`int roll(int sides) {
    return rand() % sides + 1;
}`, c`srand(time(NULL));
printf("You rolled %d\n", roll(6));`, ST),
    'For a number from `low` to `high`, count how many possible values there are: `high - low + 1`. So: `low + rand() % (high - low + 1)`.',
    '`rand` is fine for games and exercises, but never use it for passwords or anything else that must be secret.',
  ],
  sandboxCode: fnProgram(c`int roll(int sides) {
    return rand() % sides + 1;
}`, c`srand(time(NULL));
int first = roll(6);
int second = roll(6);
printf("%d and %d: %d together\n", first, second, first + second);`, ST),
  sandboxSnippets: [
    snippet('Always the same', programWith(S, c`for (int i = 0; i < 5; i++) {
    printf("%d ", rand() % 100);
}
printf("\n");`)),
    snippet('Heads or tails', programWith(ST, c`srand(time(NULL));
printf("%s\n", rand() % 2 == 0 ? "Heads" : "Tails");`)),
    snippet('A random letter', fnProgram(c`char random_letter(void) {
    return 'a' + rand() % 26;
}`, c`srand(time(NULL));
for (int i = 0; i < 8; i++) {
    printf("%c", random_letter());
}
printf("\n");`, ST)),
    snippet('Is the die fair?', fnProgram(c`int roll(int sides) {
    return rand() % sides + 1;
}`, c`int sixes = 0;
for (int i = 0; i < 60000; i++) {
    if (roll(6) == 6) {
        sixes++;
    }
}
printf("%d of about 10000\n", sixes);`, S)),
  ],
  readMore: CPPREF('numeric/random/rand', 'cppreference: rand'),
  challenges: [
    fnTask('easy', 'A die', {
      prompt: 'Write a function `roll` that returns a random number from 1 to 6. `main` rolls it 1000 times and shows the lowest and the highest result.',
      headers: S,
      write: c`int roll(void) {
    return rand() % 6 + 1;
}`,
      main: c`int low = 6, high = 1;
for (int i = 0; i < 1000; i++) {
    int n = roll();
    if (n < low) {
        low = n;
    }
    if (n > high) {
        high = n;
    }
}
printf("%d %d\n", low, high);`,
      hint: '`rand() % 6` gives 0 to 5. Add 1.',
      shows: '1 6',
      tests: [['Always 1 to 6', covers('roll()', 1, 6)], ['Uses rand', matches('\\brand\\s*\\(\\s*\\)')]],
    }),
    fnTask('easy', 'Heads or tails', {
      prompt: 'Write a function `flip` that returns `\'H\'` or `\'T\'`, each about half of the time.',
      headers: S,
      write: c`char flip(void) {
    return rand() % 2 == 0 ? 'H' : 'T';
}`,
      main: c`int heads = 0, tails = 0;
for (int i = 0; i < 1000; i++) {
    char side = flip();
    heads += side == 'H';
    tails += side == 'T';
}
printf("%d\n", heads + tails);
printf("%s\n", heads > 400 && tails > 400 ? "Fair" : "Not fair");`,
      hint: '`rand() % 2` is 0 or 1. Choose a letter with `? :`.',
      shows: '1000\nFair',
      tests: [['Gives only H and T, and both', isTrue("({ int h = 0, t = 0; for (int i = 0; i < 2000; i++) { char s = flip(); h += s == 'H'; t += s == 'T'; } h + t == 2000 && h > 800 && t > 800; })")]],
    }),
    fnTask('easy', 'Any number of sides', {
      prompt: 'Some games have dice with 4, 12 or 20 sides. Write a function `roll` that takes the number of sides and returns a number from 1 up to that number.',
      headers: S,
      write: c`int roll(int sides) {
    return rand() % sides + 1;
}`,
      main: c`// With one side it is always 1
printf("%d\n", roll(1));`,
      hint: 'Use the parameter in place of 6: `rand() % sides + 1`.',
      shows: '1',
      tests: [['roll(4) gives 1 to 4', covers('roll(4)', 1, 4)], ['roll(20) gives 1 to 20', covers('roll(20)', 1, 20)]],
    }),
    fnTask('medium', 'From low to high', {
      prompt: 'Write a function `between` that returns a random whole number from `low` to `high`, both included.',
      headers: S,
      write: c`int between(int low, int high) {
    return low + rand() % (high - low + 1);
}`,
      main: c`printf("%d\n", between(5, 5));`,
      hint: 'There are `high - low + 1` possible values. Start counting at `low`.',
      shows: '5',
      tests: [['between(10, 15) gives 10 to 15', covers('between(10, 15)', 10, 15)], ['between(-3, 3) gives -3 to 3', covers('between(-3, 3)', -3, 3)]],
    }),
    fnTask('medium', 'The die that never gives 6', {
      prompt: 'This die gives 0 to 5. Fix `roll`, so it gives 1 to 6. (`rand() % 7` isn\'t the answer.)',
      starter: fnProgram(c`int roll(void) {
    return rand() % 6;
}`, c`int sixes = 0, zeros = 0;
for (int i = 0; i < 1000; i++) {
    int n = roll();
    sixes += n == 6;
    zeros += n == 0;
}
printf("%s %s\n", sixes > 0 ? "sixes" : "no sixes", zeros > 0 ? "zeros" : "no zeros");`, S),
      answer: fnProgram(c`int roll(void) {
    return rand() % 6 + 1;
}`, c`int sixes = 0, zeros = 0;
for (int i = 0; i < 1000; i++) {
    int n = roll();
    sixes += n == 6;
    zeros += n == 0;
}
printf("%s %s\n", sixes > 0 ? "sixes" : "no sixes", zeros > 0 ? "zeros" : "no zeros");`, S),
      hint: 'Move every result one up.',
      shows: 'sixes no zeros',
      tests: [['Always 1 to 6', covers('roll()', 1, 6)]],
    }),
    fnTask('medium', 'Random letters', {
      prompt: 'Write a function `random_letter` that returns a random capital letter, from `A` to `Z`.',
      headers: S,
      write: c`char random_letter(void) {
    return 'A' + rand() % 26;
}`,
      main: c`int wrong = 0;
for (int i = 0; i < 1000; i++) {
    char letter = random_letter();
    if (letter < 'A' || letter > 'Z') {
        wrong++;
    }
}
printf("%d wrong\n", wrong);`,
      hint: 'Letters have codes in order, so `\'A\' + 25` is `\'Z\'`. There are 26 of them.',
      shows: '0 wrong',
      tests: [['Gives A to Z, both included', covers('random_letter()', "'A'", "'Z'")]],
    }),
    fnTask('hard', 'One time in ten', {
      prompt: 'Write a function `chance` that takes a percentage and returns `true` that often. `chance(10)` is true about 10 times in 100, `chance(0)` never, and `chance(100)` always.',
      headers: [...S, 'stdbool.h'],
      write: c`bool chance(int percent) {
    return rand() % 100 < percent;
}`,
      main: c`printf("%d %d\n", chance(0), chance(100));`,
      hint: '`rand() % 100` gives 0 to 99, each as often. How many of those are below `percent`?',
      shows: '0 1',
      tests: [
        ['chance(10) is true about 10% of the time', isTrue('({ int n = 0; for (int i = 0; i < 20000; i++) n += chance(10); n > 1700 && n < 2300; })')],
        ['chance(75) is true about 75% of the time', isTrue('({ int n = 0; for (int i = 0; i < 20000; i++) n += chance(75); n > 14500 && n < 15500; })')],
        ['chance(0) never, chance(100) always', isTrue('({ int ok = 1; for (int i = 0; i < 2000; i++) ok = ok && !chance(0) && chance(100); ok; })')],
      ],
    }),
    fnTask('hard', 'Until you roll a six', {
      prompt: 'Write a function `rolls_until` that takes a number from 1 to 6. It keeps rolling until that number comes, and returns how many rolls it took, including the last. `roll` is ready.',
      headers: S,
      above: c`int roll(void) {
    return rand() % 6 + 1;
}`,
      write: c`int rolls_until(int wanted) {
    int count = 1;
    while (roll() != wanted) {
        count++;
    }
    return count;
}`,
      main: c`int total = 0;
for (int i = 0; i < 6000; i++) {
    total += rolls_until(6);
}
printf("On average about %.0f\n", total / 6000.0);`,
      hint: 'Start counting at 1, and add 1 while `roll() != wanted`.',
      shows: 'On average about 6',
      tests: [
        ['It takes at least 1 roll, sometimes exactly 1', isTrue('({ int ok = 1, one = 0; for (int i = 0; i < 2000; i++) { int n = rolls_until(3); if (n < 1) ok = 0; if (n == 1) one++; } ok && one > 200 && one < 480; })')],
        ['On average it takes about 6', isTrue('({ long long t = 0; for (int i = 0; i < 20000; i++) t += rolls_until(1); t > 114000 && t < 126000; })')],
      ],
    }),
    fnTask('expert', 'Two dice', {
      prompt: 'With two dice, 7 comes up more often than 2. Write `roll_two`, which returns the sum of two rolls, and `times_rolled`, which rolls two dice 36000 times and returns how often the sum was `wanted`. `roll` is ready.',
      headers: S,
      above: c`int roll(void) {
    return rand() % 6 + 1;
}`,
      write: c`int roll_two(void) {
    return roll() + roll();
}

int times_rolled(int wanted) {
    int count = 0;
    for (int i = 0; i < 36000; i++) {
        if (roll_two() == wanted) {
            count++;
        }
    }
    return count;
}`,
      main: c`printf("%d\n", times_rolled(1));
printf("%s\n", times_rolled(7) > 3 * times_rolled(2) ? "7 is far more common" : "Something is wrong");`,
      hint: 'Really roll twice: `roll() + roll()`, not `2 * roll()`.',
      shows: '0\n7 is far more common',
      tests: [
        ['roll_two gives 2 to 12', covers('roll_two()', 2, 12)],
        ['7 comes about 6000 times', isTrue('({ int n = times_rolled(7); n > 5600 && n < 6400; })')],
        ['2 comes about 1000 times', isTrue('({ int n = times_rolled(2); n > 850 && n < 1150; })')],
      ],
    }),
    fnTask('expert', 'Estimate pi', {
      prompt: 'Throw darts at a square of 1 by 1. The part that lands closer than 1 to a corner is pi / 4. Write `random_part`, which returns a random `double` from 0 to 1, and `estimate_pi`, which throws `darts` darts and returns 4 times the part with x * x + y * y at most 1.',
      headers: S,
      write: c`double random_part(void) {
    return (double)rand() / RAND_MAX;
}

double estimate_pi(int darts) {
    int inside = 0;
    for (int i = 0; i < darts; i++) {
        double x = random_part();
        double y = random_part();
        if (x * x + y * y <= 1) {
            inside++;
        }
    }
    return 4.0 * inside / darts;
}`,
      main: c`double pi = estimate_pi(200000);
printf("%s\n", pi > 3.1 && pi < 3.2 ? "Close to pi" : "Not close");`,
      hint: '`RAND_MAX` is the largest number `rand` gives, so `(double)rand() / RAND_MAX` lies from 0 to 1. Count the darts inside, and return `4.0 * inside / darts`.',
      shows: 'Close to pi',
      tests: [
        ['random_part gives values from 0 to 1, all over', isTrue('({ int ok = 1, low = 0, high = 0; for (int i = 0; i < 5000; i++) { double r = random_part(); if (r < 0 || r > 1) ok = 0; low += r < 0.1; high += r > 0.9; } ok && low > 300 && high > 300; })')],
        ['estimate_pi comes close to 3.14', isTrue('({ double p = estimate_pi(300000); p > 3.12 && p < 3.16; })')],
      ],
    }),
  ],
  questions: [
    mc('Which values can `rand() % 10` give?', ['0 to 9', '1 to 10', '0 to 10', '1 to 9'], 0,
      'The remainder is always smaller than 10.', gives('0 9', c`int low = 99, high = -1;
for (int i = 0; i < 5000; i++) {
    int n = rand() % 10;
    if (n < low) { low = n; }
    if (n > high) { high = n; }
}
printf("%d %d\n", low, high);`, S)),
    mc('Which gives a number from 1 to 20?', ['rand() % 20 + 1', 'rand() % 20', 'rand() % 21', 'rand(20)'], 0,
      '0 to 19, and then one up.'),
    mc('A program without `srand` shows `4 1 6`. What does it show the next time?', ['4 1 6', 'Three new numbers', '6 1 4', 'An error'], 0,
      '`rand` always begins at the same place.'),
    mc('What does `srand(time(NULL));` do?', ['It gives rand a new starting place', 'It gives a random number', 'It waits a moment', 'It shows the time'], 0,
      'The time is different at every run.'),
    mc('How often do you call `srand`?', ['Once, at the start of main', 'Before every rand()', 'After every rand()', 'In every function'], 0,
      'Several calls in the same second would start at the same place each time.'),
    mc('Two calls of `srand(5);`, each followed by `rand()`: what do the two numbers look like?', ['They are the same', 'They are different', 'The second is larger', 'Both are 5'], 0,
      'The same starting place gives the same numbers.', gives('1', c`srand(5);
int a = rand();
srand(5);
int b = rand();
printf("%d\n", a == b);`, S)),
    mc('Which header has `rand` and `srand`?', ['stdlib.h', 'math.h', 'stdio.h', 'random.h'], 0,
      '`time` needs `time.h`.'),
    mc('For which use is `rand` a bad choice?', ['Making passwords', 'Rolling a die', 'Choosing a colour', 'A quiz with mixed questions'], 0,
      'Its numbers can be predicted.'),
    qShort('How many different values can `5 + rand() % 3` give?', '3', '5, 6 and 7.', fnGives('5 7', c`int f(void) {
    return 5 + rand() % 3;
}`, c`int low = 99, high = 0;
for (int i = 0; i < 1000; i++) {
    int n = f();
    if (n < low) { low = n; }
    if (n > high) { high = n; }
}
printf("%d %d\n", low, high);`, S)),
  ],
})
