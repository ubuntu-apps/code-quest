// Functions: Copies, and variables that remember. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'copies_static',
  title: 'Copies, and variables that remember',
  paragraphs: [
    'What happens to your variable when a function changes its parameter? Nothing. The function gets a **copy** of the value.',
    fnExample(c`void add_one(int n) {
    n++;
    printf("in the function: %d\n", n);
}`, c`int age = 12;
add_one(age);
printf("in main: %d\n", age);`),
    'So you may change a parameter freely, for example count it down in a loop. The caller won\'t notice. If the caller should get the new value, return it, and store it: `age = add_one(age);`.',
    'You may wonder why `scanf("%d", &n)` can change your variable. That is because of the `&`: it doesn\'t pass the value, but the place where the variable is stored. That is what quest 6, Pointers, is about.',
    'A local variable is made anew at every call, and disappears when the function ends. With `static` in front, it is made only once and **remembers** its value until the next call.',
    fnExample(c`int next_number(void) {
    static int number = 0;
    number++;
    return number;
}`, c`printf("%d\n", next_number());
printf("%d\n", next_number());
printf("%d\n", next_number());`),
    'The part `= 0` happens only once, before the first call. After that the line is skipped.',
    'A `static` variable is still local: other functions can\'t see it. So it is safer than a global when only one function needs to remember something, such as a counter.',
  ],
  sandboxCode: fnProgram(c`int take_ticket(void) {
    static int number = 100;
    number++;
    return number;
}`, c`for (int i = 0; i < 4; i++) {
    printf("Your number is %d\n", take_ticket());
}`),
  sandboxSnippets: [
    snippet('Only a copy', fnProgram(c`void empty(int box) {
    box = 0;
}`, c`int box = 7;
empty(box);
printf("%d\n", box);`)),
    snippet('Return the new value', fnProgram(c`int add_one(int n) {
    return n + 1;
}`, c`int age = 12;
age = add_one(age);
printf("%d\n", age);`)),
    snippet('With and without static', fnProgram(c`void count(void) {
    int normal = 0;
    static int kept = 0;
    normal++;
    kept++;
    printf("normal %d, kept %d\n", normal, kept);
}`, c`count();
count();
count();`)),
    snippet('Only the first time', fnProgram(c`void open_door(void) {
    static int visits = 0;
    if (visits == 0) {
        printf("Welcome! ");
    }
    visits++;
    printf("Visit %d\n", visits);
}`, c`open_door();
open_door();`)),
  ],
  readMore: CPPREF('language/static_storage_duration', 'cppreference: static variables'),
  challenges: [
    fnTask('easy', 'The birthday', {
      prompt: '`birthday` changes only its copy, so `main` still shows 12. Let it **return** the new age, and store that in `main`.',
      starter: fnProgram(c`void birthday(int age) {
    age++;
}`, c`int age = 12;
birthday(age);
printf("%d\n", age);`),
      answer: fnProgram(c`int birthday(int age) {
    return age + 1;
}`, c`int age = 12;
age = birthday(age);
printf("%d\n", age);`),
      hint: 'Change `void` to `int`, return `age + 1`, and write `age = birthday(age);`.',
      shows: '13',
      again: { swap: [['age = 12', 'age = 64']], shows: '65' },
      calls: [['birthday(1)', 2]],
    }),
    fnTask('easy', 'A counter', {
      prompt: 'Write a function `next` that returns 1 at the first call, 2 at the second, and so on. Use a `static` variable.',
      write: c`int next(void) {
    static int number = 0;
    number++;
    return number;
}`,
      main: c`printf("%d\n", next());
printf("%d\n", next());`,
      hint: 'Start with `static int number = 0;`. Add 1, then return it.',
      shows: '1\n2',
      tests: [['The fifth call gives 5', isTrue('({ next(); next(); next(); next(); next() == 5; })')], ['Uses static', matches('static\\s+int')]],
    }),
    fnTask('easy', 'It forgets', {
      prompt: 'This counter always shows `Visit 1`. Add one word, so it remembers.',
      starter: fnProgram(c`void visit(void) {
    int visits = 0;
    visits++;
    printf("Visit %d\n", visits);
}`, c`visit();
visit();
visit();`),
      answer: fnProgram(c`void visit(void) {
    static int visits = 0;
    visits++;
    printf("Visit %d\n", visits);
}`, c`visit();
visit();
visit();`),
      hint: 'The word goes in front of `int visits = 0;`.',
      shows: 'Visit 1\nVisit 2\nVisit 3',
      again: { swap: [['visits = 0', 'visits = 10']], shows: 'Visit 11\nVisit 12\nVisit 13' },
    }),
    fnTask('medium', 'Count down the copy', {
      prompt: 'Write a function `power` that returns `base` multiplied by itself `times` times. `power(2, 5)` is 32, and `power(9, 0)` is 1. You may count `times` down: `main` still shows its own value afterwards.',
      write: c`int power(int base, int times) {
    int result = 1;
    while (times > 0) {
        result *= base;
        times--;
    }
    return result;
}`,
      main: c`int times = 5;
printf("%d\n", power(2, times));
printf("times is still %d\n", times);`,
      hint: 'Start with 1. While `times > 0`, multiply and take 1 away.',
      shows: '32\ntimes is still 5',
      calls: [['power(9, 0)', 1], ['power(10, 4)', 10000], ['power(-3, 3)', -27]],
    }),
    fnTask('medium', 'Running total', {
      prompt: 'Write a function `add_up` that remembers a total. Each call adds its number to that total and returns the new total. Use `static`, not a global.',
      write: c`int add_up(int n) {
    static int total = 0;
    total += n;
    return total;
}`,
      main: c`add_up(10);
add_up(20);
printf("%d\n", add_up(5));`,
      hint: '`static int total = 0;`, then `total += n;` and return it.',
      shows: '35',
      tests: [['It keeps adding', isTrue('({ add_up(100); add_up(-40); add_up(7) == 67; })')], ['Uses static', matches('static\\s+int')]],
    }),
    fnTask('medium', 'Round after round', {
      prompt: 'Interest: every year, the money grows by `percent` percent. Write a function `after_years` that returns how much there is after a number of years. Change the parameter `money` in a loop.',
      write: c`double after_years(double money, double percent, int years) {
    for (int i = 0; i < years; i++) {
        money += money * percent / 100;
    }
    return money;
}`,
      main: c`double money = 1000;
printf("%.2f\n", after_years(money, 5, 2));
printf("%.2f\n", money);`,
      hint: 'In each round: `money += money * percent / 100;`',
      shows: '1102.50\n1000.00',
      calls: [['after_years(100, 10, 1)', 110], ['after_years(200, 50, 3)', 675], ['after_years(80, 5, 0)', 80]],
    }),
    fnTask('hard', 'Say it once', {
      prompt: 'Write a function `warn` that shows `Low battery` the first time it is called, and nothing after that.',
      write: c`void warn(void) {
    static int warned = 0;
    if (!warned) {
        printf("Low battery\n");
        warned = 1;
    }
}`,
      main: c`for (int percent = 12; percent > 8; percent--) {
    printf("%d\n", percent);
    warn();
}`,
      hint: 'Keep a `static` flag that starts at 0. Show the text only when it is 0, and then set it to 1.',
      shows: '12\nLow battery\n11\n10\n9',
      again: { swap: [['percent = 12', 'percent = 10']], shows: '10\nLow battery\n9' },
      tests: [['Uses static', matches('static\\s+\\w+')]],
    }),
    fnTask('hard', 'Traffic lights', {
      prompt: 'Write a function `next_light` that returns `\'G\'`, then `\'Y\'`, then `\'R\'`, and then starts again.',
      write: c`char next_light(void) {
    static int step = 0;
    step++;
    if (step % 3 == 1) {
        return 'G';
    }
    if (step % 3 == 2) {
        return 'Y';
    }
    return 'R';
}`,
      main: c`for (int i = 0; i < 7; i++) {
    printf("%c", next_light());
}
printf("\n");`,
      hint: 'Count the calls in a `static` variable. The remainder after dividing by 3 tells you which light it is.',
      shows: 'GYRGYRG',
      tests: [['The 12th light is R', isTrue('({ for (int i = 0; i < 11; i++) next_light(); next_light() == \'R\'; })')], ['The 14th light is Y', isTrue('({ for (int i = 0; i < 13; i++) next_light(); next_light() == \'Y\'; })')]],
    }),
    fnTask('expert', 'The best so far', {
      prompt: 'Write a function `is_record` that takes a score. It returns `true` if it is higher than all scores before it. The first score is always a record, even a negative one.',
      headers: ['stdbool.h'],
      write: c`bool is_record(int score) {
    static bool first = true;
    static int best = 0;
    if (first || score > best) {
        first = false;
        best = score;
        return true;
    }
    return false;
}`,
      main: c`int score = 0;
while (scanf("%d", &score) == 1) {
    printf("%d%s\n", score, is_record(score) ? " record" : "");
}`,
      input: '40 35 52 52 60\n',
      hint: 'You need two `static` variables: the best score, and whether this is the first call.',
      shows: '40 record\n35\n52 record\n52\n60 record',
      again: { input: '-8 -9 -3\n', shows: '-8 record\n-9\n-3 record' },
    }),
    fnTask('expert', 'Fibonacci, one by one', {
      prompt: 'Write a function `next_fibonacci` that returns the next Fibonacci number at each call: 1, 1, 2, 3, 5, 8, … Each number is the sum of the two before it.',
      write: c`int next_fibonacci(void) {
    static int a = 1, b = 1;
    int now = a;
    a = b;
    b = now + b;
    return now;
}`,
      main: c`for (int i = 0; i < 7; i++) {
    printf("%d ", next_fibonacci());
}
printf("\n");`,
      hint: 'Remember two numbers, `a` and `b`. Keep `a` in a normal variable, move both one place on, and return the one you kept.',
      shows: '1 1 2 3 5 8 13',
      tests: [['The 20th number is 6765', isTrue('({ for (int i = 0; i < 19; i++) next_fibonacci(); next_fibonacci() == 6765; })')], ['Uses static', matches('static\\s+\\w+')]],
    }),
  ],
  questions: [
    mc('What does a function get when you pass it a variable?', ['A copy of its value', 'The variable itself', 'Its name', 'Nothing'], 0,
      'So it can\'t change your variable.'),
    mc('What does this show?\n\n```\nvoid clear(int n) {\n    n = 0;\n}\n\nint main(void) {\n    int n = 6;\n    clear(n);\n    printf("%d\\n", n);\n    return 0;\n}\n```', ['6', '0', 'Nothing', 'An error'], 0,
      'Only the copy became 0.', fnGives('6', c`void clear(int n) {
    n = 0;
}`, c`int n = 6;
clear(n);
printf("%d\n", n);`)),
    mc('How does `main` get a changed value back?', ['With return, stored by the caller', 'It happens by itself', 'With printf', 'By using the same name'], 0,
      '`n = change(n);`'),
    mc('What does `static` do to a local variable?', ['It keeps its value between calls', 'It can\'t change', 'Every function can use it', 'It starts again at each call'], 0,
      'It is made only once.'),
    mc('`f` has `static int n = 5; n++; return n;`. What does the third call give?', ['8', '6', '5', '7'], 0,
      '6, 7, 8: the start value counts only once.', fnGives('8', c`int f(void) {
    static int n = 5;
    n++;
    return n;
}`, c`f();
f();
printf("%d\n", f());`)),
    mc('And without the word `static`?', ['6', '8', '5', '7'], 0,
      'Then `n` starts at 5 in every call.', fnGives('6', c`int f(void) {
    int n = 5;
    n++;
    return n;
}`, c`f();
f();
printf("%d\n", f());`)),
    mc('Can another function use your `static` local variable?', ['No, it is still local', 'Yes, always', 'Only main', 'Only functions below it'], 0,
      'That makes it safer than a global.', fnFails('undeclared identifier', c`void f(void) {
    static int n = 5;
}`, c`printf("%d\n", n);`)),
    mc('Why can `scanf` change your variable?', ['With & it gets the place where it is stored', 'It is a special function', 'It uses a global', 'It returns the value'], 0,
      'You will learn more about that in the quest about pointers.'),
    qShort('Which word makes a local variable remember its value?', 'static', 'As in `static int count = 0;`.'),
  ],
})
