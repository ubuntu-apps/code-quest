// Functions: Building with small functions. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const B = ['stdbool.h']

export default makeTopic({
  id: 'small_pieces',
  title: 'Building with small functions',
  paragraphs: [
    'A big problem is hard. Several small ones are not. The trick of programming is to cut the work into functions that each do **one** thing, and to build new ones from them.',
    fnExample(c`int larger(int a, int b) {
    return a > b ? a : b;
}

int largest_of_three(int a, int b, int c) {
    return larger(larger(a, b), c);
}`, c`printf("%d\n", largest_of_three(4, 19, 11));`),
    'Once `larger` works, you can use it without thinking about how it does its job. Then `largest_of_three` is one line.',
    'How do you find the pieces? Say in words what the program should do. "Show all prime numbers up to 50" has a loop, and a question: is this number prime? The question becomes a function.',
    'Good signs that a function is ready: you can say what it does in one short sentence without "and", its name says the same, and it fits on your screen.',
    'Keep working out and showing apart. A function that **returns** the cost can be used for a total, a comparison or a report. One that prints it can only print it.',
    'Test each piece before you go on. Call it in `main` with a few values whose answer you know, also with unusual ones such as 0. When something goes wrong later, you know where not to look.',
  ],
  sandboxCode: fnProgram(c`bool is_prime(int n) {
    if (n < 2) {
        return false;
    }
    for (int i = 2; i < n; i++) {
        if (n % i == 0) {
            return false;
        }
    }
    return true;
}

int count_primes(int limit) {
    int count = 0;
    for (int n = 2; n <= limit; n++) {
        if (is_prime(n)) {
            count++;
        }
    }
    return count;
}`, c`printf("%d primes up to 100\n", count_primes(100));`, B),
  sandboxSnippets: [
    snippet('Piece by piece', fnProgram(c`double net(double price, double discount) {
    return price - discount;
}

double with_tax(double amount) {
    return amount * 1.21;
}`, c`printf("%.2f\n", with_tax(net(100, 20)));`)),
    snippet('Test it first', fnProgram(c`int whole_hours(int minutes) {
    return (minutes + 59) / 60;
}`, c`// Expected: 0 1 1 2
printf("%d ", whole_hours(0));
printf("%d ", whole_hours(1));
printf("%d ", whole_hours(60));
printf("%d\n", whole_hours(61));`)),
    snippet('Draw with pieces', fnProgram(c`void repeat(char sign, int times) {
    for (int i = 0; i < times; i++) {
        printf("%c", sign);
    }
}

void show_bar(int value) {
    repeat('#', value);
    repeat('.', 10 - value);
    printf(" %d\n", value);
}`, c`show_bar(3);
show_bar(8);
show_bar(5);`)),
    snippet('Ready-made pieces', fnProgram(c`double diagonal(double width, double height) {
    return sqrt(pow(width, 2) + pow(height, 2));
}`, c`printf("%.1f\n", diagonal(6, 8));`, ['math.h'])),
  ],
  readMore: CPPREF('language/functions', 'cppreference: functions'),
  challenges: [
    fnTask('easy', 'Largest of three', {
      prompt: '`larger` is ready. Use it to write `largest`, which returns the largest of three whole numbers.',
      above: c`int larger(int a, int b) {
    return a > b ? a : b;
}`,
      write: c`int largest(int a, int b, int c) {
    return larger(larger(a, b), c);
}`,
      main: c`printf("%d\n", largest(4, 19, 11));`,
      hint: 'A call can be an argument: `larger(larger(a, b), c)`.',
      shows: '19',
      calls: [['largest(9, 2, 3)', 9], ['largest(1, 2, 3)', 3], ['largest(-5, -2, -9)', -2]],
      tests: [['largest uses larger', matches('largest\\s*\\([^)]*\\)\\s*\\{[^}]*larger\\s*\\(')]],
    }),
    fnTask('easy', 'Price with everything', {
      prompt: 'Two functions are ready. Write `final_price`: first take off the discount with `reduce`, then add the tax with `add_tax`.',
      above: c`double reduce(double price, double percent) {
    return price - price * percent / 100;
}

double add_tax(double price) {
    return price * 1.2;
}`,
      write: c`double final_price(double price, double percent) {
    return add_tax(reduce(price, percent));
}`,
      main: c`printf("%.2f\n", final_price(50, 10));`,
      hint: 'Put one call inside the other: `add_tax(reduce(price, percent))`.',
      shows: '54.00',
      calls: [['final_price(100, 0)', 120], ['final_price(200, 50)', 120]],
    }),
    fnTask('easy', 'A framed title', {
      prompt: '`repeat` shows a sign several times. Use it to write `show_line`, which shows a line of `width` equals signs and then a new line.',
      above: c`void repeat(char sign, int times) {
    for (int i = 0; i < times; i++) {
        printf("%c", sign);
    }
}`,
      write: c`void show_line(int width) {
    repeat('=', width);
    printf("\n");
}`,
      main: c`show_line(9);
printf("Hot soup\n");
show_line(9);`,
      hint: 'Call `repeat(\'=\', width);` and show `\\n` after it.',
      shows: '=========\nHot soup\n=========',
      again: { swap: [['    show_line(9);\n    printf', '    show_line(4);\n    printf']], shows: '====\nHot soup\n=========' },
    }),
    fnTask('medium', 'How many primes?', {
      prompt: '`is_prime` is ready. Write `count_primes`, which returns how many prime numbers there are from 2 up to and including `limit`.',
      headers: B,
      above: c`bool is_prime(int n) {
    if (n < 2) {
        return false;
    }
    for (int i = 2; i < n; i++) {
        if (n % i == 0) {
            return false;
        }
    }
    return true;
}`,
      write: c`int count_primes(int limit) {
    int count = 0;
    for (int n = 2; n <= limit; n++) {
        if (is_prime(n)) {
            count++;
        }
    }
    return count;
}`,
      main: c`printf("%d\n", count_primes(20));`,
      hint: 'Go through the numbers in a loop and count when `is_prime(n)` is true.',
      shows: '8',
      calls: [['count_primes(1)', 0], ['count_primes(2)', 1], ['count_primes(100)', 25]],
    }),
    fnTask('medium', 'Rows of a chart', {
      prompt: 'Write `show_bar`, which shows a value as a row of `#` signs, filled up with dots to 10 places, and then the value: `###....... 3`. Use `repeat` for both parts.',
      above: c`void repeat(char sign, int times) {
    for (int i = 0; i < times; i++) {
        printf("%c", sign);
    }
}`,
      write: c`void show_bar(int value) {
    repeat('#', value);
    repeat('.', 10 - value);
    printf(" %d\n", value);
}`,
      main: c`show_bar(3);
show_bar(10);`,
      hint: 'First `value` times `#`, then `10 - value` times a dot.',
      shows: '###....... 3\n########## 10',
      again: { swap: [['show_bar(3)', 'show_bar(0)']], shows: '.......... 0\n########## 10' },
      tests: [['show_bar uses repeat', matches('show_bar\\s*\\([^)]*\\)\\s*\\{[^}]*repeat\\s*\\(')]],
    }),
    fnTask('medium', 'Choices', {
      prompt: 'In how many ways can you pick `k` things out of `n`? That is `n!` divided by `k!` and by `(n - k)!`. Write `choices` with the ready function `factorial` (`n!` means factorial).',
      above: c`long long factorial(int n) {
    long long product = 1;
    for (int i = 2; i <= n; i++) {
        product *= i;
    }
    return product;
}`,
      write: c`long long choices(int n, int k) {
    return factorial(n) / (factorial(k) * factorial(n - k));
}`,
      main: c`printf("%lld\n", choices(5, 2));`,
      hint: 'Mind the round brackets: `factorial(n) / (factorial(k) * factorial(n - k))`.',
      shows: '10',
      calls: [['choices(4, 4)', 1], ['choices(6, 1)', 6], ['choices(20, 10)', 184756]],
    }),
    fnTask('hard', 'Cut it up', {
      prompt: 'All the work is in `main`. Write a function `count_divisors` that returns how many numbers divide `n`, and use it in `main`. The output stays the same.',
      starter: fnProgram('// Write count_divisors here', c`int limit = 6;
for (int n = 1; n <= limit; n++) {
    int count = 0;
    for (int i = 1; i <= n; i++) {
        if (n % i == 0) {
            count++;
        }
    }
    printf("%d: %d\n", n, count);
}`),
      answer: fnProgram(c`int count_divisors(int n) {
    int count = 0;
    for (int i = 1; i <= n; i++) {
        if (n % i == 0) {
            count++;
        }
    }
    return count;
}`, c`int limit = 6;
for (int n = 1; n <= limit; n++) {
    printf("%d: %d\n", n, count_divisors(n));
}`),
      hint: 'The inner loop and `count` move into the function. It ends with `return count;`.',
      shows: '1: 1\n2: 2\n3: 2\n4: 3\n5: 2\n6: 4',
      again: { swap: [['limit = 6', 'limit = 2']], shows: '1: 1\n2: 2' },
      calls: [['count_divisors(12)', 6], ['count_divisors(1)', 1], ['count_divisors(49)', 3]],
    }),
    fnTask('hard', 'The next prime', {
      prompt: 'Write two functions: `is_prime`, and `next_prime`, which returns the first prime number **after** `n`.',
      headers: B,
      write: c`bool is_prime(int n) {
    if (n < 2) {
        return false;
    }
    for (int i = 2; i < n; i++) {
        if (n % i == 0) {
            return false;
        }
    }
    return true;
}

int next_prime(int n) {
    n++;
    while (!is_prime(n)) {
        n++;
    }
    return n;
}`,
      main: c`printf("%d\n", next_prime(24));`,
      hint: 'In `next_prime`, add 1 to `n`, and keep adding while `!is_prime(n)`.',
      shows: '29',
      calls: [['is_prime(1)', false], ['is_prime(2)', true], ['is_prime(49)', false], ['next_prime(2)', 3], ['next_prime(0)', 2], ['next_prime(89)', 97]],
    }),
    fnTask('expert', 'Lucky tickets', {
      prompt: 'A ticket with 4 digits is lucky when the first two digits have the same sum as the last two: 3518 isn\'t, but 3526 is (3 + 5 = 2 + 6). Write `digit_sum`, `is_lucky`, and `count_lucky`, which counts the lucky tickets from `low` to `high`.',
      headers: B,
      write: c`int digit_sum(int n) {
    int sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    return sum;
}

bool is_lucky(int ticket) {
    return digit_sum(ticket / 100) == digit_sum(ticket % 100);
}

int count_lucky(int low, int high) {
    int count = 0;
    for (int ticket = low; ticket <= high; ticket++) {
        if (is_lucky(ticket)) {
            count++;
        }
    }
    return count;
}`,
      main: c`printf("%s\n", is_lucky(3526) ? "Lucky" : "Not lucky");
printf("%d\n", count_lucky(1000, 1100));`,
      hint: '`ticket / 100` gives the first two digits and `ticket % 100` the last two. Compare their `digit_sum`.',
      shows: 'Lucky\n2',
      calls: [['digit_sum(99)', 18], ['is_lucky(3518)', false], ['is_lucky(1010)', true], ['count_lucky(1000, 9999)', 615], ['count_lucky(3526, 3526)', 1]],
    }),
    fnTask('expert', 'A receipt', {
      prompt: 'Write the three functions that `main` needs. `line_total` returns the count times the price. `discount` returns 10 percent of an amount of 50 or more, and 0 below that. `show_amount` shows a letter, two spaces and an amount with `%7.2f`.',
      write: c`double line_total(int count, double price) {
    return count * price;
}

double discount(double amount) {
    if (amount >= 50) {
        return amount * 0.1;
    }
    return 0;
}

void show_amount(char letter, double amount) {
    printf("%c  %7.2f\n", letter, amount);
}`,
      main: c`double sum = line_total(3, 12.50) + line_total(2, 11.25);
show_amount('S', sum);
show_amount('D', discount(sum));
show_amount('T', sum - discount(sum));`,
      hint: 'Look at the calls in `main` to see which parameters each function needs, and which types.',
      shows: 'S    60.00\nD     6.00\nT    54.00',
      again: { swap: [['line_total(3, 12.50)', 'line_total(1, 12.50)']], shows: 'S    35.00\nD     0.00\nT    35.00' },
      calls: [['line_total(4, 2.5)', 10], ['discount(50)', 5], ['discount(49.99)', 0]],
    }),
  ],
  questions: [
    mc('How much should one function do?', ['One thing', 'As much as possible', 'Exactly one line', 'Everything main does'], 0,
      'You can then say what it does in one short sentence.'),
    mc('Why is it better to return a cost than to show it?', ['You can also calculate with it', 'It is shorter', 'printf is slow', 'It uses less memory'], 0,
      'The caller decides what to do with it.'),
    mc('What does `f(f(2))` give, if `f` returns `n * n + 1`?', ['26', '25', '10', '17'], 0,
      '`f(2)` is 5, and `f(5)` is 26.', fnGives('26', c`int f(int n) {
    return n * n + 1;
}`, c`printf("%d\n", f(f(2)));`)),
    mc('In `add_tax(reduce(price, 10))`, which function runs first?', ['reduce', 'add_tax', 'Both at once', 'It isn\'t fixed'], 0,
      'Its answer is needed for the call of `add_tax`.'),
    mc('Which values are best for testing a function?', ['Some whose answer you know, and unusual ones such as 0', 'Only large ones', 'Only the ones in the exercise', 'Random ones'], 0,
      'Mistakes often hide at the edges.'),
    mc('The same five lines are in three places. What do you do?', ['Make a function of them', 'Leave them', 'Add comments', 'Put them in a loop in each place'], 0,
      'A later change is then needed in one place only.'),
    mc('Which name shows that a function does too much?', ['read_and_check_and_show', 'show_total', 'is_valid', 'count_days'], 0,
      '"And" in the name is a hint to cut it up.'),
    mc('What do you need to know to use a function such as `is_prime`?', ['What it needs and what it gives back', 'How its loop works', 'Who wrote it', 'How long it is'], 0,
      'That is the beauty of functions.'),
    qShort('What does `larger(3, larger(8, 5))` give, if `larger` returns the larger of two numbers?', '8', 'First `larger(8, 5)` gives 8, then 3 and 8 are compared.', fnGives('8', c`int larger(int a, int b) {
    return a > b ? a : b;
}`, c`printf("%d\n", larger(3, larger(8, 5)));`)),
  ],
})
