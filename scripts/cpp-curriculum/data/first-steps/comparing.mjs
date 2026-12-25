// First steps: True or false, and auto. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, exampleWith, fails, gives, inMain, makeTopic, matches, mc, program, programWith, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'comparing',
  title: 'True, false and auto',
  paragraphs: [
    'A `bool` has only two values: `true` and `false`. You get one when you compare: `<`, `>`, `<=` (at most), `>=` (at least), `==` (equal) and `!=` (not equal).',
    example(cpp`int age = 15;
bool grown_up = age >= 18;
std::cout << grown_up << "\n";
std::cout << std::boolalpha << grown_up << "\n";`),
    '`std::cout` shows a bool as 1 or 0. After `std::boolalpha` it writes `true` and `false`.',
    'When you compare right inside `std::cout`, put brackets around it: `std::cout << (a < b);`. Without them, `<<` would come first.',
    'Take care with `=` and `==`. One `=` stores a value, two compare.',
    '`&&` means **and**: both sides must be true. `||` means **or**: one side is enough. `!` means **not**: it turns the value round.',
    example(cpp`int age = 15;
bool with_parent = true;
std::cout << std::boolalpha;
std::cout << (age >= 12 && age < 18) << "\n";
std::cout << (age >= 18 || with_parent) << "\n";
std::cout << !with_parent << "\n";`),
    'Strings can be compared as well: `==` for the same text, and `<` for the order in the alphabet. Capital letters come before all small ones.',
    'You don\'t always have to write the type. With `auto`, the compiler takes it from the value: `auto price = 2.5;` makes a `double`. It is useful for long types, which you will meet later. For simple numbers, the real name is clearer.',
    exampleWith(['string'], cpp`auto count = 3;
auto half = 0.5;
std::string word = "tea";
std::cout << count * half << " " << (word == "tea") << "\n";`),
  ],
  sandboxCode: program(cpp`int points = 72;
std::cout << std::boolalpha << (points >= 50) << "\n";`),
  sandboxSnippets: [
    snippet('Same text?', programWith(['string'], cpp`std::string a = "Tea", b = "tea";
std::cout << std::boolalpha << (a == b) << "\n";`)),
    snippet('Between two values', program(cpp`int n = 7;
std::cout << std::boolalpha << (n >= 1 && n <= 10) << "\n";`)),
    snippet('Let auto choose', program(cpp`auto n = 7;
auto x = 7.0;
std::cout << n / 2 << " " << x / 2 << "\n";`)),
    snippet('Brackets forgotten', program(cpp`// Shows an error: << comes before <.
std::cout << 3 < 5 << "\n";`)),
  ],
  readMore: CPPREF('language/operator_comparison', 'cppreference: comparison operators'),
  challenges: [
    inMain('easy', 'Passed?', {
      prompt: 'The test is passed with at least 50 points. Show `true` or `false`.',
      given: cpp`int points = 50;`,
      add: cpp`std::cout << std::boolalpha << (points >= 50) << "\n";`,
      hint: '"At least" is `>=`. Send `std::boolalpha` first, and put brackets around the comparison.',
      shows: 'true',
      again: { swap: [['points = 50', 'points = 49']], shows: 'false' },
    }),
    inMain('easy', 'An even number', {
      prompt: 'Show `true` if `number` is even, otherwise `false`.',
      given: cpp`int number = 34;`,
      add: cpp`std::cout << std::boolalpha << (number % 2 == 0) << "\n";`,
      hint: 'An even number leaves nothing over: `number % 2 == 0`.',
      shows: 'true',
      again: { swap: [['number = 34', 'number = 17']], shows: 'false' },
    }),
    inMain('easy', 'The right word', {
      prompt: 'Show `true` if `guess` is the same text as `secret`, otherwise `false`.',
      headers: ['string'],
      given: cpp`std::string secret = "dragon";
std::string guess = "Dragon";`,
      add: cpp`std::cout << std::boolalpha << (guess == secret) << "\n";`,
      hint: 'Strings are compared with `==`, just like numbers.',
      shows: 'false',
      again: { swap: [['"Dragon"', '"dragon"']], shows: 'true' },
    }),
    inMain('medium', 'A teenager', {
      prompt: 'Make a `bool` called `teen` that is true for ages from 13 to 19, both included. Show it as `true` or `false`.',
      given: cpp`int age = 19;`,
      add: cpp`bool teen = age >= 13 && age <= 19;
std::cout << std::boolalpha << teen << "\n";`,
      hint: 'Two comparisons with `&&`: `age >= 13 && age <= 19`. C++ can\'t read `13 <= age <= 19`.',
      shows: 'true',
      again: [
        { swap: [['age = 19', 'age = 20']], shows: 'false' },
        { swap: [['age = 19', 'age = 12']], shows: 'false' },
      ],
      tests: [['Makes the bool teen', matches('\\bbool\\s+teen\\b')]],
    }),
    inMain('medium', 'Free entry', {
      prompt: 'Children under 6 and people from 65 on don\'t pay. Show `true` if `age` is one of them, otherwise `false`.',
      given: cpp`int age = 70;`,
      add: cpp`std::cout << std::boolalpha << (age < 6 || age >= 65) << "\n";`,
      hint: 'One of the two is enough, so use `||`.',
      shows: 'true',
      again: [
        { swap: [['age = 70', 'age = 6']], shows: 'false' },
        { swap: [['age = 70', 'age = 5']], shows: 'true' },
      ],
    }),
    inMain('medium', 'One = too few', {
      prompt: 'This should compare the two numbers, but it doesn\'t compile as it is. Repair it, so that it shows `false`.',
      starter: cpp`int lives = 3;
bool over = false;
over = (lives = 0) ? true : false;
std::cout << std::boolalpha << over << "\n";`,
      answer: cpp`int lives = 3;
bool over = false;
over = lives == 0;
std::cout << std::boolalpha << over << "\n";`,
      hint: 'Comparing needs `==`: `over = lives == 0;`',
      shows: 'false',
      again: { swap: [['lives = 3', 'lives = 0']], shows: 'true' },
    }),
    inMain('hard', 'Can they ride?', {
      prompt: 'To ride alone you must be at least 10 years old **and** at least 130 cm tall. With an adult, everybody from 100 cm on may ride. Show `true` or `false`.',
      given: cpp`int age = 9;
int height = 135;
bool adult = false;`,
      add: cpp`bool ride = (age >= 10 && height >= 130) || (adult && height >= 100);
std::cout << std::boolalpha << ride << "\n";`,
      hint: 'Write the two ways in brackets, with `||` between: `(age >= 10 && height >= 130) || (adult && height >= 100)`.',
      shows: 'false',
      again: [
        { swap: [['adult = false', 'adult = true']], shows: 'true' },
        { swap: [['age = 9', 'age = 10']], shows: 'true' },
        { swap: [['adult = false', 'adult = true'], ['height = 135', 'height = 95']], shows: 'false' },
      ],
    }),
    inMain('hard', 'auto got it wrong', {
      prompt: 'The average of 7 and 8 should be `7.5`, but `auto` made an `int` here. Change the second line so that `average` becomes a `double`, and keep `auto`.',
      starter: cpp`int a = 7, b = 8;
auto average = (a + b) / 2;
std::cout << average << "\n";`,
      answer: cpp`int a = 7, b = 8;
auto average = (a + b) / 2.0;
std::cout << average << "\n";`,
      hint: '`auto` takes the type of the value on the right. Dividing by `2.0` gives a `double`.',
      shows: '7.5',
      again: { swap: [['a = 7, b = 8', 'a = 1, b = 4']], shows: '2.5' },
      tests: [['Keeps auto', uses('auto average')]],
    }),
    inMain('expert', 'Leap year', {
      prompt: 'A year is a leap year if it can be divided by 4, but not by 100, or if it can be divided by 400. Show `true` or `false`.',
      given: cpp`int year = 2028;`,
      add: cpp`bool leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
std::cout << std::boolalpha << leap << "\n";`,
      hint: '"Can be divided by 4" is `year % 4 == 0`, and "not by 100" is `year % 100 != 0`.',
      shows: 'true',
      again: [
        { swap: [['year = 2028', 'year = 1900']], shows: 'false' },
        { swap: [['year = 2028', 'year = 2000']], shows: 'true' },
        { swap: [['year = 2028', 'year = 2027']], shows: 'false' },
      ],
    }),
    inMain('expert', 'Close enough', {
      prompt: '0.1 + 0.2 isn\'t exactly 0.3, so this shows `false`. Compare in another way: the two are equal if they are less than `0.0001` apart. Show `true`.',
      headers: ['cmath'],
      starter: cpp`double sum = 0.1 + 0.2;
double wanted = 0.3;
std::cout << std::boolalpha << (sum == wanted) << "\n";`,
      answer: cpp`double sum = 0.1 + 0.2;
double wanted = 0.3;
std::cout << std::boolalpha << (std::abs(sum - wanted) < 0.0001) << "\n";`,
      hint: 'The distance is `std::abs(sum - wanted)`.',
      shows: 'true',
      again: [
        { swap: [['wanted = 0.3', 'wanted = 0.31']], shows: 'false' },
        { swap: [['wanted = 0.3', 'wanted = 5']], shows: 'false' },
      ],
    }),
  ],
  questions: [
    mc('What does `std::cout << (5 > 3);` show?', ['1', 'true', '5 > 3', '0'], 0, 'Without `std::boolalpha`, true is shown as 1.', gives('1', cpp`std::cout << (5 > 3);`)),
    mc('Which one compares two values?', ['==', '=', ':=', '<-'], 0, 'One `=` stores a value.'),
    mc('What is `true && false`?', ['false', 'true', '1', 'An error'], 0, '`&&` needs both sides to be true.', gives('false', cpp`std::cout << std::boolalpha << (true && false);`)),
    mc('What is `true || false`?', ['true', 'false', '0', 'An error'], 0, 'One side is enough for `||`.', gives('true', cpp`std::cout << std::boolalpha << (true || false);`)),
    mc('What is `!(4 == 4)`?', ['false', 'true', '4', '-4'], 0, '4 is equal to 4, and `!` turns that round.', gives('false', cpp`std::cout << std::boolalpha << !(4 == 4);`)),
    mc('Which type does `auto x = 2.0;` make?', ['double', 'int', 'auto', 'std::string'], 0, 'The compiler takes the type from the value.', gives('1', cpp`auto x = 2.0;
std::cout << x / 2;`)),
    mc('Why does `auto x;` not compile?', ['There is no value to take the type from', 'x is a bad name', 'auto is only for text', 'It does compile'], 0, '`auto` always needs a value right away.', fails('requires an initializer', cpp`auto x;`)),
    mc('How do you check that `n` is between 1 and 6?', ['n >= 1 && n <= 6', '1 <= n <= 6', 'n >= 1 || n <= 6', 'n == 1 && 6'], 0, 'Both comparisons must be true.', gives('true', cpp`int n = 4;
std::cout << std::boolalpha << (n >= 1 && n <= 6);`)),
    qShort('Which type has only the values true and false?', 'bool', 'Named after George Boole, who invented this kind of maths.'),
  ],
})
