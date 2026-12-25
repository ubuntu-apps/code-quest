// Arrays: Moving, adding and removing. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, fnGives, fnProgram, fnTask, gives, leaves, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

const show = c`void show(const int n[], int size) {
    for (int i = 0; i < size; i++) {
        printf("%d ", n[i]);
    }
    printf("\n");
}`

export default makeTopic({
  id: 'changing_arrays',
  title: 'Moving, adding and removing',
  paragraphs: [
    'An array has no ready-made way to add or remove a value. You move the values yourself. First, how to **turn an array round**: swap the first with the last, the second with the last but one, and stop in the middle.',
    example(c`int n[5] = {1, 2, 3, 4, 5};
for (int i = 0; i < 5 / 2; i++) {
    int kept = n[i];
    n[i] = n[4 - i];
    n[4 - i] = kept;
}
printf("%d %d %d %d %d\n", n[0], n[1], n[2], n[3], n[4]);`),
    'If the loop went on to the end, everything would be swapped twice, and nothing would change.',
    '**Removing** a value: move all values after it one place to the left. There is then one value less, so `count` goes down.',
    example(c`int n[5] = {10, 20, 30, 40, 50};
int count = 5;
for (int i = 1; i < count - 1; i++) {
    n[i] = n[i + 1];
}
count--;
printf("%d values: %d %d %d %d\n", count, n[0], n[1], n[2], n[3]);`),
    '**Adding** a value in the middle: move everything from there one place to the right, to make room. Here the direction matters. Start at the **end**, or you copy the same value over and over. And there must be a free place at the end.',
    example(c`int n[6] = {10, 20, 30, 40, 50};
int count = 5;
for (int i = count; i > 2; i--) {
    n[i] = n[i - 1];
}
n[2] = 25;
count++;
printf("%d values: %d %d %d %d\n", count, n[1], n[2], n[3], n[5]);`),
    'Always ask yourself: does `n[i + 1]` or `n[i - 1]` still exist in the first and in the last round? A drawing of the array on paper helps a lot.',
  ],
  sandboxCode: fnProgram(`${show}

${c`void remove_at(int n[], int count, int index) {
    for (int i = index; i < count - 1; i++) {
        n[i] = n[i + 1];
    }
}`}`, c`int queue[5] = {11, 12, 13, 14, 15};
int count = 5;
show(queue, count);
remove_at(queue, count, 1);
count--;
show(queue, count);`),
  sandboxSnippets: [
    snippet('Add at the end', program(c`int n[10] = {5, 6, 7};
int count = 3;
n[count] = 8;
count++;
printf("%d values, the last is %d\n", count, n[count - 1]);`)),
    snippet('The wrong direction', program(c`// 2 is copied into every place
int n[5] = {1, 2, 3, 4};
for (int i = 2; i < 5; i++) {
    n[i] = n[i - 1];
}
for (int i = 0; i < 5; i++) {
    printf("%d ", n[i]);
}
printf("\n");`)),
    snippet('Everyone moves on', program(c`int n[4] = {1, 2, 3, 4};
int first = n[0];
for (int i = 0; i < 3; i++) {
    n[i] = n[i + 1];
}
n[3] = first;
for (int i = 0; i < 4; i++) {
    printf("%d ", n[i]);
}
printf("\n");`)),
    snippet('Shuffle', fnProgram(show, c`int cards[6] = {1, 2, 3, 4, 5, 6};
srand(time(NULL));
for (int i = 5; i > 0; i--) {
    int other = rand() % (i + 1);
    int kept = cards[i];
    cards[i] = cards[other];
    cards[other] = kept;
}
show(cards, 6);`, ['stdlib.h', 'time.h'])),
  ],
  readMore: CPPREF('language/array', 'cppreference: arrays'),
  challenges: [
    fnTask('easy', 'Swap two places', {
      prompt: 'Write a function `swap` that takes an array and two indexes, and swaps the values there.',
      above: show,
      write: c`void swap(int n[], int i, int j) {
    int kept = n[i];
    n[i] = n[j];
    n[j] = kept;
}`,
      main: c`int n[4] = {1, 2, 3, 4};
swap(n, 0, 3);
show(n, 4);`,
      hint: 'Keep `n[i]` in a variable, then copy `n[j]` to `n[i]`, and the kept value to `n[j]`.',
      shows: '4 2 3 1',
      tests: [leaves([5, 6, 7], 'swap(a, 1, 2)', [5, 7, 6]), leaves([5, 6], 'swap(a, 1, 1)', [5, 6])],
    }),
    fnTask('easy', 'Add at the end', {
      prompt: 'Write a function `append` that puts a value in the first free place. It takes the array, the number of values in use and the new value, and returns the new number of values.',
      above: show,
      write: c`int append(int n[], int count, int value) {
    n[count] = value;
    return count + 1;
}`,
      main: c`int n[10] = {4, 7};
int count = 2;
count = append(n, count, 9);
count = append(n, count, 1);
show(n, count);`,
      hint: 'The first free place is `n[count]`.',
      shows: '4 7 9 1',
      tests: [leaves([1, 0, 0], 'append(a, 1, 8)', [1, 8, 0])],
      calls: [['append([5, 0], 1, 6)', 2]],
    }),
    fnTask('easy', 'Turn round', {
      prompt: 'This function should turn the array round, but nothing changes: everything is swapped twice. Fix the loop.',
      starter: fnProgram(`${show}\n\n${c`void reverse(int n[], int size) {
    for (int i = 0; i < size; i++) {
        int kept = n[i];
        n[i] = n[size - 1 - i];
        n[size - 1 - i] = kept;
    }
}`}`, c`int n[4] = {1, 2, 3, 4};
reverse(n, 4);
show(n, 4);`),
      answer: fnProgram(`${show}\n\n${c`void reverse(int n[], int size) {
    for (int i = 0; i < size / 2; i++) {
        int kept = n[i];
        n[i] = n[size - 1 - i];
        n[size - 1 - i] = kept;
    }
}`}`, c`int n[4] = {1, 2, 3, 4};
reverse(n, 4);
show(n, 4);`),
      hint: 'Stop in the middle: `i < size / 2`.',
      shows: '4 3 2 1',
      tests: [leaves([1, 2, 3, 4, 5], 'reverse(a, 5)', [5, 4, 3, 2, 1]), leaves([7], 'reverse(a, 1)', [7])],
    }),
    fnTask('medium', 'Remove one', {
      prompt: 'Write a function `remove_at` that takes an array, the number of values and an index. It removes the value there by moving the ones after it to the left, and returns the new number of values.',
      above: show,
      write: c`int remove_at(int n[], int count, int index) {
    for (int i = index; i < count - 1; i++) {
        n[i] = n[i + 1];
    }
    return count - 1;
}`,
      main: c`int n[5] = {10, 20, 30, 40, 50};
int count = remove_at(n, 5, 1);
show(n, count);`,
      hint: 'Start at the index, and copy `n[i + 1]` to `n[i]` while `i < count - 1`.',
      shows: '10 30 40 50',
      calls: [['remove_at([1, 2, 3], 3, 2)', 2]],
      tests: [leaves([1, 2, 3], 'remove_at(a, 3, 0)', [2, 3]), leaves([1, 2, 3], 'remove_at(a, 3, 2)', [1, 2])],
    }),
    fnTask('medium', 'Put it in between', {
      prompt: 'Write a function `insert_at` that takes an array, the number of values, an index and a new value. It makes room there and puts the value in. There is always a free place at the end. Return the new number of values.',
      above: show,
      write: c`int insert_at(int n[], int count, int index, int value) {
    for (int i = count; i > index; i--) {
        n[i] = n[i - 1];
    }
    n[index] = value;
    return count + 1;
}`,
      main: c`int n[6] = {1, 2, 4, 5};
int count = insert_at(n, 4, 2, 3);
show(n, count);`,
      hint: 'Start at the end: `for (int i = count; i > index; i--)`, and copy `n[i - 1]` to `n[i]`.',
      shows: '1 2 3 4 5',
      calls: [['insert_at([1, 0], 1, 0, 5)', 2]],
      tests: [leaves([2, 3, 0], 'insert_at(a, 2, 0, 1)', [1, 2, 3]), leaves([2, 3, 0], 'insert_at(a, 2, 2, 4)', [2, 3, 4])],
    }),
    fnTask('medium', 'One place on', {
      prompt: 'Write a function `rotate` that moves every value one place to the right. The last one goes to the front: 1 2 3 4 becomes 4 1 2 3.',
      above: show,
      write: c`void rotate(int n[], int size) {
    int last = n[size - 1];
    for (int i = size - 1; i > 0; i--) {
        n[i] = n[i - 1];
    }
    n[0] = last;
}`,
      main: c`int n[4] = {1, 2, 3, 4};
rotate(n, 4);
show(n, 4);`,
      hint: 'Keep the last value first. Then move the others, starting at the end.',
      shows: '4 1 2 3',
      tests: [leaves([5, 6, 7], 'rotate(a, 3)', [7, 5, 6]), leaves([9], 'rotate(a, 1)', [9])],
    }),
    fnTask('hard', 'Remove them all', {
      prompt: 'Write a function `remove_all` that removes every value equal to `value` and returns how many are left. The others keep their order.',
      above: show,
      write: c`int remove_all(int n[], int count, int value) {
    int left = 0;
    for (int i = 0; i < count; i++) {
        if (n[i] != value) {
            n[left] = n[i];
            left++;
        }
    }
    return left;
}`,
      main: c`int n[7] = {3, 0, 0, 5, 0, 8, 0};
int count = remove_all(n, 7, 0);
show(n, count);`,
      hint: 'Copy the values you keep to the front. `left` is the next place to write to.',
      shows: '3 5 8',
      calls: [['remove_all([4, 4, 4], 3, 4)', 0], ['remove_all([1, 2, 3], 3, 9)', 3]],
      tests: [leaves([2, 2, 7, 2, 6], 'remove_all(a, 5, 2)', [7, 6])],
    }),
    fnTask('hard', 'In the right place', {
      prompt: 'The array is in order, from small to large. Write a function `insert_sorted` that puts a new value in the right place, so it stays in order, and returns the new number of values. There is a free place at the end.',
      above: show,
      write: c`int insert_sorted(int n[], int count, int value) {
    int i = count;
    while (i > 0 && n[i - 1] > value) {
        n[i] = n[i - 1];
        i--;
    }
    n[i] = value;
    return count + 1;
}`,
      main: c`int n[6] = {2, 5, 9, 14};
int count = insert_sorted(n, 4, 7);
show(n, count);`,
      hint: 'Start at the end. While the value before the free place is larger than the new one, move it to the right: `while (i > 0 && n[i - 1] > value)`.',
      shows: '2 5 7 9 14',
      calls: [['insert_sorted([1, 0], 1, 1)', 2]],
      tests: [leaves([4, 6, 0], 'insert_sorted(a, 2, 1)', [1, 4, 6]), leaves([4, 6, 0], 'insert_sorted(a, 2, 9)', [4, 6, 9]), leaves([0], 'insert_sorted(a, 0, 3)', [3])],
    }),
    fnTask('expert', 'Merge', {
      prompt: 'Two arrays are both in order. Write a function `merge` that puts all their values in a third one, in order as well. Its parameters are `a`, its size, `b`, its size, and `result`.',
      above: show,
      write: c`void merge(const int a[], int size_a, const int b[], int size_b, int result[]) {
    int i = 0, j = 0;
    while (i < size_a || j < size_b) {
        if (j == size_b || (i < size_a && a[i] <= b[j])) {
            result[i + j] = a[i];
            i++;
        } else {
            result[i + j] = b[j];
            j++;
        }
    }
}`,
      main: c`int left[3] = {1, 4, 9};
int right[4] = {2, 3, 10, 12};
int all[7];
merge(left, 3, right, 4, all);
show(all, 7);`,
      hint: 'Keep an index in both arrays. Take the smaller of the two values each time. When one array is used up, take from the other.',
      shows: '1 2 3 4 9 10 12',
      tests: [
        leaves([0, 0, 0], 'merge((int[]){5, 6}, 2, (int[]){1}, 1, a)', [1, 5, 6]),
        leaves([0, 0], 'merge((int[]){3, 3}, 2, (int[]){0}, 0, a)', [3, 3]),
        leaves([0, 0, 0], 'merge((int[]){1}, 1, (int[]){2, 3}, 2, a)', [1, 2, 3]),
      ],
    }),
    fnTask('expert', 'Shuffle', {
      prompt: 'Write a function `shuffle` that puts the values of an array in a random order. Go from the last index down to 1, and swap that place with a random one from 0 up to and including itself.',
      headers: ['stdlib.h'],
      write: c`void shuffle(int n[], int size) {
    for (int i = size - 1; i > 0; i--) {
        int other = rand() % (i + 1);
        int kept = n[i];
        n[i] = n[other];
        n[other] = kept;
    }
}`,
      main: c`int cards[52];
int total = 0, moved = 0;
for (int i = 0; i < 52; i++) {
    cards[i] = i;
}
shuffle(cards, 52);
for (int i = 0; i < 52; i++) {
    total += cards[i];
    moved += cards[i] != i;
}
printf("%d %s\n", total, moved > 30 ? "shuffled" : "hardly shuffled");`,
      hint: 'A random index from 0 to `i` is `rand() % (i + 1)`.',
      shows: '1326 shuffled',
      tests: [
        leaves([7], 'shuffle(a, 1)', [7]),
        ['Every value can come first, about as often', JSON.stringify({ expr: '({ int first[3] = {0}; for (int k = 0; k < 6000; k++) { int a[] = {0, 1, 2}; shuffle(a, 3); if (a[0] >= 0 && a[0] < 3) first[a[0]]++; } first[0] > 1800 && first[1] > 1800 && first[2] > 1800; })' })],
      ],
    }),
  ],
  questions: [
    mc('When you turn an array round, how far does the loop go?', ['To the middle', 'To the end', 'To the last but one', 'To index 1'], 0,
      'Further on, everything would be swapped back.'),
    mc('How do you remove the value at index 2?', ['Move the values after it one place to the left', 'Set it to 0', 'delete n[2];', 'Move the values before it'], 0,
      'And there is one value less from then on.'),
    mc('To make room in the middle, where do you start moving values?', ['At the end', 'At the start', 'At the new place', 'It doesn\'t matter'], 0,
      'Otherwise you overwrite values that you still need.'),
    mc('What does this leave in the array?\n\n```\nint n[4] = {1, 2, 3, 4};\nfor (int i = 0; i < 3; i++) {\n    n[i] = n[i + 1];\n}\n```', ['2 3 4 4', '1 1 2 3', '2 3 4 1', '1 2 3 4'], 0,
      'All move one place to the left. The last place keeps its value.', gives('2 3 4 4', c`int n[4] = {1, 2, 3, 4};
for (int i = 0; i < 3; i++) {
    n[i] = n[i + 1];
}
printf("%d %d %d %d\n", n[0], n[1], n[2], n[3]);`)),
    mc('What is wrong with `for (int i = 0; i < 4; i++) n[i] = n[i + 1];` for an array of 4?', ['The last round reads n[4]', 'It starts too early', 'It moves to the right', 'Nothing'], 0,
      'Stop at `i < 3`, so that `i + 1` still exists.', fails('index', c`int n[4] = {1, 2, 3, 4};
for (int i = 0; i < 4; i++) {
    n[i] = n[i + 1];
}`)),
    mc('How do you add a value at the end when `count` places are in use?', ['n[count] = value; count++;', 'n[count + 1] = value;', 'count++; n[count] = value;', 'n[] = value;'], 0,
      'The first free index is `count`.'),
    mc('What must be true before you add a value?', ['There is a free place', 'The array is sorted', 'count is even', 'The value is new'], 0,
      'An array can\'t grow.'),
    mc('Which variables do you need to swap two values?', ['A third one, to keep one of them', 'None', 'A second array', 'Two flags'], 0,
      'Otherwise one of the values is lost.'),
    qShort('An array of 7 values is turned round. How many swaps does that take?', '3', '7 / 2 is 3; the middle one stays.', fnGives('3', 'int swaps(int size) { return size / 2; }', c`printf("%d\n", swaps(7));`)),
  ],
})
