// Functions and references side quest (hard): Exact fractions. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnGives, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const GCD = cpp`int gcd(int a, int b) {
    while (b != 0) {
        int rest = a % b;
        a = b;
        b = rest;
    }
    return a;
}`
const REDUCE = `${GCD}

${cpp`void reduce(int& top, int& bottom) {
    if (bottom < 0) {
        top = -top;
        bottom = -bottom;
    }
    int divisor = gcd(top < 0 ? -top : top, bottom);
    top /= divisor;
    bottom /= divisor;
}`}`
export default makeProject('hard', {
  id: 'proj_fractions',
  title: 'Exact fractions',
  paragraphs: [
    'A `double` can\'t hold one third exactly. A calculator for fractions can: it keeps the top and the bottom as whole numbers.',
    '```text\n1/2 + 1/3\n5/6\n```',
    'A fraction has two numbers, so a function that works one out must give back two. Here they are filled through references: `int& top, int& bottom`.',
    'At the end, every fraction is made as small as possible: 6/8 becomes 3/4. For that you divide both numbers by their **greatest common divisor**. Euclid\'s old trick finds it: while `b` isn\'t 0, replace `a` by `b` and `b` by `a % b`.',
    'The rules: adding is `a/b + c/d = (a*d + c*b) / (b*d)`, multiplying is top times top and bottom times bottom, and dividing is multiplying with the second fraction turned round.',
    'A minus sign always stands at the top: 1/-2 becomes -1/2.',
  ],
  sandboxCode: fnProgram(GCD, cpp`std::cout << gcd(6, 8) << "\n";
std::cout << gcd(35, 12) << "\n";`),
  sandboxSnippets: [
    snippet('Two results', fnProgram(cpp`void multiply(int a, int b, int c, int d, int& top, int& bottom) {
    top = a * c;
    bottom = b * d;
}`, cpp`int top = 0, bottom = 1;
multiply(1, 2, 3, 4, top, bottom);
std::cout << top << "/" << bottom << "\n";`)),
    snippet('Read a fraction', fnProgram(cpp`void read_fraction(int& top, int& bottom) {
    char slash = ' ';
    std::cin >> top >> slash >> bottom;
}`, cpp`int top = 0, bottom = 1;
read_fraction(top, bottom);
std::cout << "top " << top << ", bottom " << bottom << "\n";`)),
  ],
  challenges: [
    fnTask('easy', 'Euclid\'s trick', {
      prompt: 'Write `gcd`, which returns the greatest common divisor of two numbers (0 or more, not both 0).',
      write: GCD,
      main: cpp`std::cout << gcd(48, 36) << "\n";`,
      hint: '`while (b != 0)`: keep `a % b`, then `a = b;` and `b` gets the rest. At the end, return `a`.',
      shows: '12',
      calls: [['gcd(17, 5)', 1], ['gcd(9, 27)', 9], ['gcd(0, 4)', 4], ['gcd(7, 0)', 7]],
    }),
    fnTask('easy', 'Read a fraction', {
      prompt: 'Write `read_fraction`, which reads a fraction such as `3/4` into two references.',
      write: cpp`void read_fraction(int& top, int& bottom) {
    char slash = ' ';
    std::cin >> top >> slash >> bottom;
}`,
      main: cpp`int top = 0, bottom = 1;
read_fraction(top, bottom);
std::cout << "top " << top << ", bottom " << bottom << "\n";`,
      hint: 'A number, a `char` for the slash, and another number.',
      input: '3/4\n',
      shows: 'top 3, bottom 4',
      again: { input: '-10/7\n', shows: 'top -10, bottom 7' },
    }),
    fnTask('medium', 'As small as possible', {
      prompt: 'Write `reduce`, which changes top and bottom through references: both are divided by their `gcd`. If the bottom is negative, both change their sign first. The bottom is never 0.',
      above: GCD,
      write: REDUCE.slice(GCD.length + 2),
      main: cpp`int top = 6, bottom = 8;
reduce(top, bottom);
std::cout << top << "/" << bottom << "\n";`,
      hint: 'First the sign. Then `int divisor = gcd(top < 0 ? -top : top, bottom);`, since `gcd` wants no negative numbers. Then divide both.',
      shows: '3/4',
      tests: [after('int t = 1, b = -2', 'reduce(t, b)', 't == -1 && b == 2'), after('int t = -6, b = 9', 'reduce(t, b)', 't == -2 && b == 3'), after('int t = 0, b = 5', 'reduce(t, b)', 't == 0 && b == 1'), after('int t = -4, b = -2', 'reduce(t, b)', 't == 2 && b == 1')],
    }),
    fnTask('medium', 'As a text', {
      prompt: 'Write `fraction_text`, which reduces a fraction and returns it as text. A whole number has no bottom: `6/8` is `"3/4"`, and `6/3` is `"2"`.',
      headers: ['string'],
      above: REDUCE,
      write: cpp`std::string fraction_text(int top, int bottom) {
    reduce(top, bottom);
    if (bottom == 1) {
        return std::to_string(top);
    }
    return std::to_string(top) + "/" + std::to_string(bottom);
}`,
      main: cpp`std::cout << fraction_text(6, 8) << " " << fraction_text(6, 3) << "\n";`,
      hint: 'Take both numbers as copies (`int top, int bottom`), so that you can reduce them without touching the caller\'s.',
      shows: '3/4 2',
      calls: [['fraction_text(0, 9)', '"0"'], ['fraction_text(3, -9)', '"-1/3"'], ['fraction_text(7, 1)', '"7"']],
    }),
    fnTask('hard', 'Add and multiply', {
      prompt: 'Write `add` and `multiply`. Both change the first fraction (two references) with the second one (two normal parameters), and reduce the result: `add(top, bottom, 1, 3)`.',
      above: REDUCE,
      write: cpp`void add(int& top, int& bottom, int other_top, int other_bottom) {
    top = top * other_bottom + other_top * bottom;
    bottom *= other_bottom;
    reduce(top, bottom);
}

