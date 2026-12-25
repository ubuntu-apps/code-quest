// Pointers: Functions that change your variables. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, after, c, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const swap = c`void swap(int *a, int *b) {
    int kept = *a;
    *a = *b;
    *b = kept;
}`

export default makeTopic({
  id: 'pointer_parameters',
  title: 'Functions that change your variables',
  paragraphs: [
    'A function gets **copies** of its values. So this can\'t work: the copy changes, and your variable stays the same.',
    fnExample(c`void add_one(int n) {
    n = n + 1;
}`, c`int score = 10;
add_one(score);
printf("%d\n", score);`),
    'If the function should change your variable, give it the **address**. It then has a pointer to your variable, and changes the real one:',
    fnExample(c`void add_one(int *n) {
    *n = *n + 1;
}`, c`int score = 10;
add_one(&score);
printf("%d\n", score);`),
    'Three things belong together: a star in the **parameter** (`int *n`), a star when you **use** it (`*n`), and `&` in the **call** (`&score`). If one is missing, you usually get an error.',
    'The most famous example swaps two variables. Without pointers, no function could do it:',
    fnExample(swap, c`int x = 1, y = 2;
swap(&x, &y);
printf("%d %d\n", x, y);`),
    'Now you also know why arrays were different all along: an array is passed by its address, without `&`. So a function always works with your own array.',
    'Use a pointer only when the function has to change something. When it only needs the value, a normal parameter is simpler and safer.',
  ],
  sandboxCode: fnProgram(`${swap}\n\n${c`void add_bonus(int *points, int bonus) {
    *points += bonus;
}`}`, c`int ann = 20, ben = 35;
add_bonus(&ann, 50);
printf("%d %d\n", ann, ben);
swap(&ann, &ben);
printf("%d %d\n", ann, ben);`),
  sandboxSnippets: [
    snippet('Copy or address', fnProgram(c`void try_it(int copy, int *real) {
    copy = 0;
    *real = 0;
    printf("inside: %d %d\n", copy, *real);
}`, c`int a = 5, b = 5;
try_it(a, &b);
printf("after: %d %d\n", a, b);`)),
    snippet('Pass it on', fnProgram(c`void add_one(int *n) {
    *n += 1;
}

void add_two(int *n) {
    add_one(n); // n is already an address
    add_one(n);
}`, c`int a = 5;
add_two(&a);
printf("%d\n", a);`)),
    snippet('Places in an array', fnProgram(swap, c`int n[3] = {1, 2, 3};
swap(&n[0], &n[2]);
printf("%d %d %d\n", n[0], n[1], n[2]);`)),
    snippet('Without &', fnProgram(`// Shows an error: the function needs an address.\n${swap}`, c`int x = 1, y = 2;
swap(x, y);
printf("%d %d\n", x, y);`)),
  ],
  readMore: CPPREF('language/pointer', 'cppreference: pointers'),
  challenges: [
    fnTask('easy', 'Back to zero', {
      prompt: 'Write a function `reset` that sets the caller\'s variable to 0.',
      write: c`void reset(int *n) {
    *n = 0;
}`,
      main: c`int counter = 57;
reset(&counter);
printf("%d\n", counter);`,
      hint: 'The parameter is `int *n`, and in the function you write `*n = 0;`.',
      shows: '0',
      tests: [after('int a = 5', 'reset(&a)', 'a == 0')],
    }),
    fnTask('easy', 'Call it right', {
      prompt: 'The function is fine, but the call gives an error. Fix the call.',
      starter: fnProgram(c`void birthday(int *age) {
    *age += 1;
}`, c`int age = 17;
birthday(age);
printf("%d\n", age);`),
      answer: fnProgram(c`void birthday(int *age) {
    *age += 1;
}`, c`int age = 17;
birthday(&age);
printf("%d\n", age);`),
      hint: 'The function wants an address: `birthday(&age);`',
      shows: '18',
      again: { swap: [['age = 17', 'age = 99']], shows: '100' },
    }),
    fnTask('easy', 'Nothing happens', {
      prompt: 'This function should double the value of the caller, but nothing happens. Change the function **and** the call.',
      starter: fnProgram(c`void twice(int n) {
    n *= 2;
}`, c`int amount = 21;
twice(amount);
printf("%d\n", amount);`),
      answer: fnProgram(c`void twice(int *n) {
    *n *= 2;
}`, c`int amount = 21;
twice(&amount);
printf("%d\n", amount);`),
      hint: 'You need the star in the parameter, the star in the function, and `&` in the call.',
      shows: '42',
      tests: [after('int a = -3', 'twice(&a)', 'a == -6')],
    }),
    fnTask('medium', 'Swap', {
      prompt: 'Write the function `swap`, which swaps two `int` variables of the caller.',
      write: swap,
      main: c`int left = 3, right = 9;
