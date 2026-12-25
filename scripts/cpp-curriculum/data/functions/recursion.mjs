// Functions and references: Functions that call themselves. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
const itself = (name) => [`${name} calls itself`, matches(`\\b${name}\\s*\\([^;{]*\\)\\s*\\{[\\s\\S]*\\b${name}\\s*\\(`)]
export default makeTopic({
  id: 'recursion',
  title: 'Functions that call themselves',
  paragraphs: [
    'A function may call itself. This is called **recursion**. It suits problems that contain a smaller version of themselves.',
    fnExample(cpp`void countdown(int n) {
    if (n == 0) {
        std::cout << "Go!\n";
        return;
    }
    std::cout << n << "\n";
    countdown(n - 1);
}`, 'countdown(3);'),
    'Two things are needed. The **base case** is so simple that no further call is necessary: here, 0. The **recursive case** does a small part and leaves a smaller problem to the next call.',
    'Every call has its own variables. `countdown(3)` waits until `countdown(2)` has finished, and so on.',
    'With a return value, you can write down a rule nearly word for word. "The factorial of n is n times the factorial of n - 1, and that of 0 is 1":',
    fnExample(cpp`long long factorial(int n) {
    if (n == 0) {
        return 1;
    }
    return n * factorial(n - 1);
}`, cpp`std::cout << factorial(5) << "\n";`),
    'What you do **before** the call happens on the way in, and what you do **after** it on the way back, in the opposite order.',
    'If the base case is never reached, the calls never end and the memory for them runs out. CodeQuest calls that "too many calls".',
    'Everything can also be done with a loop, and a loop is often simpler and faster. Recursion wins when a problem branches, as in mazes, folders in folders, or games.',
  ],
  sandboxCode: fnProgram(cpp`int sum_to(int n) {
    if (n == 0) {
        return 0;
    }
    return n + sum_to(n - 1);
}`, cpp`std::cout << sum_to(4) << "\n";
std::cout << sum_to(100) << "\n";`),
  sandboxSnippets: [
    snippet('Before and after', fnProgram(cpp`void visit(int n) {
    if (n == 0) {
        return;
    }
    std::cout << "in " << n << "\n";
    visit(n - 1);
    std::cout << "out " << n << "\n";
}`, 'visit(3);')),
    snippet('No base case', fnProgram(cpp`// Shows an error: the calls never end.
int down(int n) {
    return down(n - 1) + 1;
}`, cpp`std::cout << down(5) << "\n";`)),
    snippet('Two calls', fnProgram(cpp`int fib(int n) {
    if (n < 2) {
        return n;
    }
    return fib(n - 1) + fib(n - 2);
}`, cpp`for (int i = 0; i < 15; i++) {
    std::cout << fib(i) << " ";
}
std::cout << "\n";`)),
  ],
  readMore: CPPREF('language/function', 'cppreference: functions'),
  challenges: [
    fnTask('easy', 'Count up', {
      prompt: 'Write `count_up`, which shows the numbers from 1 to `n`, one per line, by calling itself. For 0 it does nothing. Show the number **after** the call.',
      write: cpp`void count_up(int n) {
    if (n == 0) {
        return;
    }
    count_up(n - 1);
    std::cout << n << "\n";
}`,
      main: 'count_up(4);',
      hint: 'If `n` is 0, return. Otherwise first `count_up(n - 1);`, then show `n`.',
      shows: '1\n2\n3\n4',
      again: { swap: [['count_up(4)', 'count_up(2)']], shows: '1\n2' },
      tests: [itself('count_up')],
    }),
    fnTask('easy', 'It never ends', {
      prompt: 'This function has no base case. Add it: the sum up to 0 is 0. The program then shows `15`.',
      starter: fnProgram(cpp`int sum_to(int n) {
    return n + sum_to(n - 1);
}`, cpp`std::cout << sum_to(5) << "\n";`),
      answer: fnProgram(cpp`int sum_to(int n) {
    if (n == 0) {
        return 0;
    }
    return n + sum_to(n - 1);
}`, cpp`std::cout << sum_to(5) << "\n";`),
      hint: '`if (n == 0) { return 0; }` in front.',
      shows: '15',
      calls: [['sum_to(0)', 0], ['sum_to(100)', 5050]],
      tests: [itself('sum_to')],
    }),
    fnTask('easy', 'Factorial', {
      prompt: 'Write `factorial` with recursion: that of 0 is 1, and that of `n` is `n` times that of `n - 1`. Return a `long long`.',
      write: cpp`long long factorial(int n) {
    if (n == 0) {
        return 1;
    }
    return n * factorial(n - 1);
}`,
      main: cpp`std::cout << factorial(5) << "\n";`,
      hint: 'Two cases: `return 1;` for 0, otherwise `return n * factorial(n - 1);`.',
      shows: '120',
      calls: [['factorial(0)', 1], ['factorial(1)', 1], ['factorial(13) / 13', 479001600]],
      tests: [itself('factorial')],
    }),
    fnTask('medium', 'Sum of the digits', {
      prompt: 'Write `digit_sum` with recursion. It is the last digit plus the digit sum of the rest. For numbers below 10 it is the number itself.',
      write: cpp`int digit_sum(int n) {
    if (n < 10) {
        return n;
    }
    return n % 10 + digit_sum(n / 10);
}`,
      main: cpp`std::cout << digit_sum(5048) << "\n";`,
      hint: '`n % 10` is the last digit, `n / 10` the rest.',
      shows: '17',
      calls: [['digit_sum(7)', 7], ['digit_sum(999999)', 54], ['digit_sum(100)', 1]],
      tests: [itself('digit_sum')],
    }),
    fnTask('medium', 'Power', {
      prompt: 'Write `power` with recursion: something to the power of 0 is 1, otherwise it is `base` times the power with an exponent 1 smaller.',
      write: cpp`long long power(int base, int exponent) {
    if (exponent == 0) {
        return 1;
    }
    return base * power(base, exponent - 1);
}`,
      main: cpp`std::cout << power(2, 10) << "\n";`,
      hint: '`return base * power(base, exponent - 1);`',
      shows: '1024',
      calls: [['power(9, 0)', 1], ['power(-2, 3)', -8], ['power(10, 6)', 1000000]],
      tests: [itself('power')],
    }),
    fnTask('medium', 'Backwards', {
      prompt: 'Write `backwards`, which returns a text the other way round, with recursion: the rest of the text backwards, and then its first letter. The empty text stays empty. `text.substr(1)` is everything but the first letter.',
      headers: S,
      write: cpp`std::string backwards(const std::string& text) {
    if (text.empty()) {
        return "";
    }
    return backwards(text.substr(1)) + text[0];
}`,
      main: cpp`std::cout << backwards("stressed") << "\n";`,
      hint: '`return backwards(text.substr(1)) + text[0];`',
      shows: 'desserts',
      calls: [['backwards("")', '""'], ['backwards("ab")', '"ba"'], ['backwards("x")', '"x"']],
      tests: [itself('backwards')],
    }),
    fnTask('hard', 'Binary', {
      prompt: 'Write `binary`, which returns a number (0 or more) as a binary text, with recursion. For 0 and 1 it is the digit itself. Otherwise it is the binary text of `n / 2`, followed by the digit `n % 2`.',
      headers: S,
      write: cpp`std::string binary(int n) {
    if (n < 2) {
        return std::to_string(n);
    }
    return binary(n / 2) + std::to_string(n % 2);
}`,
      main: cpp`std::cout << binary(13) << "\n";`,
      hint: 'Base case: `n < 2` returns `std::to_string(n)`.',
      shows: '1101',
      calls: [['binary(0)', '"0"'], ['binary(2)', '"10"'], ['binary(255)', '"11111111"']],
      tests: [itself('binary')],
    }),
    fnTask('hard', 'Climbing stairs', {
      prompt: 'You climb a staircase and take 1 or 2 steps at a time. In how many ways can you climb `n` steps? For 3 there are 3: 1+1+1, 1+2 and 2+1. Write `ways`.',
      write: cpp`int ways(int n) {
    if (n <= 1) {
        return 1;
    }
    return ways(n - 1) + ways(n - 2);
}`,
      main: cpp`std::cout << ways(3) << "\n";`,
      hint: 'You begin with 1 step, and `n - 1` are left, or with 2, and `n - 2` are left. Add the ways for both. For 0 and 1 steps there is exactly one way.',
      shows: '3',
      calls: [['ways(0)', 1], ['ways(1)', 1], ['ways(2)', 2], ['ways(10)', 89]],
      tests: [itself('ways')],
    }),
    fnTask('expert', 'The tower of Hanoi', {
      prompt: 'A tower of `n` discs has to move from one peg to another. You move one disc at a time, and never put a larger one on a smaller one. Write `hanoi`, which shows the moves like `A -> C`: move `n - 1` discs to the peg between, move the large one, then the `n - 1` discs on top of it.',
      write: cpp`void hanoi(int n, char from, char to, char other) {
    if (n == 0) {
        return;
    }
    hanoi(n - 1, from, other, to);
    std::cout << from << " -> " << to << "\n";
    hanoi(n - 1, other, to, from);
}`,
      main: "hanoi(2, 'A', 'C', 'B');",
      hint: 'The parameters are `int n, char from, char to, char other`. For 0 discs there is nothing to do. Otherwise two calls, with one line of output between them.',
      shows: 'A -> B\nA -> C\nB -> C',
      again: [{ swap: [['hanoi(2,', 'hanoi(3,']], shows: 'A -> C\nA -> B\nC -> B\nA -> C\nB -> A\nB -> C\nA -> C' }, { swap: [['hanoi(2,', 'hanoi(1,']], shows: 'A -> C' }],
      tests: [itself('hanoi')],
    }),
    fnTask('expert', 'All the words', {
      prompt: 'Write `words`, which shows every word of `length` letters that can be made of `a` and `b`, in alphabetical order. It takes the beginning made so far and how many letters are missing: `words("", 2)` shows `aa`, `ab`, `ba` and `bb`.',
      headers: S,
      write: cpp`void words(const std::string& start, int missing) {
    if (missing == 0) {
        std::cout << start << "\n";
        return;
    }
    words(start + "a", missing - 1);
    words(start + "b", missing - 1);
}`,
      main: 'words("", 2);',
      hint: 'If no letter is missing, show the word. Otherwise call it twice: once with an `a` added, once with a `b`.',
      shows: 'aa\nab\nba\nbb',
      again: [{ swap: [['words("", 2)', 'words("x", 1)']], shows: 'xa\nxb' }, { swap: [['words("", 2)', 'words("", 3)']], shows: 'aaa\naab\naba\nabb\nbaa\nbab\nbba\nbbb' }],
      tests: [itself('words')],
    }),
  ],
  questions: [
    mc('What is recursion?', ['A function that calls itself', 'A loop in a loop', 'A function without parameters', 'Two functions with the same name'], 0, 'Each call works on a smaller problem.'),
    mc('What is a base case?', ['The simple case that needs no further call', 'The first call', 'The largest problem', 'A mistake'], 0, 'It ends the chain of calls.'),
    mc('What happens without a base case?', ['The memory for the calls runs out', 'The answer is 0', 'The function runs once', 'The program doesn\'t compile'], 0, 'Every call waits for the next one.'),
    mc('What does this show?\n```\nvoid f(int n) { if (n > 0) { std::cout << n; f(n - 1); } }\nint main() { f(3); }\n```', ['321', '123', '3', '3210'], 0, 'Each call shows first and then calls.', fnGives('321', 'void f(int n) { if (n > 0) { std::cout << n; f(n - 1); } }', 'f(3);')),
    mc('And if `f(n - 1);` stands before `std::cout << n;`?', ['123', '321', '3', '0123'], 0, 'Now the output happens on the way back.', fnGives('123', 'void f(int n) { if (n > 0) { f(n - 1); std::cout << n; } }', 'f(3);')),
    mc('What does `f(4)` give?\n```\nint f(int n) { return n <= 1 ? 1 : n * f(n - 1); }\n```', ['24', '10', '4', '16'], 0, '4 * 3 * 2 * 1.', fnGives('24', 'int f(int n) { return n <= 1 ? 1 : n * f(n - 1); }', 'std::cout << f(4);')),
    mc('Do all the calls share one variable `n`?', ['No, each call has its own', 'Yes', 'Only the first two', 'Only with static'], 0, 'That is why the values are still there on the way back.'),
    mc('When is a loop the better choice?', ['When you simply count or add up', 'Never', 'When the problem branches', 'When there is a return value'], 0, 'Recursion is best for problems that branch.'),
    qShort('How many calls does `countdown(3)` make in all, if the base case is 0?', '4', 'For 3, 2, 1 and 0.'),
  ],
})
