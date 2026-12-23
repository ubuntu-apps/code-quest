// Structs: Structs with text in them. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, inMain, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string.h']
const PERSON = c`typedef struct {
    char name[20];
    int age;
} Person;`
const BOOK = c`typedef struct {
    char title[40];
    char author[30];
    int year;
} Book;`
const make = c`Person make_person(const char name[], int age) {
    Person p = {.age = age};
    snprintf(p.name, sizeof(p.name), "%s", name);
    return p;
}`

export default makeTopic({
  id: 'struct_text',
  title: 'Structs with text',
  paragraphs: [
    'People, books and towns have names. So a struct often holds a text, which is an array of characters as always:',
    fnExample(PERSON, c`Person ann = {"Ann", 12};
printf("%s is %d\n", ann.name, ann.age);
printf("%c\n", ann.name[0]);`),
    'The name has room for 19 characters and the end mark, however short it is. Longer ones don\'t fit, so choose the size with care.',
    'All the rules for text are still true. You can\'t give it a new value with `=`, but need `strcpy(ann.name, "Anna");`. To compare, use `strcmp(ann.name, "Ann") == 0`.',
    'Only when you copy the **whole** struct, the text comes along: after `Person b = ann;`, b has its own copy of the name.',
    'To read into it, there is no `&` before the text, because it is an array. The number needs one: `scanf("%19s %d", p.name, &p.age);`',
    'It is handy to have a function that makes a new person. If the name might be too long, `snprintf` cuts it off instead of writing outside. `sizeof(p.name)` gives the room, here 20:',
    fnExample(`${PERSON}\n\n${make}`, c`Person p = make_person("Bartholomew the Great", 40);
printf("%s, %d\n", p.name, p.age);`),
    'You can also put a pointer into a struct, `const char *name;`. That is fine for fixed texts, and then `=` works. But for a name that is read in, there would be no room for its letters.',
  ],
  sandboxCode: fnProgram(PERSON, c`Person ann = {"Ann", 12};
Person twin = ann;

strcpy(twin.name, "Anja");
printf("%s and %s are both %d\n", ann.name, twin.name, ann.age);

if (strcmp(ann.name, twin.name) != 0) {
    printf("They have different names\n");
}`, S),
  sandboxSnippets: [
    snippet('Read people', fnProgram(`// Type for example: Ann 12 Ben 9\n${PERSON}`, c`Person p = {0};
while (scanf("%19s %d", p.name, &p.age) == 2) {
    printf("%s will be %d next year\n", p.name, p.age + 1);
}`)),
    snippet('Fixed texts', fnProgram(c`typedef struct {
    const char *name;
    int legs;
} Animal;`, c`Animal pet = {"spider", 8};
printf("%s: %d\n", pet.name, pet.legs);
pet.name = "bird";
pet.legs = 2;
printf("%s: %d\n", pet.name, pet.legs);`)),
    snippet('Too long', fnProgram(`// Shows an error: the name has room for 19 characters.\n${PERSON}`, c`Person p = {0};
strcpy(p.name, "Bartholomew the Great");
printf("%s\n", p.name);`, S)),
    snippet('With =', fnProgram(`// Shows an error: a text can't be copied with =.\n${PERSON}`, c`Person p = {"Ann", 12};
p.name = "Anna";
printf("%s\n", p.name);`)),
  ],
  readMore: CPPREF('string/byte/strcpy', 'cppreference: strcpy'),
  challenges: [
    inMain('easy', 'Show a book', {
      prompt: 'Show the book like this: `Momo, by Michael Ende (1973)`.',
      above: BOOK,
      given: c`Book book = {"Momo", "Michael Ende", 1973};`,
      add: c`printf("%s, by %s (%d)\n", book.title, book.author, book.year);`,
      hint: 'Use `%s` for the two texts, and `%d` for the year.',
      shows: 'Momo, by Michael Ende (1973)',
      again: { swap: [['{"Momo", "Michael Ende", 1973}', '{"Emma", "Jane Austen", 1815}']], shows: 'Emma, by Jane Austen (1815)' },
    }),
    inMain('easy', 'A new name', {
      prompt: 'Change the name of the person to `Maria`. The line gives an error, so fix it.',
      headers: S,
      above: PERSON,
      starter: c`Person p = {"Marie", 30};
p.name = "Maria";
printf("%s %d\n", p.name, p.age);`,
      answer: c`Person p = {"Marie", 30};
strcpy(p.name, "Maria");
printf("%s %d\n", p.name, p.age);`,
      hint: '`strcpy(p.name, "Maria");`',
      shows: 'Maria 30',
      again: { swap: [['"Maria"', '"Mia"']], shows: 'Mia 30' },
    }),
    inMain('easy', 'Read a person', {
      prompt: 'Read a name and an age into `p`, and show them as `Ann is 12`. The input is `Ann 12`.',
      above: PERSON,
      given: c`Person p = {0};`,
      add: c`scanf("%19s %d", p.name, &p.age);
printf("%s is %d\n", p.name, p.age);`,
      hint: 'The name has no `&`, and the age has one: `scanf("%19s %d", p.name, &p.age);`',
      input: 'Ann 12\n',
      shows: 'Ann is 12',
      again: { input: 'Bo 7\n', shows: 'Bo is 7' },
    }),
    fnTask('medium', 'The same name?', {
      prompt: 'Write a function `same_name` that returns `true` if two people have the same name. The age doesn\'t matter.',
      headers: ['stdbool.h', 'string.h'],
      above: PERSON,
      write: c`bool same_name(Person a, Person b) {
    return strcmp(a.name, b.name) == 0;
}`,
      main: c`Person a = {"Ann", 12}, b = {"Ann", 40};
printf("%s\n", same_name(a, b) ? "yes" : "no");`,
      hint: '`strcmp(a.name, b.name) == 0`',
      shows: 'yes',
      calls: [['same_name((Person){"Ann", 1}, (Person){"Anna", 1})', false], ['same_name((Person){"", 1}, (Person){"", 2})', true]],
    }),
    fnTask('medium', 'Make a person', {
      prompt: 'Write a function `make_person` that takes a name and an age, and returns a `Person`. A name that is too long is cut off after 19 characters.',
      above: PERSON,
      write: make,
      main: c`Person p = make_person("Bartholomew the Great", 40);
printf("%s, %d\n", p.name, p.age);`,
      hint: '`snprintf(p.name, sizeof(p.name), "%s", name);` writes as much as fits, and always an end mark.',
      shows: 'Bartholomew the Gre, 40',
      headers: S,
      calls: [['strcmp(make_person("Al", 3).name, "Al")', 0], ['make_person("Al", 3).age', 3]],
    }),
    inMain('medium', 'The oldest', {
      prompt: 'Read names and ages until the input ends. Show the name of the oldest person (the first, if there are several). The input is `Ann 12`, `Ben 41` and `Cleo 33`.',
      above: PERSON,
      given: c`Person p = {0};
Person oldest = {0};`,
      add: c`while (scanf("%19s %d", p.name, &p.age) == 2) {
    if (p.age > oldest.age) {
        oldest = p;
    }
}
printf("%s\n", oldest.name);`,
      hint: 'When `p` is older, copy the whole struct: `oldest = p;`. The name comes along.',
      input: 'Ann 12\nBen 41\nCleo 33\n',
      shows: 'Ben',
      again: { input: 'Al 5\nBo 9\nCy 9\n', shows: 'Bo' },
    }),
    fnTask('hard', 'Initials', {
      prompt: 'Write a function `initials` that takes a `Name` and a text with room for 3 characters. It puts the two first letters into the text, as capitals: `ada lovelace` gives `AL`.',
      headers: ['ctype.h', 'string.h'],
      above: c`typedef struct {
    char first[20];
    char last[20];
} Name;`,
      write: c`void initials(Name name, char result[]) {
    result[0] = toupper(name.first[0]);
    result[1] = toupper(name.last[0]);
    result[2] = '\0';
}`,
      main: c`Name ada = {"ada", "lovelace"};
char text[3] = "";
initials(ada, text);
printf("%s\n", text);`,
      hint: 'The first letter is `name.first[0]`. Don\'t forget the end mark in the third place.',
      shows: 'AL',
      tests: [['initials of Bo Yi are BY', isTrue('({ char t[4] = "xxx"; initials((Name){"Bo", "Yi"}, t); strcmp(t, "BY") == 0; })')]],
    }),
    fnTask('hard', 'From one line', {
      prompt: 'Write a function `read_book` that takes a line such as `Emma;Jane Austen;1815`, and the address of a `Book`. It returns `true` if all three parts were there. Use `sscanf` with `%39[^;]`: that reads up to 39 characters, until a `;` comes.',
      headers: ['stdbool.h', 'string.h'],
      above: BOOK,
      write: c`bool read_book(const char line[], Book *book) {
    Book b = {0};
    if (sscanf(line, "%39[^;];%29[^;];%d", b.title, b.author, &b.year) != 3) {
        return false;
    }
    *book = b;
    return true;
}`,
      main: c`Book book = {0};
if (read_book("Emma;Jane Austen;1815", &book)) {
    printf("%s | %s | %d\n", book.title, book.author, book.year);
} else {
    printf("Not a book\n");
}`,
      hint: 'Read into a `Book b` of your own: `sscanf(line, "%39[^;];%29[^;];%d", b.title, b.author, &b.year)`. It must return 3. Then `*book = b;`.',
      shows: 'Emma | Jane Austen | 1815',
      again: { swap: [['"Emma;Jane Austen;1815"', '"Emma;Jane Austen"']], shows: 'Not a book' },
      tests: [['Titles may have spaces', isTrue('({ Book b = {0}; read_book("A B C;D E;7", &b) && strcmp(b.title, "A B C") == 0 && b.year == 7; })')]],
    }),
    fnTask('expert', 'A name badge', {
      prompt: 'Write a function `badge` that draws a frame around a person. The frame fits the longer line, with one space on each side:\n\n```text\n+--------+\n| Ann    |\n| age 12 |\n+--------+\n```',
      headers: S,
      above: PERSON,
      write: c`void badge(Person p) {
    char second[30] = "";
    snprintf(second, sizeof(second), "age %d", p.age);
    int width = strlen(p.name);
    int other = strlen(second);
    if (other > width) {
        width = other;
    }
    char edge[40] = "";
    for (int i = 0; i < width + 2; i++) {
        edge[i] = '-';
    }
    printf("+%s+\n", edge);
    printf("| %-*s |\n", width, p.name);
    printf("| %-*s |\n", width, second);
    printf("+%s+\n", edge);
}`,
      main: c`Person p = {"Ann", 12};
badge(p);`,
      hint: 'Write the second line into a text with `snprintf` first, so you know its length. In `printf`, `%-*s` takes the width from a variable: `printf("| %-*s |\\n", width, p.name);`',
      shows: '+--------+\n| Ann    |\n| age 12 |\n+--------+',
      again: { swap: [['{"Ann", 12}', '{"Alexandra", 7}']], shows: '+-----------+\n| Alexandra |\n| age 7     |\n+-----------+' },
    }),
    fnTask('expert', 'The longest streak', {
      prompt: 'The input has the winner of each game. Find out who won most often **in a row**, and show the name and how often. With equal streaks, the first counts. Use a `Streak` for the current one and one for the best. The input is `Ann Ben Ben Ann Ann Ann Ben`.',
      headers: S,
      above: c`typedef struct {
    char name[20];
    int length;
} Streak;`,
      starter: fnProgram(c`typedef struct {
    char name[20];
    int length;
} Streak;`, c`Streak now = {0}, best = {0};
char name[20] = "";
// Read all names`, S),
      answer: fnProgram(c`typedef struct {
    char name[20];
    int length;
} Streak;`, c`Streak now = {0}, best = {0};
char name[20] = "";
while (scanf("%19s", name) == 1) {
    if (strcmp(name, now.name) != 0) {
        strcpy(now.name, name);
        now.length = 0;
    }
    now.length++;
    if (now.length > best.length) {
        best = now;
    }
}
printf("%s %d\n", best.name, best.length);`, S),
      hint: 'When the name is different from `now.name`, a new streak begins: copy the name and set the length to 0. Then count, and if it is longer than the best one, `best = now;`.',
      input: 'Ann Ben Ben Ann Ann Ann Ben\n',
      shows: 'Ann 3',
      again: { input: 'Bo Cy Cy Bo Bo\n', shows: 'Cy 2' },
    }),
  ],
  questions: [
    mc('`Person p;` has a `char name[20]`. How do you put "Ann" into it later?', ['strcpy(p.name, "Ann");', 'p.name = "Ann";', 'p = "Ann";', 'p.name == "Ann";'], 0,
      'It is still an array.', fnFails('not assignable', PERSON, c`Person p = {0};
p.name = "Ann";`)),
    mc('How many characters can the name have, with `char name[20]`?', ['19', '20', '21', 'As many as you like'], 0,
      'One place is for the end mark.'),
    mc('Which line reads a name and an age?', ['scanf("%19s %d", p.name, &p.age);', 'scanf("%19s %d", &p.name, p.age);', 'scanf("%19s %d", p.name, p.age);', 'scanf("%19s %d", p);'], 0,
      'No `&` for the array, but one for the number.'),
    mc('After `Person b = a; strcpy(b.name, "Bo");`, what is the name of `a`?', ['The same as before', 'Bo', 'Empty', 'It is an error'], 0,
      '`b` has its own copy of the text.', { code: fnProgram(PERSON, c`Person a = {"Ann", 12};
Person b = a;
strcpy(b.name, "Bo");
printf("%s\n", a.name);`, S), output: 'Ann' }),
    mc('What does `sizeof(p.name)` give for `char name[20]`?', ['20', 'The length of the name', '4', '19'], 0,
      'All the room, no matter how much is used.', fnGives('20', PERSON, c`Person p = {"Ann", 12};
printf("%d\n", (int)sizeof(p.name));`)),
    mc('What is good about `snprintf(p.name, sizeof(p.name), "%s", name);`?', ['It never writes outside the array', 'It makes the array longer', 'It needs no header', 'It copies faster'], 0,
      'A name that is too long is cut off.'),
    mc('When is `const char *name;` in a struct a good idea?', ['For fixed texts in the program', 'For names that are read in', 'For names that change letter by letter', 'Always'], 0,
      'The pointer has no room for letters.'),
    mc('How do you compare the names of `a` and `b`?', ['strcmp(a.name, b.name) == 0', 'a.name == b.name', 'a == b', 'strcmp(a, b)'], 0,
      'The same as for all texts.'),
    qShort('`Person p = {"Emil", 9};` Which character is `p.name[1]`? Write only the character.', 'm', 'The index starts at 0.', fnGives('m', PERSON, c`Person p = {"Emil", 9};
printf("%c\n", p.name[1]);`)),
  ],
})
