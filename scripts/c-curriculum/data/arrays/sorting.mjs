// Arrays: Sorting. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnGives, fnProgram, fnTask, leaves, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const show = c`void show(const int n[], int size) {
    for (int i = 0; i < size; i++) {
        printf("%d ", n[i]);
    }
    printf("\n");
}`
const swap = c`void swap(int n[], int i, int j) {
    int kept = n[i];
    n[i] = n[j];
    n[j] = kept;
}`
const selection = c`void sort(int n[], int size) {
    for (int start = 0; start < size - 1; start++) {
        int smallest = start;
        for (int i = start + 1; i < size; i++) {
            if (n[i] < n[smallest]) {
                smallest = i;
            }
        }
        swap(n, start, smallest);
    }
}`
const kit = `${show}\n\n${swap}`
const twoLoops = ['Sorts with loops of its own', matches('\\b(?:for|while)\\s*\\([\\s\\S]*\\b(?:for|while)\\s*\\([\\s\\S]*\\b(?:for|while)\\s*\\(')]

export default makeTopic({
  id: 'sorting',
  title: 'Sorting',
  paragraphs: [
    'Putting values in order is one of the oldest problems in computing. There are dozens of ways. We look at two that are easy to understand.',
    '**Selection sort** works the way you might sort cards on a table. Find the smallest and put it first. Then find the smallest of the rest and put it second. And so on.',
    fnExample(`${swap}\n\n${selection}`, c`int n[5] = {29, 10, 14, 37, 13};
sort(n, 5);
for (int i = 0; i < 5; i++) {
    printf("%d ", n[i]);
}
printf("\n");`),
    'Everything before `start` is already in order. The inner loop looks for the smallest in the rest, and `swap` puts it in its place. For the last value nothing is left to do, so `start` stops at `size - 1`.',
    '**Bubble sort** only compares neighbours. When two stand the wrong way round, it swaps them. After one round, the largest has moved to the end, like a bubble rising in water. Repeat until a round has no swaps.',
    'To sort from large to small, turn the comparison round: `>` in place of `<`. That is all.',
    'Both compare nearly every value with every other. For 1000 values that is about half a million comparisons, which takes no time. For a million values you need a cleverer way. C has one ready, `qsort`; you can use it once you know pointers.',
  ],
  sandboxCode: fnProgram(`${kit}\n\n${selection}`, c`int n[8] = {29, 10, 14, 37, 13, 5, 20, 1};
show(n, 8);
sort(n, 8);
show(n, 8);`),
  sandboxSnippets: [
    snippet('See it work', fnProgram(`${kit}\n\n${selection.replace('swap(n, start, smallest);', 'swap(n, start, smallest);\n        show(n, size);')}`, c`int n[5] = {29, 10, 14, 37, 13};
sort(n, 5);`)),
    snippet('Bubble sort', fnProgram(`${kit}\n\n${c`void bubble_sort(int n[], int size) {
    int swapped = 1;
    while (swapped) {
        swapped = 0;
        for (int i = 1; i < size; i++) {
            if (n[i - 1] > n[i]) {
                swap(n, i - 1, i);
                swapped = 1;
            }
        }
        show(n, size);
    }
}`}`, c`int n[5] = {29, 10, 14, 37, 13};
bubble_sort(n, 5);`)),
    snippet('The middle value', fnProgram(`${swap}\n\n${selection}`, c`int ages[5] = {41, 8, 73, 12, 30};
sort(ages, 5);
printf("The middle one is %d\n", ages[5 / 2]);`)),
    snippet('Large to small', fnProgram(`${kit}\n\n${selection.replace('n[i] < n[smallest]', 'n[i] > n[smallest]').replaceAll('smallest', 'largest')}`, c`int n[5] = {29, 10, 14, 37, 13};
sort(n, 5);
show(n, 5);`)),
  ],
  readMore: CPPREF('algorithm/qsort', 'cppreference: qsort'),
  challenges: [
    fnTask('easy', 'Two in order', {
      prompt: 'Write a function `order` that takes an array and an index `i`. If `n[i]` is larger than its neighbour `n[i + 1]`, it swaps the two.',
      above: kit,
      write: c`void order(int n[], int i) {
    if (n[i] > n[i + 1]) {
        swap(n, i, i + 1);
    }
}`,
      main: c`int n[3] = {8, 3, 5};
