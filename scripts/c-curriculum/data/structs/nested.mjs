// Structs: Structs inside structs. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, after, c, fnExample, fnFails, fnGives, fnProgram, fnTask, inMain, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const DATE = c`typedef struct {
    int day, month, year;
} Date;`
const PERSON = c`${DATE}

typedef struct {
    char name[20];
    Date born;
} Person;`
const LINE = c`typedef struct {
    double x, y;
} Point;

typedef struct {
    Point from;
    Point to;
} Line;`
const STUDENT = c`typedef struct {
    char name[20];
    int marks[5];
    int count;
} Student;`

export default makeTopic({
  id: 'nested_structs',
  title: 'Structs inside structs',
  paragraphs: [
    'A member can be a struct itself. A person has a name and a birthday, and a birthday has three numbers:',
    fnExample(PERSON, c`Person ann = {"Ann", {24, 12, 1990}};
printf("%s: %d.%d.%d\n", ann.name, ann.born.day, ann.born.month, ann.born.year);`),
    'You go one step deeper with each dot: `ann`, her birthday `ann.born`, and its year `ann.born.year`. The inner struct has curly brackets of its own.',
    'The smaller type must come first, because `Person` uses it.',
    'You can also take out the whole inner part: `Date d = ann.born;`. And you can use everything that you already have for it. A function `show_date(Date d)` works for `ann.born` at once. So big things are built from small ones.',
    'A member can be an array too, even an array of structs. Read such lines slowly from left to right: `school.classes[2].students[0].name` is the name of the first student in the third class.',
    'With a pointer to the outer struct, only the **first** step has an arrow: `p->born.year`. After that you have the inner struct itself, so it goes on with a dot.',
  ],
  sandboxCode: fnProgram(`${PERSON}\n\n${c`void show_date(Date d) {
    printf("%02d.%02d.%d", d.day, d.month, d.year);
}

int age_on(Person p, Date today) {
    int age = today.year - p.born.year;
    if (today.month < p.born.month || (today.month == p.born.month && today.day < p.born.day)) {
        age--;
    }
    return age;
}`}`, c`Person ann = {"Ann", {24, 12, 1990}};
Date today = {23, 12, 2030};
printf("%s was born on ", ann.name);
show_date(ann.born);
printf("\nShe is %d\n", age_on(ann, today));`.replace('She is', 'Age:')),
  sandboxSnippets: [
    snippet('A line', fnProgram(LINE, c`Line line = {{0, 0}, {3, 4}};
double dx = line.to.x - line.from.x;
double dy = line.to.y - line.from.y;
printf("%.1f\n", sqrt(dx * dx + dy * dy));`, ['math.h'])),
    snippet('An array inside', fnProgram(STUDENT, c`Student ann = {"Ann", {7, 9, 8}, 3};
int sum = 0;
for (int i = 0; i < ann.count; i++) {
    sum += ann.marks[i];
}
printf("%s: %.2f\n", ann.name, (double)sum / ann.count);`)),
    snippet('Arrow, then dot', fnProgram(PERSON, c`Person ann = {"Ann", {24, 12, 1990}};
Person *p = &ann;
p->born.year = 1991;
printf("%d\n", ann.born.year);`)),
    snippet('Wrong order', fnProgram(c`// Shows an error: Date must come first.
typedef struct {
    char name[20];
    Date born;
} Person;

typedef struct {
    int day, month, year;
} Date;`, c`printf("Hello\n");`)),
  ],
  readMore: CPPREF('language/struct', 'cppreference: struct'),
  challenges: [
    inMain('easy', 'The birthday', {
      prompt: 'Show the birthday of Ben in the form `7.3.2012`.',
      above: PERSON,
      given: c`Person ben = {"Ben", {7, 3, 2012}};`,
      add: c`printf("%d.%d.%d\n", ben.born.day, ben.born.month, ben.born.year);`,
      hint: 'Two dots: `ben.born.day`.',
      shows: '7.3.2012',
      again: { swap: [['{7, 3, 2012}', '{31, 12, 1999}']], shows: '31.12.1999' },
    }),
    inMain('easy', 'Move the end', {
      prompt: 'Set the x of the end of the line (`to`) to 10.',
      above: LINE,
      starter: c`Line line = {{1, 2}, {3, 4}};

