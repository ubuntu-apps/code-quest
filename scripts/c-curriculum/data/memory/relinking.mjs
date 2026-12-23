// Memory: Changing a linked list. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const M = ['stdlib.h']
const NODE = c`typedef struct Node {
    int value;
    struct Node *next;
} Node;`
const helpers = c`Node *add_first(Node *first, int value) {
    Node *n = malloc(sizeof(Node));
    if (n == NULL) {
        return first;
    }
    n->value = value;
    n->next = first;
    return n;
}

void show(const Node *first) {
    for (const Node *n = first; n != NULL; n = n->next) {
        printf("%d ", n->value);
    }
    printf("\n");
}

void free_list(Node *first) {
    while (first != NULL) {
        Node *next = first->next;
        free(first);
        first = next;
    }
}`
const BASE = `${NODE}\n\n${helpers}`
const removeFirst = c`Node *remove_first(Node *first) {
    if (first == NULL) {
        return NULL;
    }
    Node *next = first->next;
    free(first);
    return next;
}`
const removeValue = c`Node *remove_value(Node *first, int value) {
    Node *before = NULL;
    for (Node *n = first; n != NULL; n = n->next) {
        if (n->value == value) {
            if (before == NULL) {
                first = n->next;
            } else {
                before->next = n->next;
            }
            free(n);
            return first;
        }
        before = n;
    }
    return first;
}`
const make = (name, values) => `Node *${name} = NULL; ${[...values].reverse().map((v) => `${name} = add_first(${name}, ${v}); `).join('')}`
/** The list \`l\` with \`values\`, after \`call\` (which changes l), must be exactly \`expected\`. */
const turns = (values, call, expected) => [`{${values.join(', ')}} becomes {${expected.join(', ')}}`, isTrue(`({ ${make('l', values)}${call}; int want[] = {${[...expected, 0].join(', ')}}, i = 0, ok = 1; for (Node *n = l; n != NULL; n = n->next, i++) if (i >= ${expected.length} || n->value != want[i]) { ok = 0; break; } ok = ok && i == ${expected.length}; free_list(l); ok; })`)]
const listMain = (values, lines) => `Node *list = NULL;\nint values[] = {${values.join(', ')}};\nfor (int i = ${values.length - 1}; i >= 0; i--) {\n    list = add_first(list, values[i]);\n}\n${lines}\nfree_list(list);`

