// Functions: Yes-or-no functions and early returns. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const B = ['stdbool.h']

export default makeTopic({
  id: 'yes_no_functions',
  title: 'Yes-or-no functions',
  paragraphs: [
    'Many functions answer a question: is this number even, is this year a leap year, is this a valid date? Such a function returns a `bool`: `true` or `false`.',
    fnExample(c`bool is_even(int n) {
    return n % 2 == 0;
}`, c`if (is_even(12)) {
    printf("12 is even\n");
}`, B),
    'A comparison already gives true or false, so you can return it as it is. There is no need for `if (n % 2 == 0) { return true; } else { return false; }`.',
    'Names that begin with `is_`, `has_` or `can_` make the call read like a sentence: `if (is_even(n))`. You don\'t need `== true`, and "not even" is `!is_even(n)`.',
    'A function can have several `return`s. The first one that is reached ends it. That is very useful in a loop: as soon as you know the answer, return it.',
    fnExample(c`bool is_prime(int n) {
    if (n < 2) {
        return false;
    }
    for (int i = 2; i < n; i++) {
        if (n % i == 0) {
            return false;
        }
    }
    return true;
}`, c`printf("%s\n", is_prime(97) ? "prime" : "not prime");`, B),
    'Look at the last line: `return true;` stands **after** the loop. Only when no number divides `n` do you know that it is prime. With `return true` inside the loop, the function would already answer after trying the first number.',
    'Every way through the function must end in a `return`. If one is missing, CodeQuest reports an error.',
    'You can also begin with the special cases and return at once. The rest of the function then doesn\'t need to worry about them, or about an extra level of curly brackets.',
  ],
  sandboxCode: fnProgram(c`bool is_leap(int year) {
    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}`, c`for (int year = 2000; year <= 2100; year += 10) {
    if (is_leap(year)) {
        printf("%d\n", year);
    }
}`, B),
  sandboxSnippets: [
    snippet('A question', fnProgram(c`bool can_drive(int age, bool has_licence) {
    return age >= 18 && has_licence;
}`, c`printf("%s\n", can_drive(20, true) ? "Yes" : "No");
printf("%s\n", can_drive(20, false) ? "Yes" : "No");`, B)),
    snippet('Not', fnProgram(c`bool is_vowel(char ch) {
    return ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u';
}`, c`for (char ch = 'a'; ch <= 'z'; ch++) {
    if (!is_vowel(ch)) {
        printf("%c", ch);
    }
}
printf("\n");`, B)),
    snippet('Return early', fnProgram(c`char grade(int points) {
    if (points >= 90) {
        return 'A';
    }
    if (points >= 70) {
        return 'B';
    }
    return 'C';
}`, c`printf("%c %c %c\n", grade(95), grade(70), grade(12));`)),
    snippet('A return is missing', fnProgram(c`// Shows an error: what if n is 0?
int sign(int n) {
    if (n > 0) {
        return 1;
    }
    if (n < 0) {
        return -1;
    }
}`, c`printf("%d\n", sign(-8));`)),
  ],
  readMore: CPPREF('language/return', 'cppreference: return'),
  challenges: [
    fnTask('easy', 'Is it even?', {
      prompt: 'Write a function `is_even` that returns `true` for even numbers and `false` for odd ones.',
      headers: B,
      write: c`bool is_even(int n) {
    return n % 2 == 0;
}`,
      main: c`printf("%s\n", is_even(8) ? "even" : "odd");`,
      hint: '`bool is_even(int n)`, and return the comparison `n % 2 == 0`.',
      shows: 'even',
      calls: [['is_even(7)', false], ['is_even(0)', true], ['is_even(-4)', true]],
    }),
    fnTask('easy', 'Old enough', {
      prompt: 'Write a function `can_vote` that takes an age and returns whether it is at least 18.',
      headers: B,
      write: c`bool can_vote(int age) {
    return age >= 18;
}`,
      main: c`printf("%s\n", can_vote(17) ? "Yes" : "No");`,
      hint: 'Return the comparison itself: `return age >= 18;`',
      shows: 'No',
      calls: [['can_vote(18)', true], ['can_vote(17)', false], ['can_vote(80)', true]],
    }),
    fnTask('easy', 'In between', {
      prompt: 'Write a function `is_between` that takes `n`, `low` and `high`. It returns whether `n` lies between them, with both limits included.',
      headers: B,
      write: c`bool is_between(int n, int low, int high) {
    return n >= low && n <= high;
}`,
      main: c`printf("%s\n", is_between(5, 1, 10) ? "Yes" : "No");`,
      hint: 'Both must be true: `n >= low && n <= high`.',
      shows: 'Yes',
      calls: [['is_between(1, 1, 10)', true], ['is_between(10, 1, 10)', true], ['is_between(11, 1, 10)', false], ['is_between(-3, 0, 5)', false]],
    }),
    fnTask('medium', 'Leap years', {
      prompt: 'Write a function `is_leap`. A year is a leap year when it divides by 4 but not by 100, or when it divides by 400.',
      headers: B,
      write: c`bool is_leap(int year) {
    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}`,
      main: c`printf("%d\n", is_leap(2024) ? 366 : 365);`,
      hint: 'Put the first part in round brackets, then `|| year % 400 == 0`.',
      shows: '366',
      calls: [['is_leap(2023)', false], ['is_leap(1900)', false], ['is_leap(2000)', true], ['is_leap(2028)', true]],
    }),
    fnTask('medium', 'The sign of a number', {
      prompt: 'Write a function `sign` that returns 1 for numbers above 0, -1 for numbers below 0, and 0 for 0.',
      write: c`int sign(int n) {
    if (n > 0) {
        return 1;
    }
    if (n < 0) {
        return -1;
    }
    return 0;
}`,
      main: c`printf("%d\n", sign(-250));`,
      hint: 'Return early for the first two cases. What is left is 0.',
      shows: '-1',
      calls: [['sign(12)', 1], ['sign(0)', 0], ['sign(-1)', -1]],
    }),
    fnTask('medium', 'Too soon', {
      prompt: 'This says that 9 is prime, because `return true` comes too soon. Move it to the right place.',
      starter: fnProgram(c`bool is_prime(int n) {
    if (n < 2) {
        return false;
    }
    for (int i = 2; i < n; i++) {
        if (n % i == 0) {
            return false;
        }
        return true;
    }
    return true;
}`, c`printf("%s\n", is_prime(9) ? "prime" : "not prime");`, B),
      answer: fnProgram(c`bool is_prime(int n) {
    if (n < 2) {
        return false;
    }
    for (int i = 2; i < n; i++) {
        if (n % i == 0) {
            return false;
        }
    }
    return true;
}`, c`printf("%s\n", is_prime(9) ? "prime" : "not prime");`, B),
      hint: 'Inside the loop you only know that **one** number doesn\'t divide `n`. Take that `return true;` away; the one after the loop is right.',
      shows: 'not prime',
      calls: [['is_prime(2)', true], ['is_prime(25)', false], ['is_prime(97)', true], ['is_prime(1)', false]],
    }),
    fnTask('hard', 'First divisor', {
      prompt: 'Write a function `first_divisor` that returns the smallest number from 2 up that divides `n`. For a prime number that is `n` itself. `n` is always at least 2.',
      write: c`int first_divisor(int n) {
    for (int i = 2; i < n; i++) {
        if (n % i == 0) {
            return i;
        }
    }
    return n;
}`,
      main: c`printf("%d\n", first_divisor(91));`,
      hint: 'Return `i` as soon as it divides `n`. After the loop, return `n`.',
      shows: '7',
      calls: [['first_divisor(2)', 2], ['first_divisor(15)', 3], ['first_divisor(13)', 13], ['first_divisor(100)', 2]],
    }),
    fnTask('hard', 'Shorter, please', {
      prompt: 'This function works, but it is far too long. Rewrite it with a single `return` and no `if`.',
      starter: fnProgram(c`bool can_ride(int height, int age) {
    if (height >= 140) {
        if (age >= 10) {
            return true;
        } else {
            return false;
        }
    } else {
        return false;
    }
}`, c`printf("%s\n", can_ride(150, 9) ? "Yes" : "No");`, B),
      answer: fnProgram(c`bool can_ride(int height, int age) {
    return height >= 140 && age >= 10;
}`, c`printf("%s\n", can_ride(150, 9) ? "Yes" : "No");`, B),
      hint: 'When is the answer `true`? When both conditions are true: use `&&`.',
      shows: 'No',
      calls: [['can_ride(140, 10)', true], ['can_ride(139, 30)', false], ['can_ride(180, 9)', false]],
      tests: [['Has no if', matches('^(?![\\s\\S]*\\bif\\b)')]],
    }),
    fnTask('expert', 'Perfect numbers', {
      prompt: 'A perfect number is the sum of the smaller numbers that divide it: 6 = 1 + 2 + 3. Write a function `is_perfect`. 1 isn\'t perfect.',
      headers: B,
      write: c`bool is_perfect(int n) {
    int sum = 0;
    for (int i = 1; i < n; i++) {
        if (n % i == 0) {
            sum += i;
        }
    }
    return n > 0 && sum == n;
}`,
      main: c`for (int i = 1; i <= 500; i++) {
    if (is_perfect(i)) {
        printf("%d\n", i);
    }
}`,
      hint: 'Add up every `i` below `n` that divides it. At the end, compare the sum with `n`.',
      shows: '6\n28\n496',
      calls: [['is_perfect(1)', false], ['is_perfect(12)', false], ['is_perfect(8128)', true]],
    }),
    fnTask('expert', 'Is it a real date?', {
      prompt: 'Write a function `is_valid` that takes a day, a month and a year, and returns whether that date exists. `is_leap` is already there.',
      headers: B,
      above: c`bool is_leap(int year) {
    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}`,
      write: c`bool is_valid(int day, int month, int year) {
    if (month < 1 || month > 12 || day < 1) {
        return false;
    }
    if (month == 2) {
        return day <= (is_leap(year) ? 29 : 28);
    }
    if (month == 4 || month == 6 || month == 9 || month == 11) {
        return day <= 30;
    }
    return day <= 31;
}`,
      main: c`printf("%s\n", is_valid(29, 2, 2023) ? "Yes" : "No");`,
      hint: 'Return `false` first for a month or day that can\'t be right. Then handle February, the months with 30 days, and the rest.',
      shows: 'No',
      calls: [['is_valid(29, 2, 2024)', true], ['is_valid(31, 4, 2024)', false], ['is_valid(31, 12, 1999)', true], ['is_valid(0, 5, 2020)', false], ['is_valid(1, 13, 2020)', false]],
    }),
  ],
  questions: [
    mc('Which is the shortest right way to return whether `n` is above 0?', ['return n > 0;', 'if (n > 0) return true;', 'return true;', 'return n;'], 0,
      'The comparison itself is true or false.', fnGives('1 0', c`bool above(int n) {
    return n > 0;
}`, c`printf("%d %d\n", above(5), above(-5));`, B)),
    mc('Which header do you need for `bool`, `true` and `false`?', ['stdbool.h', 'stdio.h', 'math.h', 'bool.h'], 0,
      '`#include <stdbool.h>`'),
    mc('How do you write "if n is not prime"?', ['if (!is_prime(n))', 'if (is_prime(!n))', 'if (is_prime(n) = false)', 'if not is_prime(n)'], 0,
      '`!` turns the answer round.'),
    mc('A function looks for a divisor in a loop. Where does `return true` ("it is prime") go?', ['After the loop', 'Inside the loop', 'Before the loop', 'In the condition'], 0,
      'You only know it after trying them all.'),
    mc('What does `f(5)` give?\n\n```\nint f(int n) {\n    if (n > 3) {\n        return 1;\n    }\n    if (n > 4) {\n        return 2;\n    }\n    return 3;\n}\n```', ['1', '2', '3', '1 and 2'], 0,
      'The first `return` that is reached ends the function.', fnGives('1', c`int f(int n) {
    if (n > 3) {
        return 1;
    }
    if (n > 4) {
        return 2;
    }
    return 3;
}`, c`printf("%d\n", f(5));`)),
    mc('What is wrong with an `int` function whose only `return` is inside an `if`?', ['It may end without an answer', 'An if can\'t have a return', 'It returns twice', 'Nothing'], 0,
      'When the condition is false, there is nothing to give back.', fnFails('in all control paths', c`int f(int n) {
    if (n > 3) {
        return 1;
    }
}`, c`printf("%d\n", f(5));`)),
    mc('What does `return` inside a loop do?', ['It ends the loop and the function', 'It ends only the loop', 'It goes to the next round', 'It isn\'t allowed'], 0,
      '`break` would end only the loop.', fnGives('4', c`int f(void) {
    for (int i = 1; i < 10; i++) {
        if (i * i > 15) {
            return i;
        }
    }
    return 0;
}`, c`printf("%d\n", f());`)),
    mc('Which name fits a yes-or-no function best?', ['is_ready', 'ready_number', 'do_it', 'show_ready'], 0,
      'It reads well in a condition: `if (is_ready())`.'),
    qShort('Which type does a yes-or-no function return?', 'bool', 'Its values are `true` and `false`.'),
  ],
})