printf("%.0f %.0f %.0f %.0f\n", line.from.x, line.from.y, line.to.x, line.to.y);`,
      answer: c`Line line = {{1, 2}, {3, 4}};
line.to.x = 10;
printf("%.0f %.0f %.0f %.0f\n", line.from.x, line.from.y, line.to.x, line.to.y);`,
      hint: '`line.to.x = 10;`',
      shows: '1 2 10 4',
      again: { swap: [['{1, 2}', '{5, 6}']], shows: '5 6 10 4' },
    }),
    fnTask('easy', 'A type with a type', {
      prompt: 'The type `Date` is ready. Make a type `Event` with a text `title` with room for 30 characters, and a `Date` called `date`.',
      above: DATE,
      starter: fnProgram(`${DATE}\n\n// Make the type Event here`, c`Event party = {"Party", {5, 6, 2031}};
printf("%s in %d\n", party.title, party.date.year);`),
      answer: fnProgram(c`${DATE}

typedef struct {
    char title[30];
    Date date;
} Event;`, c`Event party = {"Party", {5, 6, 2031}};
printf("%s in %d\n", party.title, party.date.year);`),
      hint: 'The members are `char title[30];` and `Date date;`.',
      shows: 'Party in 2031',
      again: { swap: [['{"Party", {5, 6, 2031}}', '{"Concert", {1, 1, 2040}}']], shows: 'Concert in 2040' },
      tests: [['The title has room for 30', isTrue('({ Event e; sizeof(e.title) == 30; })')]],
    }),
    fnTask('medium', 'The average mark', {
      prompt: 'Write a function `average` that returns the average of the marks of a student. `count` says how many marks there are. Without marks, it returns 0.',
      above: STUDENT,
      write: c`double average(Student s) {
    if (s.count == 0) {
        return 0;
    }
    double sum = 0;
    for (int i = 0; i < s.count; i++) {
        sum += s.marks[i];
    }
    return sum / s.count;
}`,
      main: c`Student ann = {"Ann", {7, 9, 8, 6}, 4};
printf("%s: %.2f\n", ann.name, average(ann));`,
      hint: 'One mark is `s.marks[i]`. Go on while `i < s.count`.',
      shows: 'Ann: 7.50',
      calls: [['average((Student){"A", {5}, 1})', 5], ['average((Student){"A", {0}, 0})', 0], ['average((Student){"A", {1, 2, 9, 9, 9}, 2})', 1.5]],
    }),
    fnTask('medium', 'How long is the line?', {
      prompt: 'Write a function `length` that returns the length of a line: the root of dx² + dy².',
      headers: ['math.h'],
      above: LINE,
      write: c`double length(Line line) {
    double dx = line.to.x - line.from.x;
    double dy = line.to.y - line.from.y;
    return sqrt(dx * dx + dy * dy);
}`,
      main: c`Line line = {{1, 1}, {4, 5}};
printf("%.2f\n", length(line));`,
      hint: 'Work out `dx` and `dy` first, from `line.to` and `line.from`. Then use `sqrt`.',
      shows: '5.00',
      calls: [['length((Line){{0, 0}, {0, 0}})', 0], ['length((Line){{6, 8}, {0, 0}})', 10]],
    }),
    fnTask('medium', 'One more mark', {
      prompt: 'Write a function `add_mark` that adds a mark to a student, if there is room (at most 5). It returns whether it worked.',
      headers: ['stdbool.h'],
      above: STUDENT,
      write: c`bool add_mark(Student *s, int mark) {
    if (s->count == 5) {
        return false;
    }
    s->marks[s->count] = mark;
    s->count++;
    return true;
}`,
      main: c`Student ann = {"Ann", {7, 9, 8}, 3};
