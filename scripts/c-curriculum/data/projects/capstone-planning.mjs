// Capstone: Plan your own project. Lesson, Try-it snippets, challenges and quiz.
import { c, filesTask, fnGives, fnProgram, fnTask, header, isTrue, makeTopic, matches, mc, programWith, qShort, snippet, stopsWith, unit } from '../_builders.mjs'

const H = ['stdlib.h', 'string.h', 'stdbool.h']
const CARD = c`typedef struct {
    char front[30], back[30];
    int box; // 1 (new) to 5 (learned)
} Card;`
const showCard = c`void show_card(const Card *c) {
    printf("%s = %s (box %d)\n", c->front, c->back, c->box);
}`
const answered = c`void answered(Card *c, bool right) {
    if (!right) {
        c->box = 1;
    } else if (c->box < 5) {
        c->box++;
    }
}`
const readCard = c`bool read_card(const char line[], Card *c) {
    size_t front = strcspn(line, "=\n");
    if (line[front] != '=') {
        return false;
    }
    const char *rest = line + front + 1;
    size_t back = strcspn(rest, "\n");
    if (front == 0 || front >= sizeof(c->front) || back == 0 || back >= sizeof(c->back)) {
        return false;
    }
    *c = (Card){.box = 1};
    memcpy(c->front, line, front);
    memcpy(c->back, rest, back);
    return true;
}`
const isRight = c`bool is_right(const char answer[], const char back[]) {
    while (isspace(*answer)) {
        answer++;
    }
    size_t length = strlen(answer);
    while (length > 0 && isspace(answer[length - 1])) {
        length--;
    }
    if (length != strlen(back)) {
        return false;
    }
    for (size_t i = 0; i < length; i++) {
        if (tolower(answer[i]) != tolower(back[i])) {
            return false;
        }
    }
    return true;
}`
const nextCard = c`Card *next_card(Card cards[], int count) {
    Card *next = NULL;
    for (int i = 0; i < count; i++) {
        if (cards[i].box < 5 && (next == NULL || cards[i].box < next->box)) {
            next = &cards[i];
        }
    }
    return next;
}`
const readCards = c`Card *read_cards(int *count) {
    Card *cards = NULL;
    int room = 0;
    char line[100];
    *count = 0;
    while (fgets(line, sizeof(line), stdin) && line[0] != '\n') {
        Card c;
        if (!read_card(line, &c)) {
            continue;
        }
        if (*count == room) {
            room = room == 0 ? 8 : room * 2;
            Card *more = realloc(cards, room * sizeof(Card));
            if (more == NULL) {
                break;
            }
            cards = more;
        }
        cards[*count] = c;
        (*count)++;
    }
    return cards;
}`
const testMain = c`test_answered();
printf("all good\n");`
const deckH = header('deck.h', c`typedef struct Deck Deck;

// Returns an empty deck (give it back with deck_free), or NULL.
Deck *deck_new(void);
void deck_free(Deck *d);

// Adds a card in box 1. The deck keeps its own copies of the texts.
// Returns false if there is no memory.
bool deck_add(Deck *d, const char front[], const char back[]);

// The front of the first card in the lowest box,
// or NULL if there is no card below box 5.
const char *deck_question(const Deck *d);

// Compares with the back of that card. If it is the same, the card
// moves up one box, and otherwise back to box 1.
bool deck_answer(Deck *d, const char answer[]);`, ['stdbool.h'])
const join = (...parts) => parts.join('\n\n')

