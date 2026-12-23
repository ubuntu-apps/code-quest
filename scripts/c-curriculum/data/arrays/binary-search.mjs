// Arrays: Fast searching. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const find = c`int find(const int n[], int size, int wanted) {
    int low = 0, high = size - 1;
    while (low <= high) {
        int middle = (low + high) / 2;
        if (n[middle] == wanted) {
            return middle;
        }
        if (n[middle] < wanted) {
            low = middle + 1;
        } else {
            high = middle - 1;
        }
    }
    return -1;
}`
const halves = ['Halves the part that is left', matches('/\\s*2|>>\\s*1')]

export default makeTopic({
  id: 'binary_search',
  title: 'Fast searching',
  paragraphs: [
    'Guess a number from 1 to 100, and I only say "higher" or "lower". You start with 50, of course. With every guess, half of the numbers drop out. After 7 guesses at most, you have it.',
    'You can search an array in the same way, if it is **sorted**. It is called **binary search**.',
    fnExample(find, c`int n[8] = {3, 8, 12, 19, 25, 31, 44, 60};
printf("%d\n", find(n, 8, 31));
printf("%d\n", find(n, 8, 20));`),
    '`low` and `high` are the first and last index where the value can still be. Look at the `middle`. Is the value there too small? Then the one you want can only be to the right: `low = middle + 1`. Too large? Then to the left: `high = middle - 1`.',
    'When `low` is larger than `high`, nothing is left, and the value isn\'t there.',
    'The `+ 1` and `- 1` are important. You have already looked at the middle. If you keep it in, the loop can go on forever.',
    'How much faster is it? For a million values, a normal search may need a million steps. Binary search needs at most 20, because you can halve a million only 20 times.',
    'But if you search only once, a normal loop is better: sorting first takes much longer than the search.',
  ],
  sandboxCode: fnProgram(find.replace('int middle = (low + high) / 2;', 'int middle = (low + high) / 2;\n        printf("look at %d to %d: middle is %d\\n", low, high, n[middle]);'), c`int n[8] = {3, 8, 12, 19, 25, 31, 44, 60};
printf("found at %d\n", find(n, 8, 31));`),
  sandboxSnippets: [
    snippet('How many steps?', fnProgram(c`int steps_for(int size) {
    int steps = 0;
    while (size > 0) {
        size /= 2;
        steps++;
    }
    return steps;
}`, c`printf("%d\n", steps_for(100));
printf("%d\n", steps_for(1000000));
printf("%d\n", steps_for(2000000000));`)),
    snippet('The computer guesses', fnProgram('// It finds any number from 1 to 100', c`int secret = 73;
int low = 1, high = 100;
while (low <= high) {
    int guess = (low + high) / 2;
    printf("Is it %d?\n", guess);
    if (guess == secret) {
        printf("Yes!\n");
        break;
    } else if (guess < secret) {
        low = guess + 1;
    } else {
        high = guess - 1;
    }
}`)),
    snippet('Not sorted', fnProgram(`// 5 is there, but it isn't found\n${find}`, c`int n[5] = {40, 5, 10, 2, 30};