for (int mark = 4; mark <= 6; mark++) {
    printf("%d", add_mark(&ann, mark));
}
printf("\n%d marks, the last one is %d\n", ann.count, ann.marks[4]);`,
      hint: 'The next free place is `s->marks[s->count]`.',
      shows: '110\n5 marks, the last one is 5',
      tests: [after('Student a = {"A", {0}, 0}', 'add_mark(&a, 8)', 'a.count == 1 && a.marks[0] == 8')],
    }),
    fnTask('hard', 'Who is older?', {
      prompt: 'Write a function `is_older` that returns `true` if the first person was born before the second. On the same day, nobody is older. A function for two dates makes it easier.',
      headers: ['stdbool.h'],
      above: PERSON,
      write: c`bool is_before(Date a, Date b) {
    if (a.year != b.year) {
        return a.year < b.year;
    }
    if (a.month != b.month) {
        return a.month < b.month;
    }
    return a.day < b.day;
}

bool is_older(Person a, Person b) {
    return is_before(a.born, b.born);
}`,
      main: c`Person ann = {"Ann", {24, 12, 1990}}, ben = {"Ben", {3, 11, 1990}};
printf("%s is older\n", is_older(ann, ben) ? ann.name : ben.name);`,
      hint: 'Write `is_before(Date a, Date b)` first: compare the years, then the months, then the days. `is_older` calls it with `a.born` and `b.born`.',
      shows: 'Ben is older',
      calls: [
        ['is_older((Person){"A", {1, 1, 2000}}, (Person){"B", {1, 1, 2000}})', false],
        ['is_older((Person){"A", {31, 12, 1999}}, (Person){"B", {1, 1, 2000}})', true],
        ['is_older((Person){"A", {5, 6, 2000}}, (Person){"B", {6, 5, 2000}})', false],
      ],
    }),
    fnTask('hard', 'The bill', {
      prompt: 'Write a function `show_bill` that shows each item of an order as `2 x pen 2.40`, and then the total as `Total: 14.90`. The number after the name is count times price.',
      above: c`typedef struct {
    char name[20];
    double price;
    int count;
} Item;

typedef struct {
    int number;
    Item items[10];
    int size;
} Order;`,
      write: c`void show_bill(const Order *order) {
    double total = 0;
    for (int i = 0; i < order->size; i++) {
        const Item *item = &order->items[i];
        double sum = item->price * item->count;
        printf("%d x %s %.2f\n", item->count, item->name, sum);
        total += sum;
    }
    printf("Total: %.2f\n", total);
}`,
      main: c`Order order = {17, {{"pen", 1.20, 2}, {"book", 12.50, 1}}, 2};
show_bill(&order);`,
      hint: 'An item is `order->items[i]`, and its price `order->items[i].price`. A pointer to it makes the lines shorter.',
      shows: '2 x pen 2.40\n1 x book 12.50\nTotal: 14.90',
      again: { swap: [['{"book", 12.50, 1}}, 2}', '{"book", 12.50, 1}}, 1}']], shows: '2 x pen 2.40\nTotal: 2.40' },
    }),
    fnTask('expert', 'Is the point inside?', {
      prompt: 'A `Box` has two corners, but nobody promises which: `a` can also be on the right or at the top. Write a function `is_inside` that returns `true` if a point lies in the box or on its edge.',
      headers: ['stdbool.h'],
      above: c`typedef struct {
    int x, y;
} Point;

typedef struct {
    Point a, b;
} Box;`,
      write: c`bool is_between(int n, int one, int other) {
    return (n >= one && n <= other) || (n >= other && n <= one);
}

bool is_inside(Box box, Point p) {
    return is_between(p.x, box.a.x, box.b.x) && is_between(p.y, box.a.y, box.b.y);
}`,
      main: c`Box box = {{8, 1}, {2, 5}};
Point points[3] = {{3, 3}, {8, 5}, {9, 3}};
for (int i = 0; i < 3; i++) {
    printf("%s\n", is_inside(box, points[i]) ? "in" : "out");
}`,
      hint: 'A small function helps: is `n` between two numbers, whichever is larger? Use it for x and for y.',
      shows: 'in\nin\nout',
      calls: [['is_inside((Box){{0, 0}, {4, 4}}, (Point){2, 5})', false], ['is_inside((Box){{4, 4}, {0, 0}}, (Point){0, 4})', true], ['is_inside((Box){{0, 4}, {4, 0}}, (Point){-1, 2})', false]],
    }),
    fnTask('expert', 'The best class', {
      prompt: 'Write a function `best_class` that returns the index of the class with the highest average, over all marks of all its students. Classes without any mark don\'t count. If there is none at all, return -1. With equal averages, the first counts.',
      above: c`${STUDENT}

