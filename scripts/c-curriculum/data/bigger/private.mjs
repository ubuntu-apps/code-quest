// Bigger programs: Private parts: static. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, avoids, c, files, filesExample, filesTask, header, isTrue, makeTopic, matches, mc, programWith, qShort, snippet, unit } from '../_builders.mjs'

const counterH = header('counter.h', c`void count_one(void);
int counted(void);`)
const counterC = unit(['"counter.h"'], c`static int count = 0;

void count_one(void) {
    count++;
}

int counted(void) {
    return count;
}`)
const counterMain = programWith(['"counter.h"'], c`count_one();
count_one();
printf("%d\n", counted());`)

export default makeTopic({
  id: 'private_parts',
  title: 'Private parts: static and extern',
  paragraphs: [
    'A TV has a few buttons on the outside. All the rest is hidden in the box, so nobody can break it by accident. A module should be like that too: few functions in the header, and everything else private.',
    'With `static` before it, a function or a variable outside all functions belongs to **its file only**:',
    filesExample({ 'counter.h': counterH, 'counter.c': counterC, 'main.c': counterMain }),
    '`main.c` can\'t touch `count` itself, only the two functions from the header. So if the number is ever wrong, you know that the mistake must be in `counter.c`. In a big program, that is worth gold.',
    'Another gain: names can\'t collide. Two files may both have a private function `check`, and each uses its own. Without `static`, the linker would find `check` twice.',
    'Careful, `static` has two meanings:\n\n```text\noutside functions  only this file\ninside a function  keeps its value\n```',
    'And if a variable should really be shared? Then it stands in **one** `.c` file, and the header says `extern int level;`, which means "it exists somewhere else". Do this rarely. A variable that everybody can change is hard to follow, and a function is nearly always better.',
  ],
  sandboxCode: files({ 'counter.h': counterH, 'counter.c': counterC, 'main.c': counterMain }),
  sandboxSnippets: [
    snippet('Two with one name', files({
      'cat.c': unit(['stdio.h'], c`static void speak(void) {
    printf("miaow\n");
}

void cat(void) {
    speak();
}`),
      'dog.c': unit(['stdio.h'], c`static void speak(void) {
    printf("woof\n");
}

void dog(void) {
    speak();
}`),
      'main.c': c`void cat(void);
void dog(void);

int main(void) {
    cat();
    dog();
    return 0;
}`,
    })),
    snippet('Private is private', files({
      'counter.h': `// Shows an error: count belongs to counter.c.\n${counterH}`,
      'counter.c': counterC,
      'main.c': programWith(['"counter.h"'], c`count = 100;
printf("%d\n", counted());`),
    })),
    snippet('Shared with extern', files({
      'settings.h': header('settings.h', 'extern int volume;'),
      'settings.c': unit(['"settings.h"'], 'int volume = 5;'),
      'main.c': programWith(['"settings.h"'], c`volume++;
printf("%d\n", volume);`),
    })),
  ],
  readMore: CPPREF('language/storage_duration', 'cppreference: static and extern'),
  challenges: [
    filesTask('easy', 'Hide it', {
      prompt: 'Nobody outside should be able to change `level`. Make the variable private to `game.c`.',
      files: {
        'game.h': header('game.h', c`void next_level(void);
int current_level(void);`),
        'game.c': unit(['"game.h"'], c`static int level = 1;

void next_level(void) {
    level++;
}

int current_level(void) {
    return level;
}`),
        'main.c': programWith(['"game.h"'], c`next_level();
printf("level %d\n", current_level());`),
      },
      starter: { 'game.c': unit(['"game.h"'], c`int level = 1;

void next_level(void) {
    level++;
}

int current_level(void) {
    return level;
}`) },
      hint: 'One word before `int level = 1;`.',
      shows: 'level 2',
      again: { swap: [['level = 1', 'level = 4']], shows: 'level 5' },
      tests: [['level is private', matches('static\\s+int\\s+level')]],
    }),
    filesTask('easy', 'The same name twice', {
      prompt: 'Both files have a function `helper`, and the linker complains. Neither is needed outside. Repair both files without changing a name.',
      files: {
        'sum.c': c`static int helper(int n) {
    return n + 1;
}

int up(int n) {
    return helper(n);
}`,
        'less.c': c`static int helper(int n) {
    return n - 1;
}

int down(int n) {
    return helper(n);
}`,
        'main.c': unit(['stdio.h'], c`int up(int n);
int down(int n);

int main(void) {
    int n = 5;
    printf("%d %d\n", up(n), down(n));
    return 0;
}`),
      },
      starter: {
        'sum.c': c`int helper(int n) {
    return n + 1;
}

int up(int n) {
    return helper(n);
}`,
        'less.c': c`int helper(int n) {
    return n - 1;
}

int down(int n) {
    return helper(n);
}`,
      },
      hint: '`static` before both functions with the name `helper`.',
      shows: '6 4',
      again: { swap: [['n = 5', 'n = 0']], shows: '1 -1' },
      tests: [['Both are static', matches('static\\s+int\\s+helper[\\s\\S]*static\\s+int\\s+helper')]],
    }),
    filesTask('easy', 'Ask politely', {
      prompt: '`main.c` wants the number of coins, but the variable is private. Add a function `coin_count` to `purse.c` that returns it, and its prototype to `purse.h`.',
      files: {
        'purse.h': header('purse.h', c`void put_in(int coins);
int coin_count(void);`),
        'purse.c': unit(['"purse.h"'], c`static int coins_inside = 0;

void put_in(int coins) {
    coins_inside += coins;
}

int coin_count(void) {
    return coins_inside;
}`),
        'main.c': programWith(['"purse.h"'], c`put_in(3);
put_in(4);
printf("%d\n", coin_count());`),
      },
      starter: {
        'purse.h': header('purse.h', 'void put_in(int coins);'),
        'purse.c': unit(['"purse.h"'], c`static int coins_inside = 0;

void put_in(int coins) {
    coins_inside += coins;
}`),
      },
      hint: 'The function has no parameters: `int coin_count(void)`. It only returns the variable.',
      shows: '7',
      again: { swap: [['put_in(4)', 'put_in(40)']], shows: '43' },
      tests: [['The variable stays private', matches('static\\s+int\\s+coins_inside')]],
    }),
    filesTask('medium', 'Guard the volume', {
      prompt: 'The volume must always stay from 0 to 10. Make `volume` private in `sound.c`, and write `set_volume` (a value outside is moved to the nearest end) and `get_volume`. Both are in the header.',
      files: {
        'sound.h': header('sound.h', c`void set_volume(int value);
int get_volume(void);`),
        'sound.c': unit(['"sound.h"'], c`static int volume = 5;

void set_volume(int value) {
    if (value < 0) {
        value = 0;
    }
    if (value > 10) {
        value = 10;
    }
    volume = value;
}

int get_volume(void) {
    return volume;
}`),
        'main.c': programWith(['"sound.h"'], c`printf("%d\n", get_volume());
set_volume(99);
printf("%d\n", get_volume());
set_volume(7);
printf("%d\n", get_volume());`),
      },
      starter: { 'sound.c': unit(['"sound.h"'], '// It begins with 5') },
      hint: '`static int volume = 5;` at the top. In `set_volume`, repair the value first, and then store it.',
      shows: '5\n10\n7',
      again: { swap: [['set_volume(99)', 'set_volume(-3)']], shows: '5\n0\n7' },
      calls: [['({ set_volume(10); get_volume(); })', 10]],
      tests: [['volume is private', matches('static\\s+int\\s+volume')]],
    }),
    filesTask('medium', 'Too many buttons', {
      prompt: 'Only `is_strong` is needed outside. Make the three helpers private, and take their prototypes out of the header.',
      files: {
        'password.h': header('password.h', c`// At least 8 characters, with a digit and a capital letter.
bool is_strong(const char text[]);`, ['stdbool.h']),
        'password.c': unit(['ctype.h', 'string.h', '"password.h"'], c`static bool long_enough(const char text[]) {
    return strlen(text) >= 8;
}

static bool has_digit(const char text[]) {
    for (int i = 0; text[i] != '\0'; i++) {
        if (isdigit(text[i])) {
            return true;
        }
    }
    return false;
}

static bool has_capital(const char text[]) {
    for (int i = 0; text[i] != '\0'; i++) {
        if (isupper(text[i])) {
            return true;
        }
    }
    return false;
}

bool is_strong(const char text[]) {
    return long_enough(text) && has_digit(text) && has_capital(text);
}`),
        'main.c': programWith(['"password.h"'], c`const char *word = "Blue4Horses";
printf("%s\n", is_strong(word) ? "strong" : "weak");`),
      },
      starter: {
        'password.h': header('password.h', c`bool long_enough(const char text[]);
bool has_digit(const char text[]);
bool has_capital(const char text[]);
bool is_strong(const char text[]);`, ['stdbool.h']),
        'password.c': unit(['ctype.h', 'string.h', '"password.h"'], c`bool long_enough(const char text[]) {
    return strlen(text) >= 8;
}

bool has_digit(const char text[]) {
    for (int i = 0; text[i] != '\0'; i++) {
        if (isdigit(text[i])) {
            return true;
        }
    }
    return false;
}

bool has_capital(const char text[]) {
    for (int i = 0; text[i] != '\0'; i++) {
        if (isupper(text[i])) {
            return true;
        }
    }
    return false;
}

bool is_strong(const char text[]) {
    return long_enough(text) && has_digit(text) && has_capital(text);
}`),
      },
      hint: '`static` before the three helpers. In the header, only one line stays.',
      shows: 'strong',
      again: { swap: [['"Blue4Horses"', '"Horses"']], shows: 'weak' },
      tests: [
        ['Three helpers are static', matches('(?:static\\s+bool[\\s\\S]*){3}')],
        ['is_strong isn\'t', matches('^(?![\\s\\S]*static\\s+bool\\s+is_strong)')],
        ['The header has one prototype', matches('^(?![\\s\\S]*bool\\s+(?:long_enough|has_digit|has_capital)\\s*\\([^)]*\\)\\s*;[\\s\\S]*#include "password\\.h")')],
      ],
    }),
    filesTask('medium', 'One for all', {
      prompt: 'This is one of the rare cases for a shared variable. `debug_on` should be used by both files, but `extern` is missing, so each file makes its own. Repair the header, and make the variable once, in `log.c`, with the value 1.',
      files: {
        'log.h': header('log.h', c`extern int debug_on;

void log_text(const char text[]);`),
        'log.c': unit(['stdio.h', '"log.h"'], c`int debug_on = 1;

void log_text(const char text[]) {
    if (debug_on) {
        printf("log: %s\n", text);
    }
}`),
        'main.c': programWith(['"log.h"'], c`log_text("start");
debug_on = 0;
log_text("middle");
debug_on = 1;
log_text("end");`),
      },
      starter: {
        'log.h': header('log.h', c`int debug_on = 1;

void log_text(const char text[]);`),
        'log.c': unit(['stdio.h', '"log.h"'], c`void log_text(const char text[]) {
    if (debug_on) {
        printf("log: %s\n", text);
    }
}`),
      },
      hint: 'In the header: `extern int debug_on;`, without a value. In `log.c`: `int debug_on = 1;`.',
      shows: 'log: start\nlog: end',
      again: { swap: [['debug_on = 0;', 'debug_on = 1;']], shows: 'log: start\nlog: middle\nlog: end' },
      tests: [['Uses extern', matches('extern\\s+int\\s+debug_on\\s*;')]],
    }),
    filesTask('hard', 'A module with a memory', {
      prompt: 'Write `average.c`. `add_value` takes a number, `average` returns the average of all so far (0 if there are none), and `reset` begins again. Keep the sum and the count private.',
      files: {
        'average.h': header('average.h', c`void add_value(double value);
double average(void);
void reset(void);`),
        'average.c': unit(['"average.h"'], c`static double sum = 0;
static int count = 0;

void add_value(double value) {
    sum += value;
    count++;
}

double average(void) {
    return count == 0 ? 0 : sum / count;
}

void reset(void) {
    sum = 0;
    count = 0;
}`),
        'main.c': programWith(['"average.h"'], c`add_value(4);
add_value(7);
printf("%.2f\n", average());
reset();
printf("%.2f\n", average());
add_value(1.5);
printf("%.2f\n", average());`),
      },
      starter: { 'average.c': unit(['"average.h"'], '// Write the module here') },
      hint: 'Two `static` variables at the top, and three short functions. Don\'t divide by 0.',
      shows: '5.50\n0.00\n1.50',
      again: { swap: [['add_value(7)', 'add_value(8)']], shows: '6.00\n0.00\n1.50' },
      tests: [['Both variables are private', matches('static[^;(]*;[\\s\\S]*static[^;(]*;|static\\s+\\w+\\s+\\w+[^;]*,\\s*\\w+|static\\s+struct')]],
    }),
    filesTask('hard', 'Tickets with numbers', {
      prompt: 'Write `tickets.c` for a waiting room. `new_ticket` gives the next number, beginning with 1. `call_next` returns the number whose turn it is now, or 0 if nobody is waiting. `waiting` tells how many are waiting. Everything else is private.',
      files: {
        'tickets.h': header('tickets.h', c`int new_ticket(void);
int call_next(void);
int waiting(void);`),
        'tickets.c': unit(['"tickets.h"'], c`static int given = 0;
static int called = 0;

int waiting(void) {
    return given - called;
}

int new_ticket(void) {
    given++;
    return given;
}

int call_next(void) {
    if (waiting() == 0) {
        return 0;
    }
    called++;
    return called;
}`),
        'main.c': programWith(['"tickets.h"'], c`new_ticket();
new_ticket();
printf("ticket %d\n", new_ticket());
printf("now %d\n", call_next());
printf("%d waiting\n", waiting());
call_next();
call_next();
printf("now %d\n", call_next());`),
      },
      starter: { 'tickets.c': unit(['"tickets.h"'], '// Write the module here') },
      hint: 'You need no list. Two numbers are enough: how many tickets were given, and which was called last.',
      shows: 'ticket 3\nnow 1\n2 waiting\nnow 0',
      tests: [
        ['After an empty room, it goes on counting', isTrue('({ int a = new_ticket(), b = call_next(), none = call_next(), d = new_ticket(); a == 1 && b == 1 && none == 0 && d == 2 && waiting() == 1; })')],
        ['The variables are private', matches('static\\s+int')],
      ],
    }),
    filesTask('expert', 'Who changed it?', {
      prompt: 'Every file changes `balance` directly, and somewhere it becomes negative. Make it private in `bank.c`, and offer `deposit`, `withdraw` (returns `false` and changes nothing if there isn\'t enough) and `balance_now`. Then change `shop.c` so that it uses `withdraw`, and shows `not enough` if that fails.',
      files: {
        'bank.h': header('bank.h', c`void deposit(int amount);
bool withdraw(int amount);
int balance_now(void);`, ['stdbool.h']),
        'bank.c': unit(['"bank.h"'], c`static int balance = 0;

void deposit(int amount) {
    balance += amount;
}

bool withdraw(int amount) {
    if (amount > balance) {
        return false;
    }
    balance -= amount;
    return true;
}

int balance_now(void) {
    return balance;
}`),
        'shop.c': unit(['stdio.h', '"bank.h"'], c`void buy(const char thing[], int price) {
    if (withdraw(price)) {
        printf("%s bought\n", thing);
    } else {
        printf("not enough\n");
    }
}`),
        'main.c': unit(['stdio.h', '"bank.h"'], c`void buy(const char thing[], int price);

int main(void) {
    deposit(50);
    buy("Book", 30);
    buy("Game", 40);
    printf("%d left\n", balance_now());
    return 0;
}`),
      },
      starter: {
        'bank.h': header('bank.h', 'extern int balance;', ['stdbool.h']),
        'bank.c': unit(['"bank.h"'], 'int balance = 0;'),
        'shop.c': unit(['stdio.h', '"bank.h"'], c`void buy(const char thing[], int price) {
    balance -= price;
    printf("%s bought\n", thing);
}`),
      },
      hint: 'Begin with `static int balance`. The compiler then shows you every place that used it directly. In the header, three prototypes replace the `extern` line.',
      shows: 'Book bought\nnot enough\n20 left',
      again: { swap: [['deposit(50)', 'deposit(70)']], shows: 'Book bought\nGame bought\n0 left' },
      tests: [['balance is private', matches('static\\s+int\\s+balance')], ['No extern any more', avoids('extern')]],
    }),
    filesTask('expert', 'Hidden, but fast', {
      prompt: '`prime` is slow, because it works everything out again each time. Give `primes.c` a private memory: `result[n]` is 0 (not known yet), 1 (prime) or 2 (not prime) for the numbers up to 999. Outside, nothing changes. `checks_done` tells how many numbers were really worked out.',
      files: {
        'primes.h': header('primes.h', c`// Works for n from 0 to 999.
bool prime(int n);
int checks_done(void);`, ['stdbool.h']),
        'primes.c': unit(['"primes.h"'], c`static int checks = 0;
static char result[1000];

static bool work_out(int n) {
    checks++;
    if (n < 2) {
        return false;
    }
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            return false;
        }
    }
    return true;
}

bool prime(int n) {
    if (result[n] == 0) {
        result[n] = work_out(n) ? 1 : 2;
    }
    return result[n] == 1;
}

int checks_done(void) {
    return checks;
}`),
        'main.c': programWith(['"primes.h"'], c`int found = 0;
for (int round = 0; round < 5; round++) {
    found = 0;
    for (int n = 0; n < 100; n++) {
        found += prime(n);
    }
}
printf("%d primes\n", found);
printf("%d checks\n", checks_done());`),
      },
      starter: { 'primes.c': unit(['"primes.h"'], c`static int checks = 0;

static bool work_out(int n) {
    checks++;
    if (n < 2) {
        return false;
    }
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            return false;
        }
    }
    return true;
}

bool prime(int n) {
    return work_out(n);
}

int checks_done(void) {
    return checks;
}`) },
      hint: 'A variable outside of functions begins with 0 by itself: `static char result[1000];`. In `prime`, call `work_out` only if `result[n]` is 0.',
      shows: '25 primes\n100 checks',
      again: { swap: [['n < 100', 'n < 10']], shows: '4 primes\n10 checks' },
      tests: [['999 works too', isTrue('!prime(999) && !prime(999) && prime(997) && checks_done() == 2')]],
    }),
  ],
  questions: [
    mc('What does `static` do before a function?', ['Only its own file can use it', 'It runs only once', 'It becomes faster', 'It can\'t change'], 0,
      'It is private.'),
    mc('What does `static` do before a variable **inside** a function?', ['It keeps its value between the calls', 'It makes it a constant', 'It shares it with all files', 'It frees it'], 0,
      'The same word, but another meaning.'),
    mc('What is good about a private variable?', ['Only a few functions can change it, so mistakes are easy to find', 'It needs less memory', 'It is always 0', 'It can be used everywhere'], 0,
      'You only have to look at one file.'),
    mc('Two files have a function `helper` without `static`. What happens?', ['The linker finds it twice', 'Each uses its own', 'The first one wins', 'Nothing'], 0,
      'With `static`, each uses its own.', { code: files({ 'a.c': c`int helper(void) {
    return 1;
}`, 'main.c': unit(['stdio.h'], c`int helper(void) {
    return 2;
}

int main(void) {
    printf("%d\n", helper());
    return 0;
}`) }), error: 'duplicate symbol' }),
    mc('What does `extern int level;` in a header mean?', ['The variable exists in one of the .c files', 'It makes a new variable', 'It is a constant', 'It is private'], 0,
      'It only says that it is there.'),
    mc('Does a private function belong in the header?', ['No', 'Yes, always', 'Only its name', 'Only with extern'], 0,
      'The header shows what others may use.'),
    mc('What is usually better than a shared variable?', ['A function that returns or changes it', 'Two shared variables', 'A macro', 'A magic number'], 0,
      'It can check the value first.'),
    mc('What value does `static int count;` outside of functions begin with?', ['0', 'Something left over', '1', 'It is an error'], 0,
      'That is only true for variables outside of functions and `static` ones.'),
    qShort('Which word makes a variable outside of functions private to its file?', 'static', 'The opposite, for shared ones, is `extern` in a header.'),
  ],
})