printf("%d\n", find(n, 5, 5));`)),
    snippet('Square root by halving', fnProgram(c`double root(double n) {
    double low = 0, high = n < 1 ? 1 : n;
    for (int i = 0; i < 50; i++) {
        double middle = (low + high) / 2;
        if (middle * middle < n) {
            low = middle;
        } else {
            high = middle;
        }
    }
    return low;
}`, c`printf("%.6f\n", root(2));`)),
  ],
  readMore: CPPREF('algorithm/bsearch', 'cppreference: bsearch'),
  challenges: [
    fnTask('easy', 'The middle', {
      prompt: 'Write a function `middle` that takes a low and a high index and returns the index in the middle. With an even number of places, take the lower one.',
      write: c`int middle(int low, int high) {
    return (low + high) / 2;
}`,
      main: c`printf("%d\n", middle(0, 10));`,
      hint: 'Dividing whole numbers cuts off the decimals, which is just what you need.',
      shows: '5',
      calls: [['middle(0, 7)', 3], ['middle(4, 5)', 4], ['middle(6, 6)', 6]],
    }),
    fnTask('easy', 'Left, right or here', {
      prompt: 'Write a function `where_next` that compares the value in the middle with the wanted one. It returns `\'=\'` when they are equal, `\'R\'` when you must go on to the right (the middle is too small), and `\'L\'` for the left.',
      write: c`char where_next(int middle, int wanted) {
    if (middle == wanted) {
        return '=';
    }
    return middle < wanted ? 'R' : 'L';
}`,
      main: c`printf("%c\n", where_next(25, 31));`,
      hint: 'In a sorted array, larger values are on the right.',
      shows: 'R',
      calls: [['where_next(25, 10)', "'L'"], ['where_next(7, 7)', "'='"], ['where_next(-5, 0)', "'R'"]],
    }),
    fnTask('easy', 'Good to search?', {
      prompt: 'Binary search only works for a sorted array. Write a function `is_sorted` that returns whether no value is smaller than the one before it.',
      headers: ['stdbool.h'],
      write: c`bool is_sorted(const int n[], int size) {
    for (int i = 1; i < size; i++) {
        if (n[i] < n[i - 1]) {
            return false;
        }
    }
    return true;
}`,
      main: c`int n[4] = {4, 9, 7, 12};
printf("%s\n", is_sorted(n, 4) ? "Go ahead" : "Sort it first");`,
      hint: 'Return `false` as soon as `n[i] < n[i - 1]`.',
      shows: 'Sort it first',
      calls: [['is_sorted([1, 2, 2, 5], 4)', true], ['is_sorted([5, 6, 1], 3)', false], ['is_sorted([9], 1)', true], ['is_sorted([2, 1, 3], 3)', false]],
    }),
    fnTask('medium', 'How many guesses?', {
      prompt: 'Write a function `most_steps` that returns how many steps a binary search needs at most for `size` values: how often you can halve the number (in whole numbers) until it is 0.',
      write: c`int most_steps(int size) {
    int steps = 0;
    while (size > 0) {
        size /= 2;
        steps++;
    }
    return steps;
}`,
      main: c`printf("%d\n", most_steps(100));`,
      hint: 'Count the rounds of a loop that halves `size` while it is above 0.',
      shows: '7',
      calls: [['most_steps(1)', 1], ['most_steps(0)', 0], ['most_steps(1000000)', 20]],
    }),
    fnTask('medium', 'It never ends', {
      prompt: 'This binary search never stops for some values. Two lines keep the middle in the search. Fix them.',
      starter: fnProgram(find.replace('low = middle + 1', 'low = middle').replace('high = middle - 1', 'high = middle').replace('int low = 0', 'int rounds = 0;\n    int low = 0').replace('while (low <= high) {', 'while (low <= high && rounds++ < 100) {'), c`int n[4] = {10, 20, 30, 40};
printf("%d\n", find(n, 4, 40));`),
      answer: fnProgram(find.replace('int low = 0', 'int rounds = 0;\n    int low = 0').replace('while (low <= high) {', 'while (low <= high && rounds++ < 100) {'), c`int n[4] = {10, 20, 30, 40};
printf("%d\n", find(n, 4, 40));`),
      hint: 'You have already looked at the middle, so go on with `middle + 1` or `middle - 1`. (The `rounds` are only there to stop it after 100 rounds.)',
      shows: '3',
      calls: [['find([1, 2, 3], 3, 3)', 2], ['find([1, 2, 3], 3, 1)', 0], ['find([1, 2, 3], 3, 9)', -1]],
      tests: [['Doesn\'t keep the middle', matches('^(?![\\s\\S]*(?:low|high)\\s*=\\s*middle\\s*;)')]],
    }),
    fnTask('medium', 'Binary search', {
      prompt: 'Write the function `find` yourself. It takes a sorted array, its size and a wanted value, and returns the index, or -1 if the value isn\'t there.',
      write: find,
      main: c`int n[7] = {2, 5, 9, 14, 21, 30, 48};
printf("%d %d\n", find(n, 7, 30), find(n, 7, 10));`,
      hint: 'Repeat while `low <= high`. Compare `n[middle]` with `wanted`, and move `low` to `middle + 1` or `high` to `middle - 1`.',
      shows: '5 -1',
      calls: [['find([4], 1, 4)', 0], ['find([4], 1, 5)', -1], ['find([1, 3, 5, 7], 4, 7)', 3], ['find([1, 3, 5, 7], 4, 1)', 0], ['find([], 0, 3)', -1]],
      tests: [halves],
    }),
    fnTask('hard', 'Count the steps', {
      prompt: 'Write `steps_to_find`, which does a binary search and returns how many times it looked at a middle value before it found the wanted one or gave up.',
      write: c`int steps_to_find(const int n[], int size, int wanted) {
    int low = 0, high = size - 1, steps = 0;
    while (low <= high) {
        int middle = (low + high) / 2;
        steps++;
        if (n[middle] == wanted) {
            break;
        }
        if (n[middle] < wanted) {
            low = middle + 1;
        } else {
            high = middle - 1;
        }
    }
    return steps;
}`,
      main: c`int n[1000];
for (int i = 0; i < 1000; i++) {
    n[i] = i * 3;
}
printf("%d\n", steps_to_find(n, 1000, 2997));`,
      hint: 'Take your binary search, count one step in each round, and return the count at the end.',
      shows: '10',
      calls: [['steps_to_find([1, 2, 3], 3, 2)', 1], ['steps_to_find([1, 2, 3], 3, 3)', 2], ['steps_to_find([], 0, 5)', 0]],
      tests: [halves],
    }),
    fnTask('hard', 'Where does it belong?', {
      prompt: 'Write a function `place_for` that returns the index of the first value that is **not smaller** than `wanted`. That is where a new value belongs. If all are smaller, it returns `size`. Use halving.',
      write: c`int place_for(const int n[], int size, int wanted) {
    int low = 0, high = size;
    while (low < high) {
        int middle = (low + high) / 2;
        if (n[middle] < wanted) {
            low = middle + 1;
        } else {
            high = middle;
        }
    }
    return low;
}`,
      main: c`int n[5] = {10, 20, 30, 40, 50};
printf("%d\n", place_for(n, 5, 35));`,
      hint: 'Start with `high = size` and repeat while `low < high`. If the middle isn\'t too small, it could be the answer, so keep it: `high = middle`.',
      shows: '3',
      calls: [['place_for([10, 20, 30], 3, 20)', 1], ['place_for([10, 20, 30], 3, 5)', 0], ['place_for([10, 20, 30], 3, 99)', 3], ['place_for([5, 5, 5], 3, 5)', 0]],
      tests: [halves],
    }),
    fnTask('expert', 'How often is it there?', {
      prompt: 'In a sorted array, equal values stand next to each other. Write `count_of`, which returns how often a value is there. Use the ready function `place_for`, and no loop.',
      above: c`// The index of the first value that is not smaller than wanted
int place_for(const int n[], int size, int wanted) {
    int low = 0, high = size;
    while (low < high) {
        int middle = (low + high) / 2;
        if (n[middle] < wanted) {
            low = middle + 1;
        } else {
            high = middle;
        }
    }
    return low;
}`,
      write: c`int count_of(const int n[], int size, int wanted) {
    return place_for(n, size, wanted + 1) - place_for(n, size, wanted);
}`,
      main: c`int n[8] = {2, 4, 4, 4, 7, 7, 9, 12};
printf("%d\n", count_of(n, 8, 4));`,
      hint: 'Where does `wanted` begin, and where does the next whole number, `wanted + 1`, begin?',
      shows: '3',
      calls: [['count_of([1, 1, 1], 3, 1)', 3], ['count_of([1, 2, 5], 3, 4)', 0], ['count_of([1, 2, 5], 3, 5)', 1], ['count_of([], 0, 5)', 0]],
      tests: [['count_of has no loop', matches('count_of\\s*\\([^)]*\\)\\s*\\{(?:(?!\\b(?:for|while)\\b)[^}])*\\}')]],
    }),
    fnTask('expert', 'The mountain top', {
      prompt: 'The values first go up and then down, like 1 4 8 9 6 2. No two neighbours are equal. Write `top`, which returns the index of the highest value by halving, without looking at all the values.',
      write: c`int top(const int n[], int size) {
    int low = 0, high = size - 1;
    while (low < high) {
        int middle = (low + high) / 2;
        if (n[middle] < n[middle + 1]) {
            low = middle + 1;
        } else {
            high = middle;
        }
    }
    return low;
}`,
      main: c`int heights[6] = {1, 4, 8, 9, 6, 2};
printf("%d\n", top(heights, 6));`,
      hint: 'Compare the middle with its right neighbour. Still going up: the top is to the right. Going down: it is the middle, or to the left.',
      shows: '3',
      calls: [['top([1, 5, 3], 3)', 1], ['top([9, 4, 2, 1], 4)', 0], ['top([1, 2, 3, 4], 4)', 3], ['top([7], 1)', 0]],
      tests: [halves],
    }),
  ],
  questions: [
    mc('What must be true before you can use binary search?', ['The array is sorted', 'The array has an even size', 'All values are positive', 'All values are different'], 0,
      'Otherwise "too small, go right" makes no sense.'),
    mc('The middle value is smaller than the wanted one. Where do you go on?', ['To the right of the middle', 'To the left of the middle', 'At the start', 'Nowhere'], 0,
      'Larger values are on the right.'),
    mc('When is a value certainly not there?', ['When low is larger than high', 'When the first middle differs', 'When low is 0', 'After size steps'], 0,
      'Then no place is left where it could be.'),
    mc('Why `low = middle + 1` and not `low = middle`?', ['The middle has already been checked', 'It is faster to type', 'The index starts at 1', 'So low stays even'], 0,
      'With `low = middle`, the loop may never end.'),
    mc('How many steps does binary search need at most for a million values?', ['About 20', 'About 1000', 'Half a million', 'A million'], 0,
      'You can halve a million 20 times.', fnGives('20', c`int steps(int size) {
    int count = 0;
    while (size > 0) {
        size /= 2;
        count++;
    }
    return count;
}`, c`printf("%d\n", steps(1000000));`)),
    mc('You search 3, 8, 12, 19, 25 for 8. Which value do you look at first?', ['12', '3', '8', '25'], 0,
      'The middle of the indexes 0 to 4 is 2.'),
    mc('You search one small, unsorted array only once. What is best?', ['A normal loop', 'Sort, then binary search', 'Binary search', 'Two loops'], 0,
      'Sorting takes longer than looking at everything once.'),
    mc('`find` returns -1. What does that mean?', ['The value isn\'t there', 'It is at the last index', 'The array is empty', 'There was an error'], 0,
      '-1 is never a valid index.', fnGives('-1', find, c`int n[3] = {1, 5, 9};
printf("%d\n", find(n, 3, 4));`)),
    qShort('What is the middle index of `low = 4` and `high = 9`?', '6', '(4 + 9) / 2 is 6 in whole numbers.', fnGives('6', 'int middle(int a, int b) { return (a + b) / 2; }', c`printf("%d\n", middle(4, 9));`)),
  ],
})