swap(&left, &right);
printf("%d %d\n", left, right);`,
      hint: 'Keep `*a` in a normal `int`, then copy `*b` to `*a`, and the kept value to `*b`.',
      shows: '9 3',
      tests: [after('int a = 1, b = 2', 'swap(&a, &b)', 'a == 2 && b == 1'), after('int a = 7', 'swap(&a, &a)', 'a == 7')],
    }),
    fnTask('medium', 'The swap that does nothing', {
      prompt: 'This `swap` compiles, but `x` and `y` stay the same: it only swaps its own two pointers. Fix it.',
      starter: fnProgram(c`void swap(int *a, int *b) {
    int *kept = a;
    a = b;
    b = kept;
}`, c`int x = 5, y = 6;
swap(&x, &y);
printf("%d %d\n", x, y);`),
      answer: fnProgram(swap, c`int x = 5, y = 6;
swap(&x, &y);
printf("%d %d\n", x, y);`),
      hint: 'The values must change, so you need `*a` and `*b`. And `kept` is then a normal `int`.',
      shows: '6 5',
      tests: [after('int a = 10, b = 20', 'swap(&a, &b)', 'a == 20 && b == 10')],
    }),
    fnTask('medium', 'Between two limits', {
      prompt: 'Write a function `clamp` that takes the address of a number, a lowest and a highest value. If the number is too small, it becomes the lowest value, and if it is too large, the highest.',
      write: c`void clamp(int *n, int low, int high) {
    if (*n < low) {
        *n = low;
    } else if (*n > high) {
        *n = high;
    }
}`,
      main: c`int volume = 130;
clamp(&volume, 0, 100);
printf("%d\n", volume);`,
      hint: 'Only the first parameter is a pointer, because only that one changes.',
      shows: '100',
      tests: [after('int a = -5', 'clamp(&a, 0, 10)', 'a == 0'), after('int a = 7', 'clamp(&a, 0, 10)', 'a == 7'), after('int a = 11', 'clamp(&a, 0, 10)', 'a == 10')],
    }),
    fnTask('hard', 'Three in order', {
      prompt: 'Write a function `sort_three` that takes the addresses of three numbers, and puts the smallest in the first and the largest in the last. Use the ready function `swap`.',
      above: swap,
      write: c`void sort_three(int *a, int *b, int *c) {
    if (*a > *b) {
        swap(a, b);
    }
    if (*b > *c) {
        swap(b, c);
    }
    if (*a > *b) {
        swap(a, b);
    }
}`,
      main: c`int x = 9, y = 4, z = 6;
sort_three(&x, &y, &z);
printf("%d %d %d\n", x, y, z);`,
      hint: 'In this function, `a` and `b` already are addresses. So it is `swap(a, b)`, without `&`.',
      shows: '4 6 9',
      tests: [after('int a = 3, b = 2, c = 1', 'sort_three(&a, &b, &c)', 'a == 1 && b == 2 && c == 3'), after('int a = 2, b = 3, c = 1', 'sort_three(&a, &b, &c)', 'a == 1 && b == 2 && c == 3'), after('int a = 5, b = 5, c = 4', 'sort_three(&a, &b, &c)', 'a == 4 && b == 5 && c == 5')],
    }),
    fnTask('hard', 'Send money', {
      prompt: 'Write a function `transfer` that moves an amount from one account to another. It returns `true` if it worked. When the amount isn\'t above 0, or there isn\'t enough money, it changes nothing and returns `false`.',
      headers: ['stdbool.h'],
      write: c`bool transfer(int *from, int *to, int amount) {
    if (amount <= 0 || amount > *from) {
        return false;
    }
    *from -= amount;
    *to += amount;
    return true;
}`,
      main: c`int ann = 100, ben = 20;
printf("%d\n", transfer(&ann, &ben, 70));
printf("%d\n", transfer(&ann, &ben, 70));
printf("%d %d\n", ann, ben);`,
      hint: 'Check first. Only when everything is fine, change both accounts.',
      shows: '1\n0\n30 90',
      tests: [after('int a = 5, b = 0', 'transfer(&a, &b, 5)', 'a == 0 && b == 5'), after('int a = 5, b = 0', 'transfer(&a, &b, -5)', 'a == 5 && b == 0'), after('int a = 5, b = 0', 'transfer(&a, &b, 6)', 'a == 5 && b == 0')],
    }),
    fnTask('expert', 'The robot', {
      prompt: 'A robot stands at the place (x, y). Write a function `step` that takes the addresses of `x` and `y` and a letter: `U` is up (y + 1), `D` is down, `L` is left (x - 1) and `R` is right. For any other letter it doesn\'t move. `main` reads the letters from the input: `R R U L U U`.',
      write: c`void step(int *x, int *y, char direction) {
    switch (direction) {
        case 'U': *y += 1; break;
        case 'D': *y -= 1; break;
        case 'L': *x -= 1; break;
        case 'R': *x += 1; break;
    }
}`,
      main: c`int x = 0, y = 0;
