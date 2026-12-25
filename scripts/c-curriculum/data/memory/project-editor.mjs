// Memory side quest (medium): A small text editor. Lesson, Try-it snippets, challenges and quiz.
import { c, fnProgram, fnTask, isTrue, makeProject, mc, qShort, snippet } from '../_builders.mjs'

const H = ['stdlib.h', 'string.h', 'stdbool.h']
const TYPE = c`typedef struct {
    char **lines;
    int count;
} Page;`
const show = c`void show(const Page *page) {
    for (int i = 0; i < page->count; i++) {
        printf("%d %s\n", i + 1, page->lines[i]);
    }
}`
const clear = c`void clear(Page *page) {
    for (int i = 0; i < page->count; i++) {
        free(page->lines[i]);
    }
    free(page->lines);
    *page = (Page){0};
}`
const insert = c`bool insert_line(Page *page, int index, const char text[]) {
    if (index < 0 || index > page->count) {
        return false;
    }
    char *copy = strdup(text);
    if (copy == NULL) {
        return false;
    }
    char **more = realloc(page->lines, (page->count + 1) * sizeof(char *));
    if (more == NULL) {
        free(copy);
        return false;
    }
    for (int i = page->count; i > index; i--) {
        more[i] = more[i - 1];
    }
    more[index] = copy;
    page->lines = more;
    page->count++;
    return true;
}`
const remove = c`bool delete_line(Page *page, int index) {
    if (index < 0 || index >= page->count) {
        return false;
    }
    free(page->lines[index]);
    for (int i = index; i < page->count - 1; i++) {
        page->lines[i] = page->lines[i + 1];
    }
    page->count--;
    return true;
}`
const BASE = [TYPE, show, clear, insert].join('\n\n')
const ALL = `${BASE}\n\n${remove}`
const three = c`Page page = {0};
insert_line(&page, 0, "Milk");
insert_line(&page, 1, "Bread");
insert_line(&page, 2, "Apples");`
/** A page \`g\` with lines a, b, c; \`check\` decides, then it is cleared. */
const onPage = (check) => isTrue(`({ Page g = {0}; insert_line(&g, 0, "a"); insert_line(&g, 1, "b"); insert_line(&g, 2, "c"); int ok = ${check}; clear(&g); ok; })`)

