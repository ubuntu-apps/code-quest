// Pointers: NULL, pointing at nothing. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, after, c, example, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, inMain, fails, makeTopic, matches, mc, qShort, program, snippet } from '../_builders.mjs'

const find = c`int *find(int n[], int size, int wanted) {
    for (int i = 0; i < size; i++) {
        if (n[i] == wanted) {
            return &n[i];
        }
    }
    return NULL;
}`
const isTrue = (label, expr) => [label, JSON.stringify({ expr })]

export default makeTopic({
  id: 'null_pointers',
  title: 'NULL: pointing at nothing',
  paragraphs: [
    'Sometimes a pointer has nothing to point at. For that there is a special value, `NULL`:',
    example(c`int *best = NULL;
if (best == NULL) {
    printf("No winner yet\n");
}`),
    'You may compare a pointer with `NULL`, but you must never go there with `*`. There is no house at that address. The program is stopped, and CodeQuest shows "Bad pointer".',
    'Functions use `NULL` to say "I found nothing". This one returns a **pointer to the place** in the array:',
    fnExample(find, c`int n[4] = {5, 8, 12, 8};
int *place = find(n, 4, 12);
if (place != NULL) {
    printf("Found %d\n", *place);
    *place = 100;
}
printf("%d\n", n[2]);`),
    'That is more than a copy of the value: through the pointer, the caller can also change it. Returning this address is fine, because the array belongs to the caller and stays where it is.',
    'So always check before you use a pointer that could be `NULL`. In a condition, `NULL` counts as false. Many people therefore write only `if (place)`.',
    'With `&&`, the order matters: `if (p != NULL && *p > 10)` is safe. If the left side is false, C doesn\'t look at the right side any more.',
  ],
  sandboxCode: fnProgram(find, c`int n[5] = {3, 9, 4, 7, 1};
int *place = find(n, 5, 4);
if (place != NULL) {
    *place = 40;
}
for (int i = 0; i < 5; i++) {
    printf("%d ", n[i]);
}
printf("\n");
printf("%s\n", find(n, 5, 6) == NULL ? "There is no 6" : "There is a 6");`),
  sandboxSnippets: [
    snippet('Going nowhere', program(c`// Shows an error: there is nothing at NULL.
int *p = NULL;
printf("%d\n", *p);`)),
    snippet('Change them all', fnProgram(find, c`int n[6] = {0, 5, 0, 7, 0, 9};
int *zero = find(n, 6, 0);
while (zero != NULL) {
    *zero = -1;
    zero = find(n, 6, 0);
}
printf("%d %d %d\n", n[0], n[2], n[4]);`)),
    snippet('Only if you want it', fnProgram(c`void divide(int a, int b, int *result, int *rest) {
    *result = a / b;
    if (rest != NULL) {
        *rest = a % b;
    }
}`, c`int result = 0, rest = 0;
divide(17, 5, &result, &rest);
printf("%d %d\n", result, rest);
divide(17, 5, &result, NULL);
printf("%d\n", result);`)),
    snippet('Safe order', program(c`int *p = NULL;
if (p != NULL && *p > 10) {
    printf("large\n");
} else {
    printf("small, or nothing at all\n");
}`)),
  ],
  readMore: CPPREF('types/NULL', 'cppreference: NULL'),
  challenges: [
    inMain('easy', 'Something or nothing', {
      prompt: 'Show the value that `p` points at. If it points at nothing, show `Nothing`.',
      given: c`int number = 8;
int *p = NULL;`,
      add: c`if (p == NULL) {
    printf("Nothing\n");
} else {
    printf("%d\n", *p);
}`,
      hint: 'First check `p == NULL`. Only in the `else` part may you write `*p`.',
      shows: 'Nothing',
      again: { swap: [['*p = NULL', '*p = &number']], shows: '8' },
    }),
    fnTask('easy', 'Check it first', {
      prompt: 'The program stops with "Bad pointer", because 50 isn\'t in the array. Check the pointer, and show `Not found` in that case.',
      starter: fnProgram(find, c`int n[4] = {10, 20, 30, 40};
int *place = find(n, 4, 50);
printf("Found %d\n", *place);`),
      answer: fnProgram(find, c`int n[4] = {10, 20, 30, 40};
int *place = find(n, 4, 50);
if (place == NULL) {
    printf("Not found\n");
} else {
    printf("Found %d\n", *place);
}`),
      hint: '`if (place == NULL)`, show `Not found`, and otherwise the value.',
      shows: 'Not found',
      again: { swap: [['n, 4, 50', 'n, 4, 30']], shows: 'Found 30' },
    }),
    fnTask('easy', 'Add if you can', {
      prompt: 'Write a function `add_to` that takes a pointer to an `int` and a number. It adds the number to the value. If the pointer is `NULL`, it does nothing.',
      write: c`void add_to(int *p, int number) {
    if (p != NULL) {
        *p += number;
    }
}`,
      main: c`int total = 40;
add_to(&total, 2);
add_to(NULL, 5);
printf("%d\n", total);`,
      hint: 'Put the change inside `if (p != NULL)`.',
      shows: '42',
      tests: [after('int a = 1', 'add_to(&a, -1)', 'a == 0'), isTrue('add_to(NULL, 1) does no harm', '({ add_to(NULL, 1); 1; })')],
    }),
    fnTask('medium', 'Find the place', {
      prompt: 'Write the function `find`. It takes an array, its size and a wanted value, and returns a pointer to the first place with that value, or `NULL`. `main` then changes the value there.',
      write: find,
      main: c`int n[5] = {6, 2, 9, 2, 4};
int *place = find(n, 5, 2);
if (place != NULL) {
    *place = 0;
}
printf("%d %d %d %d %d\n", n[0], n[1], n[2], n[3], n[4]);`,
      hint: 'The return type is `int *`. The address of a place is `&n[i]`.',
      shows: '6 0 9 2 4',
      tests: [isTrue('It returns the address of the first match', '({ int n[] = {7, 5, 5}; find(n, 3, 5) == &n[1]; })'), isTrue('It returns NULL when there is none', '({ int n[] = {7, 5, 5}; find(n, 3, 6) == NULL; })')],
    }),
    fnTask('medium', 'The largest place', {
      prompt: 'Write a function `largest` that returns a pointer to the largest value of an array (the first, if there are several). When the size is 0, it returns `NULL`.',
      write: c`int *largest(int n[], int size) {
    if (size == 0) {
        return NULL;
    }
    int *best = &n[0];
    for (int i = 1; i < size; i++) {
        if (n[i] > *best) {
            best = &n[i];
        }
    }
    return best;
}`,
      main: c`int n[4] = {12, 45, 7, 45};
int *best = largest(n, 4);
if (best != NULL) {
    *best = 0;
}
printf("%d %d %d %d\n", n[0], n[1], n[2], n[3]);`,
      hint: 'Keep a pointer to the best place so far, and compare `n[i]` with `*best`.',
      shows: '12 0 7 45',
      tests: [isTrue('largest({3, 1}, 2) is the first place', '({ int n[] = {3, 1}; largest(n, 2) == &n[0]; })'), isTrue('largest works with negative values', '({ int n[] = {-3, -1}; largest(n, 2) == &n[1]; })'), isTrue('largest gives NULL for size 0', '({ int n[] = {3}; largest(n, 0) == NULL; })')],
    }),
    inMain('medium', 'The wrong order', {
      prompt: 'This condition goes to the address before it checks the pointer, so the program stops. Fix the condition.',
      starter: c`int age = 20;
int *p = NULL;
if (*p >= 18 && p != NULL) {
    printf("Adult\n");
} else {
    printf("Child or unknown\n");
}`,
      answer: c`int age = 20;
int *p = NULL;
if (p != NULL && *p >= 18) {
    printf("Adult\n");
} else {
    printf("Child or unknown\n");
}`,
      hint: 'C checks from left to right and stops at the first `false`. So the check for `NULL` comes first.',
      shows: 'Child or unknown',
      again: [{ swap: [['*p = NULL', '*p = &age']], shows: 'Adult' }, { swap: [['*p = NULL', '*p = &age'], ['age = 20', 'age = 5']], shows: 'Child or unknown' }],
    }),
    fnTask('hard', 'The better of two', {
      prompt: 'Write a function `better` that takes two pointers and returns the one that points at the larger value. If one of them is `NULL`, it returns the other. If both are, it returns `NULL`. With equal values, the first one counts.',
      write: c`int *better(int *a, int *b) {
    if (a == NULL) {
        return b;
    }
    if (b == NULL) {
        return a;
    }
    return *b > *a ? b : a;
}`,
      main: c`int x = 5, y = 9;
printf("%d\n", *better(&x, &y));
printf("%d\n", *better(&x, NULL));`,
      hint: 'If `a` is `NULL`, return `b`: that is right even when `b` is `NULL` as well.',
      shows: '9\n5',
      tests: [isTrue('better(NULL, &b) is &b', '({ int b = 1; better(NULL, &b) == &b; })'), isTrue('better(NULL, NULL) is NULL', 'better(NULL, NULL) == NULL'), isTrue('With equal values, it is the first', '({ int a = 1, b = 1; better(&a, &b) == &a; })')],
    }),
    fnTask('hard', 'Only what you ask for', {
      prompt: 'Write a function `statistics` that takes an array, its size and three pointers, for the sum, the smallest and the largest value. The caller may pass `NULL` for each result that they don\'t need. There is always at least one value.',
      write: c`void statistics(const int n[], int size, int *sum, int *low, int *high) {
    int total = 0, smallest = n[0], largest = n[0];
    for (int i = 0; i < size; i++) {
        total += n[i];
        if (n[i] < smallest) {
            smallest = n[i];
        }
        if (n[i] > largest) {
            largest = n[i];
        }
    }
    if (sum != NULL) {
        *sum = total;
    }
    if (low != NULL) {
        *low = smallest;
    }
    if (high != NULL) {
        *high = largest;
    }
}`,
      main: c`int n[4] = {4, 9, 1, 6};
int sum = 0, high = 0;
statistics(n, 4, &sum, NULL, &high);
printf("%d %d\n", sum, high);`,
      hint: 'Work everything out in variables of your own first. At the end, write each result only if its pointer isn\'t `NULL`.',
      shows: '20 9',
      tests: [after('int n[2] = {-1, -5}, s = 0, a = 0, b = 0', 'statistics(n, 2, &s, &a, &b)', 's == -6 && a == -5 && b == -1'), isTrue('It works with three times NULL', '({ int n[] = {1}; statistics(n, 1, NULL, NULL, NULL); 1; })')],
    }),
    fnTask('expert', 'The closest', {
      prompt: 'Write a function `closest` that returns a pointer to the value that lies closest to `wanted`. When two are equally close, the first one counts. When the size is 0, it returns `NULL`.',
      headers: ['stdlib.h'],
      write: c`int *closest(int n[], int size, int wanted) {
    int *best = NULL;
    for (int i = 0; i < size; i++) {
        if (best == NULL || abs(n[i] - wanted) < abs(*best - wanted)) {
            best = &n[i];
        }
    }
    return best;
}`,
      main: c`int n[5] = {10, 25, 31, 48, 60};
int *place = closest(n, 5, 40);
if (place != NULL) {
    printf("%d\n", *place);
}`,
      hint: 'Start with `best = NULL`. In the loop: `if (best == NULL || abs(n[i] - wanted) < abs(*best - wanted))`. With `||`, C doesn\'t look at the right side when the left side is true.',
      shows: '48',
      tests: [isTrue('closest({1, 3}, 2, 2) is the first place', '({ int n[] = {1, 3}; closest(n, 2, 2) == &n[0]; })'), isTrue('closest gives NULL for size 0', '({ int n[] = {1}; closest(n, 0, 2) == NULL; })'), isTrue('closest({9, 5, 7}, 3, 6) is the 5', '({ int n[] = {9, 5, 7}; closest(n, 3, 6) == &n[1]; })')],
    }),
    fnTask('expert', 'Lockers', {
      prompt: 'In an array of lockers, 0 is a free one, and any other number is the owner. Write `take`, which gives a person the first free locker and returns a pointer to it, or `NULL` if all are taken. Write `leave`, which makes all lockers of a person free and returns how many there were. The function `find` is ready.',
      above: find,
      write: c`int *take(int lockers[], int size, int person) {
    int *place = find(lockers, size, 0);
    if (place != NULL) {
        *place = person;
    }
    return place;
}

int leave(int lockers[], int size, int person) {
    int count = 0;
    int *place = find(lockers, size, person);
    while (place != NULL) {
        *place = 0;
        count++;
        place = find(lockers, size, person);
    }
    return count;
}`,
      main: c`int lockers[4] = {7, 0, 7, 0};
take(lockers, 4, 9);
take(lockers, 4, 3);
printf("%s\n", take(lockers, 4, 5) == NULL ? "Full" : "Taken");
printf("%d\n", leave(lockers, 4, 7));
printf("%d %d %d %d\n", lockers[0], lockers[1], lockers[2], lockers[3]);`,
      hint: 'A free locker is one with the value 0: `find(lockers, size, 0)`. For `leave`, repeat `find` until it gives `NULL`.',
      shows: 'Full\n2\n0 9 0 3',
      tests: [isTrue('take returns the address of the locker', '({ int n[] = {1, 0}; take(n, 2, 5) == &n[1] && n[1] == 5; })'), isTrue('leave gives 0 for a person without a locker', '({ int n[] = {1, 0}; leave(n, 2, 5) == 0; })')],
    }),
  ],
  questions: [
    mc('What does `NULL` mean for a pointer?', ['It points at nothing', 'It points at the value 0', 'It points at the first variable', 'It is an error'], 0,
      'You may compare it, but not use `*` on it.'),
    mc('What happens with `int *p = NULL; printf("%d\\n", *p);`?', ['The program is stopped', 'It shows 0', 'It shows NULL', 'It shows an address'], 0,
      'There is nothing at that address.', fails('pointer', c`int *p = NULL;
printf("%d\n", *p);`)),
    mc('Which condition is safe?', ['p != NULL && *p > 5', '*p > 5 && p != NULL', '*p != NULL', 'p > 5'], 0,
      'The check for `NULL` must come first.', gives('no', c`int *p = NULL;
printf("%s\n", p != NULL && *p > 5 ? "yes" : "no");`)),
    mc('`find` returns a pointer to a place in the array. What can you do with it that you can\'t do with a copy of the value?', ['Change the value in the array', 'Show the value', 'Compare the value', 'Nothing'], 0,
      '`*place = 100;` changes the array itself.'),
    mc('A search function returns `NULL`. What does that mean?', ['It found nothing', 'The value was 0', 'The array is full', 'It found several'], 0,
      'As -1 does for an index.', fnGives('1', find, c`int n[2] = {1, 2};
printf("%d\n", find(n, 2, 3) == NULL);`)),
    mc('What does `if (place)` check for a pointer?', ['That it isn\'t NULL', 'That the value isn\'t 0', 'That it is NULL', 'That it is an int'], 0,
      '`NULL` counts as false, and every other address as true.', gives('yes', c`int zero = 0;
int *place = &zero;
printf("%s\n", place ? "yes" : "no");`)),
    mc('Why may `find` return `&n[i]`, although a function must not return the address of its own variable?', ['The array belongs to the caller', 'i is an int', 'It is a copy', 'It may not'], 0,
      'It is still there after the function has ended.', fnFails('address of stack memory', c`int *bad(void) {
    int x = 1;
    return &x;
}`, 'printf("%d\\n", *bad());')),
    mc('A function has the comment "rest may be NULL". What must it do?', ['Check rest before writing to *rest', 'Always write to *rest', 'Return NULL', 'Set rest to 0'], 0,
      'Then the caller can leave that result out.'),
    qShort('Which word means that a pointer points at nothing?', 'NULL', 'In capitals.'),
  ],
})