void multiply(int& top, int& bottom, int other_top, int other_bottom) {
    top *= other_top;
    bottom *= other_bottom;
    reduce(top, bottom);
}`,
      main: cpp`int top = 1, bottom = 2;
add(top, bottom, 1, 3);
std::cout << top << "/" << bottom << "\n";
multiply(top, bottom, 3, 5);
std::cout << top << "/" << bottom << "\n";`,
      hint: 'In `add`, work out the new top **before** you change the bottom, because it needs the old one.',
      shows: '5/6\n1/2',
      tests: [after('int t = 1, b = 4', 'add(t, b, 3, 4)', 't == 1 && b == 1'), after('int t = 1, b = 2', 'add(t, b, -1, 2)', 't == 0 && b == 1'), after('int t = 2, b = 3', 'multiply(t, b, 3, 2)', 't == 1 && b == 1')],
    }),
    fnTask('expert', 'The fraction calculator', {
      prompt: 'Write `calculate`, which takes two fractions and a sign (`+`, `-`, `*` or `/`), fills two references with the reduced result and returns `true`. For a division by 0 or an unknown sign it returns `false`. `main` is ready and reads lines such as `1/2 + 1/3`.',
      above: REDUCE,
      write: cpp`bool calculate(int a, int b, char sign, int c, int d, int& top, int& bottom) {
    switch (sign) {
        case '+':
            top = a * d + c * b;
            bottom = b * d;
            break;
        case '-':
            top = a * d - c * b;
            bottom = b * d;
            break;
        case '*':
            top = a * c;
            bottom = b * d;
            break;
        case '/':
            if (c == 0) {
                return false;
            }
            top = a * d;
            bottom = b * c;
            break;
        default:
            return false;
    }
    reduce(top, bottom);
    return true;
}`,
      main: cpp`int a = 0, b = 1, c = 0, d = 1;
char slash = ' ', sign = ' ';
while (std::cin >> a >> slash >> b >> sign >> c >> slash >> d) {
    int top = 0, bottom = 1;
    if (calculate(a, b, sign, c, d, top, bottom)) {
        std::cout << top << "/" << bottom << "\n";
    } else {
        std::cout << "Not possible\n";
    }
}`,
      hint: '`bool calculate(int a, int b, char sign, int c, int d, int& top, int& bottom)` with a `switch`. Dividing is `a * d` over `b * c`. Reduce once, at the end.',
      input: '1/2 + 1/3\n1/2 - 3/4\n2/3 * 3/8\n1/2 / 0/5\n',
      shows: '5/6\n-1/4\n1/4\nNot possible',
      again: { input: '3/4 / -1/2\n1/2 ? 1/2\n', shows: '-3/2\nNot possible' },
    }),
  ],
  questions: [
    mc('Why does `reduce` have references as parameters?', ['It has to change two numbers of the caller', 'References are faster for int', 'So that they can\'t change', 'Because gcd needs them'], 0, 'A `return` could give back only one.'),
    mc('What is 6/8 as small as possible?', ['3/4', '6/8', '2/3', '1.5/2'], 0, 'Both are divided by 2.'),
    mc('What is `gcd(12, 18)`?', ['6', '36', '3', '2'], 0, 'The largest number that divides both.', fnGives('6', GCD, 'std::cout << gcd(12, 18);')),
    mc('Why does `fraction_text` take `int top` and not `int& top`?', ['It reduces its own copies and leaves the caller\'s numbers alone', 'References don\'t work with texts', 'It is a mistake', 'It never changes them'], 0, 'Here the copy is just what you want.'),
    mc('What goes wrong in `add` if you change the bottom first?', ['The new top is worked out with the wrong bottom', 'Nothing', 'It doesn\'t compile', 'The sign changes'], 0, 'The order matters when variables are changed one after the other.'),
    mc('How do you divide by 2/3?', ['Multiply by 3/2', 'Multiply by 2/3', 'Subtract 2/3', 'Divide only the top'], 0, 'Turn the second fraction round.'),
  ],
})