export default makeTopic({
  id: 'capstone_planning',
  title: 'Plan your own project',
  paragraphs: [
    'You have built a library\'s desk, a game and a spreadsheet. The next program should be **yours**: something that you would like to have. A quiz for a friend, a diary for your training, a puzzle, a tool for your club. This last project shows how to get from an idea to a program that works.',
    '**1. Say in three sentences what it does.** Our example: "I type in words in two languages. The program asks me, and tells me whether I was right. Words that I don\'t know come more often." Everything else waits for later. A small program that is finished is worth more than a large one that isn\'t.',
    `**2. Think about the data.** Here it is a list of cards. Each card has a front, a back, and the number of its **box**. New cards are in box 1. With each right answer, a card moves up one box, and with a wrong one, it goes back to box 1. In box 5, it is learned:\n\n\`\`\`\n${CARD}\n\`\`\``,
    '**3. Write small functions**, and try each one at once. Begin with those that need no input. **4. Test them** with `assert`, above all at the edges: empty, full, first, last. **5. Think about what can go wrong**: a line without a `=`, a name that is too long, no memory. **6. Tidy up**: when a file gets long, make modules out of it.',
    'On your own computer, you need a compiler, such as GCC or Clang. CodeQuest has always watched over your memory for you. On your own computer, you must **switch these checks on** yourself:\n\n```text\ngcc -Wall -Wextra -g\n  -fsanitize=address,undefined\n  main.c -o trainer\n```\n\nType it all in one line. `-Wall -Wextra` shows warnings, and `-fsanitize` stops the program at the first mistake with memory, and tells you the line. Always use it while you are building. (With GCC on Windows, it works in WSL, the Linux inside of Windows.)',
    'To keep something for the next time, a program writes it into a file: `FILE *f = fopen("cards.txt", "r");` opens one for reading. Check it for `NULL`, then use `fgets(line, 100, f)` exactly as with `stdin`, and close it with `fclose(f)`. In the browser there are no files, so here the cards come from the input.',
    'And when you get stuck? Make the problem smaller, until something works. Then add one thing after the other.',
  ],
  sandboxCode: fnProgram(join(CARD, showCard, answered, nextCard), c`Card cards[] = {{"perro", "dog", 1}, {"gato", "cat", 2}, {"pan", "bread", 1}};
for (int round = 1; round <= 4; round++) {
    Card *c = next_card(cards, 3);
    if (c == NULL) {
        break;
    }
    show_card(c);
    answered(c, true);
}`, H),
  sandboxSnippets: [
    snippet('A tiny test', fnProgram(join(CARD, answered, c`void test_answered(void) {
    Card c = {"perro", "dog", 1};
    answered(&c, true);
    assert(c.box == 2);
}`), testMain, ['assert.h', 'stdbool.h'])),
    snippet('Take a line apart', programWith(['string.h'], c`const char *line = "perro=dog";
size_t at = strcspn(line, "=");
printf("the = is at %zu\n", at);
printf("front: %.*s\n", (int)at, line);
printf("back: %s\n", line + at + 1);`)),
  ],
  challenges: [
    fnTask('easy', 'Show a card', {
      prompt: 'It helps to be able to look at your data from the very beginning. Write `show_card`, which shows a card like this: `perro = dog (box 2)`.',
      above: CARD,
      write: showCard,
      main: c`Card c = {"perro", "dog", 2};
show_card(&c);`,
      hint: 'One `printf` with `%s`, `%s` and `%d`. `c` is a pointer, so its members are `c->front`, `c->back` and `c->box`.',
      shows: 'perro = dog (box 2)',
      again: { swap: [['{"perro", "dog", 2}', '{"pan", "bread", 5}']], shows: 'pan = bread (box 5)' },
    }),
    fnTask('easy', 'Right or wrong', {
      prompt: 'Write `answered`. After a right answer, the card moves up one box, but never higher than 5. After a wrong one, it goes back to box 1.',
      headers: ['stdbool.h'],
      above: CARD,
      write: answered,
      main: c`Card c = {"perro", "dog", 3};
answered(&c, true);
printf("%d ", c.box);
answered(&c, true);
answered(&c, true);
printf("%d ", c.box);
answered(&c, false);
printf("%d\n", c.box);`,
      hint: 'Three cases: wrong, right with a box below 5, and right in box 5, where nothing changes.',
      shows: '4 5 1',
      again: { swap: [['"dog", 3', '"dog", 1']], shows: '2 4 1' },
    }),
    fnTask('easy', 'How far am I?', {
      prompt: 'Write `count_box`. It returns how many of the `count` cards are in this box.',
      above: CARD,
      write: c`int count_box(const Card cards[], int count, int box) {
    int found = 0;
    for (int i = 0; i < count; i++) {
        if (cards[i].box == box) {
            found++;
        }
    }
    return found;
}`,
      main: c`Card cards[] = {{"perro", "dog", 1}, {"gato", "cat", 5}, {"pan", "bread", 1}};
for (int box = 1; box <= 5; box++) {
    printf("box %d: %d\n", box, count_box(cards, 3, box));
}`,
      hint: 'A loop over the cards, and a counter that begins with 0.',
      shows: 'box 1: 2\nbox 2: 0\nbox 3: 0\nbox 4: 0\nbox 5: 1',
      again: { swap: [['"cat", 5', '"cat", 4']], shows: 'box 1: 2\nbox 2: 0\nbox 3: 0\nbox 4: 1\nbox 5: 0' },
    }),
    fnTask('medium', 'From a line to a card', {
      prompt: 'Write `read_card`. From a line like `perro=dog`, it makes a card in box 1. The line may end with `\\n`, which doesn\'t belong to the card. Return `false`, and change nothing, if there is no `=`, if one of the sides is empty, or if one is too long for its array.',
      headers: ['string.h', 'stdbool.h'],
      above: CARD,
      write: readCard,
      main: c`Card c = {"?", "?", 0};
const char *line = "perro=dog\n";
bool good = read_card(line, &c);
printf("%d: %s, %s, box %d\n", good, c.front, c.back, c.box);`,
      hint: '`strcspn(line, "=\\n")` gives the index of the first `=` or `\\n`. If there is no `=` there, stop. What follows is the back, and it goes up to the next `\\n`. Check both lengths **before** you copy, and remember the end mark.',
      shows: '1: perro, dog, box 1',
      again: [{ swap: [['"perro=dog\\n"', '"pan=bread"']], shows: '1: pan, bread, box 1' }, { swap: [['"perro=dog\\n"', '"perro dog\\n"']], shows: '0: ?, ?, box 0' }],
      tests: [
        ['An empty side', isTrue('({ Card k = {"?", "?", 0}; !read_card("=dog\\n", &k) && !read_card("perro=\\n", &k) && !read_card("", &k) && !read_card("perro=", &k) && k.box == 0; })')],
        ['Too long by one', isTrue('({ Card k = {"?", "?", 0}; !read_card("123456789012345678901234567890=a", &k) && !read_card("a=123456789012345678901234567890", &k) && k.box == 0 && strcmp(k.front, "?") == 0; })')],
        ['Just short enough', isTrue('({ Card k = {"?", "?", 0}; read_card("12345678901234567890123456789=12345678901234567890123456789\\n", &k) && strlen(k.front) == 29 && strlen(k.back) == 29; })')],
      ],
    }),
    fnTask('medium', 'Be kind to the user', {
      prompt: 'Somebody types ` Dog`, and the program says that it is wrong? Write `is_right`. It compares an answer with the back of a card, but large and small letters count as the same, and so do spaces and `\\n` before and after the answer.',
      headers: ['ctype.h', 'string.h', 'stdbool.h'],
      write: isRight,
      main: c`const char *answer = "  Dog \n";
printf("%s\n", is_right(answer, "dog") ? "Right!" : "No");`,
      hint: '`answer` is a pointer of your own, so you may move it on while there is a space. Then find the length without the spaces at the end. Is it the same as `strlen(back)`? Then compare letter by letter with `tolower`.',
      shows: 'Right!',
      again: { swap: [['"  Dog \\n"', '"  Do g \\n"']], shows: 'No' },
      calls: [['is_right("dogs", "dog")', false], ['is_right("do", "dog")', false], ['is_right("ice cream\\n", "Ice cream")', true], ['is_right("  ", "dog")', false], ['is_right("", "")', true]],
    }),
    fnTask('medium', 'Which card is next?', {
      prompt: 'Words that you don\'t know should come more often. Write `next_card`. It returns the address of the card in the **lowest** box, and with several of them, the first one. Cards in box 5 are learned, and are never asked. If there is nothing left to learn, return `NULL`.',
      above: CARD,
      write: nextCard,
      main: c`Card cards[] = {{"perro", "dog", 3}, {"gato", "cat", 2}, {"pan", "bread", 2}};
Card *c = next_card(cards, 3);
printf("%s\n", c == NULL ? "all learned" : c->front);`,
      hint: 'Begin with `Card *next = NULL;`. A card is better if it is below box 5, and if `next` is still `NULL` or in a higher box.',
      shows: 'gato',
      again: [{ swap: [['"bread", 2', '"bread", 1']], shows: 'pan' }, { swap: [['"dog", 3', '"dog", 5'], ['"cat", 2', '"cat", 5'], ['"bread", 2', '"bread", 5']], shows: 'all learned' }],
      tests: [['No cards at all', isTrue('({ Card k[1] = {{"a", "b", 1}}; next_card(k, 0) == NULL && next_card(k, 1) == k; })')]],
    }),
    fnTask('hard', 'Test it yourself', {
      prompt: 'Here is `answered` again. Write `test_answered`, which tests it with `assert`. The check then builds mistakes into `answered`, one after the other, and your tests have to find each of them: with wrong answers, right answers, and in the highest box.',
      starter: fnProgram(join(CARD, answered, c`void test_answered(void) {
    // Write your tests here

}`), testMain, ['assert.h', 'stdbool.h']),
      answer: fnProgram(join(CARD, answered, c`void test_answered(void) {
    Card c = {"perro", "dog", 1};
    for (int box = 2; box <= 5; box++) {
        answered(&c, true);
        assert(c.box == box);
    }
    answered(&c, true);
    assert(c.box == 5);
    answered(&c, false);
    assert(c.box == 1);
}`), testMain, ['assert.h', 'stdbool.h']),
      hint: 'Make a card, call `answered(&c, true);`, and then for example `assert(c.box == 2);`. What must happen in box 4? In box 5? And after a wrong answer?',
      shows: 'all good',
      tests: [
        ['Finds: a card gets into box 6', stopsWith(['c->box < 5', 'c->box < 6'])],
        ['Finds: a card never gets into box 5', stopsWith(['c->box < 5', 'c->box < 4'])],
        ['Finds: a wrong answer leads to box 2', stopsWith(['c->box = 1', 'c->box = 2'])],
        ['Finds: a card jumps over a box', stopsWith(['c->box++', 'c->box += 2'])],
        ['Finds: right and wrong are mixed up', stopsWith(['if (!right)', 'if (right)'])],
      ],
    }),
    fnTask('hard', 'As many as you like', {
      prompt: 'Write `read_cards`. It reads lines from the input until there is an empty line, or no more input. Each good line becomes a card, and bad lines are skipped. Nobody knows how many there will be, so the list has to grow. Return the list, and store the number of cards in `*count`. Without any cards, the list may be `NULL`.',
      headers: H,
      above: join(CARD, showCard, readCard),
      write: readCards,
      main: c`int count = 0;
Card *cards = read_cards(&count);
for (int i = 0; i < count; i++) {
    show_card(&cards[i]);
}
printf("%d cards\n", count);
free(cards);`,
      input: 'perro=dog\nhello\ngato=cat\n\npan=bread\n',
      hint: '`while (fgets(line, sizeof(line), stdin) && line[0] != \'\\n\')`. When the list is full, use `realloc` with twice the room, and keep the result in another pointer until you have checked it.',
      shows: 'perro = dog (box 1)\ngato = cat (box 1)\n2 cards',
      again: [
        { input: Array.from({ length: 20 }, (_, i) => `w${i}=x${i}\n`).join(''), shows: `${Array.from({ length: 20 }, (_, i) => `w${i} = x${i} (box 1)`).join('\n')}\n20 cards` },
        { input: '\nperro=dog\n', shows: '0 cards' },
      ],
    }),
    fnTask('expert', 'The first version', {
      prompt: 'Now everything comes together. Write `practise`. It goes through the cards once, and shows the front of each with a `?`, reads the answer, and shows `Right!` or the correct answer. It moves each card to its new box, and returns the number of right answers. When there is no more input, it stops.\n\n```text\nperro?\nRight!\ngato?\nNo: cat\n```\n\nThe input has the cards first, then an empty line, and then the answers.',
      headers: ['ctype.h', ...H],
      above: join(CARD, showCard, answered, readCard, isRight, readCards),
      write: c`int practise(Card cards[], int count) {
    int right = 0;
    char answer[100];
    for (int i = 0; i < count; i++) {
        printf("%s?\n", cards[i].front);
        if (!fgets(answer, sizeof(answer), stdin)) {
            break;
        }
        bool good = is_right(answer, cards[i].back);
        if (good) {
            printf("Right!\n");
            right++;
        } else {
            printf("No: %s\n", cards[i].back);
        }
        answered(&cards[i], good);
    }
    return right;
}`,
      main: c`int count = 0;
Card *cards = read_cards(&count);
int right = practise(cards, count);
printf("%d of %d\n", right, count);
for (int i = 0; i < count; i++) {
    show_card(&cards[i]);
}
free(cards);`,
      input: 'perro=dog\ngato=cat\n\nDog\ncow\n',
      hint: 'All the parts are there: `is_right` compares, and `answered` moves the card. Keep the result of `is_right` in a variable, because you need it twice. If `fgets` gives nothing, leave the loop with `break`.',
      shows: 'perro?\nRight!\ngato?\nNo: cat\n1 of 2\nperro = dog (box 2)\ngato = cat (box 1)',
      again: [
        { input: 'pan=bread\nqueso=cheese\nagua=water\n\n bread\nCHEESE\n', shows: 'pan?\nRight!\nqueso?\nRight!\nagua?\n2 of 3\npan = bread (box 2)\nqueso = cheese (box 2)\nagua = water (box 1)' },
        { input: '\n', shows: '0 of 0' },
      ],
    }),
    filesTask('expert', 'Ready to grow', {
      prompt: 'The program works, so now it is time to tidy up. The cards become a module, closed like a box. The header says exactly what each function does. Write the whole of `deck.c`. The texts can be of any length, and the deck owns copies of them. When `deck_free` is done, no memory may be left over.',
      files: {
        'deck.h': deckH,
        'deck.c': unit(['stdlib.h', 'string.h', '"deck.h"'], c`typedef struct {
    char *front, *back;
    int box;
} Card;

struct Deck {
    Card *cards;
    int count, room;
};

Deck *deck_new(void) {
    return calloc(1, sizeof(Deck));
}

void deck_free(Deck *d) {
    if (d == NULL) {
        return;
    }
    for (int i = 0; i < d->count; i++) {
        free(d->cards[i].front);
        free(d->cards[i].back);
    }
    free(d->cards);
    free(d);
}

bool deck_add(Deck *d, const char front[], const char back[]) {
    if (d->count == d->room) {
        int room = d->room == 0 ? 8 : d->room * 2;
        Card *more = realloc(d->cards, room * sizeof(Card));
        if (more == NULL) {
            return false;
        }
        d->cards = more;
        d->room = room;
    }
    Card c = {strdup(front), strdup(back), 1};
    if (c.front == NULL || c.back == NULL) {
        free(c.front);
        free(c.back);
        return false;
    }
    d->cards[d->count] = c;
    d->count++;
    return true;
}

static Card *next_card(const Deck *d) {
    Card *next = NULL;
    for (int i = 0; i < d->count; i++) {
        Card *c = &d->cards[i];
        if (c->box < 5 && (next == NULL || c->box < next->box)) {
            next = c;
        }
    }
    return next;
}

const char *deck_question(const Deck *d) {
    const Card *c = next_card(d);
    return c == NULL ? NULL : c->front;
}

bool deck_answer(Deck *d, const char answer[]) {
    Card *c = next_card(d);
    if (c == NULL) {
        return false;
    }
    bool right = strcmp(answer, c->back) == 0;
    c->box = right ? c->box + 1 : 1;
    return right;
}`),
        'main.c': programWith(['"deck.h"'], c`const char *answers[] = {"dog", "cow", "dog", "cat"};
Deck *d = deck_new();
if (d == NULL) {
    return 1;
}
deck_add(d, "perro", "dog");
deck_add(d, "gato", "cat");
for (int i = 0; i < 4 && deck_question(d) != NULL; i++) {
    printf("%s? ", deck_question(d));
    printf("%s\n", deck_answer(d, answers[i]) ? "Right!" : "No");
}
deck_free(d);`),
      },
      starter: { 'deck.c': unit(['stdlib.h', 'string.h', '"deck.h"'], '// Write the module here') },
      hint: 'First the two structs: a card with two `char *` and its box, and `struct Deck` with a list that grows. A private function `static Card *next_card(const Deck *d)` helps both `deck_question` and `deck_answer`. In `deck_free`, the texts go first, then the list, and then the deck.',
      shows: 'perro? Right!\ngato? No\ngato? No\ngato? Right!',
      again: { swap: [['"cow"', '"cat"']], shows: 'perro? Right!\ngato? Right!\nperro? Right!\ngato? Right!' },
      tests: [
        ['A learned card is never asked again', isTrue('({ Deck *k = deck_new(); deck_add(k, "pan", "bread"); int good = 1; for (int i = 0; i < 4; i++) good = good && deck_question(k) != NULL && deck_answer(k, "bread"); good = good && deck_question(k) == NULL && !deck_answer(k, "bread"); deck_free(k); good; })')],
        ['Keeps copies, and many cards', isTrue('({ Deck *k = deck_new(); char t[] = "a"; int good = 1; for (int i = 0; i < 26; i++) { t[0] = 97 + i; good = good && deck_add(k, t, t); } good = good && deck_question(k)[0] == 97 && deck_answer(k, "a") && deck_question(k)[0] == 98; deck_free(k); good; })')],
        ['An empty deck, and no deck', isTrue('({ Deck *k = deck_new(); int good = deck_question(k) == NULL && !deck_answer(k, ""); deck_free(k); deck_free(NULL); good; })')],
        ['The details stand in deck.c', matches('#include "deck\\.h"[\\s\\S]*struct\\s+Deck\\s*\\{')],
      ],
    }),
  ],
  questions: [
    mc('What comes first in a project of your own?', ['A few sentences about what the program does', 'The fastest algorithm', 'A nice logo', 'The last function'], 0,
      'Whatever isn\'t in these sentences waits for later.'),
    mc('Why should the first version be small?', ['It gets finished, and can grow from there', 'C allows only small programs', 'Large programs are always wrong', 'Then it needs no tests'], 0,
      'A small program that works is worth more than half of a large one.'),
    mc('Where do mistakes hide most often?', ['At the edges: empty, full, first, last', 'In the middle', 'In the comments', 'In `printf`'], 0,
      'So these are the values to test first.'),
    mc('What does `-fsanitize=address` do on your own computer?', ['It stops the program at a mistake with memory, and says where', 'It frees all memory by itself', 'It makes the program smaller', 'It repairs the mistakes'], 0,
      'It only finds mistakes. Repairing them is up to you.'),
    mc('And if you forget to switch these checks on?', ['A mistake with memory may go unnoticed, and do harm later', 'The program can\'t be compiled', 'Nothing, C always checks', 'Then `malloc` doesn\'t work'], 0,
      'C itself doesn\'t check. That is why the switch is so important.'),
    mc('What does `fopen` return if the file doesn\'t exist?', ['`NULL`', 'An empty text', '`-1`', 'A new file, always'], 0,
      'So check it, just like the result of `malloc`.'),
    mc('A card is in box 4, and the answer is wrong. Where does it go?', ['Into box 1', 'Into box 3', 'Into box 5', 'It stays in box 4'], 0,
      'So it soon comes again.', fnGives('1', join(CARD, answered), c`Card c = {"perro", "dog", 4};
answered(&c, false);
printf("%d\n", c.box);`, ['stdbool.h'])),
    mc('You are stuck. What helps the most?', ['Make the problem smaller, until something works', 'Begin again from the start', 'Write much more code at once', 'Switch the warnings off'], 0,
      'Then add one thing after the other.'),
    qShort('Which function closes a file that was opened with `fopen`?', 'fclose', 'Like `free` for memory: whatever you open, you also close.'),
  ],
})