export default makeTopic({
  id: 'linked_changes',
  title: 'Changing a linked list',
  paragraphs: [
    'To take a node out of a list, you let the one **before** it point at the one **after** it. Then nobody points at the node any more, and you can free it:',
    '```text\nbefore:   5 --> 8 --> 2 --> NULL\nafter:    5 --------> 2 --> NULL\n```',
    fnExample(`${BASE}\n\n${removeValue}`, listMain([5, 8, 2], c`list = remove_value(list, 8);
show(list);`), M),
    'The function needs two pointers: `n` for the node, and `before` for the one before it. For the first node there is no one before it, so then the list gets a new beginning. That is why the function returns the first node, and the caller stores it.',
    'To put a node in between, first let the **new** one point at the next, and only then let the one before point at the new one. In the other order, you lose the rest of the list:',
    '```c\nn->next = before->next;\nbefore->next = n;\n```',
    'Think of three cases each time: the **first** node, the **last** one, and an **empty** list. Most mistakes hide there. A small drawing on paper helps more than long thinking.',
  ],
  sandboxCode: fnProgram(`${BASE}\n\n${c`Node *reverse_list(Node *first) {
    Node *done = NULL;
    while (first != NULL) {
        Node *next = first->next;
        first->next = done;
        done = first;
        first = next;
    }
    return done;
}`}`, listMain([1, 2, 3, 4], c`show(list);
list = reverse_list(list);
show(list);`), M),
  sandboxSnippets: [
    snippet('Put one in between', fnProgram(BASE, listMain([1, 3], c`Node *n = malloc(sizeof(Node));
if (n == NULL) {
    free_list(list);
    return 1;
}
n->value = 2;
n->next = list->next;
list->next = n;
show(list);`), M)),
    snippet('The wrong order', fnProgram(`// Shows an error: the node is freed before its next is read.\n${BASE}`, listMain([1, 2, 3], c`Node *n = list->next;
free(n);
list->next = n->next;`), M)),
    snippet('Taken out, not freed', fnProgram(`// Shows an error: the node with 2 is left over.\n${BASE}`, listMain([1, 2, 3], c`list->next = list->next->next;
show(list);`), M)),
  ],
  readMore: CPPREF('language/struct', 'cppreference: struct'),
  challenges: [
    fnTask('easy', 'Without the first', {
      prompt: 'Write a function `remove_first` that takes the first node out, frees it, and returns the new first one. An empty list stays empty.',
      headers: M,
      above: BASE,
      write: removeFirst,
      main: listMain([4, 5, 6], c`list = remove_first(list);
show(list);`),
      hint: 'Save `first->next`, free `first`, and return the saved address. Check for `NULL` first.',
      shows: '5 6',
      calls: [['remove_first(NULL) == NULL', true]],
      tests: [turns([7], 'l = remove_first(l)', [])],
    }),
    fnTask('easy', 'Freed too soon', {
      prompt: 'This program takes the second node out, but it reads a node after `free`. Repair it.',
      starter: fnProgram(BASE, listMain([1, 2, 3], c`Node *second = list->next;
free(second);
list->next = second->next;
show(list);`), M),
      answer: fnProgram(BASE, listMain([1, 2, 3], c`Node *second = list->next;
list->next = second->next;
free(second);
show(list);`), M),
      hint: 'First let the list go around the node, and then free it.',
      shows: '1 3',
      again: { swap: [['{1, 2, 3}', '{7, 8, 9}']], shows: '7 9' },
    }),
    fnTask('easy', 'All twice as large', {
      prompt: 'Write a function `double_all` that doubles every value in the list. No node is made or freed.',
      headers: M,
      above: BASE,
      write: c`void double_all(Node *first) {
    for (Node *n = first; n != NULL; n = n->next) {
        n->value *= 2;
    }
}`,
      main: listMain([4, 5, 6], c`double_all(list);
show(list);`),
      hint: '`n->value *= 2;` for each node.',
      shows: '8 10 12',
      tests: [turns([-1, 0], 'double_all(l)', [-2, 0])],
    }),
    fnTask('medium', 'Put it after', {
      prompt: 'Write a function `insert_after` that puts a new node with a value right after a given node. If there is no memory, nothing changes.',
      headers: M,
      above: BASE,
      write: c`void insert_after(Node *before, int value) {
    Node *n = malloc(sizeof(Node));
    if (n == NULL) {
        return;
    }
    n->value = value;
    n->next = before->next;
    before->next = n;
}`,
      main: listMain([1, 3], c`insert_after(list, 2);
show(list);`),
      hint: 'First `n->next = before->next;`, and only then `before->next = n;`.',
      shows: '1 2 3',
      tests: [turns([1], 'insert_after(l, 9)', [1, 9]), turns([1, 2], 'insert_after(l->next, 3)', [1, 2, 3])],
    }),
    fnTask('medium', 'Without the last', {
      prompt: 'Write a function `remove_last` that takes the last node out and frees it. It returns the first node, or `NULL` if nothing is left.',
      headers: M,
      above: BASE,
      write: c`Node *remove_last(Node *first) {
    if (first == NULL || first->next == NULL) {
        free(first);
        return NULL;
    }
    Node *n = first;
    while (n->next->next != NULL) {
        n = n->next;
    }
    free(n->next);
    n->next = NULL;
    return first;
}`,
      main: listMain([4, 5, 6], c`list = remove_last(list);
show(list);`),
      hint: 'Two special cases first: no node, and only one. Otherwise look for the last but one: `n->next->next` is `NULL` there.',
      shows: '4 5',
      calls: [['remove_last(NULL) == NULL', true]],
      tests: [turns([7], 'l = remove_last(l)', []), turns([7, 8], 'l = remove_last(l)', [7])],
    }),
    fnTask('medium', 'Remove a value', {
      prompt: 'Write a function `remove_value` that takes out and frees the first node with a certain value. It returns the first node of the list. If the value isn\'t there, nothing changes.',
      headers: M,
      above: BASE,
      write: removeValue,
      main: listMain([5, 8, 2], c`list = remove_value(list, 8);
show(list);`),
      hint: 'Keep a second pointer `before`, which is always one step behind. If the node is the first one, the list begins with the next.',
      shows: '5 2',
      tests: [turns([5, 8], 'l = remove_value(l, 5)', [8]), turns([5, 8], 'l = remove_value(l, 8)', [5]), turns([5, 8], 'l = remove_value(l, 1)', [5, 8]), turns([3, 3], 'l = remove_value(l, 3)', [3])],
    }),
    fnTask('hard', 'Turn it around', {
      prompt: 'Write a function `reverse_list` that turns the list around, and returns the new first node. Don\'t make any new nodes: only change where each one points.',
      headers: M,
      above: BASE,
      write: c`Node *reverse_list(Node *first) {
    Node *done = NULL;
    while (first != NULL) {
        Node *next = first->next;
        first->next = done;
        done = first;
        first = next;
    }
    return done;
}`,
      main: listMain([1, 2, 3, 4], c`list = reverse_list(list);
show(list);`),
      hint: 'Take the nodes from the old list one by one, and put each in front of a new list, which begins as `NULL`. Save the next address before you change it.',
      shows: '4 3 2 1',
      calls: [['reverse_list(NULL) == NULL', true]],
      tests: [turns([5], 'l = reverse_list(l)', [5]), ['Makes no new nodes', isTrue(`({ ${make('l', [1, 2])}Node *b = l->next; l = reverse_list(l); int ok = l == b; free_list(l); ok; })`)]],
    }),
    fnTask('hard', 'In the right place', {
      prompt: 'The list is sorted from small to large. Write a function `insert_sorted` that puts a new value in its right place, and returns the first node. If there is no memory, nothing changes.',
      headers: M,
      above: BASE,
      write: c`Node *insert_sorted(Node *first, int value) {
    if (first == NULL || value <= first->value) {
        return add_first(first, value);
    }
    Node *before = first;
    while (before->next != NULL && before->next->value < value) {
        before = before->next;
    }
    before->next = add_first(before->next, value);
    return first;
}`,
      main: c`Node *list = NULL;
int values[] = {5, 1, 9, 5, 3};
for (int i = 0; i < 5; i++) {
    list = insert_sorted(list, values[i]);
}
show(list);
free_list(list);`,
      hint: 'If the list is empty or the value is smaller than the first, it comes to the front. Otherwise go on while the **next** value is smaller, and put it there. `add_first` can help both times.',
      shows: '1 3 5 5 9',
      again: { swap: [['{5, 1, 9, 5, 3}', '{1, 2, 3, 4, 0}']], shows: '0 1 2 3 4' },
    }),
    fnTask('expert', 'Remove all of them', {
      prompt: 'Write a function `remove_all` that takes out and frees **every** node with a certain value, and returns the first node. Several can stand next to each other, also at the beginning and at the end.',
      headers: M,
      above: BASE,
      write: c`Node *remove_all(Node *first, int value) {
    Node *before = NULL, *n = first;
    while (n != NULL) {
        Node *next = n->next;
        if (n->value == value) {
            if (before == NULL) {
                first = next;
            } else {
                before->next = next;
            }
            free(n);
        } else {
            before = n;
        }
        n = next;
    }
    return first;
}`,
      main: listMain([2, 2, 5, 2, 7, 2], c`list = remove_all(list, 2);
show(list);`),
      hint: '`before` may only move on if the node stays. Save `n->next` at the beginning of each round.',
      shows: '5 7',
      tests: [turns([2, 2], 'l = remove_all(l, 2)', []), turns([1, 2, 2, 3], 'l = remove_all(l, 2)', [1, 3]), turns([1], 'l = remove_all(l, 2)', [1])],
    }),
    fnTask('expert', 'Two lists into one', {
      prompt: 'Both lists are sorted. Write a function `merge_lists` that joins them into one sorted list, and returns its first node. Don\'t make or free any nodes. Afterwards, `a` and `b` are used up. If a value is in both, the one from `a` comes first.',
      headers: M,
      above: BASE,
      write: c`Node *merge_lists(Node *a, Node *b) {
    Node start = {0, NULL};
    Node *last = &start;
    while (a != NULL && b != NULL) {
        if (a->value <= b->value) {
            last->next = a;
            a = a->next;
        } else {
            last->next = b;
            b = b->next;
        }
        last = last->next;
    }
    last->next = a != NULL ? a : b;
    return start.next;
}`,
      main: c`Node *a = add_first(add_first(add_first(NULL, 9), 4), 1);
Node *b = add_first(add_first(NULL, 5), 2);
Node *all = merge_lists(a, b);
show(all);
free_list(all);`,
      hint: 'A helper node makes it easy: a normal variable `Node start`, behind which you hang everything. Then even the first node is no special case. When one list is used up, hang on the rest of the other.',
      shows: '1 2 4 5 9',
      calls: [['merge_lists(NULL, NULL) == NULL', true]],
      tests: [
        ['With an empty first list', isTrue(`({ ${make('l', [3, 4])}Node *m = merge_lists(NULL, l); int ok = m == l; free_list(m); ok; })`)],
        ['The one from a comes first', isTrue(`({ ${make('a', [5])}${make('b', [5])}Node *m = merge_lists(a, b); int ok = m == a && a->next == b && b->next == NULL; free_list(m); ok; })`)],
      ],
    }),
  ],
  questions: [
    mc('How do you take a node out of a list?', ['The node before it points at the node after it', 'You set its value to 0', 'You only free it', 'You move all values up'], 0,
      'And then you free it.'),
    mc('Which order is right for taking out `n`?', ['before->next = n->next; free(n);', 'free(n); before->next = n->next;', 'free(before); free(n);', 'n = NULL; free(n);'], 0,
      'After `free`, `n->next` can\'t be read.'),
    mc('You put `n` after `before`. What comes first?', ['n->next = before->next;', 'before->next = n;', 'free(before);', 'n->next = NULL;'], 0,
      'Otherwise the rest of the list is lost.'),
    mc('Why does `remove_value` return the first node?', ['The list may have a new beginning', 'Every function has to', 'To show it', 'Because it is const'], 0,
      'Namely if the first node was taken out.'),
    mc('What does `remove_value(list, 8);` do wrong, without `list = `?', ['If 8 was the first, list points at freed memory', 'Nothing at all', 'It removes too many', 'It doesn\'t compile'], 0,
      'Always store the new beginning.', { code: fnProgram(`${BASE}\n\n${removeValue}`, c`Node *list = add_first(add_first(NULL, 5), 8);
remove_value(list, 8);
show(list);`, M), error: 'freed' }),
    mc('Which cases should you always try?', ['The first, the last and an empty list', 'Only the middle', 'Only long lists', 'Only even numbers'], 0,
      'That is where the mistakes hide.'),
    mc('A node was taken out, but not freed. What is that?', ['A leak', 'A double free', 'An empty list', 'Correct'], 0,
      'Nobody knows its address any more.'),
    mc('How do you turn a list around without new nodes?', ['Let each node point at the one before it', 'Copy it into an array', 'Free it and start again', 'Swap the first and the last'], 0,
      'Save the next address before you change it.'),
    qShort('The list is 5, 8, 2. The first node gets `first->next = first->next->next;`. Which value comes second now?', '2', 'The 8 was left out, and should be freed.'),
  ],
})
