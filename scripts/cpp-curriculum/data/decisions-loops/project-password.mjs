// Decisions and loops side quest (medium): A password checker. Lesson, Try-it snippets, challenges and quiz.
import { cpp, gives, inMain, makeProject, mc, programWith, snippet } from '../_builders.mjs'

const S = ['string']
const CS = ['cctype', 'string']
export default makeProject('medium', {
  id: 'proj_password',
  title: 'A password checker',
  paragraphs: [
    'Write a program that says how good a password is. It goes through the text letter by letter and looks for several things at once.',
    'One point each for: at least 10 characters, a small letter, a capital letter, a digit, and another sign such as `!` or `-`.',
    '```text\nHello-World42\nlength: yes\nsmall: yes\ncapital: yes\ndigit: yes\nsign: yes\nstrong\n```',
    'With 5 points it is `strong`, with 3 or 4 `medium`, and below that `weak`.',
    'Each finding is a `bool` that starts as `false` and becomes `true` when the right character turns up. At the end you add up the points.',
    'This is practice, so never type a real password into it. For real life, one rule beats all these points: a long password that you use for one site only.',
  ],
  sandboxCode: programWith(CS, cpp`std::string password = "tea4two";
bool digit = false;
for (char c : password) {
    if (std::isdigit(c)) {
        digit = true;
    }
}
std::cout << (digit ? "yes" : "no") << "\n";`),
  sandboxSnippets: [
    snippet('Bools as points', programWith([], cpp`bool a = true, b = false, c = true;
int points = a + b + c;
std::cout << points << "\n";`)),
    snippet('Kinds of characters', programWith(CS, cpp`for (char c : std::string("aB3!")) {
    if (std::islower(c)) std::cout << "small\n";
    if (std::isupper(c)) std::cout << "capital\n";
    if (std::isdigit(c)) std::cout << "digit\n";
    if (std::ispunct(c)) std::cout << "sign\n";
}`)),
  ],
  challenges: [
    inMain('easy', 'Long enough?', {
      prompt: 'Read a password. Show `yes` if it has at least 10 characters, otherwise `no`.',
      headers: S,
      given: cpp`std::string password;
std::cin >> password;`,
      add: cpp`std::cout << (password.size() >= 10 ? "yes" : "no") << "\n";`,
      hint: '`password.size() >= 10`',
      input: 'pancakes42\n',
      shows: 'yes',
      again: { input: 'pancakes4\n', shows: 'no' },
    }),
    inMain('easy', 'Is there a digit?', {
      prompt: 'Show `yes` if the password has at least one digit, otherwise `no`.',
      headers: CS,
      given: cpp`std::string password;
std::cin >> password;`,
      add: cpp`bool digit = false;
for (char c : password) {
    if (std::isdigit(c)) {
        digit = true;
    }
}
std::cout << (digit ? "yes" : "no") << "\n";`,
      hint: 'A `bool` that starts as `false`, and `std::isdigit(c)` in the loop. Never set it back to `false`.',
      input: 'tea4two\n',
      shows: 'yes',
      again: [{ input: 'teatwo\n', shows: 'no' }, { input: '9lives\n', shows: 'yes' }],
    }),
    inMain('medium', 'All at once', {
      prompt: 'Show how many of the four kinds the password has: small letters, capital letters, digits and other signs. `aB3!` gives `4`, and `aaa1` gives `2`.',
      headers: CS,
      given: cpp`std::string password;
std::cin >> password;`,
      add: cpp`bool small = false, capital = false, digit = false, sign = false;
for (char c : password) {
    if (std::islower(c)) {
        small = true;
    } else if (std::isupper(c)) {
        capital = true;
    } else if (std::isdigit(c)) {
        digit = true;
    } else {
        sign = true;
    }
}
std::cout << small + capital + digit + sign << "\n";`,
      hint: 'Four bools and one loop with an `if` chain. In a sum, `true` counts as 1.',
      input: 'aB3!\n',
      shows: '4',
      again: [{ input: 'aaa1\n', shows: '2' }, { input: '????\n', shows: '1' }],
    }),
    inMain('medium', 'Too simple', {
      prompt: 'Show `yes` if the same character comes three times in a row somewhere, like `xaaa1`, otherwise `no`.',
      headers: S,
      given: cpp`std::string password;
std::cin >> password;`,
      add: cpp`bool triple = false;
for (std::size_t i = 2; i < password.size(); i++) {
    if (password[i] == password[i - 1] && password[i] == password[i - 2]) {
        triple = true;
        break;
    }
}
std::cout << (triple ? "yes" : "no") << "\n";`,
      hint: 'Start at index 2 and look back at the two characters before: `password[i - 1]` and `password[i - 2]`.',
      input: 'xaaa1\n',
      shows: 'yes',
      again: [{ input: 'aabbaabb\n', shows: 'no' }, { input: 'ab\n', shows: 'no' }, { input: '12777\n', shows: 'yes' }],
    }),
    inMain('hard', 'The report', {
      prompt: 'Read a password and show the whole report: five lines with `yes` or `no`, then the result. 5 points are `strong`, 3 or 4 `medium`, below that `weak`.\n\n```text\nlength: yes\nsmall: yes\ncapital: yes\ndigit: yes\nsign: yes\nstrong\n```',
      headers: CS,
      given: cpp`std::string password;
std::cin >> password;`,
      add: cpp`bool length = password.size() >= 10;
bool small = false, capital = false, digit = false, sign = false;
for (char c : password) {
    if (std::islower(c)) {
        small = true;
    } else if (std::isupper(c)) {
        capital = true;
    } else if (std::isdigit(c)) {
        digit = true;
    } else {
        sign = true;
    }
}
std::cout << "length: " << (length ? "yes" : "no") << "\n";
std::cout << "small: " << (small ? "yes" : "no") << "\n";
std::cout << "capital: " << (capital ? "yes" : "no") << "\n";
std::cout << "digit: " << (digit ? "yes" : "no") << "\n";
std::cout << "sign: " << (sign ? "yes" : "no") << "\n";
int points = length + small + capital + digit + sign;
if (points == 5) {
    std::cout << "strong\n";
} else if (points >= 3) {
    std::cout << "medium\n";
} else {
    std::cout << "weak\n";
}`,
      hint: 'You have all the parts already. Add up the five bools at the end, and choose the word with `if` and `else if`.',
      input: 'Hello-World42\n',
      shows: 'length: yes\nsmall: yes\ncapital: yes\ndigit: yes\nsign: yes\nstrong',
      again: [{ input: 'tea4Two\n', shows: 'length: no\nsmall: yes\ncapital: yes\ndigit: yes\nsign: no\nmedium' }, { input: 'cat\n', shows: 'length: no\nsmall: yes\ncapital: no\ndigit: no\nsign: no\nweak' }],
    }),
    inMain('expert', 'Until it is good', {
      prompt: 'Read passwords until one has at least 10 characters **and** a digit. For each bad one show `try again`, and for the good one the number of tries: `ok after 3`. If the input ends before that, show `given up`.',
      headers: CS,
      add: cpp`std::string password;
int tries = 0;
bool good = false;
while (!good && std::cin >> password) {
    tries++;
    bool digit = false;
    for (char c : password) {
        if (std::isdigit(c)) {
            digit = true;
        }
    }
    good = digit && password.size() >= 10;
    if (!good) {
        std::cout << "try again\n";
    }
}
if (good) {
    std::cout << "ok after " << tries << "\n";
} else {
    std::cout << "given up\n";
}`,
      hint: 'Go on while it isn\'t good yet and there is still input: `while (!good && std::cin >> password)`. The bool for the digit begins new in every round.',
      input: 'cat\nverylongword\nverylongword7\nother\n',
      shows: 'try again\ntry again\nok after 3',
      again: { input: 'a1\n', shows: 'try again\ngiven up' },
    }),
  ],
  questions: [
    mc('What does `true + true + false` give?', ['2', 'true', '1', 'An error'], 0, 'In a sum, true counts as 1 and false as 0.', gives('2', cpp`bool a = true, b = true, c = false;
std::cout << a + b + c;`)),
    mc('Why is `digit` never set back to `false` in the loop?', ['One digit anywhere is enough', 'Bools can\'t change twice', 'It would be slower', 'It is, in every round'], 0, 'Otherwise only the last character would count.'),
    mc('Why does the check for three in a row start at index 2?', ['It looks back at i - 1 and i - 2', 'The first two never matter', 'It is faster', 'It could also start at 0'], 0, 'At index 0 there is nothing before it.'),
    mc('Which characters does `std::ispunct` find?', ['Signs such as ! and -', 'Letters', 'Digits', 'Spaces'], 0, 'Everything visible that is neither a letter nor a digit.', gives('yes', cpp`std::cout << (std::ispunct('!') ? "yes" : "no");`, ['cctype'])),
    mc('What happens with a password shorter than 3 in the check for triples?', ['The loop makes no rounds', 'An error', 'It shows yes', 'It hangs'], 0, 'The condition is false right at the start.'),
    mc('Which makes a real password safer than anything else?', ['It is long and used for one site only', 'It has an exclamation mark at the end', 'It is your name with a number', 'It is the same everywhere'], 0, 'If one site loses it, the others stay safe.'),
  ],
})
