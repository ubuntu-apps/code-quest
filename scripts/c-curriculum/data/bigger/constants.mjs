// Bigger programs: No more magic numbers. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnGives, fnProgram, fnExample, fnFails, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'constants',
  title: 'No more magic numbers',
  paragraphs: [
    'What does this line do?',
    '```c\nif (n > 86400) {\n```',
    'Nobody can tell. A number without a name is called a **magic number**. In a small program you still remember what it means. In a big one, you or somebody else will ask that question in half a year. So give it a name:',
    fnExample('#define SECONDS_PER_DAY (24 * 60 * 60)', c`int n = 90000;
if (n > SECONDS_PER_DAY) {
    printf("More than a day\n");
}`),
    'There are three ways to make such a name:\n\n```text\n#define SIZE 5        swaps text\nconst int SIZE = 5;   a variable\nenum { SIZE = 5 };    whole number\n```',
    '`#define` isn\'t a variable. Before the compiler starts, every `SIZE` in the code is replaced by `5`, just as you would do it in a text editor. That is why it has no type, no `=` and no semicolon. And that is why a calculation needs brackets: without them, `2 * WIDTH` with `#define WIDTH 3 + 1` becomes `2 * 3 + 1`.',
    '`const` makes a real variable that can\'t change. The compiler knows its type, and can warn you. `enum` is good for a group of whole numbers, and also for the size of an array.',
    'Names of constants are written in CAPITALS. If a constant follows from others, let C work it out. Then you only ever change **one** place.',
  ],
  sandboxCode: fnProgram(c`#define ROWS 3
#define COLUMNS 5
#define SEATS (ROWS * COLUMNS)

const double PRICE = 7.50;`, c`printf("%d rows with %d seats\n", ROWS, COLUMNS);
printf("%d seats\n", SEATS);
printf("Full house: %.2f\n", SEATS * PRICE);`),
  sandboxSnippets: [
    snippet('Forgotten brackets', fnProgram(c`#define WIDTH 3 + 1
#define SAFE (3 + 1)`, c`printf("%d\n", 2 * WIDTH);
printf("%d\n", 2 * SAFE);`)),
    snippet('An enum for a size', fnProgram('enum { DAYS = 7, WEEKS = 2 };', c`int steps[DAYS * WEEKS] = {0};
printf("%d places\n", (int)(sizeof(steps) / sizeof(steps[0])));`)),
    snippet('A const can\'t change', fnProgram(c`// Shows an error: TAX is a const.
const double TAX = 0.2;`, c`TAX = 0.3;
printf("%.1f\n", TAX);`)),
  ],
  readMore: CPPREF('preprocessor/replace', 'cppreference: #define'),
  challenges: [
    fnTask('easy', 'Give it a name', {
      prompt: 'Replace the magic number 12 in both places by a constant with the name `MONTHS`. The check then changes it.',
      starter: fnProgram('// Make MONTHS here', c`double rent = 500;
printf("%d months\n", 12);
printf("%.0f a year\n", rent * 12);`),
      answer: fnProgram('#define MONTHS 12', c`double rent = 500;
printf("%d months\n", MONTHS);
printf("%.0f a year\n", rent * MONTHS);`),
      hint: '`#define MONTHS 12`, without `=` and `;`. Then write `MONTHS` instead of 12.',
      shows: '12 months\n6000 a year',
      again: { swap: [['rent = 500', 'rent = 250']], shows: '12 months\n3000 a year' },
      tests: [['Uses MONTHS in both places', matches('MONTHS[\\s\\S]*MONTHS[\\s\\S]*MONTHS')], ['12 stands there only once', matches('^(?![\\s\\S]*\\b12\\b[\\s\\S]*\\b12\\b)')]],
    }),
    fnTask('easy', 'The missing brackets', {
      prompt: 'A parcel costs the box plus the stamp. Three parcels should cost 15, but the program shows 11. Repair the constant.',
      starter: fnProgram(c`#define BOX 2
#define STAMP 3
#define PARCEL BOX + STAMP`, c`int parcels = 3;
printf("%d\n", PARCEL * parcels);`),
      answer: fnProgram(c`#define BOX 2
#define STAMP 3
#define PARCEL (BOX + STAMP)`, c`int parcels = 3;
printf("%d\n", PARCEL * parcels);`),
      hint: 'Only the text is replaced: `BOX + STAMP * parcels`. Put brackets around the calculation.',
      shows: '15',
      again: { swap: [['parcels = 3', 'parcels = 10']], shows: '50' },
    }),
    fnTask('easy', 'One place to change', {
      prompt: 'If `ROWS` changes, `SEATS` is wrong. Let C work out `SEATS` from the other two.',
      starter: fnProgram(c`#define ROWS 10
#define COLUMNS 8
#define SEATS 80`, c`printf("%d seats\n", SEATS);
printf("%d are left\n", SEATS - 15);`),
      answer: fnProgram(c`#define ROWS 10
#define COLUMNS 8
#define SEATS (ROWS * COLUMNS)`, c`printf("%d seats\n", SEATS);
printf("%d are left\n", SEATS - 15);`),
      hint: '`(ROWS * COLUMNS)`, with brackets.',
      shows: '80 seats\n65 are left',
      again: { swap: [['ROWS 10', 'ROWS 5']], shows: '40 seats\n25 are left' },
    }),
    fnTask('medium', 'From kilometres to steps', {
      prompt: 'A step is 0.75 metres long, and a kilometre has 1000 metres. Make the constants `STEP_LENGTH` and `METRES_PER_KM`, and write `steps_for`, which returns how many steps a distance in kilometres takes. No numbers may stand in the function itself.',
      above: '// Make the two constants here',
      starter: fnProgram(c`// Make the two constants here

int steps_for(double km) {
    return 0;
}`, c`printf("%d\n", steps_for(3));`),
      answer: fnProgram(c`const double STEP_LENGTH = 0.75;
const int METRES_PER_KM = 1000;

int steps_for(double km) {
    return km * METRES_PER_KM / STEP_LENGTH;
}`, c`printf("%d\n", steps_for(3));`),
      hint: '`km * METRES_PER_KM / STEP_LENGTH`. For a number with a decimal point, `const double` is a good choice.',
      shows: '4000',
      calls: [['steps_for(0)', 0], ['steps_for(1.5)', 2000]],
      tests: [['STEP_LENGTH is 0.75', '{"expr":"STEP_LENGTH == 0.75"}'], ['The function has no numbers', matches('steps_for\\s*\\([^)]*\\)\\s*\\{[^}\\d]*\\}')]],
    }),
    fnTask('medium', 'Names for the menu', {
      prompt: '`handle` uses magic numbers for the menu. Make an `enum` with the names `NEW = 1`, `OPEN`, `SAVE` and `QUIT`, and use them in the `switch`.',
      starter: fnProgram(c`// Make the enum here

const char *handle(int choice) {
    switch (choice) {
        case 1: return "A new page";
        case 2: return "Opening";
        case 3: return "Saved";
        case 4: return "Goodbye";
    }
    return "Unknown";
}`, c`int choice = 3;
printf("%s\n", handle(choice));`),
      answer: fnProgram(c`enum { NEW = 1, OPEN, SAVE, QUIT };

const char *handle(int choice) {
    switch (choice) {
        case NEW: return "A new page";
        case OPEN: return "Opening";
        case SAVE: return "Saved";
        case QUIT: return "Goodbye";
    }
    return "Unknown";
}`, c`int choice = 3;
printf("%s\n", handle(choice));`),
      hint: '`enum { NEW = 1, OPEN, SAVE, QUIT };`. After `NEW = 1`, C counts on by itself.',
      shows: 'Saved',
      again: [{ swap: [['choice = 3', 'choice = 4']], shows: 'Goodbye' }, { swap: [['choice = 3', 'choice = 0']], shows: 'Unknown' }],
      calls: [['QUIT', 4]],
      tests: [['The switch uses the names', matches('case NEW\\s*:[\\s\\S]*case OPEN\\s*:[\\s\\S]*case SAVE\\s*:[\\s\\S]*case QUIT\\s*:')]],
    }),
    fnTask('medium', 'Room for every day', {
      prompt: 'Two arrays and two loops depend on the same number of days. Use one constant `DAYS` for all of them. The check then changes it to 3.',
      starter: fnProgram('#define DAYS 5', c`int sold[5] = {4, 0, 7, 2, 1}, sum[5] = {0};
sum[0] = sold[0];
for (int i = 1; i < 5; i++) {
    sum[i] = sum[i - 1] + sold[i];
}
for (int i = 0; i < 5; i++) {
    printf("%d ", sum[i]);
}
printf("\n");`),
      answer: fnProgram('#define DAYS 5', c`int sold[DAYS] = {4, 0, 7, 2, 1}, sum[DAYS] = {0};
sum[0] = sold[0];
for (int i = 1; i < DAYS; i++) {
    sum[i] = sum[i - 1] + sold[i];
}
for (int i = 0; i < DAYS; i++) {
    printf("%d ", sum[i]);
}
printf("\n");`),
      hint: 'Replace every 5 in `main` by `DAYS`.',
      shows: '4 4 11 13 14',
      again: { swap: [['DAYS 5', 'DAYS 3'], ['{4, 0, 7, 2, 1}', '{1, 2, 3}']], shows: '1 3 6' },
      tests: [['5 stands there only once', matches('^(?![\\s\\S]*\\b5\\b[\\s\\S]*\\b5\\b)')]],
    }),
    fnTask('hard', 'Which postage?', {
      prompt: 'A letter up to 20 g costs 85 cents, up to 50 g it costs 100, and up to 500 g it costs 160. Anything heavier isn\'t a letter: -1. Write `postage` with names for **all** of these numbers: `SMALL_LIMIT`, `MEDIUM_LIMIT`, `LARGE_LIMIT`, `SMALL_PRICE`, `MEDIUM_PRICE`, `LARGE_PRICE` and `NOT_A_LETTER`.',
      write: c`enum { SMALL_LIMIT = 20, MEDIUM_LIMIT = 50, LARGE_LIMIT = 500 };
enum { SMALL_PRICE = 85, MEDIUM_PRICE = 100, LARGE_PRICE = 160 };
enum { NOT_A_LETTER = -1 };

int postage(int grams) {
    if (grams <= SMALL_LIMIT) {
        return SMALL_PRICE;
    }
    if (grams <= MEDIUM_LIMIT) {
        return MEDIUM_PRICE;
    }
    if (grams <= LARGE_LIMIT) {
        return LARGE_PRICE;
    }
    return NOT_A_LETTER;
}`,
      main: c`int grams = 35;
printf("%d\n", postage(grams));`,
      hint: 'An enum can hold them all: `enum { SMALL_LIMIT = 20, MEDIUM_LIMIT = 50, LARGE_LIMIT = 500 };`. The function then reads almost like the text above.',
      shows: '100',
      calls: [['postage(20)', 85], ['postage(21)', 100], ['postage(500)', 160], ['postage(501)', -1]],
      tests: [['The function has no numbers', matches('postage\\s*\\([^)]*\\)\\s*\\{[^\\d]*?\\n\\}')], ['The names have the right values', '{"expr":"SMALL_LIMIT == 20 && MEDIUM_LIMIT == 50 && LARGE_LIMIT == 500 && NOT_A_LETTER == -1"}']],
    }),
    fnTask('hard', 'Hours, minutes, seconds', {
      prompt: 'Write `show_time`, which shows a number of seconds in the form `2:05:09`. Work with the constants `SECONDS_PER_MINUTE` and `MINUTES_PER_HOUR`, and make a third one, `SECONDS_PER_HOUR`, out of these two.',
      starter: fnProgram(c`#define SECONDS_PER_MINUTE 60
#define MINUTES_PER_HOUR 60
// Make SECONDS_PER_HOUR here

void show_time(int seconds) {

}`, c`int seconds = 7509;
show_time(seconds);`),
      answer: fnProgram(c`#define SECONDS_PER_MINUTE 60
#define MINUTES_PER_HOUR 60
#define SECONDS_PER_HOUR (SECONDS_PER_MINUTE * MINUTES_PER_HOUR)

void show_time(int seconds) {
    int hours = seconds / SECONDS_PER_HOUR;
    int minutes = seconds % SECONDS_PER_HOUR / SECONDS_PER_MINUTE;
    printf("%d:%02d:%02d\n", hours, minutes, seconds % SECONDS_PER_MINUTE);
}`, c`int seconds = 7509;
show_time(seconds);`),
      hint: 'Brackets around the product, or `seconds / SECONDS_PER_HOUR` goes wrong. `%02d` fills up with a zero.',
      shows: '2:05:09',
      again: [{ swap: [['seconds = 7509', 'seconds = 59']], shows: '0:00:59' }, { swap: [['seconds = 7509', 'seconds = 3600']], shows: '1:00:00' }],
      calls: [['7200 / SECONDS_PER_HOUR', 2]],
    }),
    fnTask('expert', 'A list that counts itself', {
      prompt: 'With `NAMES_COUNT` as a number, somebody forgets it as soon as a name is added. Define it so that C counts the names in the array by itself. The check adds one.',
      starter: fnProgram(c`const char *NAMES[] = {"Ann", "Ben", "Cid"};
#define NAMES_COUNT 3`, c`for (int i = 0; i < NAMES_COUNT; i++) {
    printf("%d of %d: %s\n", i + 1, NAMES_COUNT, NAMES[i]);
}`),
      answer: fnProgram(c`const char *NAMES[] = {"Ann", "Ben", "Cid"};
#define NAMES_COUNT ((int)(sizeof(NAMES) / sizeof(NAMES[0])))`, c`for (int i = 0; i < NAMES_COUNT; i++) {
    printf("%d of %d: %s\n", i + 1, NAMES_COUNT, NAMES[i]);
}`),
      hint: 'You know it from arrays: `sizeof(NAMES) / sizeof(NAMES[0])`. For `%d`, make it an `int`: `(int)(…)`. And put brackets around everything.',
      shows: '1 of 3: Ann\n2 of 3: Ben\n3 of 3: Cid',
      again: { swap: [['"Cid"}', '"Cid", "Dot"}']], shows: '1 of 4: Ann\n2 of 4: Ben\n3 of 4: Cid\n4 of 4: Dot' },
    }),
    fnTask('expert', 'Lists that belong together', {
      prompt: 'The names of the colours must fit the enum. A good trick is a last name in the enum, which is one more than all the others, so it is the **count**. Add `COLOUR_COUNT` there, use it for the size of `WORDS`, and write `find_colour`, which returns the colour for a word, or `COLOUR_COUNT` if there is none.',
      headers: ['string.h'],
      starter: fnProgram(c`typedef enum { RED, GREEN, BLUE } Colour;

const char *WORDS[] = {"red", "green", "blue"};

// Write find_colour here`, c`const char *word = "green";
printf("%d\n", find_colour(word));`, ['string.h']),
      answer: fnProgram(c`typedef enum { RED, GREEN, BLUE, COLOUR_COUNT } Colour;

const char *WORDS[COLOUR_COUNT] = {"red", "green", "blue"};

Colour find_colour(const char word[]) {
    for (int i = 0; i < COLOUR_COUNT; i++) {
        if (strcmp(WORDS[i], word) == 0) {
            return i;
        }
    }
    return COLOUR_COUNT;
}`, c`const char *word = "green";
printf("%d\n", find_colour(word));`, ['string.h']),
      hint: '`enum { RED, GREEN, BLUE, COLOUR_COUNT }`: three colours, so `COLOUR_COUNT` is 3 all by itself. In the loop, use `i < COLOUR_COUNT`.',
      shows: '1',
      again: { swap: [['"green";', '"pink";']], shows: '3' },
      calls: [['COLOUR_COUNT', 3], ['find_colour("blue")', 'BLUE']],
      tests: [['WORDS has the size COLOUR_COUNT', matches('WORDS\\s*\\[\\s*COLOUR_COUNT\\s*\\]')]],
    }),
  ],
  questions: [
    mc('What is a magic number?', ['A number in the code without a name', 'A random number', 'A constant', 'A very large number'], 0,
      'Nobody can see what it means.'),
    mc('What does `#define SIZE 5` do?', ['It replaces SIZE by 5 in the code', 'It makes a variable', 'It makes an array', 'It sets SIZE while the program runs'], 0,
      'Before the compiler even starts.'),
    mc('What does this show?\n\n```\n#define SUM 2 + 3\nprintf("%d\\n", SUM * 2);\n```', ['8', '10', '7', '25'], 0,
      'It becomes `2 + 3 * 2`.', fnGives('8', '#define SUM 2 + 3', c`printf("%d\n", SUM * 2);`)),
    mc('How do you prevent that?', ['With brackets: (2 + 3)', 'With a semicolon', 'With an =', 'With a space'], 0,
      'Always put brackets around a calculation in `#define`.'),
    mc('What does `const` have that `#define` hasn\'t?', ['A type', 'A name', 'A value', 'Capitals'], 0,
      'So the compiler can help you.'),
    mc('What happens with `const int MAX = 3; MAX = 4;`?', ['The program doesn\'t compile', 'MAX becomes 4', 'MAX stays 3, without an error', 'It crashes'], 0,
      'A const can\'t change.', fnFails('const-qualified', 'const int MAX = 3;', 'MAX = 4;')),
    mc('`#define SEATS (ROWS * COLUMNS)` is better than `#define SEATS 80`. Why?', ['It is always right, even if ROWS changes', 'It is faster', 'It is shorter', '80 isn\'t allowed'], 0,
      'You only change one place.'),
    mc('How are the names of constants usually written?', ['In capitals', 'With a dot', 'With a number', 'In small letters'], 0,
      'So everyone sees at once that they never change.'),
    qShort('`enum { RED, GREEN, BLUE, COUNT };` What is the value of `COUNT`?', '3', 'It begins with 0, so the last one counts the others.', fnGives('3', 'enum { RED, GREEN, BLUE, COUNT };', c`printf("%d\n", COUNT);`)),
  ],
})