char letter = '?';
while (scanf(" %c", &letter) == 1) {
    step(&x, &y, letter);
}
printf("(%d, %d)\n", x, y);`,
      hint: 'A `switch` with four cases is easy to read. Change `*x` or `*y` in each.',
      input: 'R R U L U U\n',
      shows: '(1, 3)',
      again: [{ input: 'D D L X\n', shows: '(-1, -2)' }, { input: '', shows: '(0, 0)' }],
    }),
    fnTask('expert', 'The clock goes on', {
      prompt: 'Write a function `tick` that adds one second to a time. It takes the addresses of the hours, minutes and seconds. After 59 seconds comes the next minute, after 59 minutes the next hour, and after 23 hours it is 0 again.',
      write: c`void tick(int *hours, int *minutes, int *seconds) {
    *seconds += 1;
    if (*seconds == 60) {
        *seconds = 0;
        *minutes += 1;
    }
    if (*minutes == 60) {
        *minutes = 0;
        *hours += 1;
    }
    if (*hours == 24) {
        *hours = 0;
    }
}`,
      main: c`int h = 9, m = 59, s = 58;
for (int i = 0; i < 3; i++) {
    tick(&h, &m, &s);
    printf("%02d:%02d:%02d\n", h, m, s);
}`,
      hint: 'Add 1 to the seconds. If they reach 60, set them to 0 and add 1 to the minutes. Do the same with the minutes, and then check the hours.',
      shows: '09:59:59\n10:00:00\n10:00:01',
      tests: [after('int h = 23, m = 59, s = 59', 'tick(&h, &m, &s)', 'h == 0 && m == 0 && s == 0'), after('int h = 1, m = 2, s = 59', 'tick(&h, &m, &s)', 'h == 1 && m == 3 && s == 0')],
    }),
  ],
  questions: [
    mc('Why can\'t a function with the parameter `int n` change your variable?', ['It only gets a copy', 'n is const', 'It has another name', 'It can'], 0,
      'The copy disappears when the function ends.', fnGives('5', 'void change(int n) { n = 9; }', c`int a = 5;
change(a);
printf("%d\n", a);`)),
    mc('How do you call `void reset(int *n)` for the variable `score`?', ['reset(&score);', 'reset(score);', 'reset(*score);', 'reset(int *score);'], 0,
      'The function wants an address.', fnFails('incompatible integer to pointer', 'void reset(int *n) { *n = 0; }', c`int score = 5;
reset(score);`)),
    mc('What does this show?\n\n```\nvoid change(int *n) {\n    *n = 9;\n}\n\nint main(void) {\n    int a = 5;\n    change(&a);\n    printf("%d\\n", a);\n    return 0;\n}\n```', ['9', '5', '14', 'An address'], 0,
      'The function changes the real `a`.', fnGives('9', 'void change(int *n) { *n = 9; }', c`int a = 5;
change(&a);
printf("%d\n", a);`)),
    mc('You are in a function with the parameter `int *n`, and want to pass the same variable on to `reset(int *n)`. What do you write?', ['reset(n);', 'reset(&n);', 'reset(*n);', 'reset(int n);'], 0,
      '`n` already is the address.'),
    mc('Which function needs a pointer parameter?', ['One that swaps two variables', 'One that adds two numbers', 'One that shows a number', 'One that finds the larger of two'], 0,
      'It has to change the caller\'s variables.'),
    mc('Why does a function change your array, even without `&` in the call?', ['The name of an array already gives its address', 'Arrays are global', 'Arrays are copied twice', 'It doesn\'t'], 0,
      'The next stages show more about that.'),
    mc('`swap(&n[0], &n[4]);` What does it swap?', ['Two values in the array n', 'Two arrays', 'Two addresses', 'Nothing, it is an error'], 0,
      'Each place in an array has an address too.', fnGives('5 1', swap, c`int n[5] = {1, 2, 3, 4, 5};
swap(&n[0], &n[4]);
printf("%d %d\n", n[0], n[4]);`)),
    mc('A function only needs the value of a number, and changes nothing. Which parameter is best?', ['int n', 'int *n', 'int &n', 'int n[]'], 0,
      'Keep it simple. A pointer is only for changing.'),
    qShort('Which sign goes before `total` in the call, so that `void add(int *sum, int n)` can change it: `add(…total, 5);`', '&', 'The address of `total`.'),
  ],
})
