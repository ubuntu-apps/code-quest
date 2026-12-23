// Pointers side quest (hard): The stack calculator. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, isTrue, makeProject, matches, mc, snippet } from '../_builders.mjs'

const H = ['ctype.h', 'stdbool.h', 'stdlib.h', 'string.h']
const B = ['stdbool.h']
const push = c`bool push(int *stack, int size, int *count, int value) {
    if (*count == size) {
        return false;
    }
    stack[*count] = value;
    *count += 1;
    return true;
}`
const pop = c`bool pop(const int *stack, int *count, int *value) {
    if (*count == 0) {
        return false;
    }
    *count -= 1;
    *value = stack[*count];
    return true;
}`
const works = c`typedef bool (*Work)(int, int, int *);

bool add(int a, int b, int *result) {
    *result = a + b;
    return true;
}

bool subtract(int a, int b, int *result) {
    *result = a - b;
    return true;
}

bool multiply(int a, int b, int *result) {
    *result = a * b;
    return true;
}`
const divide = c`bool divide(int a, int b, int *result) {
    if (b == 0) {
        return false;
    }
    *result = a / b;
    return true;
}`
const findWork = c`Work find_work(char sign) {
    const char signs[] = "+-*/";
    Work works[4] = {add, subtract, multiply, divide};
    for (int i = 0; i < 4; i++) {
        if (signs[i] == sign) {
            return works[i];
        }
    }
    return NULL;
}`
const calculate = c`bool calculate(int *stack, int *count, Work work) {
    if (*count < 2) {
        return false;
    }
    int a = 0, b = 0, result = 0;
    pop(stack, count, &b);
    pop(stack, count, &a);
    if (!work(a, b, &result)) {
        return false;
    }
    return push(stack, 100, count, result);
}`
const evaluate = c`bool evaluate(const char *text, int *result) {
    int stack[100] = {0};
    int count = 0;
    const char *p = text;
    while (*p != '\0') {
        if (isspace(*p)) {
            p++;
        } else if (isdigit(*p)) {
            char *end = NULL;
            int number = strtol(p, &end, 10);
            if (!push(stack, 100, &count, number)) {
                return false;
            }
            p = end;
        } else {
            Work work = find_work(*p);
            if (work == NULL || !calculate(stack, &count, work)) {
                return false;
            }
            p++;
        }
    }
    if (count != 1) {
        return false;
    }
    *result = stack[0];
    return true;
}`
const TOOLS = [push, pop, works, divide].join('\n\n')