order(n, 0);
order(n, 1);
show(n, 3);`,
      hint: 'Compare the two, and call `swap(n, i, i + 1);`.',
      shows: '3 5 8',
      tests: [leaves([1, 2, 3], 'order(a, 0)', [1, 2, 3]), leaves([1, 9, 3], 'order(a, 1)', [1, 3, 9])],
    }),
    fnTask('easy', 'The smallest of the rest', {
      prompt: 'Write a function `smallest_from` that takes an array, its size and a start index. It returns the **index** of the smallest value from there on.',
      write: c`int smallest_from(const int n[], int size, int start) {
    int smallest = start;
    for (int i = start + 1; i < size; i++) {
        if (n[i] < n[smallest]) {
            smallest = i;
        }
    }
    return smallest;
}`,
      main: c`int n[5] = {2, 9, 7, 4, 8};
printf("%d\n", smallest_from(n, 5, 1));`,
      hint: 'Begin with `smallest = start`, and look at the values after it.',
      shows: '3',
      calls: [['smallest_from([5, 4, 3], 3, 0)', 2], ['smallest_from([1, 6, 9], 3, 1)', 1], ['smallest_from([1, 6, 9], 3, 2)', 2]],
    }),
    fnTask('easy', 'From large to small', {
      prompt: 'This sorts from small to large. Change it, so it sorts from large to small.',
      starter: fnProgram(`${kit}\n\n${selection}`, c`int n[4] = {3, 12, 7, 5};
sort(n, 4);
show(n, 4);`),
      answer: fnProgram(`${kit}\n\n${selection.replace('n[i] < n[smallest]', 'n[i] > n[smallest]')}`, c`int n[4] = {3, 12, 7, 5};
sort(n, 4);
show(n, 4);`),
      hint: 'One sign is enough: `n[i] > n[smallest]`. (A better name for the variable is then `largest`.)',
      shows: '12 7 5 3',
      tests: [leaves([1, 2, 2, 9, 0], 'sort(a, 5)', [9, 2, 2, 1, 0])],
    }),
    fnTask('medium', 'Selection sort', {
      prompt: 'Write `sort` with the ready functions: for each `start`, swap that place with the smallest value from there on.',
      above: `${kit}

${c`int smallest_from(const int n[], int size, int start) {
    int smallest = start;
    for (int i = start + 1; i < size; i++) {
        if (n[i] < n[smallest]) {
            smallest = i;
        }
    }
    return smallest;
}`}`,
      write: c`void sort(int n[], int size) {
    for (int start = 0; start < size - 1; start++) {
        swap(n, start, smallest_from(n, size, start));
    }
}`,
      main: c`int n[6] = {30, 5, 22, 9, 41, 3};
sort(n, 6);
show(n, 6);`,
      hint: 'One loop with one line: `swap(n, start, smallest_from(n, size, start));`',
      shows: '3 5 9 22 30 41',
      tests: [leaves([2, 1], 'sort(a, 2)', [1, 2]), leaves([4, 4, 1, -3], 'sort(a, 4)', [-3, 1, 4, 4]), leaves([6], 'sort(a, 1)', [6])],
    }),
    fnTask('medium', 'One round of bubbles', {
      prompt: 'Write a function `bubble_round` that goes through the array once, from left to right, and swaps neighbours that stand the wrong way round. It returns how many swaps it made.',
      above: kit,
      write: c`int bubble_round(int n[], int size) {
    int swaps = 0;
    for (int i = 1; i < size; i++) {
        if (n[i - 1] > n[i]) {
            swap(n, i - 1, i);
            swaps++;
        }
    }
    return swaps;
}`,
      main: c`int n[5] = {7, 9, 2, 8, 1};