export default makeProject('medium', {
  id: 'proj_text_editor',
  title: 'A small text editor',
  paragraphs: [
    'Your code editor, a chat, a word processor: they all keep lines of text that can be of any length, and can come and go at any place. Here you write the heart of such a program:',
    '```text\n1 Milk\n2 Bread\n3 Apples\n```',
    'A `Page` owns an array of addresses, and each of them leads to one line, which is a piece of memory of its own. To move a line, you only move its **address**, not its letters. So even a line of a thousand letters moves in no time.',
    'A new page is `{0}`: no lines, and `NULL`. That fits together well, because `realloc(NULL, …)` works like `malloc`.',
    'For the user, the lines begin with 1, but in the code the index begins with 0.',
    'Each function must leave the page in good order, also when something goes wrong. A line that is taken out is freed, and a line that comes in is a copy. In this way it is always clear who owns what.',
  ],
  sandboxCode: fnProgram(ALL, c`${three}
insert_line(&page, 1, "A very long line about butter, jam and honey");
delete_line(&page, 3);
show(&page);
clear(&page);`, H),
  sandboxSnippets: [
    snippet('An address moves', fnProgram(BASE, c`${three}
char *old = page.lines[0];
page.lines[0] = page.lines[2];
page.lines[2] = old;
show(&page);
clear(&page);`, H)),
    snippet('Not a copy', fnProgram(`// Shows an error: this text isn't from malloc, but clear frees it.\n${BASE}`, c`${three}
free(page.lines[0]);
char word[] = "Eggs";
page.lines[0] = word;
clear(&page);`, H)),
  ],
  challenges: [
    fnTask('easy', 'Show the page', {
      prompt: 'Write a function `show` that shows all lines with their numbers from 1 on, such as `1 Milk`.',
      headers: H,
      above: [TYPE, clear, insert].join('\n\n'),
      write: show,
      main: c`${three}
show(&page);
clear(&page);`,
      hint: 'Each line is the text `page->lines[i]`, and its number is `i + 1`.',
      shows: '1 Milk\n2 Bread\n3 Apples',
      again: { swap: [['"Bread"', '"Two rolls"']], shows: '1 Milk\n2 Two rolls\n3 Apples' },
    }),
    fnTask('medium', 'An empty page', {
      prompt: 'Write a function `clear` that gives back all lines and the array, and leaves an empty page, which can be used again.',
      headers: H,
      above: [TYPE, show, insert].join('\n\n'),
      write: clear,
      main: c`${three}
clear(&page);
printf("%d\n", page.count);
insert_line(&page, 0, "New");
show(&page);
clear(&page);`,
      hint: 'First free each line in a loop, then the array, and then `*page = (Page){0};`.',
      shows: '0\n1 New',
      again: { swap: [['"New"', '"Fresh"']], shows: '0\n1 Fresh' },
      tests: [['lines is NULL afterwards', isTrue('({ Page g = {0}; insert_line(&g, 0, "a"); clear(&g); g.lines == NULL && g.count == 0; })')]],
    }),
    fnTask('medium', 'Delete a line', {
      prompt: 'Write a function `delete_line` that takes out the line at an index and frees it. The later ones move up. If there is no such line, it returns `false`.',
      headers: H,
      above: BASE,
      write: remove,
      main: c`${three}
printf("%d\n", delete_line(&page, 0));
printf("%d\n", delete_line(&page, 2));
show(&page);
clear(&page);`,
      hint: 'Check the index, free the line, move the later addresses one place to the front, and count one less. The array can keep its size.',
      shows: '1\n0\n1 Bread\n2 Apples',
      tests: [['The last line', onPage('delete_line(&g, 2) && g.count == 2 && strcmp(g.lines[1], "b") == 0')], ['-1 is no line', onPage('!delete_line(&g, -1) && g.count == 3')]],
    }),
    fnTask('hard', 'Insert a line', {
      prompt: 'Write a function `insert_line` that puts a **copy** of a text at an index. The later lines move down. The index may also be `count`: then it comes at the end. With a wrong index or without memory, nothing changes, nothing is lost, and it returns `false`.',
      headers: H,
      above: [TYPE, show, clear].join('\n\n'),
      write: insert,
      main: c`${three}
insert_line(&page, 0, "Eggs");
printf("%d\n", insert_line(&page, 9, "Tea"));
show(&page);
clear(&page);`,
      hint: 'Four steps: check the index, make the copy, make the array one place larger, and move the addresses from the back. If `realloc` fails, free the copy.',
      shows: '0\n1 Eggs\n2 Milk\n3 Bread\n4 Apples',
      tests: [
        ['It keeps a copy', isTrue('({ Page g = {0}; char t[] = "hi"; insert_line(&g, 0, t); t[0] = \'X\'; int ok = strcmp(g.lines[0], "hi") == 0; clear(&g); ok; })')],
        ['In the middle', onPage('insert_line(&g, 1, "x") && g.count == 4 && strcmp(g.lines[1], "x") == 0 && strcmp(g.lines[3], "c") == 0')],
        ['-1 is no place', onPage('!insert_line(&g, -1, "x") && g.count == 3')],
      ],
    }),
    fnTask('hard', 'Join two lines', {
      prompt: 'Write a function `join_lines` that hangs the next line onto the line at an index, with a space between them. The next line then disappears. If there is no such line or no next one, or no memory, nothing changes, and it returns `false`.',
      headers: H,
      above: ALL,
      write: c`bool join_lines(Page *page, int index) {
    if (index < 0 || index + 1 >= page->count) {
        return false;
    }
    int size = strlen(page->lines[index]) + strlen(page->lines[index + 1]) + 2;
    char *joined = malloc(size);
    if (joined == NULL) {
        return false;
    }
    snprintf(joined, size, "%s %s", page->lines[index], page->lines[index + 1]);
    free(page->lines[index]);
    page->lines[index] = joined;
    return delete_line(page, index + 1);
}`,
      main: c`${three}
printf("%d\n", join_lines(&page, 1));
printf("%d\n", join_lines(&page, 1));
show(&page);
clear(&page);`,
      hint: 'You need new memory for both texts, the space and the end. Fill it before you free the old line. `delete_line` takes care of the next one.',
      shows: '1\n0\n1 Milk\n2 Bread Apples',
      tests: [['The first two', onPage('join_lines(&g, 0) && g.count == 2 && strcmp(g.lines[0], "a b") == 0 && strcmp(g.lines[1], "c") == 0')]],
    }),
    fnTask('expert', 'The whole editor', {
      prompt: 'Now make it a program. Each line of input is a command: `+ text` puts a line at the end, `- 2` deletes line 2, `= 1 text` puts a new text into line 1. `insert_line` and `delete_line` are ready. For an unknown command or a line that doesn\'t exist, show `?`. At the end, show the page. An input line has at most 99 characters.',
      headers: H,
      starter: fnProgram(ALL, c`Page page = {0};
char input[101] = "";
while (fgets(input, sizeof(input), stdin) != NULL) {
    input[strcspn(input, "\n")] = '\0';
    // Do what the command says

}
show(&page);
clear(&page);`, H),
      answer: fnProgram(ALL, c`Page page = {0};
char input[101] = "";
while (fgets(input, sizeof(input), stdin) != NULL) {
    input[strcspn(input, "\n")] = '\0';
    int number = 0, start = 0;
    bool ok = false;
    if (strncmp(input, "+ ", 2) == 0) {
        ok = insert_line(&page, page.count, input + 2);
    } else if (sscanf(input, "- %d", &number) == 1) {
        ok = delete_line(&page, number - 1);
    } else if (sscanf(input, "= %d %n", &number, &start) == 1 && start > 0) {
        ok = delete_line(&page, number - 1) && insert_line(&page, number - 1, input + start);
    }
    if (!ok) {
        printf("?\n");
    }
}
show(&page);
clear(&page);`, H),
      hint: 'For `+`, the text begins at `input + 2`. For the others, `sscanf(input, "- %d", &number)` reads the number, and the index is `number - 1`. In `sscanf(input, "= %d %n", &number, &start)`, `%n` stores how many characters were read, so the text begins at `input + start`. A new text is a deleted line and an inserted one.',
      input: '+ Milk\n+ Bread\n+ Apples\n- 1\n= 2 Red apples\n- 7\nhello\n',
      shows: '?\n?\n1 Bread\n2 Red apples',
      again: [{ input: '+ one\n= 5 five\n= 1 first line\n', shows: '?\n1 first line' }, { input: '- 1\n', shows: '?' }],
    }),
  ],
  questions: [
    mc('What does `page.lines` hold?', ['The addresses of the lines', 'All letters, one after the other', 'The lengths of the lines', 'Only the first line'], 0,
      'Each line is a piece of memory of its own.'),
    mc('Why is it quick to move a long line?', ['Only its address moves', 'The letters are packed', 'realloc does it', 'It isn\'t quick'], 0,
      'An address always has the same size.'),
    mc('Why does `insert_line` make a copy of the text?', ['The caller\'s text can change or disappear', 'It is faster', 'printf needs it', 'Because of const'], 0,
      'And `clear` may only free memory from `malloc`.'),
    mc('In `clear`, why does the loop come before `free(page->lines)`?', ['Afterwards, the addresses of the lines are gone', 'It is only a habit', 'free needs a loop', 'The order doesn\'t matter'], 0,
      'First the inside, then the outside.'),
    mc('`strdup` worked, but then `realloc` fails. What must `insert_line` do?', ['Free the copy and return false', 'Return false at once', 'Free the page', 'Try again for ever'], 0,
      'Otherwise the copy would be lost.'),
    qShort('A page has 5 lines. How many pieces of memory does it own?', '6', 'The 5 lines and the array.'),
  ],
})
