// Pointers side quest (easy): The treasure trail. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, isTrue, makeProject, mc, snippet } from '../_builders.mjs'

const B = ['stdbool.h']
const next = c`const int *next_place(const int *place) {
    return place + *place;
}`
const canJump = c`bool can_jump(const int *map, int size, const int *place) {
    int index = place - map + *place;
    return index >= 0 && index < size;
}`
const follow = c`const int *follow(const int *map, int size, const int *place) {
    for (int jumps = 0; jumps < size; jumps++) {
        if (*place == 0) {
            return place;
        }
        if (!can_jump(map, size, place)) {
            return NULL;
        }
        place = next_place(place);
    }
    return NULL;
}`

export default makeProject('easy', {
  id: 'proj_treasure_trail',
  title: 'The treasure trail',
  paragraphs: [
    'A treasure is hidden on a long beach. On each place lies a note with a number, which tells you how far to jump: `3` is three places to the right, `-2` two places to the left. Where the number is `0`, you dig, because there is the treasure.',
    '```text\nindex   0   1   2   3   4   5\nnote    3   4   0   2  -1  -3\n\nstart at 0 -> 3 -> 5 -> 2: treasure!\n```',
    'The beach is an array, and you are a pointer. At each place, `*place` is the number on the note, and the next place is `place + *place`.',
    'Not every beach is a good one. A note can send you into the sea, so outside the array, or you can go round and round forever. Your program will notice both.',
    'If you haven\'t found the treasure after as many jumps as there are places, you have been somewhere twice. So you are walking in a circle.',
  ],
  sandboxCode: fnProgram('// Change the notes, and see where you go', c`int beach[6] = {3, 4, 0, 2, -1, -3};
int *place = beach;
printf("The first note says %d\n", *place);
place = place + *place;
printf("The next note says %d\n", *place);
int index = place - beach;
printf("I am at index %d\n", index);`),
  sandboxSnippets: [
    snippet('Three jumps', fnProgram('// A pointer that jumps', c`int beach[6] = {3, 4, 0, 2, -1, -3};
int *place = beach;
for (int i = 0; i < 3; i++) {
    place += *place;
    printf("%d\n", (int)(place - beach));
}`)),
    snippet('Into the sea', fnProgram('// Look at the index first, and only then jump', c`int beach[3] = {5, 1, 0};
int *place = beach;
int index = place - beach + *place;
printf("The note leads to index %d\n", index);
if (index < 0 || index >= 3) {
    printf("Splash!\n");
}`)),
  ],
  challenges: [
    fnTask('easy', 'One jump', {
      prompt: 'Write a function `next_place` that takes a pointer to a place, and returns a pointer to the place where its note sends you. You can be sure that it is on the beach.',
      write: next,
      main: c`int beach[4] = {2, 0, -1, 1};
const int *place = next_place(beach);
printf("%d\n", *place);
place = next_place(place);
printf("%d\n", *place);`,
      hint: 'It is one line: `return place + *place;`',
      shows: '-1\n0',
      tests: [['It jumps to the left too', isTrue('({ int n[] = {0, 5, -2}; next_place(n + 2) == n; })')]],
    }),
    fnTask('easy', 'Find the treasure', {
      prompt: 'Write a function `find_treasure` that jumps from a place until it stands on a 0, and returns a pointer to it. On this beach, the trail always leads to the treasure.',
      above: next,
      write: c`const int *find_treasure(const int *place) {
    while (*place != 0) {
        place = next_place(place);
    }
    return place;
}`,
      main: c`int beach[6] = {3, 4, 0, 2, -1, -3};
const int *treasure = find_treasure(beach);
int index = treasure - beach;
printf("Treasure at %d\n", index);`,
      hint: 'While `*place != 0`, let `place` be the next place. You may change the parameter.',
      shows: 'Treasure at 2',
      tests: [['If you already stand on it, you stay', isTrue('({ int n[] = {1, 0}; find_treasure(n + 1) == n + 1; })')], ['It finds a treasure on the left', isTrue('({ int n[] = {0, -1, -1}; find_treasure(n + 2) == n; })')]],
    }),
    fnTask('medium', 'How many jumps?', {
      prompt: 'Write a function `count_jumps` that returns how many jumps it takes from a place to the treasure.',
      above: next,
      write: c`int count_jumps(const int *place) {
    int jumps = 0;
    while (*place != 0) {
        place = next_place(place);
        jumps++;
    }
    return jumps;
}`,
      main: c`int beach[6] = {3, 4, 0, 2, -1, -3};
printf("%d\n", count_jumps(beach));
printf("%d\n", count_jumps(beach + 5));`,
      hint: 'The same loop as before, with a counter.',
      shows: '3\n1',
      calls: [['count_jumps([0, 1])', 0], ['count_jumps([1, 1, 1, 0])', 3]],
    }),
    fnTask('medium', 'Into the sea?', {
      prompt: 'Write a function `can_jump`. It takes the beach, its size and a pointer to the place where you stand, and returns `true` if the next jump stays on the beach.',
      headers: B,
      write: canJump,
      main: c`int beach[4] = {1, 5, -3, 0};
for (int i = 0; i < 4; i++) {
    printf("%d", can_jump(beach, 4, beach + i));
}
printf("\n");`,
      hint: 'Work with the index: `int index = place - map + *place;`. It must be at least 0 and smaller than `size`.',
      shows: '1001',
      tests: [
        ['A jump to the last place is fine', isTrue('({ int n[] = {2, 0, 0}; can_jump(n, 3, n); })')],
        ['A jump right behind it isn\'t', isTrue('({ int n[] = {3, 0, 0}; !can_jump(n, 3, n); })')],
        ['A jump to the first place is fine', isTrue('({ int n[] = {0, 0, -2}; can_jump(n, 3, n + 2); })')],
      ],
    }),
    fnTask('hard', 'A safe trail', {
      prompt: 'Write a function `follow` that takes the beach, its size and the place to start from. It returns a pointer to the treasure, or `NULL` if the trail goes into the sea or in a circle. It is a circle when `size` jumps weren\'t enough.',
      headers: B,
      above: `${next}\n\n${canJump}`,
      write: follow,
      main: c`int good[4] = {2, 0, -1, 1};
int sea[3] = {1, 7, 0};
int circle[3] = {1, -1, 0};
printf("%s\n", follow(good, 4, good) != NULL ? "treasure" : "nothing");
printf("%s\n", follow(sea, 3, sea) != NULL ? "treasure" : "nothing");
printf("%s\n", follow(circle, 3, circle) != NULL ? "treasure" : "nothing");`,
      hint: 'Use a `for` loop with `size` rounds. In each: if the note is 0, return the place. If you can\'t jump, return `NULL`. Otherwise jump. After the loop, return `NULL`.',
      shows: 'treasure\nnothing\nnothing',
      tests: [
        ['It returns the right place', isTrue('({ int n[] = {3, 4, 0, 2, -1, -3}; follow(n, 6, n) == n + 2; })')],
        ['It finds a trail over every place', isTrue('({ int n[] = {1, 1, 1, 0}; follow(n, 4, n) == n + 3; })')],
      ],
    }),
    fnTask('expert', 'Show the way', {
      prompt: 'The input has the number of places (at most 50), and then the notes. Start at index 0 and show the index of every place you visit, each on its own line. At the end show `Treasure!`, `Into the sea` or `In a circle`. The functions are ready.',
      headers: B,
      above: `${next}\n\n${canJump}`,
      starter: fnProgram(`${next}\n\n${canJump}`, c`int beach[50] = {0};
int size = 0;
scanf("%d", &size);
for (int i = 0; i < size; i++) {
    scanf("%d", &beach[i]);
}
const int *place = beach;
// Follow the trail`, B),
      answer: fnProgram(`${next}\n\n${canJump}`, c`int beach[50] = {0};
int size = 0;
scanf("%d", &size);
for (int i = 0; i < size; i++) {
    scanf("%d", &beach[i]);
}
const int *place = beach;
int jumps = 0;
printf("0\n");
while (*place != 0 && jumps < size && can_jump(beach, size, place)) {
    place = next_place(place);
    jumps++;
    printf("%d\n", (int)(place - beach));
}
if (*place == 0) {
    printf("Treasure!\n");
} else if (jumps == size) {
    printf("In a circle\n");
} else {
    printf("Into the sea\n");
}`, B),
      hint: 'Show 0 first. Then jump while the note isn\'t 0, you have made fewer than `size` jumps, and the jump is possible. After the loop, find out why it ended.',
      input: '6\n3 4 0 2 -1 -3\n',
      shows: '0\n3\n5\n2\nTreasure!',
      again: [{ input: '3\n1 9 0\n', shows: '0\n1\nInto the sea' }, { input: '3\n1 -1 0\n', shows: '0\n1\n0\n1\nIn a circle' }],
    }),
  ],
  questions: [
    mc('`place` points at a note with the number -2. Where is `place + *place`?', ['Two places to the left', 'Two places to the right', 'At index -2', 'At the treasure'], 0,
      'You add the number on the note, and it is negative.', fnGives('7', next, c`int n[3] = {7, 8, -2};
printf("%d\n", *next_place(n + 2));`)),
    mc('How do you get the index from the pointer `place`?', ['place - beach', '*place', 'beach - place', 'place + beach'], 0,
      'The number of places from the start.'),
    mc('Why does `can_jump` work with an index first?', ['To check it before there is a wrong address', 'An index is faster', 'Pointers can\'t be negative', 'Because of const'], 0,
      'Only when the index is fine do you make the pointer.'),
    mc('Why is it a circle when `size` jumps weren\'t enough?', ['Then you were at some place twice', 'The array is too short', 'Every jump is too long', 'The notes are wrong'], 0,
      'There are only `size` different places, and from the same place you always go the same way.'),
    mc('What does `follow` return if there is no treasure to be found?', ['NULL', '-1', '0 as an int', 'The last place'], 0,
      'A pointer to nothing.'),
    mc('Why is it `const int *place` and not `int *place`?', ['The notes are only read', 'The pointer can\'t move', 'The beach is short', 'The number is always 0'], 0,
      'The pointer itself may still move.'),
  ],
})
