// First steps: Decimal numbers. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, exampleWith, fails, gives, inMain, makeTopic, mc, program, programWith, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'decimals',
  title: 'Decimal numbers: double',
  paragraphs: [
    'A `double` holds a decimal number, such as a price or a temperature. It is written with a point: `2.5`.',
    example(cpp`double price = 2.5;
std::cout << price * 3 << "\n";`),
    'If at least one side is a `double`, the result is one too: `7 / 2` is 3, but `7 / 2.0` is 3.5.',
    'With two `int` variables, turn one into a double first: `static_cast<double>(sum) / count`. Read it as "sum, but as a double". The variable itself stays an `int`.',
    example(cpp`int sum = 17, count = 4;
std::cout << sum / count << "\n";
std::cout << static_cast<double>(sum) / count << "\n";`),
    '`std::cout` shows as many digits as it thinks are useful: 7.5 for 7.50. For prices you want exactly two decimals. `<iomanip>` brings the tools for it, and they stay switched on for everything after them:',
    exampleWith(['iomanip'], cpp`double price = 7.5;
std::cout << std::fixed << std::setprecision(2);
std::cout << price << "\n";
std::cout << 10 / 3.0 << "\n";`),
    'The other way, from `double` to `int`, cuts off everything after the point. Say it clearly with `static_cast<int>(7.9)`, which gives 7. With curly brackets, `int n{7.9};`, the compiler refuses, so that nothing gets lost by accident.',
    'Doubles aren\'t perfectly exact: 0.1 + 0.2 is a tiny bit more than 0.3. You won\'t notice it in the output, but it matters when you compare.',
  ],
  sandboxCode: programWith(['iomanip'], cpp`double price = 7.5;
std::cout << price << "\n";
std::cout << std::fixed << std::setprecision(2) << price << "\n";`),
  sandboxSnippets: [
    snippet('Two kinds of dividing', program(cpp`std::cout << 7 / 2 << "\n";
std::cout << 7 / 2.0 << "\n";`)),
    snippet('Average', program(cpp`int a = 4, b = 9;
std::cout << static_cast<double>(a + b) / 2 << "\n";`)),
    snippet('Three decimals', programWith(['iomanip'], cpp`std::cout << std::fixed << std::setprecision(3) << 2 / 3.0 << "\n";`)),
    snippet('Curly brackets are strict', program(cpp`// Shows an error: an int can't hold 7.9.
int n{7.9};
std::cout << n << "\n";`)),
  ],
  readMore: CPPREF('io/manip/setprecision', 'cppreference: setprecision'),
  challenges: [
    inMain('easy', 'Three coffees', {
      prompt: 'Show what `count` coffees cost at `price` each.',
      given: cpp`double price = 2.5;
int count = 3;`,
      add: cpp`std::cout << price * count << "\n";`,
      hint: 'An `int` and a `double` can be multiplied: the result is a `double`.',
      shows: '7.5',
      again: { swap: [['price = 2.5', 'price = 1.25'], ['count = 3', 'count = 5']], shows: '6.25' },
    }),
    inMain('easy', 'Two decimals', {
      prompt: 'Show the price with exactly 2 decimals: `7.50`.',
      headers: ['iomanip'],
      given: cpp`double price = 7.5;`,
      add: cpp`std::cout << std::fixed << std::setprecision(2) << price << "\n";`,
      hint: 'Send `std::fixed` and `std::setprecision(2)` to `std::cout` before the price.',
      shows: '7.50',
      again: { swap: [['price = 7.5', 'price = 12.0']], shows: '12.00' },
    }),
    inMain('easy', 'Not cut off', {
      prompt: 'This shows 2, but a half is missing. Change only the calculation, so that it shows `2.5`.',
      starter: cpp`int length = 5;
std::cout << length / 2 << "\n";`,
      answer: cpp`int length = 5;
std::cout << length / 2.0 << "\n";`,
      hint: 'Divide by `2.0`, which is a `double`.',
      shows: '2.5',
      again: { swap: [['length = 5', 'length = 9']], shows: '4.5' },
    }),
    inMain('medium', 'The average', {
      prompt: 'Show the average of the three marks with 2 decimals.',
      headers: ['iomanip'],
      given: cpp`int a = 7, b = 9, c = 6;`,
      add: cpp`double average = (a + b + c) / 3.0;
std::cout << std::fixed << std::setprecision(2) << average << "\n";`,
      hint: 'Add them up in brackets and divide by `3.0`.',
      shows: '7.33',
      again: { swap: [['a = 7, b = 9, c = 6', 'a = 10, b = 9, c = 10']], shows: '9.67' },
    }),
    inMain('medium', 'With static_cast', {
      prompt: 'Show the kilometres per hour with 1 decimal. Both numbers must stay `int`, so use `static_cast`.',
      headers: ['iomanip'],
      given: cpp`int km = 250;
int hours = 3;`,
      add: cpp`std::cout << std::fixed << std::setprecision(1) << static_cast<double>(km) / hours << "\n";`,
      hint: '`static_cast<double>(km) / hours`',
      shows: '83.3',
      again: { swap: [['km = 250', 'km = 95'], ['hours = 3', 'hours = 2']], shows: '47.5' },
      tests: [['Uses static_cast', uses('static_cast<')]],
    }),
    inMain('medium', 'Celsius to Fahrenheit', {
      prompt: 'Turn `celsius` into Fahrenheit: times 9, divided by 5, plus 32. Show it with 1 decimal.',
      headers: ['iomanip'],
      given: cpp`double celsius = 21.5;`,
      add: cpp`std::cout << std::fixed << std::setprecision(1) << celsius * 9 / 5 + 32 << "\n";`,
      hint: '`celsius * 9 / 5 + 32` stays a `double` all the way, because `celsius` is one.',
      shows: '70.7',
      again: { swap: [['celsius = 21.5', 'celsius = -10.0']], shows: '14.0' },
    }),
    inMain('hard', 'Whole and cents', {
      prompt: 'Take `amount` apart: show the whole euros, and on the next line the cents. For 12.75: `12` and `75`. To be safe, add `0.5` when you work out the cents, since a double can be a tiny bit too small.',
      given: cpp`double amount = 12.75;`,
      add: cpp`int euros = static_cast<int>(amount);
int cents = static_cast<int>((amount - euros) * 100 + 0.5);
std::cout << euros << "\n";
std::cout << cents << "\n";`,
      hint: '`static_cast<int>(amount)` cuts off the decimals. The cents are what is left, times 100, plus 0.5, and cut off again.',
      shows: '12\n75',
      again: { swap: [['amount = 12.75', 'amount = 8.29']], shows: '8\n29' },
    }),
    inMain('hard', 'Price with tax', {
      prompt: 'Show the tax and the total for `net` at `percent` percent, both with 2 decimals:\n\n```text\nTax: 9.50\nTotal: 59.50\n```',
      headers: ['iomanip'],
      given: cpp`double net = 50;
int percent = 19;`,
      add: cpp`double tax = net * percent / 100;
std::cout << std::fixed << std::setprecision(2);
std::cout << "Tax: " << tax << "\n";
std::cout << "Total: " << net + tax << "\n";`,
      hint: 'The tax is `net * percent / 100`. Set the decimals once, before both lines.',
      shows: 'Tax: 9.50\nTotal: 59.50',
      again: { swap: [['net = 50', 'net = 20'], ['percent = 19', 'percent = 7']], shows: 'Tax: 1.40\nTotal: 21.40' },
    }),
    inMain('expert', 'The percentage is always 0', {
      prompt: 'This should show how many percent of the questions were right, with 1 decimal: `87.5`. It shows `0.0`. Repair it without changing the types of the two variables.',
      headers: ['iomanip'],
      starter: cpp`int right = 35;
int questions = 40;
double percent = right / questions * 100;
std::cout << std::fixed << std::setprecision(1) << percent << "\n";`,
      answer: cpp`int right = 35;
int questions = 40;
double percent = 100.0 * right / questions;
std::cout << std::fixed << std::setprecision(1) << percent << "\n";`,
      hint: '`right / questions` divides two whole numbers, which gives 0. Make the first step a `double`: begin with `100.0 *`.',
      shows: '87.5',
      again: { swap: [['right = 35', 'right = 1'], ['questions = 40', 'questions = 3']], shows: '33.3' },
      tests: [['right is still an int', uses('int right')]],
    }),
    inMain('expert', 'Fuel for the trip', {
      prompt: 'A car uses `per100` litres for 100 km. Show, with 2 decimals each, the litres for `km` kilometres, what they cost, and what each of the `people` pays:\n\n```text\nLitres: 22.40\nCost: 40.32\nEach: 13.44\n```',
      headers: ['iomanip'],
      given: cpp`int km = 350;
double per100 = 6.4;
double price = 1.80;
int people = 3;`,
      add: cpp`double litres = km * per100 / 100;
double cost = litres * price;
std::cout << std::fixed << std::setprecision(2);
std::cout << "Litres: " << litres << "\n";
std::cout << "Cost: " << cost << "\n";
std::cout << "Each: " << cost / people << "\n";`,
      hint: 'Work it out in steps, each in a variable of its own: `litres`, then `cost`, then `cost / people`.',
      shows: 'Litres: 22.40\nCost: 40.32\nEach: 13.44',
      again: { swap: [['km = 350', 'km = 100'], ['people = 3', 'people = 4']], shows: 'Litres: 6.40\nCost: 11.52\nEach: 2.88' },
    }),
  ],
  questions: [
    mc('What does `std::cout << 9 / 2.0;` show?', ['4.5', '4', '5', '4.50'], 0, 'One `double` is enough to keep the decimals.', gives('4.5', cpp`std::cout << 9 / 2.0;`)),
    mc('What is `static_cast<int>(7.9)`?', ['7', '8', '7.9', 'An error'], 0, 'Everything after the point is cut off, not rounded.', gives('7', cpp`std::cout << static_cast<int>(7.9);`)),
    mc('What does `std::fixed << std::setprecision(2)` do?', ['Shows decimal numbers with exactly 2 decimals', 'Shows only 2 digits', 'Rounds the variable itself', 'Shows the number twice'], 0, 'Only the output changes, not the value.', gives('3.00', cpp`double x = 3;
std::cout << std::fixed << std::setprecision(2) << x;`, ['iomanip'])),
    mc('Which header has `std::setprecision`?', ['<iomanip>', '<iostream>', '<math>', '<decimal>'], 0, 'Short for "input and output manipulators".'),
    mc('What does `std::cout << 6.0;` show?', ['6', '6.0', '6.00', '6,0'], 0, 'Without `std::fixed`, zeros at the end are left out.', gives('6', cpp`std::cout << 6.0;`)),
    mc('What does this show?\n```\ndouble x = 7 / 2;\nstd::cout << x;\n```', ['3', '3.5', '4', '3.0'], 0, 'The division is done first, with two whole numbers. Only then does 3 go into the double.', gives('3', cpp`double x = 7 / 2;
std::cout << x;`)),
    mc('Why does `int n{2.5};` not compile?', ['Curly brackets don\'t let a value lose a part', '2.5 needs quotes', 'n is a bad name', 'It does compile'], 0, 'With `=`, the `.5` would be dropped without a word.', fails('narrowed', cpp`int n{2.5};`)),
    mc('What is the best way to divide the ints `sum` and `count` and keep the decimals?', ['static_cast<double>(sum) / count', 'static_cast<double>(sum / count)', 'sum / count', 'double sum / count'], 0, 'Turn one side into a double before dividing, not after.', gives('3.5', cpp`int sum = 7, count = 2;
std::cout << static_cast<double>(sum) / count;`)),
    qShort('Which type holds decimal numbers?', 'double', 'There is also `float`, which is less exact.'),
  ],
})
