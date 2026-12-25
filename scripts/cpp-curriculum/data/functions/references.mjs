// Functions and references: References. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, example, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

const S = ['string']
export default makeTopic({
  id: 'references',
  title: 'References',
  paragraphs: [
    'A **reference** is a second name for a variable. You make one with `&` after the type. There is still only one value, and both names lead to it.',
    example(cpp`int score = 10;
int& points = score;
points += 5;
std::cout << score << "\n";`),
    'On its own this isn\'t very useful. But as a parameter it is: with `int& n`, the function works with the caller\'s **own variable** instead of a copy, and can change it.',
    fnExample(cpp`void double_it(int& n) {
    n *= 2;
}`, cpp`int number = 5;
double_it(number);
std::cout << number << "\n";`),
    'The call looks just the same. Only the `&` in the function shows the difference, so give such functions names that say that something changes.',
    'A function can `return` only one value. With references it can fill several variables at once:',
    fnExample(cpp`void split(int minutes, int& hours, int& rest) {
    hours = minutes / 60;
    rest = minutes % 60;
}`, cpp`int h = 0, m = 0;
split(135, h, m);
std::cout << h << " h " << m << " min\n";`),
    'You can only pass a real variable, since a fixed value such as `5` has nothing that could change. A reference always belongs to one variable, from the moment it is made. It can\'t be empty and can\'t move on to another one.',
    'If a function only works something out, `return` stays the better choice: `x = twice(x);` shows clearly that `x` changes.',
  ],
  sandboxCode: fnProgram(cpp`void add_bonus(int& points) {
    points += 100;
}`, cpp`int ana = 250, ben = 90;
add_bonus(ben);
std::cout << ana << " " << ben << "\n";`),
  sandboxSnippets: [
    snippet('Copy or reference', fnProgram(cpp`void copy(int n) { n = 99; }
void real(int& n) { n = 99; }`, cpp`int a = 1, b = 1;
copy(a);
real(b);
std::cout << a << " " << b << "\n";`)),
    snippet('Change a text', fnProgram(cpp`void shout(std::string& text) {
    text += "!!!";
}`, cpp`std::string word = "Stop";
shout(word);
std::cout << word << "\n";`, S)),
    snippet('Nothing to change', fnProgram(cpp`// Shows an error: 5 is no variable.
void double_it(int& n) {
    n *= 2;
}`, 'double_it(5);')),
    snippet('Needs a variable', program(cpp`// Shows an error: a reference must belong to a variable right away.
int& points;
points = 5;`)),
  ],
  readMore: CPPREF('language/reference', 'cppreference: reference declaration'),
  challenges: [
    inMain('easy', 'A second name', {
      prompt: 'Make a reference called `alias` to `price`. Then add 5 through `alias`. The last line shows `price`.',
      starter: cpp`int price = 20;
// Your two lines

std::cout << price << "\n";`,
      answer: cpp`int price = 20;
int& alias = price;
alias += 5;
std::cout << price << "\n";`,
      hint: '`int& alias = price;` and then `alias += 5;`',
      shows: '25',
      again: { swap: [['price = 20', 'price = 1']], shows: '6' },
      tests: [['Makes the reference alias', matches('int\\s*&\\s*alias\\b')]],
    }),
    fnTask('easy', 'Really changed', {
      prompt: '`reset` should set the variable of the caller to 0, but the program still shows 7. Add one character.',
      starter: fnProgram(cpp`void reset(int n) {
    n = 0;
}`, cpp`int counter = 7;
reset(counter);
std::cout << counter << "\n";`),
      answer: fnProgram(cpp`void reset(int& n) {
    n = 0;
}`, cpp`int counter = 7;
reset(counter);
std::cout << counter << "\n";`),
      hint: 'With `int& n`, the function works with the real variable.',
      shows: '0',
      tests: [after('int a = -3', 'reset(a)', 'a == 0')],
    }),
    fnTask('easy', 'One more', {
      prompt: 'Write `add_one`, which takes a whole number by reference and adds 1 to it. It returns nothing.',
      write: cpp`void add_one(int& n) {
    n++;
}`,
      main: cpp`int visitors = 41;
add_one(visitors);
std::cout << visitors << "\n";`,
      hint: '`void add_one(int& n)`',
      shows: '42',
      tests: [after('int a = -1', 'add_one(a)', 'a == 0')],
    }),
    fnTask('medium', 'Swap', {
      prompt: 'Write `swap_values`, which takes two whole numbers by reference and swaps them.',
      write: cpp`void swap_values(int& a, int& b) {
    int kept = a;
    a = b;
    b = kept;
}`,
      main: cpp`int left = 3, right = 9;
swap_values(left, right);
std::cout << left << " " << right << "\n";`,
      hint: 'Keep one of the values in a normal variable first. (The library has this ready as `std::swap`.)',
      shows: '9 3',
      tests: [after('int a = 1, b = 2', 'swap_values(a, b)', 'a == 2 && b == 1')],
    }),
    fnTask('medium', 'Hours and minutes', {
      prompt: 'Write `split_time`, which takes a number of minutes and fills two references: the hours and the minutes left over.',
      write: cpp`void split_time(int total, int& hours, int& minutes) {
    hours = total / 60;
    minutes = total % 60;
}`,
      main: cpp`int h = 0, m = 0;
split_time(200, h, m);
std::cout << h << ":" << m << "\n";`,
      hint: 'Three parameters: `int total, int& hours, int& minutes`. Only the last two are references.',
      shows: '3:20',
      tests: [after('int h = 9, m = 9', 'split_time(59, h, m)', 'h == 0 && m == 59')],
    }),
    fnTask('medium', 'Take money out', {
      prompt: 'Write `withdraw`, which takes the balance by reference and an amount. If there is enough, it lowers the balance and returns `true`. Otherwise it changes nothing and returns `false`.',
      write: cpp`bool withdraw(int& balance, int amount) {
    if (amount > balance) {
        return false;
    }
    balance -= amount;
    return true;
}`,
      main: cpp`int balance = 100;
std::cout << std::boolalpha;
std::cout << withdraw(balance, 70) << " " << balance << "\n";
std::cout << withdraw(balance, 70) << " " << balance << "\n";`,
      hint: 'First the case that there isn\'t enough: `return false;`. A function can change something **and** return something.',
      shows: 'true 30\nfalse 30',
      tests: [after('int b = 50', 'bool ok = withdraw(b, 50)', 'ok && b == 0'), after('int b = 50', 'bool ok = withdraw(b, 51)', '!ok && b == 50')],
    }),
    fnTask('hard', 'In order', {
      prompt: 'Write `sort_three`, which takes three whole numbers by reference and puts them in order, the smallest into the first one.',
      write: cpp`void swap_values(int& a, int& b) {
    int kept = a;
    a = b;
    b = kept;
}

void sort_three(int& a, int& b, int& c) {
    if (a > b) {
        swap_values(a, b);
    }
    if (b > c) {
        swap_values(b, c);
    }
    if (a > b) {
        swap_values(a, b);
    }
}`,
      main: cpp`int x = 9, y = 2, z = 5;
sort_three(x, y, z);
std::cout << x << " " << y << " " << z << "\n";`,
      hint: 'Three times "swap if the wrong way round": first a and b, then b and c, then a and b again.',
      shows: '2 5 9',
      tests: [after('int a = 3, b = 2, c = 1', 'sort_three(a, b, c)', 'a == 1 && b == 2 && c == 3'), after('int a = 1, b = 3, c = 2', 'sort_three(a, b, c)', 'a == 1 && b == 2 && c == 3'), after('int a = 2, b = 3, c = 1', 'sort_three(a, b, c)', 'a == 1 && b == 2 && c == 3')],
    }),
    fnTask('hard', 'Clean up a text', {
      prompt: 'Write `trim`, which takes a text by reference and removes all spaces at its start and end. The ones in the middle stay. `text.erase(0, 1)` removes the first character and `text.pop_back()` the last.',
      headers: S,
      write: cpp`void trim(std::string& text) {
    while (!text.empty() && text.front() == ' ') {
        text.erase(0, 1);
    }
    while (!text.empty() && text.back() == ' ') {
        text.pop_back();
    }
}`,
      main: cpp`std::string name = "  Ana Lima ";
trim(name);
std::cout << "[" << name << "]\n";`,
      hint: 'Two `while` loops. Check `!text.empty()` first, since a text of only spaces will become empty.',
      shows: '[Ana Lima]',
      tests: [after('std::string t = "   "', 'trim(t)', 't == ""'), after('std::string t = "a b"', 'trim(t)', 't == "a b"'), after('std::string t', 'trim(t)', 't.empty()')],
    }),
    fnTask('expert', 'Change, please', {
      prompt: 'Write `take_coins`, which takes the cents still to pay by reference and the value of a coin. It returns how many of these coins fit, and lowers the cents to what is left. `main` uses it four times.',
      write: cpp`int take_coins(int& cents, int coin) {
    int count = cents / coin;
    cents %= coin;
    return count;
}`,
      main: cpp`int cents = 89;
std::cout << take_coins(cents, 25) << " ";
std::cout << take_coins(cents, 10) << " ";
std::cout << take_coins(cents, 5) << " ";
std::cout << take_coins(cents, 1) << "\n";`,
      hint: 'Work out the number of coins **before** you change `cents`, and return it at the end.',
      shows: '3 1 0 4',
      again: { swap: [['cents = 89', 'cents = 41']], shows: '1 1 1 1' },
      tests: [after('int c = 60', 'int n = take_coins(c, 25)', 'n == 2 && c == 10')],
    }),
    fnTask('expert', 'The next word', {
      prompt: 'Write `next_word`, which takes a text by reference. It removes the first word, with the space after it, from the text and returns that word. Without a space, the whole text is the word. `text.find(\' \')` gives the index of the first space, or `std::string::npos` if there is none.',
      headers: S,
      write: cpp`std::string next_word(std::string& text) {
    std::size_t space = text.find(' ');
    if (space == std::string::npos) {
        std::string word = text;
        text.clear();
        return word;
    }
    std::string word = text.substr(0, space);
    text.erase(0, space + 1);
    return word;
}`,
      main: cpp`std::string command = "go north quickly";
while (!command.empty()) {
    std::cout << "[" << next_word(command) << "]\n";
}`,
      hint: 'With a space: the word is `text.substr(0, space)`, then `text.erase(0, space + 1)`. Without one: keep the text, then `text.clear()`.',
      shows: '[go]\n[north]\n[quickly]',
      tests: [after('std::string t = "take lamp"', 'std::string w = next_word(t)', 'w == "take" && t == "lamp"'), after('std::string t = "look"', 'std::string w = next_word(t)', 'w == "look" && t.empty()')],
    }),
  ],
  questions: [
    mc('What is a reference?', ['Another name for a variable', 'A copy of a variable', 'A kind of function', 'A comment'], 0, 'Both names lead to the same value.'),
    mc('What does this show?\n```\nint a = 1;\nint& b = a;\nb = 7;\nstd::cout << a;\n```', ['7', '1', '8', 'An error'], 0, '`b` is `a`.', gives('7', cpp`int a = 1;
int& b = a;
b = 7;
std::cout << a;`)),
    mc('What does `&` change in `void f(int& n)`?', ['f works with the caller\'s variable', 'n is copied twice', 'n can\'t change', 'f returns n'], 0, 'Without it, `f` gets a copy.'),
    mc('What does this show?\n```\nvoid f(int& a, int b) { a++; b++; }\nint main() { int x = 1, y = 1; f(x, y); std::cout << x << y; }\n```', ['21', '22', '11', '12'], 0, 'Only `a` is a reference.', fnGives('21', 'void f(int& a, int b) { a++; b++; }', cpp`int x = 1, y = 1;
f(x, y);
std::cout << x << y;`)),
    mc('Why can\'t you call `void f(int& n)` as `f(5)`?', ['5 isn\'t a variable that could change', '5 is too small', 'f needs two values', 'You can'], 0, 'The compiler doesn\'t allow it.', fnFails('no matching function', 'void f(int& n) { n++; }', 'f(5);')),
    mc('How can a function give back two results?', ['It fills two reference parameters', 'With two return lines, one after the other', 'It can\'t', 'With void'], 0, 'A `return` gives only one value back.'),
    mc('Can a reference belong to another variable later on?', ['No, it stays with the first one', 'Yes, with =', 'Yes, with &', 'Only in a function'], 0, '`ref = other;` only copies the value.', gives('9', cpp`int a = 1, b = 9;
int& r = a;
r = b;
b = 0;
std::cout << a;`)),
    mc('When is `return` better than a reference parameter?', ['When the function works out one new value', 'When something should change', 'Never', 'When there are many parameters'], 0, 'The call then shows clearly where the answer goes.'),
    qShort('Which sign after the type makes a reference?', '&', 'As in `int& n`.'),
  ],
})
