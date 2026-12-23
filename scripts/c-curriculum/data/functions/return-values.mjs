// Functions: Return values. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const noPrint = ['Only main shows the result', matches('^(?:(?!\\bmain\\b|printf)[\\s\\S])*\\bmain\\b')]

export default makeTopic({
  id: 'return_values',
  title: 'Return values',
  paragraphs: [
    'So far your functions only showed something. Often it is more useful when a function works something out and **gives the answer back**, as `sqrt` does. That is what `return` is for.',
    fnExample(c`int add(int a, int b) {
    return a + b;
}`, c`int sum = add(3, 4);
printf("%d\n", sum);`),
    'Instead of `void`, the function now starts with the type of its answer: `int`. `return a + b;` works out the value and hands it to the place of the call. You can think of it like this: `add(3, 4)` is replaced by 7.',
    'So a call can go anywhere a value fits: in a calculation, a condition, a `printf`, or even in another call, as in `add(add(1, 2), 3)`.',
    '`return` also ends the function at once. Lines after it don\'t run.',
    'If you call `add(3, 4);` and do nothing with the answer, it is simply lost. That is a common mistake.',
    'The type matters here too. A function that starts with `int` can\'t give back 2.5: the decimals are cut off. Use `double` for those.',
    fnExample(c`double average(int a, int b) {
    return (a + b) / 2.0;
}`, c`printf("%.1f\n", average(4, 5));`),
    'Showing and working out are two different jobs. A function that returns its answer can be used in many more ways than one that shows it. This is also what `main` does: `return 0;` tells the computer that all went well.',
  ],
  sandboxCode: fnProgram(c`double to_fahrenheit(double celsius) {
    return celsius * 9 / 5 + 32;
}`, c`printf("%.1f\n", to_fahrenheit(20));
if (to_fahrenheit(38) > 100) {
    printf("Hot!\n");
}`),
  sandboxSnippets: [
    snippet('Store it', fnProgram(c`int square(int n) {
    return n * n;
}`, c`int area = square(6);
printf("%d\n", area);`)),
    snippet('Call in a call', fnProgram(c`int larger(int a, int b) {
    return a > b ? a : b;
}`, c`printf("%d\n", larger(larger(4, 9), 7));`)),
    snippet('Lost decimals', fnProgram(c`int half(int n) {
    return n / 2.0;
}`, c`// 2.5 becomes 2, because half gives an int
printf("%d\n", half(5));`)),
    snippet('Forgot return', fnProgram(c`// Shows an error: nothing is returned.
int triple(int n) {
    n * 3;
}`, c`printf("%d\n", triple(5));`)),
  ],
  readMore: CPPREF('language/return', 'cppreference: return'),
  challenges: [
    fnTask('easy', 'Add two numbers', {
      prompt: 'Write a function `add` that takes two whole numbers and returns their sum.',
      write: c`int add(int a, int b) {
    return a + b;
}`,
      main: c`printf("%d\n", add(3, 4));`,
      hint: 'The type of the answer comes first: `int add(int a, int b)`.',
      shows: '7',
      calls: [['add(10, 20)', 30], ['add(-5, 2)', -3]],
    }),
    fnTask('easy', 'Three times', {
      prompt: 'Write a function `triple` that takes a whole number and returns three times that number.',
      write: c`int triple(int n) {
    return n * 3;
}`,
      main: c`printf("%d\n", triple(5));`,
      hint: 'The body is one line: `return n * 3;`',
      shows: '15',
      calls: [['triple(0)', 0], ['triple(-7)', -21]],
    }),
    fnTask('easy', 'Show or return?', {
      prompt: 'This function shows its answer, so `main` can\'t calculate with it. Change it, so it returns the answer. The program then shows `30`.',
      starter: c`#include <stdio.h>

void area(int width, int height) {
    printf("%d\n", width * height);
}

int main(void) {
    printf("%d\n", area(2, 5) + area(4, 5));
    return 0;
}`,
      answer: fnProgram(c`int area(int width, int height) {
    return width * height;
}`, c`printf("%d\n", area(2, 5) + area(4, 5));`),
      hint: 'Change `void` to `int`, and the `printf` to a `return`.',
      shows: '30',
      calls: [['area(3, 7)', 21]],
      tests: [noPrint],
    }),
    fnTask('medium', 'To Celsius', {
      prompt: 'Write a function `to_celsius` that turns Fahrenheit into Celsius. Take 32 away, then multiply by 5 and divide by 9. Use `double` for both.',
      write: c`double to_celsius(double fahrenheit) {
    return (fahrenheit - 32) * 5 / 9;
}`,
      main: c`printf("%.1f\n", to_celsius(212));`,
      hint: 'Mind the round brackets: `(fahrenheit - 32) * 5 / 9`.',
      shows: '100.0',
      calls: [['to_celsius(32)', 0], ['to_celsius(77)', 25], ['to_celsius(33.8)', 1]],
    }),
    fnTask('medium', 'The average of three', {
      prompt: 'Write a function `average` that takes three whole numbers and returns their average, with decimals.',
      write: c`double average(int a, int b, int c) {
    return (a + b + c) / 3.0;
}`,
      main: c`printf("%.2f\n", average(7, 8, 8));`,
      hint: 'Dividing by `3` cuts off the decimals. Divide by `3.0`, and let the function return a `double`.',
      shows: '7.67',
      calls: [['average(1, 2, 4)', 2.333333], ['average(5, 5, 5)', 5]],
    }),
    fnTask('medium', 'The larger one', {
      prompt: 'Write a function `larger` that returns the larger of two whole numbers. `main` uses it twice to find the largest of three.',
      write: c`int larger(int a, int b) {
    if (a > b) {
        return a;
    } else {
        return b;
    }
}`,
      main: c`printf("%d\n", larger(larger(4, 19), 11));`,
      hint: 'You can write `return` in both parts of an `if`, or use `? :`.',
      shows: '19',
      calls: [['larger(3, 2)', 3], ['larger(-8, -5)', -5], ['larger(6, 6)', 6]],
    }),
    fnTask('hard', 'Factorial', {
      prompt: 'Write a function `factorial` that returns all numbers from 1 to `n` multiplied together. The answer can be large, so return a `long long`.',
      write: c`long long factorial(int n) {
    long long product = 1;
    for (int i = 1; i <= n; i++) {
        product *= i;
    }
    return product;
}`,
      main: c`printf("%lld\n", factorial(5));`,
      hint: 'Start with 1 and multiply in a loop. The `return` comes after the loop.',
      shows: '120',
      calls: [['factorial(1)', 1], ['factorial(10)', 3628800], ['factorial(15)', 1307674368000]],
    }),
    fnTask('hard', 'Digits together', {
      prompt: 'Write a function `digit_sum` that returns the sum of the digits of a whole number that isn\'t negative. `digit_sum(507)` gives 12.',
      write: c`int digit_sum(int n) {
    int sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    return sum;
}`,
      main: c`printf("%d\n", digit_sum(507));`,
      hint: '`n % 10` is the last digit and `n /= 10` takes it off.',
      shows: '12',
      calls: [['digit_sum(0)', 0], ['digit_sum(9)', 9], ['digit_sum(123456)', 21]],
    }),
    fnTask('expert', 'Distance between points', {
      prompt: 'Write a function `distance` that takes the points `x1`, `y1` and `x2`, `y2`, in that order, all `double`. It returns how far apart they are: the square root of the difference in x squared plus the difference in y squared.',
      headers: ['math.h'],
      write: c`double distance(double x1, double y1, double x2, double y2) {
    double dx = x2 - x1;
    double dy = y2 - y1;
    return sqrt(dx * dx + dy * dy);
}`,
      main: c`printf("%.2f\n", distance(0, 0, 3, 4));`,
      hint: 'Keep the two differences in variables, and return `sqrt(dx * dx + dy * dy)`.',
      shows: '5.00',
      calls: [['distance(1, 1, 1, 1)', 0], ['distance(-1, -2, 4, 10)', 13], ['distance(0, 0, 1, 1)', 1.414214]],
    }),
    fnTask('expert', 'Turn a number round', {
      prompt: 'Write a function `reversed` that returns the digits of a whole number in the opposite order: 1234 gives 4321, and 120 gives 21.',
      write: c`int reversed(int n) {
    int result = 0;
    while (n > 0) {
        result = result * 10 + n % 10;
        n /= 10;
    }
    return result;
}`,
      main: c`printf("%d\n", reversed(1234));`,
      hint: 'In each round, move the result one place to the left with `* 10` and add the last digit of `n`.',
      shows: '4321',
      calls: [['reversed(120)', 21], ['reversed(7)', 7], ['reversed(90807)', 70809]],
    }),
  ],
  questions: [
    mc('What does `return` do?', ['It ends the function and gives a value back', 'It shows a value', 'It starts the function again', 'It ends the program'], 0,
      'In `main`, ending the function also ends the program.'),
    mc('What does the first `int` in `int add(int a, int b)` mean?', ['The type of the answer', 'The type of a', 'The number of parameters', 'Nothing'], 0,
      'It is the type of the value that `return` gives back.'),
    mc('What does `printf("%d\\n", square(3) + 1);` show, if `square` returns `n * n`?', ['10', '16', '9', '31'], 0,
      'The call is replaced by 9.', fnGives('10', c`int square(int n) {
    return n * n;
}`, c`printf("%d\n", square(3) + 1);`)),
    mc('What does this show?\n\n```\nint f(int n) {\n    return n + 1;\n    printf("Hi\\n");\n}\n\nint main(void) {\n    printf("%d\\n", f(4));\n    return 0;\n}\n```', ['5', 'Hi and 5', '4', 'Hi'], 0,
      'The lines after `return` never run.', fnGives('5', c`int f(int n) {
    return n + 1;
    printf("Hi\n");
}`, c`printf("%d\n", f(4));`)),
    mc('A function starts with `int` and has `return 7 / 2.0;`. What does it give?', ['3', '3.5', '4', 'An error'], 0,
      'The answer has to fit in an `int`, so the decimals are cut off.', fnGives('3', c`int f(void) {
    return 7 / 2.0;
}`, c`printf("%d\n", f());`)),
    mc('What happens with the answer in the line `add(3, 4);`?', ['It is lost', 'It is shown', 'It goes into a', 'It is an error'], 0,
      'Store it, show it or calculate with it.', fnGives('end', c`int add(int a, int b) {
    return a + b;
}`, c`add(3, 4);
printf("end\n");`)),
    mc('What is missing in `int twice(int n) { n * 2; }`?', ['return', 'printf', 'A parameter', 'void'], 0,
      'The value is worked out but not given back.', fnFails('expression result unused', 'int twice(int n) { n * 2; }', c`printf("%d\n", twice(2));`)),
    mc('Can you use the answer of a `void` function?', ['No, it gives nothing back', 'Yes, it is always 0', 'Yes, with %d', 'Only in main'], 0,
      '`void` means that there is no answer.', fnFails('incompatible type', c`void f(void) {
    printf("x");
}`, 'int x = f();')),
    qShort('What does `add(add(1, 2), 3)` give, if `add` returns the sum of its two parameters?', '6', 'First `add(1, 2)` gives 3, then `add(3, 3)` gives 6.', fnGives('6', c`int add(int a, int b) {
    return a + b;
}`, c`printf("%d\n", add(add(1, 2), 3));`)),
  ],
})
