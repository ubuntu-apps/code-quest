// Functions and references: Return values. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
export default makeTopic({
  id: 'return_values',
  title: 'Return values',
  paragraphs: [
    'So far your functions only showed something. Often it is more useful when a function works something out and **gives the answer back**, as `std::sqrt` does.',
    fnExample(cpp`int add(int a, int b) {
    return a + b;
}`, cpp`int sum = add(3, 4);
std::cout << sum << "\n";
std::cout << add(sum, 10) * 2 << "\n";`),
    'Instead of `void`, the function begins with the type of its answer. `return a + b;` works out the value and hands it to the place of the call. Think of it like this: `add(3, 4)` is replaced by 7.',
    'So a call can go wherever a value fits: into a variable, a calculation, a condition, or another call.',
    '`return` also ends the function at once. That makes it easy to deal with special cases first:',
    fnExample(cpp`double average(int sum, int count) {
    if (count == 0) {
        return 0;
    }
    return static_cast<double>(sum) / count;
}`, cpp`std::cout << average(9, 2) << "\n";
std::cout << average(0, 0) << "\n";`),
    'Every way through the function must end with a `return`. If one is missing, CodeQuest shows an error. Texts can be returned as well, with `std::string` as the type.',
    'Showing and working out are two different jobs. A function that returns its answer can be used in many more places than one that shows it.',
    'If you write `add(3, 4);` and do nothing with the answer, it is lost.',
  ],
  sandboxCode: fnProgram(cpp`int larger(int a, int b) {
    if (a > b) {
        return a;
    }
    return b;
}`, cpp`std::cout << larger(8, 5) << "\n";
std::cout << larger(larger(4, 9), 7) << "\n";`),
  sandboxSnippets: [
    snippet('Return a text', fnProgram(cpp`std::string plural(std::string word, int count) {
    if (count == 1) {
        return word;
    }
    return word + "s";
}`, cpp`std::cout << 3 << " " << plural("cat", 3) << "\n";`, S)),
    snippet('Lost decimals', fnProgram(cpp`int half(int n) {
    return static_cast<int>(n / 2.0);
}`, cpp`std::cout << half(5) << "\n";`)),
    snippet('A way without return', fnProgram(cpp`// Shows an error: nothing is returned when n isn't positive.
int sign(int n) {
    if (n > 0) {
        return 1;
    }
}`, cpp`std::cout << sign(-4) << "\n";`)),
  ],
  readMore: CPPREF('language/return', 'cppreference: return statement'),
  challenges: [
    fnTask('easy', 'Add two numbers', {
      prompt: 'Write a function `add` that takes two whole numbers and returns their sum.',
      write: cpp`int add(int a, int b) {
    return a + b;
}`,
      main: cpp`std::cout << add(3, 4) << "\n";`,
      hint: 'The type of the answer comes first: `int add(int a, int b)`.',
      shows: '7',
      calls: [['add(10, 20)', 30], ['add(-5, 2)', -3]],
    }),
    fnTask('easy', 'Show or return?', {
      prompt: 'This function shows its answer, so `main` can\'t calculate with it. Change it so that it returns the answer. The program then shows `30`.',
      starter: fnProgram(cpp`void area(int width, int height) {
    std::cout << width * height << "\n";
}`, cpp`int both = area(4, 5) + area(2, 5);
std::cout << both << "\n";`),
      answer: fnProgram(cpp`int area(int width, int height) {
    return width * height;
}`, cpp`int both = area(4, 5) + area(2, 5);
std::cout << both << "\n";`),
      hint: 'Two changes: `int` instead of `void`, and `return` instead of `std::cout`.',
      shows: '30',
      calls: [['area(7, 3)', 21]],
    }),
    fnTask('easy', 'Decimals', {
      prompt: 'Write `to_miles`, which takes kilometres as a `double` and returns miles: divide by `1.609`.',
      write: cpp`double to_miles(double km) {
    return km / 1.609;
}`,
      main: cpp`std::cout << to_miles(16.09) << "\n";`,
      hint: 'Both types are `double`.',
      shows: '10',
      calls: [['to_miles(0)', 0], ['to_miles(3.218)', 2]],
    }),
    fnTask('medium', 'The missing way', {
      prompt: 'This doesn\'t compile, because one way through the function has no `return`. Make it return 0 when both numbers are equal.',
      starter: fnProgram(cpp`int compare(int a, int b) {
    if (a < b) {
        return -1;
    } else if (a > b) {
        return 1;
    }
}`, cpp`std::cout << compare(3, 8) << compare(5, 5) << compare(9, 1) << "\n";`),
      answer: fnProgram(cpp`int compare(int a, int b) {
    if (a < b) {
        return -1;
    } else if (a > b) {
        return 1;
    }
    return 0;
}`, cpp`std::cout << compare(3, 8) << compare(5, 5) << compare(9, 1) << "\n";`),
      hint: 'Add `return 0;` after the `if` chain.',
      shows: '-101',
      calls: [['compare(2, 2)', 0], ['compare(2, 1)', 1], ['compare(-2, -1)', -1]],
    }),
    fnTask('medium', 'The largest of three', {
      prompt: 'Write `largest`, which takes three whole numbers and returns the largest.',
      write: cpp`int largest(int a, int b, int c) {
    int best = a;
    if (b > best) {
        best = b;
    }
    if (c > best) {
        best = c;
    }
    return best;
}`,
      main: cpp`std::cout << largest(4, 19, 11) << "\n";`,
      hint: 'Keep the best so far in a variable, and return it at the end.',
      shows: '19',
      calls: [['largest(5, 3, 1)', 5], ['largest(-5, -3, -1)', -1], ['largest(2, 2, 2)', 2]],
    }),
    fnTask('medium', 'The grade as text', {
      prompt: 'Write `grade`, which takes points and returns a text: from 90 `"A"`, from 70 `"B"`, from 50 `"C"`, otherwise `"D"`.',
      headers: S,
      write: cpp`std::string grade(int points) {
    if (points >= 90) {
        return "A";
    }
    if (points >= 70) {
        return "B";
    }
    if (points >= 50) {
        return "C";
    }
    return "D";
}`,
      main: cpp`std::cout << "Your grade: " << grade(72) << "\n";`,
      hint: 'The type is `std::string`. Since `return` ends the function, you don\'t need any `else`.',
      shows: 'Your grade: B',
      calls: [['grade(90)', '"A"'], ['grade(89)', '"B"'], ['grade(50)', '"C"'], ['grade(0)', '"D"']],
    }),
    fnTask('hard', 'A power without cmath', {
      prompt: 'Write `power`, which takes a whole number and an exponent (0 or more), and returns the result as `long long`, using a loop: `power(2, 10)` is 1024.',
      write: cpp`long long power(int base, int exponent) {
    long long result = 1;
    for (int i = 0; i < exponent; i++) {
        result *= base;
    }
    return result;
}`,
      main: cpp`std::cout << power(2, 10) << "\n";`,
      hint: 'Start with `long long result = 1;` and multiply `exponent` times.',
      shows: '1024',
      calls: [['power(7, 0)', 1], ['power(10, 12) / 1000000', 1000000], ['power(-3, 3)', -27]],
    }),
    fnTask('hard', 'Count the vowels', {
      prompt: 'Write `count_vowels`, which takes a text and returns how many of its letters are a, e, i, o or u, small or capital.',
      headers: ['cctype', 'string'],
      write: cpp`int count_vowels(std::string text) {
    int count = 0;
    for (char c : text) {
        switch (std::tolower(c)) {
            case 'a':
            case 'e':
            case 'i':
            case 'o':
            case 'u':
                count++;
                break;
        }
    }
    return count;
}`,
      main: cpp`std::cout << count_vowels("An apple a day") << "\n";`,
      hint: 'Go through the letters, turn each into a small one with `std::tolower`, and count. Return the count after the loop.',
      shows: '5',
      calls: [['count_vowels("rhythm")', 0], ['count_vowels("AEIOU")', 5], ['count_vowels("")', 0]],
    }),
    fnTask('expert', 'Day of the year', {
      prompt: 'Write `days_in_month` (month and year, with leap years) and `day_of_year` (day, month, year), which returns the number of that day in the year. 1 March 2026 is day `60`.',
      write: cpp`int days_in_month(int month, int year) {
    if (month == 2) {
        bool leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
        return leap ? 29 : 28;
    }
    if (month == 4 || month == 6 || month == 9 || month == 11) {
        return 30;
    }
    return 31;
}

int day_of_year(int day, int month, int year) {
    int total = day;
    for (int m = 1; m < month; m++) {
        total += days_in_month(m, year);
    }
    return total;
}`,
      main: cpp`std::cout << day_of_year(1, 3, 2026) << "\n";`,
      hint: '`day_of_year` starts with `day` and adds the days of all months before, using `days_in_month`.',
      shows: '60',
      calls: [['days_in_month(2, 2028)', 29], ['days_in_month(9, 2026)', 30], ['day_of_year(31, 12, 2028)', 366], ['day_of_year(5, 1, 2026)', 5]],
    }),
    fnTask('expert', 'The secret message', {
      prompt: 'Write `shift`, which moves one letter `by` places on in the alphabet (after z comes a, other characters stay as they are), and `secret`, which does this for a whole text and returns the new one. Small and capital letters stay small and capital.',
      headers: ['cctype', 'string'],
      write: cpp`char shift(char c, int by) {
    if (std::islower(c)) {
        return static_cast<char>('a' + (c - 'a' + by) % 26);
    }
    if (std::isupper(c)) {
        return static_cast<char>('A' + (c - 'A' + by) % 26);
    }
    return c;
}

std::string secret(std::string text, int by) {
    std::string result;
    for (char c : text) {
        result += shift(c, by);
    }
    return result;
}`,
      main: cpp`std::cout << secret("Meet me at 5, Zoe!", 3) << "\n";`,
      hint: 'In `shift`: `\'a\' + (c - \'a\' + by) % 26` for small letters, the same with `\'A\'` for capital ones, and `c` itself for the rest.',
      shows: 'Phhw ph dw 5, Crh!',
      calls: [["shift('z', 1)", "'a'"], ["shift('!', 7)", "'!'"], ['secret("abc", 0)', '"abc"'], ['secret(secret("Hello", 3), 23)', '"Hello"']],
    }),
  ],
  questions: [
    mc('What does `return` do?', ['It gives a value back and ends the function', 'It shows a value', 'It starts the function again', 'It ends the program'], 0, 'Lines after it don\'t run any more.'),
    mc('What does this show?\n```\nint twice(int n) { return n * 2; }\nint main() { std::cout << twice(twice(3)); }\n```', ['12', '6', '9', '33'], 0, 'The inner call gives 6, the outer one 12.', fnGives('12', 'int twice(int n) { return n * 2; }', 'std::cout << twice(twice(3));')),
    mc('What is the type of the answer in `double half(int n)`?', ['double', 'int', 'half', 'void'], 0, 'It stands in front of the name.'),
    mc('What does this show?\n```\nint f() { return 1; std::cout << "A"; }\nint main() { std::cout << f(); }\n```', ['1', 'A1', '1A', 'A'], 0, 'After `return`, the function is over.', fnGives('1', 'int f() { return 1; std::cout << "A"; }', 'std::cout << f();')),
    mc('What happens to the answer in `add(3, 4);` alone on a line?', ['It is lost', 'It is shown', 'It goes into a', 'The program stops'], 0, 'Store it or use it.'),
    mc('Why is a function that returns its answer often better than one that shows it?', ['You can go on working with the answer', 'It is shorter', 'It needs no parameters', 'It can\'t have mistakes'], 0, 'You can always show it afterwards.'),
    mc('What is wrong here?\n```\nint sign(int n) {\n    if (n > 0) { return 1; }\n}\n```', ['For 0 or less, nothing is returned', 'return needs brackets', 'n is unknown', 'Nothing'], 0, 'Every way through the function needs a `return`.', fnFails('does not return', 'int sign(int n) {\n    if (n > 0) { return 1; }\n}', 'std::cout << sign(1);')),
    mc('What can you use a call such as `add(1, 2)` for?', ['Everything you can use a number for', 'Only std::cout', 'Only variables', 'Only conditions'], 0, 'In a calculation, a condition, or even another call.'),
    qShort('Which word stands in front of a function that gives nothing back?', 'void', 'All others have the type of their answer there.'),
  ],
})