typedef struct {
    Student students[4];
    int size;
} Class;`,
      write: c`int best_class(const Class classes[], int count) {
    int best = -1;
    double best_average = 0;
    for (int i = 0; i < count; i++) {
        double sum = 0;
        int marks = 0;
        for (int s = 0; s < classes[i].size; s++) {
            const Student *student = &classes[i].students[s];
            for (int m = 0; m < student->count; m++) {
                sum += student->marks[m];
            }
            marks += student->count;
        }
        if (marks > 0 && (best == -1 || sum / marks > best_average)) {
            best = i;
            best_average = sum / marks;
        }
    }
    return best;
}`,
      main: c`Class classes[3] = {
    {{{"Ann", {7, 8}, 2}, {"Ben", {6}, 1}}, 2},
    {{{"Cleo", {9, 9, 8}, 3}, {"Dan", {5}, 1}}, 2},
    {{{"Eva", {0}, 0}}, 1}
};
printf("%d\n", best_class(classes, 3));`,
      hint: 'Three loops: the classes, the students in it, and the marks of each. Add up and count, and compare the averages. Take care not to divide by 0.',
      shows: '1',
      tests: [
        ['Without any marks, it is -1', isTrue('({ Class k[1] = {{{{"A", {0}, 0}}, 1}}; best_class(k, 1) == -1; })')],
        ['With equal averages, it is the first', isTrue('({ Class k[2] = {{{{"A", {5}, 1}}, 1}, {{{"B", {5, 5}, 2}}, 1}}; best_class(k, 2) == 0; })')],
      ],
    }),
  ],
  questions: [
    mc('`Person ann` has a member `Date born`. How do you get the month?', ['ann.born.month', 'ann.month', 'ann.born->month', 'born.ann.month'], 0,
      'One step after the other.'),
    mc('`Person *p = &ann;` And now?', ['p->born.month', 'p->born->month', 'p.born.month', 'p->month'], 0,
      'Only the first step goes through a pointer.', fnGives('12', PERSON, c`Person ann = {"Ann", {24, 12, 1990}};
Person *p = &ann;
printf("%d\n", p->born.month);`)),
    mc('Which type must come first in the program?', ['Date, because Person uses it', 'Person, because it is larger', 'It doesn\'t matter', 'The one with fewer letters'], 0,
      'C reads from top to bottom.', fnFails('unknown type name', c`typedef struct {
    Date born;
} Person;`, 'printf("x\\n");')),
    mc('What does `Date d = ann.born;` do?', ['It copies the whole date', 'It copies only the day', 'd points at the date of ann', 'It is an error'], 0,
      'The inner struct can be used alone.'),
    mc('What is `team.players[3].name[0]`?', ['The first letter of the fourth player\'s name', 'The first player\'s name', 'The third letter of a name', 'The name of the team'], 0,
      'From left to right.'),
    mc('What does this show?\n\n```\nLine a = {{1, 2}, {3, 4}};\nLine b = a;\nb.to.y = 9;\nprintf("%.0f\\n", a.to.y);\n```', ['4', '9', '2', '3'], 0,
      'The inner structs are copied as well.', fnGives('4', LINE, c`Line a = {{1, 2}, {3, 4}};
Line b = a;
b.to.y = 9;
printf("%.0f\n", a.to.y);`)),
    mc('Why put a date into its own type, instead of three more numbers in `Person`?', ['Functions for dates work everywhere', 'It takes less memory', 'C needs it', 'It is faster'], 0,
      'And a person stays easy to read.'),
    mc('How do you write the values for `Line` with two points?', ['{{1, 2}, {3, 4}}', '{1, 2}, {3, 4}', '{(1, 2), (3, 4)}', '{1; 2; 3; 4}'], 0,
      'Each inner struct has its own brackets.'),
    qShort('`Line a = {{1, 2}, {3, 4}};` with `from` and `to`. What is `a.to.x`?', '3', 'The second point, first number.', fnGives('3', LINE, c`Line a = {{1, 2}, {3, 4}};
printf("%.0f\n", a.to.x);`)),
  ],
})
