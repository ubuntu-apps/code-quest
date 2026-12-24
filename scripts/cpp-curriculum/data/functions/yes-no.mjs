// Functions and references: Yes-or-no functions. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
export default makeTopic({
  id: 'yes_no',
  title: 'Yes-or-no functions',
  paragraphs: [
    'Many functions answer a question with yes or no. They return a `bool`, and their names often begin with `is_` or `has_`.',
    fnExample(cpp`bool is_even(int n) {
    return n % 2 == 0;
}`, cpp`if (is_even(8)) {
    std::cout << "8 is even\n";
}`),
    'A comparison already is a `bool`, so you can return it directly. There is no need for `if (...) { return true; } else { return false; }`.',
    'For the same reason, write `if (is_even(n))`, not `if (is_even(n) == true)`. For "not", put `!` in front: `if (!is_even(n))`.',
    'To search through something, return as soon as you know the answer. This is called an **early return**, and it saves you the extra `bool` variable:',
    fnExample(cpp`bool has_digit(std::string text) {
    for (char c : text) {
        if (c >= '0' && c <= '9') {
            return true;
        }
    }
    return false;
}`, cpp`std::cout << std::boolalpha << has_digit("room 12") << "\n";
std::cout << has_digit("kitchen") << "\n";`, S),
    'Look where the last `return false;` stands: **after** the loop. Only when all characters have been tried is the answer no.',
    'For "are **all** of them ...?" it is the other way round: return `false` at the first one that isn\'t, and `true` after the loop.',
    'Small questions build up to larger ones: `return is_letter(c) || is_digit(c);`.',
  ],
  sandboxCode: fnProgram(cpp`bool is_leap(int year) {
    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}`, cpp`for (int year = 2024; year <= 2032; year++) {
    if (is_leap(year)) {
        std::cout << year << "\n";
    }
}`),
  sandboxSnippets: [
    snippet('Are all capital?', fnProgram(cpp`bool all_capital(std::string text) {
    for (char c : text) {
        if (!std::isupper(c)) {
            return false;
        }
    }
    return true;
}`, cpp`std::cout << std::boolalpha << all_capital("NASA") << all_capital("Nato") << "\n";`, ['cctype', 'string'])),
    snippet('Returned too early', fnProgram(cpp`// Wrong: it answers after the first letter.
bool has_x(std::string text) {
    for (char c : text) {
        if (c == 'x') {
            return true;
        } else {
            return false;
        }
    }
    return false;
}`, cpp`std::cout << std::boolalpha << has_x("taxi") << "\n";`, S)),
    snippet('With not', fnProgram(cpp`bool is_weekend(int day) {
    return day == 6 || day == 7;
}`, cpp`for (int day = 1; day <= 7; day++) {
    if (!is_weekend(day)) {
        std::cout << "Work on day " << day << "\n";
    }
}`)),
  ],
  readMore: CPPREF('language/types#Boolean_type', 'cppreference: bool'),
  challenges: [
    fnTask('easy', 'Grown up?', {
      prompt: 'Write `is_adult`, which takes an age and returns `true` from 18 on.',
      write: cpp`bool is_adult(int age) {
    return age >= 18;
}`,
      main: cpp`std::cout << std::boolalpha << is_adult(17) << " " << is_adult(18) << "\n";`,
      hint: 'One line is enough: `return age >= 18;`',
      shows: 'false true',
      calls: [['is_adult(40)', true], ['is_adult(0)', false]],
    }),
    fnTask('easy', 'Divisible', {
      prompt: 'Write `divides`, which takes two whole numbers and returns `true` if the first divides the second without a rest: `divides(3, 12)` is true. The first is never 0.',
      write: cpp`bool divides(int a, int b) {
    return b % a == 0;
}`,
      main: cpp`std::cout << std::boolalpha << divides(3, 12) << " " << divides(5, 12) << "\n";`,
      hint: '`b % a == 0`',
      shows: 'true false',
      calls: [['divides(12, 3)', false], ['divides(1, 7)', true], ['divides(4, 0)', true]],
    }),
    fnTask('easy', 'Shorter, please', {
      prompt: 'This works, but takes five lines. Write the body of the function as a single `return`, without `if`.',
      starter: fnProgram(cpp`bool is_hot(int degrees) {
    if (degrees > 30) {
        return true;
    } else {
        return false;
    }
}`, cpp`std::cout << std::boolalpha << is_hot(31) << "\n";`),
      answer: fnProgram(cpp`bool is_hot(int degrees) {
    return degrees > 30;
}`, cpp`std::cout << std::boolalpha << is_hot(31) << "\n";`),
      hint: '`degrees > 30` already is `true` or `false`.',
      shows: 'true',
      calls: [['is_hot(30)', false]],
      tests: [['Without if', matches('^(?:(?!\\bif\\b)[\\s\\S])*$')]],
    }),
    fnTask('medium', 'Is the letter in it?', {
      prompt: 'Write `contains`, which takes a text and a letter, and returns whether the letter is in the text.',
      headers: S,
      write: cpp`bool contains(std::string text, char letter) {
    for (char c : text) {
        if (c == letter) {
            return true;
        }
    }
    return false;
}`,
      main: cpp`std::cout << std::boolalpha << contains("taxi", 'x') << "\n";`,
      hint: '`return true;` inside the loop when you find it, and `return false;` after the loop.',
      shows: 'true',
      calls: [["contains(\"taxi\", 't')", true], ["contains(\"taxi\", 'b')", false], ["contains(\"\", 'a')", false]],
    }),
    fnTask('medium', 'Too early', {
      prompt: '`all_digits` should be true if every character is a digit. It says yes to `4x2`. Repair it.',
      headers: ['cctype', 'string'],
      starter: fnProgram(cpp`bool all_digits(std::string text) {
    for (char c : text) {
        if (std::isdigit(c)) {
            return true;
        }
    }
    return false;
}`, cpp`std::cout << std::boolalpha << all_digits("4x2") << " " << all_digits("402") << "\n";`, ['cctype', 'string']),
      answer: fnProgram(cpp`bool all_digits(std::string text) {
    for (char c : text) {
        if (!std::isdigit(c)) {
            return false;
        }
    }
    return true;
}`, cpp`std::cout << std::boolalpha << all_digits("4x2") << " " << all_digits("402") << "\n";`, ['cctype', 'string']),
      hint: 'One character that is **not** a digit settles it: return `false` there. Only after the loop is the answer `true`.',
      shows: 'false true',
      calls: [['all_digits("x42")', false], ['all_digits("42x")', false], ['all_digits("7")', true]],
    }),
    fnTask('medium', 'A prime?', {
      prompt: 'Write `is_prime`. It is true for numbers from 2 on that only 1 and themselves divide.',
      write: cpp`bool is_prime(int n) {
    if (n < 2) {
        return false;
    }
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            return false;
        }
    }
    return true;
}`,
      main: cpp`for (int n = 1; n <= 20; n++) {
    if (is_prime(n)) {
        std::cout << n << " ";
    }
}
std::cout << "\n";`,
      hint: 'First return `false` for everything below 2. Then try the divisors from 2 as long as `i * i <= n`.',
      shows: '2 3 5 7 11 13 17 19',
      calls: [['is_prime(0)', false], ['is_prime(91)', false], ['is_prime(97)', true], ['is_prime(49)', false]],
    }),
    fnTask('hard', 'Reads the same both ways', {
      prompt: 'Write `is_palindrome`, which returns whether a word reads the same backwards. Small and capital letters count as the same.',
      headers: ['cctype', 'string'],
      write: cpp`bool is_palindrome(std::string word) {
    for (std::size_t i = 0; i < word.size() / 2; i++) {
        if (std::tolower(word[i]) != std::tolower(word[word.size() - 1 - i])) {
            return false;
        }
    }
    return true;
}`,
      main: cpp`std::cout << std::boolalpha << is_palindrome("Level") << "\n";`,
      hint: 'Compare `word[i]` with `word[word.size() - 1 - i]`. At the first difference, return `false`. Going to the middle is enough.',
      shows: 'true',
      calls: [['is_palindrome("lever")', false], ['is_palindrome("Anna")', true], ['is_palindrome("")', true], ['is_palindrome("ab")', false]],
    }),
    fnTask('hard', 'May I use this name?', {
      prompt: 'Write `is_name`, which returns whether a text could be the name of a C++ variable: only letters, digits and `_`, not empty, and no digit at the start.',
      headers: ['cctype', 'string'],
      write: cpp`bool is_name(std::string text) {
    if (text.empty() || std::isdigit(text[0])) {
        return false;
    }
    for (char c : text) {
        if (!std::isalnum(c) && c != '_') {
            return false;
        }
    }
    return true;
}`,
      main: cpp`std::cout << std::boolalpha << is_name("max_speed") << "\n";`,
      hint: 'Deal with the special cases first: `text.empty()` and a digit in `text[0]`. `std::isalnum(c)` is true for letters and digits.',
      shows: 'true',
      calls: [['is_name("2nd")', false], ['is_name("")', false], ['is_name("top score")', false], ['is_name("_x1")', true]],
    }),
    fnTask('expert', 'A valid time', {
      prompt: 'Write `is_time`, which returns whether a text is a time such as `09:45`: exactly two digits, a colon and two digits, from `00:00` to `23:59`.',
      headers: ['cctype', 'string'],
      write: cpp`bool is_time(std::string text) {
    if (text.size() != 5 || text[2] != ':') {
        return false;
    }
    for (int i : {0, 1, 3, 4}) {
        if (!std::isdigit(text[i])) {
            return false;
        }
    }
    int hour = (text[0] - '0') * 10 + (text[1] - '0');
    int minute = (text[3] - '0') * 10 + (text[4] - '0');
    return hour < 24 && minute < 60;
}`,
      main: cpp`std::cout << std::boolalpha << is_time("09:45") << "\n";`,
      hint: 'Check the size first, then the colon, then the four digits. Two digits become a number with `(text[0] - \'0\') * 10 + (text[1] - \'0\')`.',
      shows: 'true',
      calls: [['is_time("24:00")', false], ['is_time("23:59")', true], ['is_time("9:45")', false], ['is_time("09-45")', false], ['is_time("ab:cd")', false], ['is_time("12:60")', false], ['is_time("")', false]],
    }),
    fnTask('expert', 'Perfect numbers', {
      prompt: 'A number is perfect if its divisors, without itself, add up to it: 6 is 1 + 2 + 3. Write `divisor_sum` and `is_perfect`. `main` shows all perfect numbers up to 500.',
      write: cpp`int divisor_sum(int n) {
    int sum = 0;
    for (int i = 1; i <= n / 2; i++) {
        if (n % i == 0) {
            sum += i;
        }
    }
    return sum;
}

bool is_perfect(int n) {
    return n > 0 && divisor_sum(n) == n;
}`,
      main: cpp`for (int n = 1; n <= 500; n++) {
    if (is_perfect(n)) {
        std::cout << n << " ";
    }
}
std::cout << "\n";`,
      hint: '`divisor_sum` adds every `i` from 1 to `n / 2` that divides `n`. `is_perfect` then needs only one line. 0 isn\'t perfect.',
      shows: '6 28 496',
      calls: [['divisor_sum(12)', 16], ['divisor_sum(1)', 0], ['is_perfect(1)', false], ['is_perfect(0)', false], ['is_perfect(28)', true]],
    }),
  ],
  questions: [
    mc('What does a function that answers yes or no return?', ['bool', 'int', 'void', 'A text'], 0, '`true` or `false`.'),
    mc('What is the shortest way to write this?\n```\nif (n > 5) { return true; } else { return false; }\n```', ['return n > 5;', 'return true;', 'return n;', 'if (n > 5);'], 0, 'The comparison already is a `bool`.', fnGives('10', 'bool f(int n) { return n > 5; }', 'std::cout << f(6) << f(5);')),
    mc('You search for an x in a text. Where does `return false;` belong?', ['After the loop', 'In the else of the loop', 'Before the loop', 'Nowhere'], 0, 'Only when all characters have been tried is the answer no.'),
    mc('For "are all letters small?", what do you return inside the loop?', ['false, at the first one that isn\'t small', 'true, at the first small one', 'The number of letters', 'Nothing'], 0, 'One exception settles it.'),
    mc('Which reads best?', ['if (is_ready())', 'if (is_ready() == true)', 'if (is_ready() = true)', 'if (true)'], 0, 'The function already gives true or false.'),
    mc('What does `if (!is_open())` mean?', ['If it isn\'t open', 'If it is open', 'Always', 'It is an error'], 0, '`!` turns the answer round.'),
    mc('What does this show?\n```\nbool f(int n) { return n > 0 && n < 10; }\nint main() { std::cout << f(10) << f(9); }\n```', ['01', '10', '11', '00'], 0, '10 isn\'t less than 10, 9 is.', fnGives('01', 'bool f(int n) { return n > 0 && n < 10; }', 'std::cout << f(10) << f(9);')),
    mc('What is an early return?', ['Leaving the function as soon as the answer is known', 'A return in the first line', 'A function without parameters', 'A return without a value'], 0, 'It saves rounds of the loop and extra variables.'),
    qShort('Is `is_prime(1)` true or false?', 'false', 'Primes begin at 2.'),
  ],
})
