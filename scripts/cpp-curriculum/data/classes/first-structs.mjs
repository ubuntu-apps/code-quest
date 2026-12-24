// Structs and classes: Things that belong together. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
const BOOK = cpp`struct Book {
    std::string title;
    int pages = 0;
    double price = 0;
};`
export default makeTopic({
  id: 'first_structs',
  title: 'Things that belong together',
  paragraphs: [
    'A book has a title, pages and a price. Three separate variables would do, but they belong together. A **struct** makes one new type out of them:',
    fnExample(BOOK, cpp`Book b = {"Emma", 474, 9.5};
std::cout << b.title << " has " << b.pages << " pages\n";
b.price = 8;
std::cout << b.price << "\n";`, S),
    '`Book` is a type now, just like `int`. The struct is only the plan. `Book b` makes a real one, called an **object**. What it holds are its **members**, and you reach them with a dot.',
    'The plan stands above `main`, and there is a **semicolon** after the closing bracket. If you forget it, the error often shows up on the next line.',
    'A value at a member, like `int pages = 0;`, counts whenever nothing else is said. Always write one for numbers. Without it, a member could begin with any value at all. A `std::string` is empty by itself.',
    'In curly brackets, the values come in the order of the members. You may also name them, which is easier to read: `Book b = {.title = "Emma", .pages = 474};`.',
    '`Book copy = b;` copies all members at once. After that, the two books have nothing to do with each other.',
  ],
  sandboxCode: fnProgram(BOOK, cpp`Book first = {"Emma", 474, 9.5};
Book second = {.title = "Dracula", .pages = 418};
std::cout << first.pages + second.pages << " pages in all\n";
std::cout << second.price << "\n";`, S),
  sandboxSnippets: [
    snippet('A copy of its own', fnProgram(cpp`struct Point {
    int x = 0;
    int y = 0;
};`, cpp`Point a = {3, 4};
Point b = a;
b.x = 100;
std::cout << a.x << " " << b.x << "\n";`)),
    snippet('Nothing said', fnProgram(cpp`struct Settings {
    int volume = 50;
    bool dark = true;
};`, cpp`Settings s;
std::cout << s.volume << " " << std::boolalpha << s.dark << "\n";`)),
    snippet('The semicolon', fnProgram(cpp`// Shows an error: a semicolon is missing after the struct.
struct Point {
    int x = 0;
    int y = 0;
}`, cpp`Point p;
std::cout << p.x << "\n";`)),
  ],
  readMore: CPPREF('language/class', 'cppreference: classes'),
  challenges: [
    fnTask('easy', 'A point', {
      prompt: 'Write a struct `Point` with two whole numbers `x` and `y`, both 0 at the start.',
      write: cpp`struct Point {
    int x = 0;
    int y = 0;
};`,
      main: cpp`Point p = {3, 4};
std::cout << p.x << " " << p.y << "\n";`,
      hint: '`struct Point { ... };` with a semicolon after it.',
      shows: '3 4',
      calls: [['Point{}.x', 0], ['Point{}.y', 0], ['Point{7, 8}.y', 8]],
    }),
    fnTask('easy', 'Change a member', {
      prompt: 'The book gets 10 pages more, and its price falls by 1. Then show the pages and the price, with a space between.',
      starter: fnProgram(BOOK, cpp`Book b = {"Emma", 474, 9.5};
`, S),
      answer: fnProgram(BOOK, cpp`Book b = {"Emma", 474, 9.5};
b.pages += 10;
b.price -= 1;
std::cout << b.pages << " " << b.price << "\n";`, S),
      hint: 'Members work like variables: `b.pages += 10;`.',
      shows: '484 8.5',
      again: { swap: [['474, 9.5', '100, 3']], shows: '110 2' },
    }),
    fnTask('easy', 'It won\'t compile', {
      prompt: 'One character is missing in the struct, and `main` writes a member the wrong way. Repair both.',
      starter: fnProgram(cpp`struct Song {
    std::string title;
    int seconds = 0;
}`, cpp`Song s = {"Yesterday", 125};
std::cout << s.title << ": " << Song.seconds << "\n";`, S),
      answer: fnProgram(cpp`struct Song {
    std::string title;
    int seconds = 0;
};`, cpp`Song s = {"Yesterday", 125};
std::cout << s.title << ": " << s.seconds << "\n";`, S),
      hint: 'After the struct comes a `;`. The member belongs to the object `s`, not to the plan `Song`.',
      shows: 'Yesterday: 125',
      again: { swap: [['125', '90']], shows: 'Yesterday: 90' },
    }),
    fnTask('medium', 'Read an object', {
      prompt: 'Write a struct `City` with a `name` and a number of `people`. In `main`, read both (the name is one word) into an object, and show `Lima has 10 people`.',
      headers: S,
      starter: fnProgram('// Write City here', '', S),
      answer: fnProgram(cpp`struct City {
    std::string name;
    int people = 0;
};`, cpp`City city;
std::cin >> city.name >> city.people;
std::cout << city.name << " has " << city.people << " people\n";`, S),
      hint: 'You can read right into the members: `std::cin >> city.name >> city.people;`.',
      input: 'Lima 10\n',
      shows: 'Lima has 10 people',
      again: { input: 'Oslo 7\n', shows: 'Oslo has 7 people' },
      calls: [['City{}.people', 0]],
    }),
    fnTask('medium', 'The settings', {
      prompt: 'Write a struct `Settings` with `volume` (50 at the start), `dark` (a `bool`, `false` at the start) and `language` (`"en"` at the start). `main` is ready and only changes what is different.',
      headers: S,
      write: cpp`struct Settings {
    int volume = 50;
    bool dark = false;
    std::string language = "en";
};`,
      main: cpp`Settings s;
s.dark = true;
std::cout << s.volume << " " << std::boolalpha << s.dark << " " << s.language << "\n";`,
      hint: 'Each member gets its start value with `=`.',
      shows: '50 true en',
      calls: [['Settings{}.volume', 50], ['Settings{}.dark', false], ['Settings{}.language', '"en"']],
    }),
    fnTask('medium', 'With names', {
      prompt: 'Make the box with the names of the members, `{.width = 2, ...}`, so that nobody can mix up the numbers: width 2, height 3, depth 4. Then show its volume.',
      starter: fnProgram(cpp`struct Box {
    int width = 1;
    int height = 1;
    int depth = 1;
};`, ''),
      answer: fnProgram(cpp`struct Box {
    int width = 1;
    int height = 1;
    int depth = 1;
};`, cpp`Box b = {.width = 2, .height = 3, .depth = 4};
std::cout << b.width * b.height * b.depth << "\n";`),
      hint: '`Box b = {.width = 2, .height = 3, .depth = 4};`',
      shows: '24',
      tests: [['Names the members', matches('\\.width\\s*=\\s*2\\s*,\\s*\\.height\\s*=\\s*3\\s*,\\s*\\.depth\\s*=\\s*4')]],
      typedOk: true,
    }),
    fnTask('hard', 'The cheaper one', {
      prompt: 'Read two products, each with a name (one word) and a price, into two objects of a struct `Product`. Show the name of the cheaper one, or `same price`.',
      starter: fnProgram('// Write Product here', '', S),
      answer: fnProgram(cpp`struct Product {
    std::string name;
    double price = 0;
};`, cpp`Product a, b;
std::cin >> a.name >> a.price >> b.name >> b.price;
if (a.price < b.price) {
    std::cout << a.name << "\n";
} else if (b.price < a.price) {
    std::cout << b.name << "\n";
} else {
    std::cout << "same price\n";
}`, S),
      hint: '`Product a, b;` makes two. Compare `a.price` with `b.price`.',
      input: 'tea 2.5\ncoffee 2.2\n',
      shows: 'coffee',
      again: [{ input: 'a 1\nb 1\n', shows: 'same price' }, { input: 'x 1.5\ny 9\n', shows: 'x' }],
      calls: [['Product{}.price', 0]],
    }),
    fnTask('hard', 'A copy with a difference', {
      prompt: 'Make a second player `twin` that is a copy of `hero`, but with the name `"Twin"` and half as many lives. `hero` stays as it is. Then show both, like `Ada 10 swords`, one per line.',
      starter: fnProgram(cpp`struct Player {
    std::string name;
    int lives = 3;
    std::string weapon = "stick";
};`, cpp`Player hero = {"Ada", 10, "sword"};
`, S),
      answer: fnProgram(cpp`struct Player {
    std::string name;
    int lives = 3;
    std::string weapon = "stick";
};`, cpp`Player hero = {"Ada", 10, "sword"};
Player twin = hero;
twin.name = "Twin";
twin.lives /= 2;
std::cout << hero.name << " " << hero.lives << " " << hero.weapon << "\n";
std::cout << twin.name << " " << twin.lives << " " << twin.weapon << "\n";`, S),
      hint: '`Player twin = hero;` copies everything. Then change two members.',
      shows: 'Ada 10 sword\nTwin 5 sword',
      again: { swap: [['10, "sword"', '6, "bow"']], shows: 'Ada 6 bow\nTwin 3 bow' },
    }),
    fnTask('expert', 'Two dates', {
      prompt: 'Write a struct `Date` with `day`, `month` and `year` (1, 1 and 2000 at the start). Read two dates such as `24.12.2026` and show the earlier one in the same form, without zeros in front.',
      starter: fnProgram('// Write Date here', ''),
      answer: fnProgram(cpp`struct Date {
    int day = 1;
    int month = 1;
    int year = 2000;
};`, cpp`Date a, b;
char dot = ' ';
std::cin >> a.day >> dot >> a.month >> dot >> a.year;
std::cin >> b.day >> dot >> b.month >> dot >> b.year;
int first = a.year * 10000 + a.month * 100 + a.day;
int second = b.year * 10000 + b.month * 100 + b.day;
Date early = first <= second ? a : b;
std::cout << early.day << "." << early.month << "." << early.year << "\n";`),
      hint: 'Compare the years first, then the months, then the days. Or make one number of each date: `year * 10000 + month * 100 + day`.',
      input: '24.12.2026 3.1.2027\n',
      shows: '24.12.2026',
      again: [{ input: '05.03.2020 04.03.2020\n', shows: '4.3.2020' }, { input: '1.2.1999 1.1.1999\n', shows: '1.1.1999' }],
      calls: [['Date{}.year', 2000], ['Date{}.day', 1]],
    }),
    fnTask('expert', 'A struct in a struct', {
      prompt: 'Members can be structs themselves. Write `Point` (`x` and `y`, whole numbers, 0) and `Line` with two points `from` and `to`. `main` shows how far the line goes to the right and up. Fill in the blank output line there: use `line`.',
      starter: fnProgram('// Write Point and Line here', cpp`Line line = {{1, 2}, {5, 9}};
// Show both numbers, with a space between`),
      answer: fnProgram(cpp`struct Point {
    int x = 0;
    int y = 0;
};

struct Line {
    Point from;
    Point to;
};`, cpp`Line line = {{1, 2}, {5, 9}};
std::cout << line.to.x - line.from.x << " " << line.to.y - line.from.y << "\n";`),
      hint: 'Two dots, one after the other: `line.to.x - line.from.x`.',
      shows: '4 7',
      again: { swap: [['{5, 9}', '{0, 0}']], shows: '-1 -2' },
      calls: [['Line{}.to.y', 0]],
    }),
  ],
  questions: [
    mc('What is a struct?', ['A new type made of several members', 'A function', 'A list of equal values', 'A loop'], 0, 'It keeps together what belongs together.'),
    mc('How do you reach the member `pages` of the object `b`?', ['b.pages', 'pages.b', 'b[pages]', 'Book.pages'], 0, 'The object, a dot, the member.'),
    mc('What stands after the closing bracket of a struct?', ['A semicolon', 'A dot', 'Nothing', 'A colon'], 0, 'Functions have none, structs do.', fnFails("expected ';'", 'struct P { int x = 0; }', 'std::cout << P{}.x;')),
    mc('What does this show?\n```\nstruct P { int x = 5; int y = 6; };\nint main() { P p = {1}; std::cout << p.x << p.y; }\n```', ['16', '10', '56', '11'], 0, 'Only the first value is given, so `y` keeps its start value.', fnGives('16', 'struct P { int x = 5; int y = 6; };', 'P p = {1}; std::cout << p.x << p.y;')),
    mc('What happens to `a` here?\n```\nPoint b = a;\nb.x = 9;\n```', ['Nothing, b is a copy', 'a.x is 9 too', 'a gets empty', 'It doesn\'t compile'], 0, 'All members are copied.', fnGives('1', 'struct Point { int x = 0; };', 'Point a = {1}; Point b = a; b.x = 9; std::cout << a.x;')),
    mc('Why give every number member a start value?', ['Otherwise it may hold any value', 'Otherwise it doesn\'t compile', 'To make the struct smaller', 'It isn\'t useful'], 0, 'A `std::string` is empty by itself, but an `int` isn\'t 0 by itself.'),
    mc('What is the difference between a type and an object?', ['The type is the plan, the object is a real one made from it', 'None', 'The object is the plan', 'Types are only for numbers'], 0, 'One plan, as many objects as you like.'),
    mc('What is `line.to.x`?', ['The x of the point to in line', 'A mistake', 'Two objects', 'A function'], 0, 'Step by step, from the outside in.'),
    qShort('What are the values in a struct called, such as `pages`? One word, in the plural.', 'members', 'The members of the struct.'),
  ],
})
