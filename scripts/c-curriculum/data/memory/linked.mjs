// Memory: Linked lists. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const M = ['stdlib.h']
const NODE = c`typedef struct Node {
    int value;
    struct Node *next;
} Node;`
const addFirst = c`Node *add_first(Node *first, int value) {
    Node *n = malloc(sizeof(Node));
    if (n == NULL) {
        return first;
    }
    n->value = value;
    n->next = first;
    return n;
}`
const freeList = c`void free_list(Node *first) {
    while (first != NULL) {
        Node *next = first->next;
        free(first);
        first = next;
    }
}`
const BASE = [NODE, addFirst, freeList].join('\n\n')
/** Runs `check` with \`l\` as a list with these values, then frees it. */
const withList = (values, check) => isTrue(`({ Node *l = NULL; ${[...values].reverse().map((v) => `l = add_first(l, ${v}); `).join('')}int ok = ${check}; free_list(l); ok; })`)

export default makeTopic({
  id: 'linked_lists',
  title: 'Linked lists',
  paragraphs: [
    'Think of a treasure hunt: each note tells you where the next one is. A **linked list** works like this. Each part, called a **node**, holds a value and the address of the next node:',
    '```text\n5 --> 8 --> 2 --> NULL\n```',
    'The `NULL` at the end says: no more notes. An empty list is just `NULL`.',
    fnExample(`${NODE}\n\n${addFirst}\n\n${freeList}`, c`Node *first = NULL;
first = add_first(first, 2);
first = add_first(first, 8);
first = add_first(first, 5);
for (Node *n = first; n != NULL; n = n->next) {
    printf("%d\n", n->value);
}
free_list(first);`, M),
    'Because a `Node` contains a pointer to another `Node`, the type needs a name right at the beginning: `struct Node`.',
    'To put a value at the front, no other value has to move: the new node points at the old first one, and becomes the first itself. In an array, all of them would have to move up. On the other hand, there is no index: to get to the tenth node, you go through the nine before it.',
    'Look closely at `free_list`. After `free(first)`, `first->next` can\'t be read any more. So the address of the next one must be saved **before**. That is the most famous trap of linked lists.',
  ],
  sandboxCode: fnProgram(BASE, c`Node *first = NULL;
for (int i = 1; i <= 5; i++) {
    first = add_first(first, i * 10);
}
int sum = 0;
for (Node *n = first; n != NULL; n = n->next) {
    printf("%d -> ", n->value);
    sum += n->value;
}
printf("NULL\nSum: %d\n", sum);
free_list(first);`, M),
  sandboxSnippets: [
    snippet('By hand', fnProgram(NODE, c`Node c = {30, NULL};
Node b = {20, &c};
Node a = {10, &b};
printf("%d %d %d\n", a.value, a.next->value, a.next->next->value);`)),
    snippet('The famous trap', fnProgram(`// Shows an error: n is freed, and then n->next is read.\n${NODE}\n\n${addFirst}`, c`Node *first = add_first(add_first(NULL, 1), 2);
for (Node *n = first; n != NULL; n = n->next) {
    free(n);
}`, M)),
    snippet('Past the end', fnProgram(`// Shows an error: after the last node comes NULL.\n${BASE}`, c`Node *first = add_first(NULL, 7);
printf("%d\n", first->next->value);
free_list(first);`, M)),
    snippet('Only the first', fnProgram(`// Shows an error: the other nodes are left over.\n${NODE}\n\n${addFirst}`, c`Node *first = add_first(add_first(NULL, 1), 2);
free(first);`, M)),
  ],
  readMore: CPPREF('language/struct', 'cppreference: struct'),
  challenges: [
    fnTask('easy', 'Three by hand', {
      prompt: 'These three nodes are normal variables. Connect them, so that the list is 1, 2, 3: `a` comes first, then `b`, then `c`.',
      headers: [],
      starter: fnProgram(NODE, c`Node a = {1, NULL}, b = {2, NULL}, c = {3, NULL};
// Connect them here

for (Node *n = &a; n != NULL; n = n->next) {
    printf("%d\n", n->value);
}`),
      answer: fnProgram(NODE, c`Node a = {1, NULL}, b = {2, NULL}, c = {3, NULL};
a.next = &b;
b.next = &c;
for (Node *n = &a; n != NULL; n = n->next) {
    printf("%d\n", n->value);
}`),
      hint: '`a.next = &b;`. The last one keeps its `NULL`.',
      shows: '1\n2\n3',
      again: { swap: [['c = {3', 'c = {33']], shows: '1\n2\n33' },
    }),
    fnTask('easy', 'How many nodes?', {
      prompt: 'Write a function `length` that returns how many nodes a list has. An empty list has 0.',
      headers: M,
      above: BASE,
      write: c`int length(const Node *first) {
    int count = 0;
    for (const Node *n = first; n != NULL; n = n->next) {
        count++;
    }
    return count;
}`,
      main: c`Node *list = add_first(add_first(NULL, 4), 9);
printf("%d\n", length(list));
free_list(list);`,
      hint: 'Go through it with `n = n->next`, until `n` is `NULL`.',
      shows: '2',
      calls: [['length(NULL)', 0]],
      tests: [['A list with 4 nodes', withList([1, 1, 1, 1], 'length(l) == 4')]],
    }),
    fnTask('easy', 'Add them up', {
      prompt: 'Write a function `list_sum` that returns the sum of all values.',
      headers: M,
      above: BASE,
      write: c`int list_sum(const Node *first) {
    int sum = 0;
    for (const Node *n = first; n != NULL; n = n->next) {
        sum += n->value;
    }
    return sum;
}`,
      main: c`Node *list = add_first(add_first(add_first(NULL, 4), 9), -2);
printf("%d\n", list_sum(list));
free_list(list);`,
      hint: 'As in the lesson, but with `sum += n->value;`.',
      shows: '11',
      calls: [['list_sum(NULL)', 0]],
      tests: [['A list with one node', withList([5], 'list_sum(l) == 5')]],
    }),
    fnTask('medium', 'A new first one', {
      prompt: 'Write a function `add_first` that puts a value in front of the list. It returns the new first node. If there is no memory, it returns the old one.',
      headers: M,
      above: `${NODE}\n\n${freeList}`,
      write: addFirst,
      main: c`Node *list = NULL;
list = add_first(list, 3);
list = add_first(list, 2);
list = add_first(list, 1);
for (Node *n = list; n != NULL; n = n->next) {
    printf("%d\n", n->value);
}
free_list(list);`,
      hint: 'Get memory for a `Node`, set `value`, and let `next` point at the old first one. Then return the new node.',
      shows: '1\n2\n3',
      again: { swap: [['add_first(list, 1)', 'add_first(list, 100)']], shows: '100\n2\n3' },
    }),
    fnTask('medium', 'Free the whole list', {
      prompt: 'Write a function `free_list` that gives back all nodes. Mind the famous trap.',
      headers: M,
      above: `${NODE}\n\n${addFirst}`,
      write: freeList,
      main: c`Node *list = NULL;
for (int i = 0; i < 4; i++) {
    list = add_first(list, i);
}
printf("%d\n", list->value);
free_list(list);
free_list(NULL);
printf("empty\n");`,
      hint: 'Save `first->next` in a variable, free `first`, and go on with the saved address.',
      shows: '3\nempty',
      again: { swap: [['i < 4', 'i < 1000']], shows: '999\nempty' },
    }),
    fnTask('medium', 'Look for it', {
      prompt: 'Write a function `find_node` that returns the address of the first node with a certain value, or `NULL`.',
      headers: M,
      above: BASE,
      write: c`Node *find_node(Node *first, int value) {
    for (Node *n = first; n != NULL; n = n->next) {
        if (n->value == value) {
            return n;
        }
    }
    return NULL;
}`,
      main: c`Node *list = add_first(add_first(add_first(NULL, 4), 9), 6);
Node *n = find_node(list, 9);
if (n != NULL) {
    n->value = 90;
}
printf("%d\n", list->next->value);
printf("%s\n", find_node(list, 9) == NULL ? "not found" : "found");
free_list(list);`,
      hint: 'Return `n` as soon as the value fits. After the loop, return `NULL`.',
      shows: '90\nnot found',
      calls: [['find_node(NULL, 1) == NULL', true]],
      tests: [['The first one counts', withList([7, 7], 'find_node(l, 7) == l')], ['The last one is found', withList([1, 2, 3], 'find_node(l, 3) == l->next->next')]],
    }),
    fnTask('hard', 'At the end', {
      prompt: 'Write a function `add_last` that puts a value at the **end** of the list. It returns the first node, which is a new one if the list was empty. If there is no memory, the list stays as it is.',
      headers: M,
      above: `${NODE}\n\n${freeList}`,
      write: c`Node *add_last(Node *first, int value) {
    Node *n = malloc(sizeof(Node));
    if (n == NULL) {
        return first;
    }
    n->value = value;
    n->next = NULL;
    if (first == NULL) {
        return n;
    }
    Node *last = first;
    while (last->next != NULL) {
        last = last->next;
    }
    last->next = n;
    return first;
}`,
      main: c`Node *list = NULL;
for (int i = 1; i <= 4; i++) {
    list = add_last(list, i * 5);
}
for (Node *n = list; n != NULL; n = n->next) {
    printf("%d\n", n->value);
}
free_list(list);`,
      hint: 'An empty list is a special case: return the new node. Otherwise go on until `last->next` is `NULL`, and hang the new one there. Its own `next` must be `NULL`.',
      shows: '5\n10\n15\n20',
      again: { swap: [['i <= 4', 'i <= 1']], shows: '5' },
    }),
    fnTask('hard', 'Read a list', {
      prompt: 'Read numbers until the input ends, and put each in **front** of the list with `add_first`. Then show the list on one line, in the form `3 -> 2 -> 1 -> NULL`, and give everything back. The input is `1 2 3`.',
      headers: M,
      starter: fnProgram(BASE, c`Node *first = NULL;
int n = 0;`, M),
      answer: fnProgram(BASE, c`Node *first = NULL;
int n = 0;
while (scanf("%d", &n) == 1) {
    first = add_first(first, n);
}
for (Node *node = first; node != NULL; node = node->next) {
    printf("%d -> ", node->value);
}
printf("NULL\n");
free_list(first);`, M),
      hint: '`first = add_first(first, n);` in the loop. `add_first` returns the new beginning, so store it.',
      input: '1 2 3\n',
      shows: '3 -> 2 -> 1 -> NULL',
      again: [{ input: '', shows: 'NULL' }, { input: '9 9\n', shows: '9 -> 9 -> NULL' }],
    }),
    fnTask('expert', 'From an array', {
      prompt: 'Write a function `from_array` that makes a list with the numbers of an array, in the **same** order. If there is no memory for a node, give back all the others, and return `NULL`.',
      headers: M,
      above: `${NODE}\n\n${freeList}`,
      write: c`Node *from_array(const int a[], int size) {
    Node *first = NULL;
    for (int i = size - 1; i >= 0; i--) {
        Node *n = malloc(sizeof(Node));
        if (n == NULL) {
            free_list(first);
            return NULL;
        }
        n->value = a[i];
        n->next = first;
        first = n;
    }
    return first;
}`,
      main: c`int a[] = {6, 7, 8};
Node *list = from_array(a, 3);
for (Node *n = list; n != NULL; n = n->next) {
    printf("%d\n", n->value);
}
free_list(list);`,
      hint: 'If you begin with the **last** number, and always put the new one in front, the order comes out right.',
      shows: '6\n7\n8',
      again: { swap: [['{6, 7, 8}', '{1, 2, 3}']], shows: '1\n2\n3' },
      tests: [['An empty array gives NULL', isTrue('({ int a[1] = {1}; from_array(a, 0) == NULL; })')]],
    }),
    fnTask('expert', 'Are they the same?', {
      prompt: 'Write a function `same_list` that returns `true` if two lists have the same values in the same order. They can have different lengths, and both can be empty.',
      headers: ['stdlib.h', 'stdbool.h'],
      above: BASE,
      write: c`bool same_list(const Node *a, const Node *b) {
    while (a != NULL && b != NULL) {
        if (a->value != b->value) {
            return false;
        }
        a = a->next;
        b = b->next;
    }
    return a == NULL && b == NULL;
}`,
      main: c`Node *a = add_first(add_first(NULL, 2), 1);
Node *b = add_first(add_first(NULL, 2), 1);
printf("%d\n", same_list(a, b));
b = add_first(b, 0);
printf("%d\n", same_list(a, b));
free_list(a);
free_list(b);`,
      hint: 'Go through both at once, as long as neither is at its end. After that, they are the same only if **both** are at the end.',
      shows: '1\n0',
      calls: [['same_list(NULL, NULL)', true]],
      tests: [['One is longer', withList([1, 2], '!same_list(l, l->next) && !same_list(l, NULL) && !same_list(NULL, l)')], ['A list is the same as itself', withList([1, 2], 'same_list(l, l)')], ['Only the end is different', isTrue('({ Node *a = add_first(add_first(NULL, 2), 1), *b = add_first(NULL, 1); int ok = !same_list(a, b) && !same_list(b, a); free_list(a); free_list(b); ok; })')]],
    }),
  ],
  questions: [
    mc('What does a node hold?', ['A value and the address of the next node', 'Two values', 'All values', 'Its index'], 0,
      'Like the notes of a treasure hunt.'),
    mc('How do you know that a list is at its end?', ['next is NULL', 'value is 0', 'By its size', 'It crashes'], 0,
      '`NULL` means that nothing comes after it.'),
    mc('What is an empty list?', ['NULL', 'A node with the value 0', 'A node without a value', 'An error'], 0,
      'So all functions should be able to deal with `NULL`.'),
    mc('What does `n = n->next;` do?', ['It goes to the next node', 'It makes a new node', 'It deletes a node', 'It adds 1 to n'], 0,
      'The step that replaces `i++`.'),
    mc('What is wrong with this?\n\n```\nfor (n = first; n != NULL; n = n->next) {\n    free(n);\n}\n```', ['n->next is read after n was freed', 'The last node is left over', 'free needs &n', 'Nothing'], 0,
      'Save the next address first.', { code: fnProgram(`${NODE}\n\n${addFirst}`, c`Node *first = add_first(add_first(NULL, 1), 2);
for (Node *n = first; n != NULL; n = n->next) {
    free(n);
}`, M), error: 'freed' }),
    mc('What is easier in a linked list than in an array?', ['Putting something at the front', 'Getting the tenth value', 'Showing all values', 'Knowing the size'], 0,
      'Nothing else has to move.'),
    mc('What is easier in an array?', ['Getting the tenth value', 'Putting something at the front', 'Growing', 'Nothing'], 0,
      '`a[9]` is there at once.'),
    mc('You only call `free(first);`. What about the other nodes?', ['They are lost', 'They are freed too', 'They become the new list', 'They become 0'], 0,
      'Nobody knows their addresses any more.'),
    qShort('`first = add_first(first, 1);` then the same with 2 and 3. Which value comes first?', '3', 'The newest one is in front.', { code: fnProgram(BASE, c`Node *f = add_first(add_first(add_first(NULL, 1), 2), 3);
printf("%d\n", f->value);
free_list(f);`, M), output: '3' }),
  ],
})
