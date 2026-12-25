// Functions side quest (hard): A fraction calculator. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const gcd = c`int gcd(int a, int b) {
    if (b == 0) {
        return a;
    }
    return gcd(b, a % b);
}`
const show = c`void show_fraction(int top, int bottom) {
    int divisor = gcd(top < 0 ? -top : top, bottom);
    top /= divisor;
    bottom /= divisor;
    if (bottom == 1) {
        printf("%d\n", top);
    } else {
        printf("%d/%d\n", top, bottom);
    }
}`
const sums = c`void add(int a, int b, int c, int d) {
    show_fraction(a * d + c * b, b * d);
}

void subtract(int a, int b, int c, int d) {
    show_fraction(a * d - c * b, b * d);
}`
const product = c`void multiply(int a, int b, int c, int d) {
    show_fraction(a * c, b * d);
}`
const divide = c`void divide(int a, int b, int c, int d) {
    if (c == 0) {
        printf("Cannot divide by 0\n");
        return;
    }
    if (c < 0) {
        c = -c;
        a = -a;
    }
    show_fraction(a * d, b * c);
}`

export default makeProject('hard', {
  id: 'proj_fractions',
  title: 'A fraction calculator',
  paragraphs: [
    'A `double` can\'t store 1/3 exactly. This calculator works with real fractions: for the input `1/2 + 1/3` it shows `5/6`.',
    'A fraction is two whole numbers: the top and the bottom. The functions here call them `a` and `b` for the first fraction, and `c` and `d` for the second.',
    'To keep fractions simple, divide the top and the bottom by the largest number that divides both: 6/8 becomes 3/4. You know that number from the stage about recursion: `gcd`.',
    'Then the sums: a/b + c/d is (a x d + c x b) / (b x d), and a/b times c/d is (a x c) / (b x d). Dividing is multiplying by the second fraction upside down.',
    '`scanf("%d/%d", &a, &b)` reads a fraction: the `/` in the format matches the one in the input.',
    'The bottom number of a fraction is always above 0 here. The top may be negative.',
  ],
  sandboxCode: fnProgram(gcd, c`int top = 6, bottom = 8;
int divisor = gcd(top, bottom);
printf("%d/%d is %d/%d\n", top, bottom, top / divisor, bottom / divisor);`),
  sandboxSnippets: [
    snippet('Read a fraction', fnProgram(gcd, c`// Type 9/12 in the Input box
int top = 0, bottom = 1;
scanf("%d/%d", &top, &bottom);
printf("top %d, bottom %d, gcd %d\n", top, bottom, gcd(top, bottom));`)),
    snippet('Not exact', fnProgram('// A double is only close to 1/10', c`double sum = 0;
for (int i = 0; i < 10; i++) {
    sum += 0.1;
}
printf("%.20f\n", sum);`)),
  ],
  challenges: [
    fnTask('easy', 'What divides both?', {
      prompt: 'Write `gcd`, which returns the largest number that divides both `a` and `b`: when `b` is 0 it is `a`, and otherwise it is the `gcd` of `b` and `a % b`.',
      write: gcd,
      main: c`printf("%d\n", gcd(6, 8));`,
      hint: 'It is the recursive function from the stage before: `return gcd(b, a % b);`',
      shows: '2',
      calls: [['gcd(12, 18)', 6], ['gcd(7, 5)', 1], ['gcd(0, 4)', 4]],
    }),
    fnTask('easy', 'Multiply', {
      prompt: 'Write `multiply`, which takes the four numbers `a`, `b`, `c` and `d` and shows a/b times c/d. You don\'t have to simplify yet: 2/3 times 4/5 shows `8/15`.',
      write: c`void multiply(int a, int b, int c, int d) {
    printf("%d/%d\n", a * c, b * d);
}`,
      main: 'multiply(2, 3, 4, 5);',
      hint: 'Top times top, and bottom times bottom.',
      shows: '8/15',
      again: { swap: [['multiply(2, 3, 4, 5)', 'multiply(-1, 2, 1, 3)']], shows: '-1/6' },
    }),
    fnTask('medium', 'Show it simply', {
      prompt: 'Write `show_fraction`, which takes a top and a bottom and shows the fraction as simply as possible: 6 and 8 give `3/4`. If the bottom becomes 1, show only the top: 8 and 4 give `2`.',
      above: gcd,
      write: c`void show_fraction(int top, int bottom) {
    int divisor = gcd(top, bottom);
    top /= divisor;
    bottom /= divisor;
    if (bottom == 1) {
        printf("%d\n", top);
    } else {
        printf("%d/%d\n", top, bottom);
    }
}`,
      main: 'show_fraction(6, 8);',
      hint: 'Divide both by `gcd(top, bottom)`. You may change the parameters: they are copies.',
      shows: '3/4',
      again: [{ swap: [['show_fraction(6, 8)', 'show_fraction(8, 4)']], shows: '2' }, { swap: [['show_fraction(6, 8)', 'show_fraction(5, 9)']], shows: '5/9' }, { swap: [['show_fraction(6, 8)', 'show_fraction(0, 7)']], shows: '0' }],
    }),
    fnTask('medium', 'Below zero', {
      prompt: '`gcd` can give a negative number when the top is negative, and then the minus sign ends up in the wrong place: this shows `4/-3`. Fix `show_fraction`, so it gives `gcd` the top without its minus sign.',
      starter: fnProgram(`${gcd}\n\n${c`void show_fraction(int top, int bottom) {
    int divisor = gcd(top, bottom);
    top /= divisor;
    bottom /= divisor;
    if (bottom == 1) {
        printf("%d\n", top);
    } else {
        printf("%d/%d\n", top, bottom);
    }
}`}`, 'show_fraction(-8, 6);'),
      answer: fnProgram(`${gcd}\n\n${show}`, 'show_fraction(-8, 6);'),
      hint: 'Pass `top < 0 ? -top : top` to `gcd` in place of `top`.',
      shows: '-4/3',
      again: [{ swap: [['show_fraction(-8, 6)', 'show_fraction(-12, 4)']], shows: '-3' }, { swap: [['show_fraction(-8, 6)', 'show_fraction(6, 8)']], shows: '3/4' }],
    }),
    fnTask('hard', 'Add and subtract', {
      prompt: 'Write `add` and `subtract`. Both take `a`, `b`, `c` and `d`, and show the answer with `show_fraction`.',
      above: `${gcd}\n\n${show}`,
      write: sums,
      main: c`add(1, 2, 1, 3);
