// First steps: Decimal numbers. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, avoids, c, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'decimals',
  title: 'Decimal numbers: double',
  paragraphs: [
    'A number with a decimal point needs another type: `double`. In `printf` it goes with `%f`. (There is also `float`, which is smaller and less exact. Use `double` unless you have a reason not to.)',
    example(c`double height = 1.75;
printf("%f\n", height);
printf("%.2f\n", height);`),
    '`%f` shows 6 decimals. `%.2f` shows 2, `%.1f` shows 1 and `%.0f` none. This only changes how the number is **shown**, rounded; the variable keeps its exact value.',
    'When you divide, one `double` is enough to get decimals: `7.0 / 2` is 3.5. But `7 / 2` is still 3, even in `double half = 7 / 2;`, because the division happens first, between two whole numbers.',
    example(c`double wrong = 7 / 2;
double right = 7.0 / 2;
printf("%.1f %.1f\n", wrong, right);`),
    'With two `int` variables, write `(double)` in front of one of them. This is called a **cast**: it gives the value as a `double`, and the variable itself stays an `int`.',
    example(c`int total = 7, people = 2;
printf("%.2f\n", (double)total / people);`),
    'The other way round, putting a `double` in an `int` drops everything after the point: `int n = 3.99;` puts 3 in `n`.',
    'A `double` can\'t hold every decimal exactly: `0.1 + 0.2` is a tiny bit more than 0.3. That is normal in every language. Rounding with `%.2f` hides it.',
  ],
  sandboxCode: program(c`double price = 2.5;
int amount = 3;
printf("%.2f\n", price * amount);
printf("%.1f %.1f\n", 7.0 / 2, 10 / 4.0);`),
  sandboxSnippets: [
    snippet('Decimals', program(c`double pi = 3.14159265;
printf("%f\n", pi);
printf("%.2f\n", pi);
printf("%.0f\n", pi);`)),
    snippet('Two ways to divide', program(c`int a = 7, b = 2;
printf("%d\n", a / b);
printf("%.1f\n", (double)a / b);`)),
    snippet('Not quite exact', program(c`printf("%.2f\n", 0.1 + 0.2);
printf("%.17f\n", 0.1 + 0.2);`)),
    snippet('Wrong format', program(c`// Shows an error: a double needs %f.
double height = 1.75;
printf("%d\n", height);`)),
  ],
  readMore: CPPREF('language/arithmetic_types', 'cppreference: number types'),
  challenges: [
    inMain('easy', 'Two decimals', {
      prompt: 'Show the price with 2 decimals, like `4.50`.',
      given: c`double price = 4.5;`,
      add: c`printf("%.2f\n", price);`,
      hint: 'The format for 2 decimals is `%.2f`.',
      shows: '4.50',
      again: { swap: [['price = 4.5', 'price = 12.345']], shows: '12.35' },
    }),
    inMain('easy', 'Make a double', {
      prompt: 'Make a `double` called `weight` with the value `62.8`, then show it with 1 decimal.',
      hint: '`double weight = 62.8;`, then `%.1f`.',
      add: c`double weight = 62.8;
printf("%.1f\n", weight);`,
      shows: '62.8',
      tests: [['Makes the double weight', matches('\\bdouble\\s+weight\\b')], ['Uses %.1f', uses('%.1f')]],
      typedOk: true,
    }),
    inMain('easy', 'The whole bill', {
      prompt: 'Show what `amount` tickets cost together, with 2 decimals.',
      given: c`double ticket = 7.25;
int amount = 4;`,
      add: c`printf("%.2f\n", ticket * amount);`,
      hint: 'An `int` times a `double` gives a `double`.',
      shows: '29.00',
      again: { swap: [['ticket = 7.25', 'ticket = 3.5'], ['amount = 4', 'amount = 3']], shows: '10.50' },
    }),
    inMain('medium', 'Half of it', {
      prompt: 'This shows `3.0`, but half of 7 is 3.5. Change the division so it shows `3.5`.',
      starter: c`double half = 7 / 2;
printf("%.1f\n", half);`,
      answer: c`double half = 7 / 2.0;
printf("%.1f\n", half);`,
      hint: 'Make one of the two numbers a decimal: `7 / 2.0`.',
      shows: '3.5',
      tests: [['Still divides', uses('/')], ['Doesn\'t type in the result', avoids('3.5')]],
      typedOk: true,
    }),
    inMain('medium', 'Average of two', {
      prompt: 'Show the average of the two marks with 1 decimal.',
      given: c`int first = 8;
int second = 7;`,
      add: c`printf("%.1f\n", (first + second) / 2.0);`,
      hint: 'Add them in brackets, then divide by `2.0`, not `2`.',
      shows: '7.5',
      again: { swap: [['first = 8', 'first = 5'], ['second = 7', 'second = 4']], shows: '4.5' },
    }),
    inMain('medium', 'Cast it', {
      prompt: 'Show how many kilometres you ride per day, with 2 decimals. Use a cast: both variables must stay `int`.',
      given: c`int km = 100;
int days = 7;`,
      add: c`printf("%.2f\n", (double)km / days);`,
      hint: 'Write `(double)` in front of `km`.',
      shows: '14.29',
      again: { swap: [['km = 100', 'km = 50'], ['days = 7', 'days = 4']], shows: '12.50' },
      tests: [['Uses a cast', matches('\\(\\s*double\\s*\\)')]],
    }),
    inMain('hard', 'Price with tax', {
      prompt: 'Show the price with the tax added, with 2 decimals. The tax is a percentage of the price.',
      given: c`double price = 45.0;
double tax_percent = 20.0;`,
      add: c`printf("%.2f\n", price * (1 + tax_percent / 100));`,
      hint: 'The tax is `price * tax_percent / 100`. Add it to the price.',
      shows: '54.00',
      again: { swap: [['price = 45.0', 'price = 80.0'], ['tax_percent = 20.0', 'tax_percent = 5.0']], shows: '84.00' },
    }),
    inMain('hard', 'Celsius to Fahrenheit', {
      prompt: 'Turn `celsius` into Fahrenheit (times 9, divided by 5, plus 32) and show it like `21.5 C is 70.7 F`, with 1 decimal each.',
      given: c`double celsius = 21.5;`,
      add: c`double fahrenheit = celsius * 9 / 5 + 32;
printf("%.1f C is %.1f F\n", celsius, fahrenheit);`,
      hint: '`celsius * 9 / 5 + 32` works, because `celsius` is a `double`. `9 / 5 * celsius` would not: `9 / 5` is 1.',
      shows: '21.5 C is 70.7 F',
      again: { swap: [['celsius = 21.5', 'celsius = -10.0']], shows: '-10.0 C is 14.0 F' },
    }),
    inMain('expert', 'Euros and cents', {
      prompt: 'Split `amount` into whole euros and cents, both as `int`, and show `12 euros and 75 cents`.',
      given: c`double amount = 12.75;`,
      add: c`int euros = amount;
int cents = (amount - euros) * 100;
printf("%d euros and %d cents\n", euros, cents);`,
      hint: '`int euros = amount;` drops the part after the point. The cents are `(amount - euros) * 100`.',
      shows: '12 euros and 75 cents',
      again: { swap: [['amount = 12.75', 'amount = 3.5']], shows: '3 euros and 50 cents' },
    }),
    inMain('expert', 'Round to the nearest', {
      prompt: 'Put `value`, rounded to the nearest whole number, in an `int` called `rounded`, and show it with `%d`. For 7.6 that is 8, and for 7.2 it is 7.',
      given: c`double value = 7.6;`,
      add: c`int rounded = value + 0.5;
printf("%d\n", rounded);`,
      hint: 'Putting it in an `int` always rounds down here. Add 0.5 first.',
      shows: '8',
      again: { swap: [['value = 7.6', 'value = 7.2']], shows: '7' },
      tests: [['Makes the int rounded', matches('\\bint\\s+rounded\\b')], ['Shows it with %d', uses('%d')]],
    }),
  ],
  questions: [
    mc('Which type holds a number such as 3.75?', ['double', 'int', 'char', 'decimal'], 0,
      '`double` is the usual type for numbers with a decimal point.'),
    mc('What does `printf("%.1f\\n", 2.468);` show?', ['2.5', '2.4', '2.468', '2'], 0,
      '`%.1f` shows one decimal, rounded.', gives('2.5', c`printf("%.1f\n", 2.468);`)),
    mc('What does `printf("%.1f\\n", 5 / 2.0);` show?', ['2.5', '2.0', '2', 'An error'], 0,
      'One side is a decimal, so the division keeps its decimals.', gives('2.5', c`printf("%.1f\n", 5 / 2.0);`)),
    mc('After `double d = 9 / 2;`, what is `d`?', ['4.0', '4.5', '5.0', '9.2'], 0,
      '`9 / 2` is worked out first, between whole numbers, and gives 4.', gives('4.0', c`double d = 9 / 2;
printf("%.1f\n", d);`)),
    mc('After `int n = 3.99;`, what is `n`?', ['3', '4', '3.99', '0'], 0,
      'Putting a decimal in an `int` drops everything after the point.', gives('3', c`int n = 3.99;
printf("%d\n", n);`)),
    mc('What does `(double)a` do when `a` is an int?', ['Gives the value of a as a double', 'Doubles the value of a', 'Changes a into a double for good', 'Rounds a'], 0,
      'It is a cast. The variable `a` itself stays an `int`.', gives('3.0', c`int a = 3;
printf("%.1f\n", (double)a);`)),
    mc('What does `printf("%f\\n", 1.5);` show?', ['1.500000', '1.5', '1.50', '2'], 0,
      'Without a number of decimals, `%f` shows 6.', gives('1.500000', c`printf("%f\n", 1.5);`)),
    mc('What is wrong with `printf("%d\\n", 2.5);`?', ['%d is for whole numbers, and 2.5 is a double', 'It needs two values', '2.5 needs quotes', 'Nothing'], 0,
      'A `double` goes with `%f`.', fails('format specifies type', c`printf("%d\n", 2.5);`)),
    qShort('Which format shows a `double` with 3 decimals?', '%.3f', 'The number after the point is how many decimals to show.'),
  ],
})