export default makeProject('hard', {
  id: 'proj_stack_calculator',
  title: 'The stack calculator',
  paragraphs: [
    'Some calculators want the sign **after** the two numbers: `3 4 +` instead of `3 + 4`. That sounds odd, but it never needs brackets. (3 + 4) × 5 is simply `3 4 + 5 *`.',
    'To work it out, you need a **stack**, like a stack of plates. You put a number on top (**push**), and take the top one off again (**pop**). A number is pushed. A sign takes the two top numbers, and pushes the result:',
    '```text\ninput    3    4    +    5    *\n\n              4         5\nstack    3    3    7    7    35\n```',
    'The stack is an array and a counter that says how many numbers are on it. `push` and `pop` change the counter, so they get its address. Both also return whether it worked: a stack can be full or empty.',
    'Each kind of calculation is a function of the type `Work`. It gets two numbers and a place for the result, and returns `false` if it can\'t be done, as with dividing by 0. From the sign, you find a **pointer to the right function**.',
    'Mind the order: the top number is the **second** one. For `9 4 -`, you first take off the 4 and then the 9, and work out 9 - 4.',
  ],
  sandboxCode: fnProgram('// A stack by hand: 3 4 + 5 *', c`int stack[10] = {0};
int count = 0;

stack[count++] = 3;
stack[count++] = 4;

int b = stack[--count];
int a = stack[--count];
stack[count++] = a + b;

printf("%d number, on top: %d\n", count, stack[count - 1]);`),
  sandboxSnippets: [
    snippet('Last in, first out', fnProgram('// What goes on last comes off first', c`int stack[5] = {0};
int count = 0;
for (int i = 1; i <= 5; i++) {
    stack[count++] = i * 10;
}
while (count > 0) {
    printf("%d ", stack[--count]);
}
printf("\n");`)),
    snippet('A function for a sign', fnProgram(`${works}`, c`Work work = multiply;
int result = 0;
if (work(6, 7, &result)) {
    printf("%d\n", result);
}`, B)),
  ],
  challenges: [
    fnTask('easy', 'Put it on top', {
      prompt: 'Write a function `push`. It takes the stack, its size, the **address** of the counter and a value. If there is room, it puts the value on top, adds 1 to the counter and returns `true`. If the stack is full, it returns `false`.',
      headers: B,
      write: push,
      main: c`int stack[2] = {0};
int count = 0;
printf("%d", push(stack, 2, &count, 5));
printf("%d", push(stack, 2, &count, 8));
printf("%d\n", push(stack, 2, &count, 9));
printf("%d %d %d\n", count, stack[0], stack[1]);`,
      hint: 'The value goes to `stack[*count]`. It is full when `*count == size`. For the counter, write `*count += 1;`.',
      shows: '110\n2 5 8',
      tests: [['A full stack stays as it is', isTrue('({ int s[3] = {1, 2, 99}, n = 2; !push(s, 2, &n, 7) && n == 2 && s[2] == 99; })')]],
    }),
    fnTask('medium', 'Take it off', {
      prompt: 'Write a function `pop`. It takes the stack, the address of the counter and an address for the value. If there is something on the stack, it takes the top value off and returns `true`. On an empty stack it returns `false` and changes nothing.',
      headers: B,
      above: push,
      write: pop,
      main: c`int stack[5] = {0};
int count = 0, value = 0;
push(stack, 5, &count, 10);
push(stack, 5, &count, 20);
while (pop(stack, &count, &value)) {
    printf("%d\n", value);
}
printf("%d left\n", count);`,
      hint: 'First make the counter smaller: `*count -= 1;`. Then the top value is at `stack[*count]`.',
      shows: '20\n10\n0 left',
      tests: [['An empty stack changes nothing', isTrue('({ int s[1] = {4}, n = 0, v = 9; !pop(s, &n, &v) && n == 0 && v == 9; })')]],
    }),
    fnTask('medium', 'The right function', {
      prompt: 'Three calculations are ready. Write `divide`, which returns `false` when the second number is 0. Then write `find_work`, which returns the function for `+`, `-`, `*` or `/`, and `NULL` for any other sign.',
      headers: B,
      above: works,
      write: `${divide}\n\n${findWork}`,
      main: c`int result = 0;
Work work = find_work('/');
if (work != NULL && work(17, 5, &result)) {
    printf("%d\n", result);
}
printf("%s\n", find_work('?') == NULL ? "unknown" : "known");`,
      hint: '`divide` has the same parameters as `add`. For `find_work` you can use a `switch`, or a list of signs and a list of functions.',
      shows: '3\nunknown',
      tests: [
        ['divide(1, 0, &r) is false', isTrue('({ int r = 5; !divide(1, 0, &r) && r == 5; })')],
        ['find_work finds all four', isTrue("find_work('+') == add && find_work('-') == subtract && find_work('*') == multiply && find_work('/') == divide")],
      ],
    }),
    fnTask('hard', 'One calculation', {
      prompt: 'Write a function `calculate`. It takes the stack (which has room for 100), the address of the counter and a `Work`. It takes two numbers off, and pushes the result. It returns `false` if there are fewer than two numbers, or if the calculation can\'t be done.',
      headers: B,
      above: TOOLS,
      write: calculate,
      main: c`int stack[100] = {0};
int count = 0;
push(stack, 100, &count, 9);
push(stack, 100, &count, 4);
printf("%d\n", calculate(stack, &count, subtract));
printf("%d on top, %d left\n", stack[0], count);
printf("%d\n", calculate(stack, &count, add));`,
      hint: 'The first one you take off is `b`, the second is `a`. In this function, `count` already is an address, so pass on `count` and not `&count`.',
      shows: '1\n5 on top, 1 left\n0',
      tests: [
        ['It uses the top two numbers', isTrue('({ int s[100] = {1, 20, 4}, n = 3; calculate(s, &n, divide) && n == 2 && s[0] == 1 && s[1] == 5; })')],
        ['Dividing by 0 returns false', isTrue('({ int s[100] = {8, 0}, n = 2; !calculate(s, &n, divide); })')],
      ],
    }),
    fnTask('expert', 'The whole calculation', {
      prompt: 'Write a function `evaluate` that works out a text such as `"3 4 + 5 *"`. Walk through it with a pointer: skip spaces, push numbers (which are never negative) and calculate at a sign. It returns `false` if something is wrong: an unknown sign, too few numbers, dividing by 0, or not exactly one number left at the end.',
      headers: H,
      above: [TOOLS, findWork, calculate].join('\n\n'),
      write: evaluate,
      main: c`int result = 0;
if (evaluate("3 4 + 5 *", &result)) {
    printf("%d\n", result);
} else {
    printf("Error\n");
}`,
      hint: 'At a digit, use `strtol(p, &end, 10)` to read the whole number, and go on at `end`. At any other character that isn\'t a space, call `find_work(*p)`. If it is `NULL`, return `false`.',
      shows: '35',
      again: [{ swap: [['"3 4 + 5 *"', '"8 0 /"']], shows: 'Error' }, { swap: [['"3 4 + 5 *"', '"12"']], shows: '12' }],
      tests: [
        ['"100 20 3 - -" gives 83', isTrue('({ int r = 0; evaluate("100 20 3 - -", &r) && r == 83; })')],
        ['"1 2" is an error', isTrue('({ int r = 0; !evaluate("1 2", &r); })')],
        ['"1 +" is an error', isTrue('({ int r = 0; !evaluate("1 +", &r); })')],
        ['"" is an error', isTrue('({ int r = 0; !evaluate("", &r); })')],
        ['"2 3 ^" is an error', isTrue('({ int r = 0; !evaluate("2 3 ^", &r); })')],
      ],
    }),
    fnTask('expert', 'The calculator', {
      prompt: 'Now make a program of it. Read lines until the input ends. Show the result of each line, or `Error`. Skip lines that have nothing but spaces. At the end show how many lines were right.',
      headers: H,
      starter: fnProgram([TOOLS, findWork, calculate, evaluate].join('\n\n'), c`char line[200] = "";
int right = 0;
// Read the lines, one after the other`, H),
      answer: fnProgram([TOOLS, findWork, calculate, evaluate].join('\n\n'), c`char line[200] = "";
int right = 0;
while (fgets(line, 200, stdin) != NULL) {
    const char *p = line;
    while (isspace(*p)) {
        p++;
    }
    if (*p == '\0') {
        continue;
    }
    int result = 0;
    if (evaluate(p, &result)) {
        printf("%d\n", result);
        right++;
    } else {
        printf("Error\n");
    }
}
printf("%d right\n", right);`, H),
      hint: '`while (fgets(line, 200, stdin) != NULL)`. Walk over the spaces with a pointer: if you then stand on the end mark, the line is empty. The `\\n` counts as a space.',
      input: '3 4 + 5 *\n\n1 0 /\n10 2 8 * + 3 -\n',
      shows: '35\nError\n23\n2 right',
      again: [{ input: '7\n   \n+\n', shows: '7\nError\n1 right' }, { input: '', shows: '0 right' }],
      tests: [['Uses evaluate', matches('evaluate\\s*\\([\\s\\S]*evaluate\\s*\\(')]],
    }),
  ],
  questions: [
    mc('You push 1, then 2, then 3. What does the first pop give?', ['3', '1', '2', '6'], 0,
      'The last one on is the first one off.', fnGives('3', `${push}\n\n${pop}`, c`int s[5] = {0}, n = 0, v = 0;
push(s, 5, &n, 1);
push(s, 5, &n, 2);
push(s, 5, &n, 3);
pop(s, &n, &v);
printf("%d\n", v);`, B)),
    mc('What does `8 2 - 3 *` give?', ['18', '2', '-18', '9'], 0,
      '8 - 2 is 6, and 6 times 3 is 18.', fnGives('18', [TOOLS, findWork, calculate, evaluate].join('\n\n'), c`int r = 0;
evaluate("8 2 - 3 *", &r);
printf("%d\n", r);`, H)),
    mc('Why does `push` get the address of the counter?', ['It has to change it', 'The counter is an array', 'Addresses are shorter', 'So that it can be NULL'], 0,
      'With a copy, the caller\'s counter would stay the same.'),
    mc('For `9 4 -`, which number comes off the stack first?', ['4', '9', '5', '-'], 0,
      'It was pushed last. So it is the second number of the calculation.'),
    mc('What is `Work` in this program?', ['A name for a type of pointer to a function', 'A function', 'A variable', 'A header'], 0,
      '`typedef` gives the long type a short name.'),
    mc('At the end there are two numbers on the stack. What does that mean?', ['A sign is missing', 'The answer is their sum', 'The stack is full', 'Everything is right'], 0,
      'Exactly one number should be left.'),
  ],
})