subtract(1, 2, 1, 3);`,
      hint: 'The top is `a * d + c * b` (or minus), and the bottom is `b * d`.',
      shows: '5/6\n1/6',
      again: [{ swap: [['add(1, 2, 1, 3)', 'add(1, 4, 1, 4)'], ['subtract(1, 2, 1, 3)', 'subtract(1, 4, 3, 4)']], shows: '1/2\n-1/2' }, { swap: [['add(1, 2, 1, 3)', 'add(3, 2, 1, 2)'], ['subtract(1, 2, 1, 3)', 'subtract(2, 5, 2, 5)']], shows: '2\n0' }],
    }),
    fnTask('expert', 'The whole calculator', {
      prompt: 'Read sums such as `1/2 + 1/3` until the input ends, and show each answer. The signs are `+`, `-`, `*` and `:` (divide). When you divide by 0, show `Cannot divide by 0`. For the input `1/2 + 1/3` and `3/4 : 0/5`:\n\n```text\n5/6\nCannot divide by 0\n```',
      starter: fnProgram([gcd, show, sums, '// Write multiply and divide here'].join('\n\n'), c`int a = 0, b = 1, c = 0, d = 1;
char sign = '+';
while (scanf("%d/%d %c %d/%d", &a, &b, &sign, &c, &d) == 5) {
    // Choose what to do with the sign here
}`),
      answer: fnProgram([gcd, show, sums, product, divide].join('\n\n'), c`int a = 0, b = 1, c = 0, d = 1;
char sign = '+';
while (scanf("%d/%d %c %d/%d", &a, &b, &sign, &c, &d) == 5) {
    switch (sign) {
        case '+':
            add(a, b, c, d);
            break;
        case '-':
            subtract(a, b, c, d);
            break;
        case '*':
            multiply(a, b, c, d);
            break;
        case ':':
            divide(a, b, c, d);
            break;
    }
}`),
      hint: 'a/b divided by c/d is (a x d) / (b x c). Check for `c == 0` first. If `c` is negative, turn the sign of both `a` and `c` round, so the bottom stays above 0. In `main`, use a `switch`.',
      input: '1/2 + 1/3\n3/4 : 0/5\n',
      shows: '5/6\nCannot divide by 0',
      again: [
        { input: '2/3 * 3/4\n1/2 - 3/4\n1/2 : 1/4\n', shows: '1/2\n-1/4\n2' },
        { input: '1/2 : -1/3\n-1/2 : -1/2\n', shows: '-3/2\n1' },
      ],
    }),
  ],
  questions: [
    mc('What is 6/8 in its simplest form?', ['3/4', '6/8', '1/2', '2/3'], 0,
      'Both divide by 2.', fnGives('3/4', `${gcd}\n\n${show}`, 'show_fraction(6, 8);')),
    mc('What does `gcd(5, 9)` give?', ['1', '5', '9', '45'], 0,
      'No larger number divides both, so 5/9 is already simple.', fnGives('1', gcd, c`printf("%d\n", gcd(5, 9));`)),
    mc('Why may `show_fraction` change `top` and `bottom`?', ['They are copies', 'They are globals', 'They are static', 'It may not'], 0,
      'The caller\'s variables stay the same.'),
    mc('Why use whole numbers instead of a `double`?', ['1/3 stays exact', 'They are faster to type', 'A double can\'t be negative', 'gcd needs input'], 0,
      'A `double` holds only so many digits of 0.3333…'),
    mc('What does `scanf("%d/%d", &a, &b)` do with the `/`?', ['It expects one in the input and skips it', 'It divides a by b', 'It stores it in a', 'It is an error'], 0,
      'Ordinary characters in the format must match the input.', { code: fnProgram('// 7/9', c`int a = 0, b = 0;
sscanf("7/9", "%d/%d", &a, &b);
printf("%d %d\n", a, b);`), output: '7 9' }),
    mc('Why check for 0 before dividing fractions?', ['The bottom would become 0', 'gcd would be 1', 'The top would be negative', 'It makes it faster'], 0,
      'A fraction with 0 at the bottom has no value.'),
  ],
})