printf("%d swaps\n", bubble_round(n, 5));
show(n, 5);`,
      hint: 'Start at index 1 and compare `n[i - 1]` with `n[i]`.',
      shows: '3 swaps\n7 2 8 1 9',
      calls: [['bubble_round([1, 2, 3], 3)', 0], ['bubble_round([3, 2, 1], 3)', 2]],
      tests: [leaves([3, 2, 1], 'bubble_round(a, 3)', [2, 1, 3])],
    }),
    fnTask('medium', 'The middle value', {
      prompt: 'The **median** is the middle value after sorting. With an even number of values it is the average of the two in the middle. Write a function `median` that sorts the array with the ready `sort` and returns the median.',
      above: `${swap}\n\n${selection}`,
      write: c`double median(int n[], int size) {
    sort(n, size);
    if (size % 2 == 1) {
        return n[size / 2];
    }
    return (n[size / 2 - 1] + n[size / 2]) / 2.0;
}`,
      main: c`int prices[5] = {250, 90, 1200, 180, 210};
printf("%.1f\n", median(prices, 5));`,
      hint: 'After sorting, the middle is at `size / 2`. For an even size, also take the one before it, and divide by 2.0.',
      shows: '210.0',
      calls: [['median([4, 1, 3, 2], 4)', 2.5], ['median([9], 1)', 9], ['median([8, 2], 2)', 5]],
    }),
    fnTask('hard', 'Bubble sort', {
      prompt: 'Write `bubble_sort`: go through the array and swap neighbours that stand the wrong way round. Repeat until a round has no swaps.',
      above: kit,
      write: c`void bubble_sort(int n[], int size) {
    int swapped = 1;
    while (swapped) {
        swapped = 0;
        for (int i = 1; i < size; i++) {
            if (n[i - 1] > n[i]) {
                swap(n, i - 1, i);
                swapped = 1;
            }
        }
    }
}`,
      main: c`int n[6] = {30, 5, 22, 9, 41, 3};
bubble_sort(n, 6);
show(n, 6);`,
      hint: 'Use a flag `swapped`. Set it to 0 at the start of each round, and to 1 at each swap. Repeat `while (swapped)`.',
      shows: '3 5 9 22 30 41',
      tests: [leaves([5, 4, 3, 2, 1], 'bubble_sort(a, 5)', [1, 2, 3, 4, 5]), leaves([2, 2, 1], 'bubble_sort(a, 3)', [1, 2, 2]), leaves([6], 'bubble_sort(a, 1)', [6]), twoLoops],
    }),
    fnTask('hard', 'Names go along', {
      prompt: '`names` and `points` belong together. Write a function `rank` that takes both and their size, and sorts them by points, from high to low. Each name must stay with its points.',
      write: c`void rank(char names[], int points[], int size) {
    for (int start = 0; start < size - 1; start++) {
        int best = start;
        for (int i = start + 1; i < size; i++) {
            if (points[i] > points[best]) {
                best = i;
            }
        }
        int kept_points = points[start];
        points[start] = points[best];
        points[best] = kept_points;
        char kept_name = names[start];
        names[start] = names[best];
        names[best] = kept_name;
    }
}`,
      main: c`char names[4] = {'A', 'B', 'C', 'D'};
int points[4] = {12, 40, 8, 25};
rank(names, points, 4);
for (int i = 0; i < 4; i++) {
    printf("%c %d\n", names[i], points[i]);
}`,
      hint: 'Compare the points only. But whenever you swap two points, swap the two names with the same indexes as well.',
      shows: 'B 40\nD 25\nA 12\nC 8',
      again: { swap: [['{12, 40, 8, 25}', '{1, 2, 3, 4}']], shows: 'D 4\nC 3\nB 2\nA 1' },
    }),
    fnTask('expert', 'Insertion sort', {
      prompt: 'A third way, the one most people use for cards in their hand. Take the values one by one, from index 1. Move the larger ones before it one place to the right, and put it in the gap. Write it as `insertion_sort`, without `swap`.',
      above: show,
      write: c`void insertion_sort(int n[], int size) {
    for (int next = 1; next < size; next++) {
        int value = n[next];
        int i = next;
        while (i > 0 && n[i - 1] > value) {
            n[i] = n[i - 1];
            i--;
        }
        n[i] = value;
    }
}`,
      main: c`int n[6] = {30, 5, 22, 9, 41, 3};
