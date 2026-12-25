// Bigger programs: Finding bugs. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, filesTask, fnExample, fnProgram, fnTask, header, makeTopic, mc, programWith, qShort, snippet, unit } from '../_builders.mjs'

export default makeTopic({
  id: 'finding_bugs',
  title: 'Finding bugs like a detective',
  paragraphs: [
    'All programmers make mistakes, every day. Good ones aren\'t those who make none, but those who find them quickly. Don\'t change things at random until it works. Go step by step:\n\n```text\n1  repeat   when does it happen?\n2  shrink   the smallest input\n3  look     what is really there?\n4  repair   one thing at a time\n5  test     and keep the test\n```',
    'If the program doesn\'t compile, read only the **first** message. The others are often just a result of it. And look at the line **before** as well: a missing `;` is noticed only in the next line.',
    'If it runs but shows something wrong, let it tell you what it does. Show the variables at each step, and compare them with what you expect:',
    fnExample(c`int product(const int a[], int size) {
    int result = 0;
    for (int i = 0; i < size; i++) {
        result *= a[i];
        printf("i=%d a[i]=%d result=%d\n", i, a[i], result);
    }
    return result;
}`, c`int a[] = {2, 3, 4};
printf("%d\n", product(a, 3));`),
    'You see at once that `result` is 0 from the start, and stays 0. It must begin with 1.',
    'In a long program, **halve** it: show the values in the middle. Are they right there? Then the mistake is in the second half, otherwise in the first. Ten such steps are enough for a thousand lines.',
    'Some mistakes come again and again:\n\n```text\nif (a = b)      = instead of ==\ni <= size       one step too far\nint sum;        no first value\n5 / 2           is 2, not 2.5\ns == "yes"      compares addresses\nif (x);         the ; ends the if\n```',
    'And if nothing helps, explain your code aloud, line by line. Many programmers have a rubber duck on their desk for that. It really works: while you explain, you notice what isn\'t true.',
  ],
  sandboxCode: fnProgram(c`// Which line is wrong? Let it show its values.
int count_even(const int a[], int size) {
    int count = 0;
    for (int i = 1; i < size; i++) {
        if (a[i] % 2 == 0) {
            count++;
        }
    }
    return count;
}`, c`int a[] = {2, 4, 5, 8};
printf("%d even numbers, expected 3\n", count_even(a, 4));`),
  sandboxSnippets: [
    snippet('The line before', fnProgram('// Shows an error: the mistake is one line higher.', c`int coins = 5
printf("%d\n", coins);`)),
    snippet('A trace', fnProgram(c`int count_even(const int a[], int size) {
    int count = 0;
    for (int i = 1; i < size; i++) {
        printf("look at a[%d], which is %d\n", i, a[i]);
        if (a[i] % 2 == 0) {
            count++;
        }
    }
    return count;
}`, c`int a[] = {2, 4, 5, 8};
printf("%d\n", count_even(a, 4));`)),
    snippet('A lost half', programWith([], c`int sum = 5, count = 2;
printf("%.1f\n", (double)(sum / count));
printf("%.1f\n", (double)sum / count);`)),
  ],
  readMore: CPPREF('language/operator_precedence', 'cppreference: operator precedence'),
  challenges: [
    fnTask('easy', 'The first message', {
      prompt: 'This program has one mistake, but the compiler complains about something else. Read the first message, and look one line higher too.',
      starter: fnProgram('', c`int apples = 4
int pears = 3;
printf("%d\n", apples + pears);`),
      answer: fnProgram('', c`int apples = 4;
int pears = 3;
printf("%d\n", apples + pears);`),
      hint: 'What does every command need at its end?',
      shows: '7',
      again: { swap: [['pears = 3', 'pears = 10']], shows: '14' },
    }),
    fnTask('easy', 'One step too far', {
      prompt: '`sum` stops with an error. Look at the last step of the loop, and repair it.',
      starter: fnProgram(c`int sum(const int a[], int size) {
    int total = 0;
    for (int i = 0; i <= size; i++) {
        total += a[i];
    }
    return total;
}`, c`int a[] = {5, 6, 7};
printf("%d\n", sum(a, 3));`),
      answer: fnProgram(c`int sum(const int a[], int size) {
    int total = 0;
    for (int i = 0; i < size; i++) {
        total += a[i];
    }
    return total;
}`, c`int a[] = {5, 6, 7};
printf("%d\n", sum(a, 3));`),
      hint: 'With 3 values, the last index is 2.',
      shows: '18',
      again: { swap: [['{5, 6, 7}', '{1, 1, 1}']], shows: '3' },
      calls: [['sum([4], 1)', 4]],
    }),
    fnTask('easy', 'Always open?', {
      prompt: 'The shop is said to be closed on every day, even on day 3. It should be closed only on day 7. Find the mistake.',
      starter: fnProgram('', c`int day = 3;
int closed = 7;
if ((day = closed)) {
    printf("closed\n");
} else {
    printf("open\n");
}`),
      answer: fnProgram('', c`int day = 3;
int closed = 7;
if (day == closed) {
    printf("closed\n");
} else {
    printf("open\n");
}`),
      hint: 'One `=` stores something, and two compare.',
      shows: 'open',
      again: { swap: [['day = 3', 'day = 7']], shows: 'closed' },
    }),
    fnTask('medium', 'A hidden semicolon', {
      prompt: '`count_big` should count the numbers above 10, but it says that all are. The mistake is only a single sign.',
      starter: fnProgram(c`int count_big(const int a[], int size) {
    int count = 0;
    for (int i = 0; i < size; i++) {
        if (a[i] > 10); {
            count++;
        }
    }
    return count;
}`, c`int a[] = {12, 3, 40, 10};
printf("%d\n", count_big(a, 4));`),
      answer: fnProgram(c`int count_big(const int a[], int size) {
    int count = 0;
    for (int i = 0; i < size; i++) {
        if (a[i] > 10) {
            count++;
        }
    }
    return count;
}`, c`int a[] = {12, 3, 40, 10};
printf("%d\n", count_big(a, 4));`),
      hint: 'Look closely at the line with `if`. A `;` there means: "if so, do nothing".',
      shows: '2',
      again: { swap: [['{12, 3, 40, 10}', '{1, 2, 3, 4}']], shows: '0' },
    }),
    fnTask('medium', 'The lost half', {
      prompt: 'The average of 7 and 8 should be 7.5, but the program says 7.0. Show the values if you like, and repair `average`.',
      starter: fnProgram(c`double average(int a, int b) {
    double result = (a + b) / 2;
    return result;
}`, c`printf("%.1f\n", average(7, 8));`),
      answer: fnProgram(c`double average(int a, int b) {
    double result = (a + b) / 2.0;
    return result;
}`, c`printf("%.1f\n", average(7, 8));`),
      hint: 'A whole number divided by a whole number is a whole number. By the time `result` gets it, the half is already lost.',
      shows: '7.5',
      calls: [['average(1, 2)', 1.5], ['average(4, 4)', 4]],
    }),
    fnTask('medium', 'Never yes', {
      prompt: 'The user answers `yes`, but the program always says `Bye`. What does `==` compare here? The input is `yes`.',
      headers: ['string.h'],
      input: 'yes\n',
      starter: fnProgram('', c`char answer[20] = "";
const char *wanted = "yes";
scanf("%19s", answer);
if (answer == wanted) {
    printf("Here we go!\n");
} else {
    printf("Bye\n");
}`, ['string.h']),
      answer: fnProgram('', c`char answer[20] = "";
const char *wanted = "yes";
scanf("%19s", answer);
if (strcmp(answer, wanted) == 0) {
    printf("Here we go!\n");
} else {
    printf("Bye\n");
}`, ['string.h']),
      hint: 'It compares two addresses, and they are never the same. For the texts themselves, there is `strcmp`.',
      shows: 'Here we go!',
      again: { input: 'no\n', shows: 'Bye' },
    }),
    fnTask('hard', 'It works only once', {
      prompt: 'The first line is right, but the second shows 15 instead of 9. A function must give the same result each time. Find out what it remembers.',
      starter: fnProgram(c`int total = 0;

int sum(const int a[], int size) {
    for (int i = 0; i < size; i++) {
        total += a[i];
    }
    return total;
}`, c`int first[] = {1, 2, 3}, second[] = {4, 5};
printf("%d\n", sum(first, 3));
printf("%d\n", sum(second, 2));`),
      answer: fnProgram(c`int sum(const int a[], int size) {
    int total = 0;
    for (int i = 0; i < size; i++) {
        total += a[i];
    }
    return total;
}`, c`int first[] = {1, 2, 3}, second[] = {4, 5};
printf("%d\n", sum(first, 3));
printf("%d\n", sum(second, 2));`),
      hint: '`total` is outside of the function, so it keeps the old sum. It belongs inside.',
      shows: '6\n9',
      again: { swap: [['{4, 5}', '{0, 1}']], shows: '6\n1' },
      calls: [['sum([7], 1) + sum([7], 1)', 14]],
    }),
    fnTask('hard', 'Two mistakes', {
      prompt: '`second_largest` should give the second largest number. It has **two** mistakes. Test it with small arrays, such as `{5, 9}` and `{-3, -1}`, and repair one at a time.',
      starter: fnProgram(c`// The size is at least 2.
int second_largest(const int a[], int size) {
    int first = 0, second = 0;
    for (int i = 0; i < size; i++) {
        if (a[i] > first) {
            first = a[i];
            second = first;
        } else if (a[i] > second) {
            second = a[i];
        }
    }
    return second;
}`, c`int a[] = {5, 9, 7};
printf("%d\n", second_largest(a, 3));`),
      answer: fnProgram(c`// The size is at least 2.
int second_largest(const int a[], int size) {
    int first = a[0], second = a[1];
    if (second > first) {
        first = a[1];
        second = a[0];
    }
    for (int i = 2; i < size; i++) {
        if (a[i] > first) {
            second = first;
            first = a[i];
        } else if (a[i] > second) {
            second = a[i];
        }
    }
    return second;
}`, c`int a[] = {5, 9, 7};
printf("%d\n", second_largest(a, 3));`),
      hint: 'First: the old `first` must be saved **before** it is overwritten. Second: 0 is a bad beginning if all numbers are negative. Begin with `a[0]` and `a[1]`, in the right order.',
      shows: '7',
      again: { swap: [['{5, 9, 7}', '{9, 5, 7}']], shows: '7' },
      calls: [['second_largest([5, 9], 2)', 5], ['second_largest([-3, -1], 2)', -3], ['second_largest([-8, -3, -5], 3)', -5], ['second_largest([4, 4, 1], 3)', 4]],
    }),
    filesTask('expert', 'In which file?', {
      prompt: 'The till shows 25 cents too much. There are three files, and each looks fine at first. Halve the way: is the sum right? Is the discount? Then repair the **one** wrong line. 3 cakes for 250 and 2 teas for 200 cost 1150, and from 1000 on, 10 % are taken off: 1035.',
      files: {
        'cart.h': header('cart.h', c`typedef struct {
    int price, count;
} Item;

// Returns the price of all items together.
int cart_sum(const Item items[], int size);`),
        'cart.c': unit(['"cart.h"'], c`int cart_sum(const Item items[], int size) {
    int sum = 0;
    for (int i = 0; i < size; i++) {
        sum += items[i].price * items[i].count;
    }
    return sum;
}`),
        'discount.h': header('discount.h', c`// Takes 10 % off, if the sum is at least 1000.
int discounted(int sum);`),
        'discount.c': unit(['"discount.h"'], c`int discounted(int sum) {
    if (sum >= 1000) {
        return sum - sum * 10 / 100;
    }
    return sum;
}`),
        'main.c': programWith(['"cart.h"', '"discount.h"'], c`Item items[] = {{250, 3}, {200, 2}};
printf("%d\n", discounted(cart_sum(items, 2)));`),
      },
      starter: { 'discount.c': unit(['"discount.h"'], c`int discounted(int sum) {
    if (sum >= 1000) {
        return sum - (sum - 250) * 10 / 100;
    }
    return sum;
}`) },
      hint: 'Show `cart_sum(items, 2)` by itself: it is 1150, so the first half is right. Then the mistake must be in `discount.c`. 10 % of what?',
      shows: '1035',
      again: [{ swap: [['{250, 3}', '{100, 1}']], shows: '500' }, { swap: [['{250, 3}', '{300, 2}']], shows: '900' }],
      calls: [['discounted(2000)', 1800], ['discounted(999)', 999]],
    }),
    fnTask('expert', 'The missing word', {
      prompt: '`longest` should store the longest word of a text. It works for `a green tea`, but not for `a cup of coffee`: the last word is missing. Find out what is special about it, and repair the function.',
      headers: ['string.h'],
      starter: fnProgram(c`// Words have at most 29 letters.
void longest(const char text[], char best[30]) {
    char word[30] = "";
    int length = 0;
    best[0] = '\0';
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] == ' ') {
            word[length] = '\0';
            if (strlen(word) > strlen(best)) {
                strcpy(best, word);
            }
            length = 0;
        } else {
            word[length] = text[i];
            length++;
        }
    }
}`, c`const char *text = "a cup of coffee";
char best[30] = "";
longest(text, best);
printf("[%s]\n", best);`, ['string.h']),
      answer: fnProgram(c`// Words have at most 29 letters.
void longest(const char text[], char best[30]) {
    char word[30] = "";
    int length = 0;
    best[0] = '\0';
    for (int i = 0; ; i++) {
        if (text[i] == ' ' || text[i] == '\0') {
            word[length] = '\0';
            if (strlen(word) > strlen(best)) {
                strcpy(best, word);
            }
            length = 0;
            if (text[i] == '\0') {
                return;
            }
        } else {
            word[length] = text[i];
            length++;
        }
    }
}`, c`const char *text = "a cup of coffee";
char best[30] = "";
longest(text, best);
printf("[%s]\n", best);`, ['string.h']),
      hint: 'A word is only looked at when a space comes after it. After the last word there is none. So after the loop, look at `word` once more, or treat the end of the text like a space.',
      shows: '[coffee]',
      again: [{ swap: [['"a cup of coffee"', '"a green tea"']], shows: '[green]' }, { swap: [['"a cup of coffee"', '""']], shows: '[]' }, { swap: [['"a cup of coffee"', '"hello"']], shows: '[hello]' }],
    }),
  ],
  questions: [
    mc('The compiler shows five errors. Which one do you read first?', ['The first', 'The last', 'The longest', 'Any of them'], 0,
      'The others are often just a result of it.'),
    mc('There is an error in line 8, but the line looks right. Where do you look next?', ['In the line before', 'In the last line', 'In the header', 'In another program'], 0,
      'A missing `;` is noticed only later.', { code: programWith([], c`int a = 1
int b = 2;`), error: 'expected' }),
    mc('What is a trace?', ['Messages that show the variables at each step', 'A list of all files', 'An error of the compiler', 'A faster program'], 0,
      'So you see where it goes wrong.'),
    mc('The values are right in the middle of the program, and wrong at the end. Where is the mistake?', ['In the second half', 'In the first half', 'In the first line', 'You can\'t say anything'], 0,
      'Then you halve the second half again.'),
    mc('What is wrong with `if (x = 5)`?', ['It stores 5 in x, so it is always true', 'Nothing', 'It compares twice', 'It needs a semicolon'], 0,
      'It should be `==`.'),
    mc('What does this show?\n\n```\nint n = 1;\nif (n > 5); {\n    printf("big\\n");\n}\n```', ['big', 'Nothing', '1', '5'], 0,
      'The `;` ends the `if`, so the block always runs.'),
    mc('Why should you repair only one thing at a time?', ['Then you know what helped', 'It is faster to type', 'C allows only one', 'To have fewer files'], 0,
      'Otherwise you may add a new mistake without noticing.'),
    mc('A mistake appears with a list of 500 numbers. What is a good first step?', ['Find the smallest list that shows it', 'Read all 500 numbers', 'Begin the program anew', 'Remove the list'], 0,
      'Two or three numbers are easy to follow.'),
    qShort('What does `7 / 2` give in C?', '3', 'Two whole numbers give a whole number.', { code: programWith([], c`printf("%d\n", 7 / 2);`), output: '3' }),
  ],
})
