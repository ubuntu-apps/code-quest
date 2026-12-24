// Decisions and loops: if and else. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, exampleWith, gives, inMain, makeTopic, mc, program, programWith, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'if_else',
  title: 'if and else',
  paragraphs: [
    'With `if`, a program does something only when a condition is true. The condition stands in round brackets, and what belongs to it in curly ones.',
    example(cpp`int age = 15;
if (age >= 12) {
    std::cout << "You may see the film.\n";
}
std::cout << "Bye!\n";`),
    '`else` says what happens otherwise. Exactly one of the two blocks runs.',
    example(cpp`int number = 7;
if (number % 2 == 0) {
    std::cout << "even\n";
} else {
    std::cout << "odd\n";
}`),
    'C++ lets you leave out the curly brackets when only one instruction follows. It is safer to always write them: a second line that only looks as if it belonged to the `if` is a famous source of mistakes.',
    'There is no semicolon after the round brackets. `if (age > 12);` would end the `if` right there.',
    'A variable that is made inside `{ }` exists only there. If you need it afterwards, make it before the `if` and change it inside.',
    exampleWith(['string'], cpp`int points = 80;
std::string result = "failed";
if (points >= 50) {
    result = "passed";
}
std::cout << result << "\n";`),
    'Remember: `==` compares, a single `=` stores.',
  ],
  sandboxCode: program(cpp`int temperature = 3;
if (temperature < 5) {
    std::cout << "Take a coat.\n";
} else {
    std::cout << "No coat today.\n";
}`),
  sandboxSnippets: [
    snippet('Only if', program(cpp`int stock = 2;
if (stock < 5) {
    std::cout << "Order more!\n";
}
std::cout << "Done\n";`)),
    snippet('Compare texts', programWith(['string'], cpp`std::string answer = "yes";
if (answer == "yes") {
    std::cout << "Great!\n";
} else {
    std::cout << "Maybe later.\n";
}`)),
    snippet('Gone after the block', program(cpp`// Shows an error: bonus exists only inside { }.
int points = 90;
if (points > 50) {
    int bonus = 10;
}
std::cout << bonus << "\n";`)),
  ],
  readMore: CPPREF('language/if', 'cppreference: if statement'),
  challenges: [
    inMain('easy', 'Low battery', {
      prompt: 'Show `Please charge` if `battery` is below 20. Otherwise show nothing.',
      given: cpp`int battery = 12;`,
      add: cpp`if (battery < 20) {
    std::cout << "Please charge\n";
}`,
      hint: '`if (battery < 20) { ... }`',
      shows: 'Please charge',
      again: { swap: [['battery = 12', 'battery = 20']], shows: '' },
    }),
    inMain('easy', 'Even or odd', {
      prompt: 'Show `even` or `odd`, depending on `number`.',
      given: cpp`int number = 7;`,
      add: cpp`if (number % 2 == 0) {
    std::cout << "even\n";
} else {
    std::cout << "odd\n";
}`,
      hint: '`number % 2 == 0` is true for even numbers.',
      shows: 'odd',
      again: { swap: [['number = 7', 'number = 40']], shows: 'even' },
    }),
    inMain('easy', 'The right password', {
      prompt: 'Read one word. If it is `sesame`, show `Open`, otherwise `Closed`.',
      headers: ['string'],
      given: cpp`std::string word;
std::cin >> word;`,
      add: cpp`if (word == "sesame") {
    std::cout << "Open\n";
} else {
    std::cout << "Closed\n";
}`,
      hint: 'Compare the text with `==`: `if (word == "sesame")`.',
      input: 'sesame\n',
      shows: 'Open',
      again: { input: 'Sesame\n', shows: 'Closed' },
    }),
    inMain('medium', 'The larger one', {
      prompt: 'Read two whole numbers and show the larger one, using `if`. If both are equal, show that number.',
      given: cpp`int a = 0, b = 0;
std::cin >> a >> b;`,
      add: cpp`if (a > b) {
    std::cout << a << "\n";
} else {
    std::cout << b << "\n";
}`,
      hint: 'If `a > b`, show `a`, otherwise `b`.',
      input: '12 30\n',
      shows: '30',
      again: [{ input: '9 -9\n', shows: '9' }, { input: '4 4\n', shows: '4' }],
      tests: [['Uses if', uses('if')]],
    }),
    inMain('medium', 'Discount', {
      prompt: 'From 50 euros on, there is a discount of 10 euros. Lower `price` if it is large enough, and show it in either case.',
      given: cpp`int price = 64;`,
      add: cpp`if (price >= 50) {
    price -= 10;
}
std::cout << price << "\n";`,
      hint: 'The `std::cout` line comes after the block, so that it always runs.',
      shows: '54',
      again: [{ swap: [['price = 64', 'price = 50']], shows: '40' }, { swap: [['price = 64', 'price = 49']], shows: '49' }],
    }),
    inMain('medium', 'The stray semicolon', {
      prompt: 'It should show `Too heavy` only for more than 23 kg, but it always does. Find the mistake. For 20 kg, only `Checked` should be shown.',
      starter: cpp`int kilos = 20;
if (kilos > 23); {
    std::cout << "Too heavy\n";
}
std::cout << "Checked\n";`,
      answer: cpp`int kilos = 20;
if (kilos > 23) {
    std::cout << "Too heavy\n";
}
std::cout << "Checked\n";`,
      hint: 'The semicolon after the round brackets ends the `if` too early.',
      shows: 'Checked',
      again: { swap: [['kilos = 20', 'kilos = 25']], shows: 'Too heavy\nChecked' },
    }),
    inMain('hard', 'One apple, two apples', {
      prompt: 'Read a number and show it with the right word: `1 apple`, but `0 apples` and `5 apples`.',
      add: cpp`int count = 0;
std::cin >> count;
std::cout << count << " apple";
if (count != 1) {
    std::cout << "s";
}
std::cout << "\n";`,
      hint: 'Show the number and `" apple"` first. Then add an `"s"` if the number isn\'t 1.',
      input: '5\n',
      shows: '5 apples',
      again: [{ input: '1\n', shows: '1 apple' }, { input: '0\n', shows: '0 apples' }],
    }),
    inMain('hard', 'In order', {
      prompt: 'Read two numbers and show them with the smaller one first: for `9 4`, `4 9`. Swap the variables if they are in the wrong order.',
      given: cpp`int a = 0, b = 0;
std::cin >> a >> b;`,
      add: cpp`if (a > b) {
    int kept = a;
    a = b;
    b = kept;
}
std::cout << a << " " << b << "\n";`,
      hint: 'Swap only if `a > b`. The helper variable can be made inside the block.',
      input: '9 4\n',
      shows: '4 9',
      again: { input: '-3 2\n', shows: '-3 2' },
    }),
    inMain('expert', 'Safe dividing', {
      prompt: 'Read two whole numbers. Show the first divided by the second with its remainder, like `17 / 5 = 3 rest 2`. If the second one is 0, show `Not possible`.',
      add: cpp`int a = 0, b = 0;
std::cin >> a >> b;
if (b == 0) {
    std::cout << "Not possible\n";
} else {
    std::cout << a << " / " << b << " = " << a / b << " rest " << a % b << "\n";
}`,
      hint: 'Check `b == 0` before you divide, and divide only in the `else` part.',
      input: '17 5\n',
      shows: '17 / 5 = 3 rest 2',
      again: { input: '8 0\n', shows: 'Not possible' },
    }),
    inMain('expert', 'Overtime', {
      prompt: 'Read the hours worked and the pay per hour, both whole numbers. The first 40 hours are paid normally, and every hour after that counts one and a half times. Show the pay: for `44 20`, `920`.',
      add: cpp`int hours = 0, pay = 0;
std::cin >> hours >> pay;
double total = hours * pay;
if (hours > 40) {
    total += (hours - 40) * pay * 0.5;
}
std::cout << total << "\n";`,
      hint: 'Pay all hours normally, then add half the pay again for the `hours - 40` extra ones.',
      input: '44 20\n',
      shows: '920',
      again: [{ input: '40 15\n', shows: '600' }, { input: '41 15\n', shows: '622.5' }],
    }),
  ],
  questions: [
    mc('When does the block after `else` run?', ['When the condition is false', 'Always', 'When the condition is true', 'Only after an error'], 0, 'Exactly one of the two blocks runs.'),
    mc('What does this show?\n```\nint n = 5;\nif (n > 5) {\n    std::cout << "A";\n}\nstd::cout << "B";\n```', ['B', 'AB', 'A', 'Nothing'], 0, '5 isn\'t larger than 5. The last line doesn\'t belong to the `if`.', gives('B', cpp`int n = 5;
if (n > 5) {
    std::cout << "A";
}
std::cout << "B";`)),
    mc('What does this show?\n```\nint n = 1;\nif (n > 3)\n    std::cout << "A";\n    std::cout << "B";\n```', ['B', 'Nothing', 'AB', 'A'], 0, 'Without `{ }`, only the first line belongs to the `if`.'),
    mc('Which condition is true when `n` is 10?', ['n >= 10', 'n > 10', 'n < 10', 'n != 10'], 0, '`>=` means "at least".', gives('1', cpp`int n = 10;
std::cout << (n >= 10);`)),
    mc('What is wrong with `if (n = 3)`?', ['It stores 3 in n instead of comparing', 'n needs quotes', 'It needs a semicolon', 'Nothing'], 0, 'Comparing is written `==`.'),
    mc('Where can a variable be used that is made inside `{ }`?', ['Only inside these brackets', 'Everywhere in the program', 'Only before the block', 'Only in the else block'], 0, 'Make it before the `if` when you need it afterwards.'),
    mc('What does `if (word == "tea")` check?', ['If the string word holds exactly tea', 'If word contains tea somewhere', 'If word is as long as tea', 'If word is a string'], 0, 'Every letter must be the same, small or capital.'),
    mc('Can an `if` stand without an `else`?', ['Yes', 'No', 'Only with a semicolon', 'Only inside another if'], 0, 'Then simply nothing happens when the condition is false.'),
    qShort('Which word begins the part for "otherwise"?', 'else', 'It comes after the closing bracket of the `if` block.'),
  ],
})