insertion_sort(n, 6);
show(n, 6);`,
      hint: 'Keep `n[next]` in a variable. Then: `while (i > 0 && n[i - 1] > value)`, move one to the right and go one to the left.',
      shows: '3 5 9 22 30 41',
      tests: [leaves([5, 4, 3, 2, 1], 'insertion_sort(a, 5)', [1, 2, 3, 4, 5]), leaves([1, 2, 3], 'insertion_sort(a, 3)', [1, 2, 3]), leaves([2, -1, 2, 0], 'insertion_sort(a, 4)', [-1, 0, 2, 2]), twoLoops],
    }),
    fnTask('expert', 'Even before odd', {
      prompt: 'Write a function `sort_even_first`: all even numbers come first, then all odd ones, and both groups go from small to large. A function `before` that decides which of two values comes first will help.',
      headers: ['stdbool.h'],
      above: kit,
      write: c`bool before(int a, int b) {
    bool a_even = a % 2 == 0;
    bool b_even = b % 2 == 0;
    if (a_even != b_even) {
        return a_even;
    }
    return a < b;
}

void sort_even_first(int n[], int size) {
    for (int start = 0; start < size - 1; start++) {
        int first = start;
        for (int i = start + 1; i < size; i++) {
            if (before(n[i], n[first])) {
                first = i;
            }
        }
        swap(n, start, first);
    }
}`,
      main: c`int n[7] = {5, 2, 9, 4, 1, 8, 6};
sort_even_first(n, 7);
show(n, 7);`,
      hint: 'If one is even and the other odd, the even one comes first. Otherwise the smaller one. Use that in place of `<` in selection sort.',
      shows: '2 4 6 8 1 5 9',
      tests: [leaves([3, 1], 'sort_even_first(a, 2)', [1, 3]), leaves([7, 10, 0, -3, -2], 'sort_even_first(a, 5)', [-2, 0, 10, -3, 7])],
    }),
  ],
  questions: [
    mc('What does selection sort do in its first round?', ['It puts the smallest value first', 'It swaps all neighbours', 'It splits the array', 'It counts the values'], 0,
      'In the second round it puts the smallest of the rest second.'),
    mc('What is certain after one round of bubble sort (small to large)?', ['The largest value is at the end', 'The smallest is first', 'All is sorted', 'Nothing'], 0,
      'It is carried along until nothing larger comes.', fnGives('9', c`void round_once(int n[], int size) {
    for (int i = 1; i < size; i++) {
        if (n[i - 1] > n[i]) {
            int kept = n[i];
            n[i] = n[i - 1];
            n[i - 1] = kept;
        }
    }
}`, c`int n[4] = {9, 1, 5, 3};
round_once(n, 4);
printf("%d\n", n[3]);`)),
    mc('When can bubble sort stop?', ['After a round without swaps', 'After the first round', 'When the first value is the smallest', 'After 10 rounds'], 0,
      'Then all neighbours are the right way round, so everything is in order.'),
    mc('How do you sort from large to small instead?', ['Turn the comparison round', 'Start at the end', 'Sort twice', 'Use another type'], 0,
      '`>` in place of `<`.'),
    mc('The values 8, 3, 5 are sorted with selection sort. What is there after the first swap?', ['3 8 5', '3 5 8', '8 5 3', '5 3 8'], 0,
      'The smallest, 3, changes places with the first, 8.'),
    mc('Why does `sort` not need to return the array?', ['It works on the caller\'s own array', 'It prints it', 'The array is const', 'It makes a new one'], 0,
      'Arrays aren\'t copied when you pass them.'),
    mc('Which question is easy to answer once an array is sorted?', ['What is the smallest value?', 'What was the first value?', 'What is the total?', 'How many values are there?'], 0,
      'It is at index 0. The original order is lost.'),
    mc('Two arrays belong together and you sort one of them. What must you do?', ['Make the same swaps in the other', 'Sort the other as well', 'Nothing', 'Copy it'], 0,
      'If you sort the other by itself, the pairs get mixed up.'),
    qShort('What is the median of 7, 1 and 4?', '4', 'Sorted: 1, 4, 7. The middle one is 4.'),
  ],
})
