// Functions: Recursion. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const noLoop = ['Uses no loop', matches('^(?![\\s\\S]*\\b(?:for|while)\\b)')]

export default makeTopic({
  id: 'recursion',
  title: 'Recursion: functions that call themselves',
  paragraphs: [
    'A function can call other functions. It can also call **itself**. That is called **recursion**.',
    fnExample(c`void count_down(int n) {
    if (n == 0) {
        printf("Go!\n");
        return;
    }
    printf("%d\n", n);
    count_down(n - 1);
}`, 'count_down(3);'),
    '`count_down(3)` shows 3 and leaves the rest to `count_down(2)`. That one shows 2 and leaves the rest to `count_down(1)`, and so on. Each call has its own copy of `n`.',
    'Every recursive function needs two parts. The **base case** is so simple that the answer is known: here `n == 0`. The other part makes the problem **smaller** and calls the function for that.',
    'It works for answers too. The sum of 1 to 5 is 5 plus the sum of 1 to 4. So:',
    fnExample(c`int sum_to(int n) {
    if (n == 0) {
        return 0;
    }
    return n + sum_to(n - 1);
}`, c`printf("%d\n", sum_to(5));`),
    'When you write one, trust the function: assume `sum_to(n - 1)` already gives the right answer, and only think about what is left to do.',
    'If you forget the base case, or the problem doesn\'t get smaller, the function keeps calling itself. Each call takes some memory, and at some point it is used up. CodeQuest then says "Too many calls".',
    'Many things can be done with a loop as well, and for counting a loop is simpler. Recursion shines when a problem is made of smaller copies of itself, such as folders in folders, or the puzzle in the last challenge.',
  ],
  sandboxCode: fnProgram(c`int sum_to(int n) {
    printf("sum_to(%d) is called\n", n);
    if (n == 0) {
        return 0;
    }
    return n + sum_to(n - 1);
}`, c`printf("The answer is %d\n", sum_to(4));`),
  sandboxSnippets: [
    snippet('Factorial', fnProgram(c`long long factorial(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * factorial(n - 1);
}`, c`printf("%lld\n", factorial(5));
printf("%lld\n", factorial(18));`)),
    snippet('Before or after', fnProgram(c`void show(int n) {
    if (n == 0) {
        return;
    }
    printf("going down %d\n", n);
    show(n - 1);
    printf("coming back %d\n", n);
}`, 'show(3);')),
    snippet('No base case', fnProgram(c`// Shows an error: it never stops.
int sum_to(int n) {
    return n + sum_to(n - 1);
}`, c`printf("%d\n", sum_to(5));`)),
    snippet('In binary', fnProgram(c`void show_binary(int n) {
    if (n >= 2) {
        show_binary(n / 2);
    }
    printf("%d", n % 2);
}`, c`show_binary(10);
printf("\n");
show_binary(255);
printf("\n");`)),
  ],
  readMore: CPPREF('language/functions', 'cppreference: functions'),
  challenges: [
    fnTask('easy', 'Count down', {
      prompt: 'Write a recursive function `count_down` that shows the numbers from `n` to 1, each on its own line. For 0 it does nothing.',
      write: c`void count_down(int n) {
    if (n == 0) {
        return;
    }
    printf("%d\n", n);
    count_down(n - 1);
}`,
      main: 'count_down(3);',
      hint: 'Return when `n` is 0. Otherwise show `n`, and call `count_down(n - 1);`.',
      shows: '3\n2\n1',
      again: { swap: [['    count_down(3);', '    count_down(5);']], shows: '5\n4\n3\n2\n1' },
      tests: [noLoop],
    }),
    fnTask('easy', 'Add up to n', {
      prompt: 'Write a recursive function `sum_to` that returns the sum of the numbers from 1 to `n`. `sum_to(0)` is 0.',
      write: c`int sum_to(int n) {
    if (n == 0) {
        return 0;
    }
    return n + sum_to(n - 1);
}`,
      main: c`printf("%d\n", sum_to(10));`,
      hint: 'The base case returns 0. Otherwise it is `n + sum_to(n - 1)`.',
      shows: '55',
      calls: [['sum_to(0)', 0], ['sum_to(1)', 1], ['sum_to(100)', 5050]],
      tests: [noLoop],
    }),
    fnTask('easy', 'The missing base case', {
      prompt: 'This function never stops. Add the base case: the factorial of 1 is 1 (and so is that of 0).',
      starter: fnProgram(c`long long factorial(int n) {
    return n * factorial(n - 1);
}`, c`printf("%lld\n", factorial(5));`),
      answer: fnProgram(c`long long factorial(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * factorial(n - 1);
}`, c`printf("%lld\n", factorial(5));`),
      hint: 'Start with `if (n <= 1) { return 1; }`.',
      shows: '120',
      calls: [['factorial(0)', 1], ['factorial(1)', 1], ['factorial(12)', 479001600]],
      tests: [noLoop],
    }),
    fnTask('medium', 'Powers', {
      prompt: 'Write a recursive function `power` that returns `base` to the power `n`. Use that `power(2, 5)` is 2 times `power(2, 4)`, and that any number to the power 0 is 1.',
      write: c`long long power(int base, int n) {
    if (n == 0) {
        return 1;
    }
    return base * power(base, n - 1);
}`,
      main: c`printf("%lld\n", power(2, 5));`,
      hint: 'Return 1 when `n` is 0, and otherwise `base * power(base, n - 1)`. Return a `long long`.',
      shows: '32',
      calls: [['power(7, 0)', 1], ['power(10, 9)', 1000000000], ['power(-2, 3)', -8]],
      tests: [noLoop],
    }),
    fnTask('medium', 'Count up', {
      prompt: 'Write a recursive function `count_up` that shows the numbers from 1 to `n`. It has only the parameter `n`.',
      write: c`void count_up(int n) {
    if (n == 0) {
        return;
    }
    count_up(n - 1);
    printf("%d\n", n);
}`,
      main: 'count_up(3);',
      hint: 'First let `count_up(n - 1)` show the smaller numbers, and then show `n`.',
      shows: '1\n2\n3',
      again: { swap: [['    count_up(3);', '    count_up(5);']], shows: '1\n2\n3\n4\n5' },
      tests: [noLoop],
    }),
    fnTask('medium', 'Sum of the digits', {
      prompt: 'Write a recursive function `digit_sum`. The sum of the digits of 507 is 7 plus the sum of the digits of 50.',
      write: c`int digit_sum(int n) {
    if (n < 10) {
        return n;
    }
    return n % 10 + digit_sum(n / 10);
}`,
      main: c`printf("%d\n", digit_sum(507));`,
      hint: 'A number below 10 is its own answer. Otherwise: `n % 10 + digit_sum(n / 10)`.',
      shows: '12',
      calls: [['digit_sum(8)', 8], ['digit_sum(0)', 0], ['digit_sum(123456)', 21]],
      tests: [noLoop],
    }),
    fnTask('hard', 'Largest common divisor', {
      prompt: 'More than 2000 years ago Euclid found this: the largest number that divides both `a` and `b` also divides `b` and `a % b`. And when `b` is 0, the answer is `a`. Write it as a recursive function `gcd`.',
      write: c`int gcd(int a, int b) {
    if (b == 0) {
        return a;
    }
    return gcd(b, a % b);
}`,
      main: c`printf("%d\n", gcd(48, 36));`,
      hint: 'The two sentences are the two parts: `if (b == 0)` return `a`, otherwise return `gcd(b, a % b)`.',
      shows: '12',
      calls: [['gcd(35, 36)', 1], ['gcd(9, 45)', 9], ['gcd(1000000, 750)', 250], ['gcd(7, 0)', 7]],
      tests: [noLoop],
    }),
    fnTask('hard', 'Fibonacci', {
      prompt: 'Write a recursive function `fibonacci`. The first and second number are 1, and every other one is the sum of the two before it: 1, 1, 2, 3, 5, 8, …',
      write: c`int fibonacci(int n) {
    if (n <= 2) {
        return 1;
    }
    return fibonacci(n - 1) + fibonacci(n - 2);
}`,
      main: c`printf("%d\n", fibonacci(7));`,
      hint: 'Return 1 when `n <= 2`. Otherwise add two calls: `fibonacci(n - 1) + fibonacci(n - 2)`.',
      shows: '13',
      calls: [['fibonacci(1)', 1], ['fibonacci(2)', 1], ['fibonacci(3)', 2], ['fibonacci(20)', 6765]],
      tests: [noLoop],
    }),
    fnTask('expert', 'Stairs', {
      prompt: 'You climb a staircase, one or two steps at a time. For 3 steps there are 3 ways: 1+1+1, 1+2 and 2+1. Write a recursive function `ways` that returns the number of ways for `steps` steps.',
      write: c`int ways(int steps) {
    if (steps <= 1) {
        return 1;
    }
    return ways(steps - 1) + ways(steps - 2);
}`,
      main: c`printf("%d\n", ways(3));`,
      hint: 'Your first move is one step or two. So add the ways for what is left: `ways(steps - 1) + ways(steps - 2)`. With 0 or 1 step left there is one way.',
      shows: '3',
      calls: [['ways(1)', 1], ['ways(2)', 2], ['ways(5)', 8], ['ways(20)', 10946]],
      tests: [noLoop],
    }),
    fnTask('expert', 'The towers of Hanoi', {
      prompt: 'A tower of `n` discs must go from one peg to another. You move one disc at a time, and never put a larger disc on a smaller one. Write `move`, which shows each move like `A to C`.\n\nThe idea: move `n - 1` discs out of the way to the spare peg, move the largest disc, and move the `n - 1` discs on top of it.',
      write: c`void move(int n, char from, char to, char spare) {
    if (n == 0) {
        return;
    }
    move(n - 1, from, spare, to);
    printf("%c to %c\n", from, to);
    move(n - 1, spare, to, from);
}`,
      main: "move(2, 'A', 'C', 'B');",
      hint: 'The parameters are `int n, char from, char to, char spare`. The first call moves to `spare`: `move(n - 1, from, spare, to);`',
      shows: 'A to B\nA to C\nB to C',
      again: { swap: [["move(2, 'A', 'C', 'B');\n    return 0;", "move(3, 'A', 'C', 'B');\n    return 0;"]], shows: 'A to C\nA to B\nC to B\nA to C\nB to A\nB to C\nA to C' },
      tests: [noLoop],
    }),
  ],
  questions: [
    mc('What is recursion?', ['A function that calls itself', 'A loop in a loop', 'A function without parameters', 'Two functions with one name'], 0,
      'Each call works on a smaller problem.'),
    mc('What is the base case?', ['The case with a known answer, where it stops', 'The first call', 'The largest problem', 'The call in main'], 0,
      'Without it, the function would never stop.'),
    mc('What does `f(3)` give?\n\n```\nint f(int n) {\n    if (n == 0) {\n        return 0;\n    }\n    return 2 + f(n - 1);\n}\n```', ['6', '2', '5', '0'], 0,
      '2 + 2 + 2 + 0.', fnGives('6', c`int f(int n) {
    if (n == 0) {
        return 0;
    }
    return 2 + f(n - 1);
}`, c`printf("%d\n", f(3));`)),
    mc('What happens without a base case?', ['The memory for calls runs out', 'It returns 0', 'It doesn\'t compile', 'It runs once'], 0,
      'CodeQuest then says "Too many calls".', fnFails('stack', c`int f(int n) {
    return n + f(n - 1);
}`, c`printf("%d\n", f(3));`)),
    mc('What does `show(3);` show?\n\n```\nvoid show(int n) {\n    if (n > 0) {\n        show(n - 1);\n        printf("%d", n);\n    }\n}\n```', ['123', '321', '3', '012'], 0,
      'Each call first lets the smaller ones show their number.', fnGives('123', c`void show(int n) {
    if (n > 0) {
        show(n - 1);
        printf("%d", n);
    }
}`, 'show(3);')),
    mc('Do all the calls share the same `n`?', ['No, each call has its own', 'Yes', 'Only in main', 'Only with static'], 0,
      'Parameters are copies, made anew for each call.'),
    mc('Why does `f(n)` that calls `f(n)` never end?', ['The problem doesn\'t get smaller', 'It has a base case', 'n becomes negative', 'It needs a loop'], 0,
      'Each call must come closer to the base case.'),
    mc('For which task is recursion the best fit?', ['Going through folders in folders', 'Adding two numbers', 'Showing a text once', 'Reading one number'], 0,
      'A folder can contain folders, which can contain folders.'),
    qShort('How many times is `f` called in all by `f(4)`, if it calls `f(n - 1)` until `n` is 0?', '5', 'For 4, 3, 2, 1 and 0.', fnGives('5', c`int calls = 0;

void f(int n) {
    calls++;
    if (n > 0) {
        f(n - 1);
    }
}`, c`f(4);
printf("%d\n", calls);`)),
  ],
})
