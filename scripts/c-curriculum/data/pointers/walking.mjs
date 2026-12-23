// Pointers: Walking through an array. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, fnExample, fnProgram, fnTask, gives, inMain, leaves, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

const total = c`int total(const int *start, const int *end) {
    int sum = 0;
    for (const int *p = start; p < end; p++) {
        sum += *p;
    }
    return sum;
}`
const reverse = c`void reverse(int *n, int size) {
    int *left = n;
    int *right = n + size - 1;
    while (left < right) {
        int kept = *left;
        *left = *right;
        *right = kept;
        left++;
        right--;
    }
}`

export default makeTopic({
  id: 'walking_pointers',
  title: 'Walking through an array',
  paragraphs: [
    'A pointer can walk through an array. `p++` takes it to the next value, and `p--` one back:',
    example(c`int n[4] = {3, 1, 4, 1};
for (int *p = n; p < n + 4; p++) {
    printf("%d ", *p);
}
printf("\n");`),
    'Read the loop like this: start at the first value, go on as long as `p` is before the end, and take one step each time. Here `n + 4` is the place just **behind** the last value. You may compare with this address, but never look there with `*`.',
    'Pointers into the same array can be compared with `<` and `>`: the smaller one is nearer to the start.',
    'You can also give a function two pointers, the start and the end, instead of a pointer and a size:',
    fnExample(total, c`int n[4] = {3, 1, 4, 1};
printf("%d\n", total(n, n + 4));`),
    'Two pointers can walk at the same time. To turn an array around, one starts on the left and one on the right, and they swap values until they meet.',
    'In real C code you will often see `*p++`, as in `sum += *p++;`. It takes the value here, and then moves the pointer on. That is short, but two separate lines are easier to read.',
    'Is this better than `n[i]`? Usually not. Use what is easier to read. If you need the index anyway, use `n[i]`.',
  ],
  sandboxCode: fnProgram(reverse, c`int n[5] = {1, 2, 3, 4, 5};
reverse(n, 5);
for (int *p = n; p < n + 5; p++) {
    printf("%d ", *p);
}
printf("\n");`),
  sandboxSnippets: [
    snippet('Every second one', program(c`int n[6] = {10, 11, 12, 13, 14, 15};
for (int *p = n; p < n + 6; p += 2) {
    printf("%d ", *p);
}
printf("\n");`)),
    snippet('Backwards', program(c`int n[4] = {1, 2, 3, 4};
int *p = n + 4;
while (p > n) {
    p--;
    printf("%d ", *p);
}
printf("\n");`)),
    snippet('*p++', program(c`int n[3] = {5, 6, 7};
int *p = n;
int first = *p++;
int second = *p++;
printf("%d %d, now at %d\n", first, second, *p);`)),
    snippet('Until a 0', program(c`// The list ends at the first 0
int n[] = {8, 3, 5, 0, 99, 99};
int count = 0;
for (int *p = n; *p != 0; p++) {
    count++;
}
printf("%d values\n", count);`)),
  ],
  readMore: CPPREF('language/operator_arithmetic#Pointer_arithmetic', 'cppreference: calculating with pointers'),
  challenges: [
    inMain('easy', 'One step', {
      prompt: 'Move `p` to the next value with `++`. The program then shows that value.',
      starter: c`int n[3] = {4, 5, 6};
int *p = n;

printf("%d\n", *p);`,
      answer: c`int n[3] = {4, 5, 6};
int *p = n;
p++;
printf("%d\n", *p);`,
      hint: '`p++;`, without a star.',
      shows: '5',
      again: { swap: [['4, 5, 6', '1, 77, 2']], shows: '77' },
      tests: [['Moves the pointer', matches('p\\s*\\+\\+|\\+\\+\\s*p|p\\s*\\+=\\s*1|p\\s*=\\s*p\\s*\\+\\s*1')]],
    }),
    inMain('easy', 'Show them all', {
      prompt: 'Show all values, each on its own line, with a loop in which a pointer `p` walks through the array.',
      given: c`int n[4] = {9, 7, 5, 3};`,
      add: c`for (int *p = n; p < n + 4; p++) {
    printf("%d\n", *p);
}`,
      hint: '`for (int *p = n; p < n + 4; p++)`, and show `*p`.',
      shows: '9\n7\n5\n3',
      again: { swap: [['9, 7, 5, 3', '1, 0, 1, 0']], shows: '1\n0\n1\n0' },
      tests: [['A pointer walks', matches('\\*\\s*p\\b[\\s\\S]*(?:p\\s*\\+\\+|\\+\\+\\s*p|p\\s*\\+=\\s*1)')]],
    }),
    inMain('easy', 'Double them', {
      prompt: 'Double every value of the array through the pointer. Only the line in the loop is missing.',
      starter: c`int n[3] = {5, 10, 15};
for (int *p = n; p < n + 3; p++) {

}
printf("%d %d %d\n", n[0], n[1], n[2]);`,
      answer: c`int n[3] = {5, 10, 15};
for (int *p = n; p < n + 3; p++) {
    *p *= 2;
}
printf("%d %d %d\n", n[0], n[1], n[2]);`,
      hint: '`*p` is the value itself, so `*p *= 2;` changes the array.',
      shows: '10 20 30',
      again: { swap: [['5, 10, 15', '0, -1, 8']], shows: '0 -2 16' },
    }),
    fnTask('medium', 'From start to end', {
      prompt: 'Write a function `total` that takes a pointer to the first value and a pointer just behind the last one. It returns the sum.',
      write: total,
      main: c`int n[5] = {1, 2, 3, 4, 5};
printf("%d\n", total(n, n + 5));
printf("%d\n", total(n + 1, n + 3));`,
      hint: '`for (const int *p = start; p < end; p++)`, and add `*p`.',
      shows: '15\n5',
      tests: [['An empty part gives 0', JSON.stringify({ expr: '({ int n[] = {5, 6}; total(n, n) == 0; })' })], ['total stops before the end pointer', JSON.stringify({ expr: '({ int n[] = {5, 6, 700}; total(n, n + 2) == 11; })' })]],
    }),
    fnTask('medium', 'How many zeros?', {
      prompt: 'Write a function `count_zeros` that takes a start pointer and an end pointer (just behind the last value), and returns how many values are 0.',
      write: c`int count_zeros(const int *start, const int *end) {
    int count = 0;
    for (const int *p = start; p < end; p++) {
        if (*p == 0) {
            count++;
        }
    }
    return count;
}`,
      main: c`int n[6] = {0, 4, 0, 0, 7, 1};
printf("%d\n", count_zeros(n, n + 6));`,
      hint: 'Compare the value, `*p == 0`, and not the pointer.',
      shows: '3',
      tests: [['Without zeros it gives 0', JSON.stringify({ expr: '({ int n[] = {5, 6, 0}; count_zeros(n, n + 2) == 0; })' })], ['It counts the first and the last value', JSON.stringify({ expr: '({ int n[] = {0, 6, 0}; count_zeros(n, n + 3) == 2; })' })]],
    }),
    inMain('medium', 'One step too many', {
      prompt: 'Only the first three values should be added up, which gives 60. But the loop goes one step too far, and adds the 1000 as well. Fix the condition.',
      starter: c`int n[4] = {10, 20, 30, 1000};
int size = 3; // only the first three count
int sum = 0;
for (int *p = n; p <= n + size; p++) {
    sum += *p;
}
printf("%d\n", sum);`,
      answer: c`int n[4] = {10, 20, 30, 1000};
int size = 3; // only the first three count
int sum = 0;
for (int *p = n; p < n + size; p++) {
    sum += *p;
}
printf("%d\n", sum);`,
      hint: '`n + size` is already behind the last value that counts. So it must be `<`.',
      shows: '60',
      again: { swap: [['size = 3', 'size = 2']], shows: '30' },
    }),
    fnTask('hard', 'Turn it around', {
      prompt: 'Write a function `reverse` that turns an array around. Use two pointers: one starts at the first value, the other at the last, and they walk towards each other.',
      write: reverse,
      main: c`int n[5] = {1, 2, 3, 4, 5};
reverse(n, 5);
for (int i = 0; i < 5; i++) {
    printf("%d ", n[i]);
}
printf("\n");`,
      hint: 'The last value is at `n + size - 1`. While `left < right`, swap `*left` and `*right`, then `left++` and `right--`.',
      shows: '5 4 3 2 1',
      tests: [leaves([1, 2, 3, 4], 'reverse(a, 4)', [4, 3, 2, 1]), leaves([7], 'reverse(a, 1)', [7])],
    }),
    fnTask('hard', 'Until the end sign', {
      prompt: 'Some arrays have an end sign, like a text does. Write a function `list_length` for arrays that end with -1. It returns how many values come before it. Use a pointer that walks, and work out the answer from two pointers.',
      write: c`int list_length(const int *n) {
    const int *p = n;
    while (*p != -1) {
        p++;
    }
    return p - n;
}`,
      main: c`int n[] = {6, 2, 8, 0, -1};
printf("%d\n", list_length(n));`,
      hint: 'Walk while `*p != -1`. Then `p - n` is the number of places.',
      shows: '4',
      calls: [['list_length([-1])', 0], ['list_length([5, -1, 6, -1])', 1]],
      tests: [['Subtracts two pointers', matches('return\\s*\\(?(?:\\(int\\))?\\s*\\(?\\w+\\s*-\\s*\\w+|=\\s*(?:\\(int\\))?\\s*\\(?\\w+\\s*-\\s*\\w+')]],
    }),
    fnTask('expert', 'Move the zeros', {
      prompt: 'Write a function `zeros_last` that moves all zeros of an array to the end. The other values keep their order: 0 5 0 3 becomes 5 3 0 0. Use two pointers: one reads every value, and one shows where the next value goes.',
      write: c`void zeros_last(int *n, int size) {
    int *to = n;
    for (int *from = n; from < n + size; from++) {
        if (*from != 0) {
            *to = *from;
            to++;
        }
    }
    while (to < n + size) {
        *to = 0;
        to++;
    }
}`,
      main: c`int n[6] = {0, 5, 0, 3, 0, 9};
zeros_last(n, 6);
for (int i = 0; i < 6; i++) {
    printf("%d ", n[i]);
}
printf("\n");`,
      hint: 'When `*from` isn\'t 0, copy it to `*to` and move `to` on. When the reading is done, fill the rest with zeros, from `to` to the end.',
      shows: '5 3 9 0 0 0',
      tests: [leaves([1, 2, 3], 'zeros_last(a, 3)', [1, 2, 3]), leaves([0, 0], 'zeros_last(a, 2)', [0, 0]), leaves([0, 1], 'zeros_last(a, 2)', [1, 0])],
    }),
    fnTask('expert', 'Merge two lists', {
      prompt: 'Two arrays are each sorted from small to large. Write a function `merge` that puts all their values into a third one, sorted as well. Use one pointer for each array.',
      write: c`void merge(const int *a, int a_size, const int *b, int b_size, int *to) {
    const int *a_end = a + a_size;
    const int *b_end = b + b_size;
    while (a < a_end || b < b_end) {
        if (b == b_end || (a < a_end && *a <= *b)) {
            *to = *a;
            a++;
        } else {
            *to = *b;
            b++;
        }
        to++;
    }
}`,
      main: c`int a[3] = {2, 5, 9};
int b[4] = {1, 5, 6, 12};
int all[7] = {0};
merge(a, 3, b, 4, all);
for (int i = 0; i < 7; i++) {
    printf("%d ", all[i]);
}
printf("\n");`,
      hint: 'In each round, take the smaller of `*a` and `*b`, and move that pointer on. If one list is finished, take from the other. Check that **before** you look at its value.',
      shows: '1 2 5 5 6 9 12',
      tests: [
        leaves([0, 0, 0], 'merge((int[]){1, 2, 3}, 3, (int[]){0}, 0, a)', [1, 2, 3]),
        leaves([0, 0, 0], 'merge((int[]){9}, 1, (int[]){4, 5}, 2, a)', [4, 5, 9]),
      ],
    }),
  ],
  questions: [
    mc('What does `p++` do, when `p` points into an array?', ['It moves p to the next value', 'It adds 1 to the value', 'It adds 1 to all values', 'It makes the array longer'], 0,
      'For the value, write `(*p)++`.', gives('20 10', c`int n[2] = {10, 20};
int *p = n;
p++;
printf("%d %d\n", *p, n[0]);`)),
    mc('`int n[5];` Which address is just behind the last value?', ['n + 5', 'n + 4', 'n + 6', 'n - 1'], 0,
      'The last value itself is at `n + 4`.'),
    mc('What may you do with that address?', ['Compare with it', 'Read the value there', 'Write a value there', 'Nothing at all'], 0,
      'A loop uses it to know when to stop.', fails('pointer', c`int n[5] = {0};
int *p = n + 5;
printf("%d\n", *p);`)),
    mc('What does this show?\n\n```\nint n[5] = {1, 2, 3, 4, 5};\nfor (int *p = n; p < n + 5; p += 2) {\n    printf("%d ", *p);\n}\n```', ['1 3 5', '1 2 3', '2 4', '1 3'], 0,
      'Two places at a time.', gives('1 3 5', c`int n[5] = {1, 2, 3, 4, 5};
for (int *p = n; p < n + 5; p += 2) {
    printf("%d ", *p);
}`)),
    mc('What does `int x = *p++;` do?', ['It takes the value, then moves p on', 'It adds 1 to the value', 'It moves p on, then takes the value', 'It is an error'], 0,
      'Two steps in one line.', gives('5 6', c`int n[2] = {5, 6};
int *p = n;
int x = *p++;
printf("%d %d\n", x, *p);`)),
    mc('To turn an array around, when do the two pointers stop?', ['When they meet', 'At the end of the array', 'After one round', 'When a value is 0'], 0,
      'If they went on, everything would be swapped back.'),
    mc('When is `p < q` true, if both point into the same array?', ['When p is nearer to the start', 'When the value of p is smaller', 'When p was made first', 'Always'], 0,
      'It compares places, not values.', gives('1', c`int n[2] = {9, 1};
int *p = &n[0], *q = &n[1];
printf("%d\n", p < q);`)),
    mc('Which way through an array is the best one?', ['The one that is easier to read', 'Always a pointer', 'Always n[i]', 'Always two pointers'], 0,
      'If you need the index, use `n[i]`.'),
    qShort('`int n[4] = {2, 4, 6, 8}; int *p = n; p += 3; p--;` What is `*p`?', '6', 'Three places on, and one back.', gives('6', c`int n[4] = {2, 4, 6, 8};
int *p = n;
p += 3;
p--;
printf("%d\n", *p);`)),
  ],
})
