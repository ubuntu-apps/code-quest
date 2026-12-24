// Functions and references: Building with small functions. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
export default makeTopic({
  id: 'small_pieces',
  title: 'Building with small functions',
  paragraphs: [
    'A large problem gets easy when you cut it into small ones. Each small one becomes a function with a good name, and `main` then reads like a table of contents.',
    fnExample(cpp`double read_number(const std::string& question) {
    double number = 0;
    std::cout << question << "\n";
    std::cin >> number;
    return number;
}

double bmi(double kilos, double metres) {
    return kilos / (metres * metres);
}`, cpp`double kilos = read_number("Weight in kg?");
double metres = read_number("Height in m?");
std::cout << bmi(kilos, metres) << "\n";`, S),
    'Good functions do **one thing**. If you need the word "and" to describe one, it may be two. A usual cut is: read, work out, show. The part that works things out neither reads nor shows, so it is easy to test and to use again.',
    'Write a function first as you would like to call it: `if (is_valid(date))`. Then make it.',
    'Test each piece as soon as it is there, with easy values and with special ones: 0, 1, empty, negative. A mistake in a function of four lines is found quickly.',
    'As programs grow, names may clash. A **namespace** puts them into a drawer of their own. That is exactly what `std` is: the drawer of the standard library.',
    fnExample(cpp`namespace geometry {
    double area(double width, double height) {
        return width * height;
    }
}`, cpp`std::cout << geometry::area(3, 4) << "\n";`),
    'You will see `using namespace std;` in many programs: it empties the whole drawer into yours, so that `cout` is enough. In small programs that is fine, in larger ones names begin to clash. We go on writing `std::`.',
  ],
  sandboxCode: fnProgram(cpp`int read_positive() {
    int n = 0;
    while (std::cin >> n) {
        if (n > 0) {
            return n;
        }
        std::cout << "Please a number above 0.\n";
    }
    return 1;
}`, cpp`int n = read_positive();
std::cout << "Thank you for the " << n << "\n";`),
  sandboxSnippets: [
    snippet('A drawer of your own', fnProgram(cpp`namespace metric {
    const double MILE = 1.609;
    double from_miles(double miles) { return miles * MILE; }
}`, cpp`std::cout << metric::from_miles(10) << " km\n";`)),
    snippet('Test the special cases', fnProgram(cpp`int digits(int n) {
    int count = 1;
    while (n >= 10) {
        n /= 10;
        count++;
    }
    return count;
}`, cpp`std::cout << digits(0) << digits(9) << digits(10) << digits(12345) << "\n";`)),
    snippet('using namespace std', cpp`#include <iostream>
using namespace std;

int main() {
    cout << "Shorter, but names may clash.\n";
}`),
  ],
  readMore: CPPREF('language/namespace', 'cppreference: namespaces'),
  challenges: [
    fnTask('easy', 'Read, work out, show', {
      prompt: 'Two of the three pieces are ready. Write the one between: `total_price`, which takes a count and a price (`double`) and returns the total. From 10 pieces on it is 10 percent cheaper.',
      write: cpp`double total_price(int count, double price) {
    double total = count * price;
    if (count >= 10) {
        total *= 0.9;
    }
    return total;
}`,
      main: cpp`int count = 0;
double price = 0;
std::cin >> count >> price;
std::cout << "Total: " << total_price(count, price) << "\n";`,
      hint: 'Work out the total, lower it if `count >= 10`, and return it. No `std::cin` and no `std::cout` in it.',
      input: '12 5\n',
      shows: 'Total: 54',
      calls: [['total_price(9, 1)', 9], ['total_price(10, 1)', 9], ['total_price(0, 3)', 0]],
    }),
    fnTask('easy', 'Your own drawer', {
      prompt: 'Put a function `area` for circles into a namespace `circle`: 3.14159 times radius times radius. The other `area` stays outside.',
      above: cpp`double area(double side) {
    return side * side;
}`,
      write: cpp`namespace circle {
    double area(double radius) {
        return 3.14159 * radius * radius;
    }
}`,
      main: cpp`std::cout << area(10) << " " << circle::area(10) << "\n";`,
      hint: '`namespace circle { double area(double radius) { ... } }`',
      shows: '100 314.159',
      calls: [['circle::area(1)', 3.14159], ['area(3)', 9]],
    }),
    fnTask('easy', 'main tells the story', {
      prompt: 'The three functions are ready. Fill `main`: read a name with `read_name`, make the greeting with `greeting_for`, and show it with `show_framed`.',
      starter: fnProgram(cpp`std::string read_name() {
    std::string name;
    std::getline(std::cin, name);
    return name;
}

std::string greeting_for(const std::string& name) {
    return "Welcome, " + name + "!";
}

void show_framed(const std::string& text) {
    std::cout << "*** " << text << " ***\n";
}`, '', S),
      answer: fnProgram(cpp`std::string read_name() {
    std::string name;
    std::getline(std::cin, name);
    return name;
}

std::string greeting_for(const std::string& name) {
    return "Welcome, " + name + "!";
}

void show_framed(const std::string& text) {
    std::cout << "*** " << text << " ***\n";
}`, cpp`std::string name = read_name();
std::string greeting = greeting_for(name);
show_framed(greeting);`, S),
      hint: 'Keep each answer in a variable and give it to the next function.',
      input: 'Ana Lima\n',
      shows: '*** Welcome, Ana Lima! ***',
      again: { input: 'Bo\n', shows: '*** Welcome, Bo! ***' },
    }),
    fnTask('medium', 'Only good answers', {
      prompt: 'Write `read_between`, which takes a lowest and a highest value. It reads numbers until one lies between them (both included), and returns it. For every other one it shows `Try again`. If the input ends, it returns the lowest value.',
      write: cpp`int read_between(int low, int high) {
    int n = 0;
    while (std::cin >> n) {
        if (n >= low && n <= high) {
            return n;
        }
        std::cout << "Try again\n";
    }
    return low;
}`,
      main: cpp`int age = read_between(0, 120);
std::cout << "Age: " << age << "\n";`,
      hint: '`while (std::cin >> n)`, with a `return n;` for a good one. After the loop comes `return low;`.',
      input: '-5 300 42 7\n',
      shows: 'Try again\nTry again\nAge: 42',
      again: [{ input: '120\n', shows: 'Age: 120' }, { input: '', shows: 'Age: 0' }],
    }),
    fnTask('medium', 'Two jobs in one', {
      prompt: '`show_average` reads, works out and shows. Take the middle part out: write `average`, which takes a sum and a count and returns the average as a `double` (0 if the count is 0), and use it.',
      starter: fnProgram(cpp`void show_average() {
    int n = 0, sum = 0, count = 0;
    while (std::cin >> n) {
        sum += n;
        count++;
    }
    if (count == 0) {
        std::cout << 0 << "\n";
    } else {
        std::cout << static_cast<double>(sum) / count << "\n";
    }
}`, 'show_average();'),
      answer: fnProgram(cpp`double average(int sum, int count) {
    if (count == 0) {
        return 0;
    }
    return static_cast<double>(sum) / count;
}

void show_average() {
    int n = 0, sum = 0, count = 0;
    while (std::cin >> n) {
        sum += n;
        count++;
    }
    std::cout << average(sum, count) << "\n";
}`, 'show_average();'),
      hint: '`average` stands above `show_average`, and has no `std::cin` or `std::cout`.',
      input: '4 5\n',
      shows: '4.5',
      calls: [['average(10, 4)', 2.5], ['average(0, 0)', 0]],
      tests: [['show_average uses average', matches('show_average[\\s\\S]*\\baverage\\s*\\([\\s\\S]*\\bmain\\b')]],
    }),
    fnTask('medium', 'Built on each other', {
      prompt: 'Write three small functions: `is_vowel` for one letter (small or capital), `vowels` for the number of vowels in a text, and `mostly_vowels`, which is true if more than half of the characters are vowels. Each uses the one before.',
      headers: ['cctype', 'string'],
      write: cpp`bool is_vowel(char c) {
    char small = static_cast<char>(std::tolower(c));
    return small == 'a' || small == 'e' || small == 'i' || small == 'o' || small == 'u';
}

int vowels(const std::string& text) {
    int count = 0;
    for (char c : text) {
        if (is_vowel(c)) {
            count++;
        }
    }
    return count;
}

bool mostly_vowels(const std::string& text) {
    return vowels(text) * 2 > static_cast<int>(text.size());
}`,
      main: cpp`std::cout << vowels("Queue") << " " << std::boolalpha << mostly_vowels("Queue") << "\n";`,
      hint: '"More than half" without decimals: `vowels(text) * 2 > static_cast<int>(text.size())`.',
      shows: '4 true',
      calls: [["is_vowel('E')", true], ["is_vowel('x')", false], ['vowels("")', 0], ['mostly_vowels("tea")', true], ['mostly_vowels("ab")', false], ['mostly_vowels("")', false]],
    }),
    fnTask('hard', 'Number in words', {
      prompt: 'Write `in_words` for numbers from 0 to 99: `in_words(42)` is `"forty-two"`. Make a helper for the numbers below 20 and another for the tens. (thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen; twenty, thirty, forty, fifty, sixty, seventy, eighty, ninety)',
      headers: S,
      write: cpp`std::string small_number(int n) {
    switch (n) {
        case 0: return "zero";
        case 1: return "one";
        case 2: return "two";
        case 3: return "three";
        case 4: return "four";
        case 5: return "five";
        case 6: return "six";
        case 7: return "seven";
        case 8: return "eight";
        case 9: return "nine";
        case 10: return "ten";
        case 11: return "eleven";
        case 12: return "twelve";
        case 13: return "thirteen";
        case 15: return "fifteen";
        case 18: return "eighteen";
        default: return small_number(n - 10) + "teen";
    }
}

std::string tens(int n) {
    switch (n) {
        case 2: return "twenty";
        case 3: return "thirty";
        case 4: return "forty";
        case 5: return "fifty";
        case 8: return "eighty";
        default: return small_number(n) + "ty";
    }
}

std::string in_words(int n) {
    if (n < 20) {
        return small_number(n);
    }
    if (n % 10 == 0) {
        return tens(n / 10);
    }
    return tens(n / 10) + "-" + small_number(n % 10);
}`,
      main: cpp`std::cout << in_words(42) << "\n";`,
      hint: 'Three cases: below 20 the first helper, whole tens the second, and all others both with a `-` between. Many names end in "teen" or "ty", which can save you lines.',
      shows: 'forty-two',
      calls: [['in_words(0)', '"zero"'], ['in_words(14)', '"fourteen"'], ['in_words(18)', '"eighteen"'], ['in_words(80)', '"eighty"'], ['in_words(99)', '"ninety-nine"'], ['in_words(60)', '"sixty"'], ['in_words(16)', '"sixteen"']],
    }),
    fnTask('hard', 'Read a money text', {
      prompt: 'Write `to_cents`, which turns a text such as `"12.50"` into 1250. There may be no point (`"7"` is 700), or only one digit after it (`"3.5"` is 350). Write `from_cents` for the way back, always with two decimals.',
      headers: S,
      write: cpp`int to_cents(const std::string& text) {
    std::size_t point = text.find('.');
    if (point == std::string::npos) {
        return std::stoi(text) * 100;
    }
    std::string cents = text.substr(point + 1);
    if (cents.size() == 1) {
        cents += "0";
    }
    return std::stoi(text.substr(0, point)) * 100 + std::stoi(cents);
}

std::string from_cents(int cents) {
    std::string rest = std::to_string(cents % 100);
    if (rest.size() == 1) {
        rest = "0" + rest;
    }
    return std::to_string(cents / 100) + "." + rest;
}`,
      main: cpp`int sum = to_cents("12.50") + to_cents("3.5") + to_cents("7");
std::cout << from_cents(sum) << "\n";`,
      hint: '`text.find(\'.\')` gives the index of the point, or `std::string::npos`. Fill the cents up to two digits: at the end when reading, in front when writing.',
      shows: '23.00',
      calls: [['to_cents("0.05")', 5], ['to_cents("100")', 10000], ['from_cents(5)', '"0.05"'], ['from_cents(1250)', '"12.50"']],
    }),
    fnTask('expert', 'Check a card number', {
      prompt: 'Card numbers have a built-in check, the Luhn rule. From right to left, every second digit is doubled, and 9 is taken away if the result is above 9. All digits together must be divisible by 10. Write `is_card_number` for a text with digits and spaces. Use small helpers, for example one that removes the spaces. A text without digits isn\'t valid.',
      headers: ['cctype', 'string'],
      write: cpp`std::string only_digits(const std::string& text) {
    std::string digits;
    for (char c : text) {
        if (std::isdigit(c)) {
            digits += c;
        }
    }
    return digits;
}

int doubled(int digit) {
    int result = digit * 2;
    return result > 9 ? result - 9 : result;
}

int luhn_sum(const std::string& digits) {
    int sum = 0;
    for (std::size_t i = 0; i < digits.size(); i++) {
        int digit = digits[digits.size() - 1 - i] - '0';
        sum += i % 2 == 1 ? doubled(digit) : digit;
    }
    return sum;
}

bool is_card_number(const std::string& text) {
    std::string digits = only_digits(text);
    return !digits.empty() && luhn_sum(digits) % 10 == 0;
}`,
      main: cpp`std::cout << std::boolalpha << is_card_number("4539 1488 0343 6467") << "\n";`,
      hint: 'Three helpers: take the digits only, double one digit (minus 9 if needed), and add all up from right to left. With `i` counting from the right, the digits with odd `i` are doubled.',
      shows: 'true',
      calls: [['is_card_number("4539 1488 0343 6468")', false], ['is_card_number("18")', true], ['is_card_number("0")', true], ['is_card_number("")', false], ['is_card_number("79927398713")', true]],
    }),
    fnTask('expert', 'A guessing game', {
      prompt: 'Write the game in pieces. `answer_for` takes a guess and the secret number and returns `"too low"`, `"too high"` or `"right"`. `play` takes the secret number, reads guesses, shows the answer to each, and returns the number of tries, or 0 if the input ends before it is found. `main` is ready.',
      headers: S,
      write: cpp`std::string answer_for(int guess, int secret) {
    if (guess < secret) {
        return "too low";
    }
    if (guess > secret) {
        return "too high";
    }
    return "right";
}

int play(int secret) {
    int guess = 0, tries = 0;
    while (std::cin >> guess) {
        tries++;
        std::cout << answer_for(guess, secret) << "\n";
        if (guess == secret) {
            return tries;
        }
    }
    return 0;
}`,
      main: cpp`int tries = play(37);
if (tries > 0) {
    std::cout << "Found in " << tries << "\n";
} else {
    std::cout << "Not found\n";
}`,
      hint: '`play` has a `while (std::cin >> guess)` loop. It counts, shows `answer_for(guess, secret)`, and returns when the guess is right. After the loop: `return 0;`.',
      input: '50 25 37 9\n',
      shows: 'too high\ntoo low\nright\nFound in 3',
      again: { input: '1 2\n', shows: 'too low\ntoo low\nNot found' },
      calls: [['answer_for(5, 5)', '"right"'], ['answer_for(6, 5)', '"too high"']],
    }),
  ],
  questions: [
    mc('What makes a function easy to test?', ['It works something out and neither reads nor shows', 'It is long', 'It has no parameters', 'It uses global variables'], 0, 'You give it values and compare the answer.'),
    mc('How many jobs should one function have?', ['One', 'As many as fit on the screen', 'Two', 'All that belong to the program'], 0, 'Its name then says all of it.'),
    mc('What is a namespace for?', ['It keeps names in a drawer of their own, so that they don\'t clash', 'It makes programs faster', 'It hides mistakes', 'It holds numbers'], 0, '`std` is the one of the standard library.'),
    mc('How do you call `area` from the namespace `circle`?', ['circle::area(2)', 'circle.area(2)', 'area::circle(2)', 'circle area(2)'], 0, 'With two colons, as in `std::cout`.', fnGives('4', 'namespace circle { int area(int n) { return n * n; } }', 'std::cout << circle::area(2);')),
    mc('What does `using namespace std;` do?', ['You can leave out std:: afterwards', 'It loads the library', 'It makes a new namespace', 'It is needed in every program'], 0, 'In larger programs, names may then clash.'),
    mc('Which values should you test first?', ['Easy ones and special ones, such as 0 and empty', 'Only large ones', 'Random ones', 'None, if it compiles'], 0, 'Mistakes like to hide in special cases.'),
    mc('What does `main` look like in a well-cut program?', ['Short, like a table of contents', 'It holds nearly all the code', 'It is empty', 'It has many global variables'], 0, 'The details are in the functions.'),
    mc('A function `read_and_check_and_save` ...', ['probably should be three functions', 'is perfect', 'needs a shorter name only', 'can\'t compile'], 0, 'The word "and" in a name is a hint.'),
    qShort('Which namespace does `cout` belong to?', 'std', 'Short for "standard".'),
  ],
})
