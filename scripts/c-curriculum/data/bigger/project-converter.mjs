// Bigger programs side quest (easy): A unit converter. Lesson, Try-it snippets, challenges and quiz.
import { c, files, filesTask, header, isTrue, makeProject, matches, mc, programWith, qShort, snippet, unit } from '../_builders.mjs'

const U = ['"units.h"']
const near = (code, value) => isTrue(`__builtin_fabs((${code}) - ${value}) < 0.001`)
const simpleH = header('units.h', c`#define CM_PER_INCH 2.54
#define KM_PER_MILE 1.609344

double inches_to_cm(double inches);
double miles_to_km(double miles);`)
const simpleC = unit(U, c`double inches_to_cm(double inches) {
    return inches * CM_PER_INCH;
}

double miles_to_km(double miles) {
    return miles * KM_PER_MILE;
}`)
const tableH = header('units.h', c`// Changes a length from one unit into another, such as "ft" into "cm".
// Returns false if a unit isn't known.
bool convert(double value, const char from[], const char to[], double *result);`, ['stdbool.h'])
const tableTop = c`typedef struct {
    const char *name;
    double cm;
} Unit;

static const Unit UNITS[] = {
    {"cm", 1}, {"m", 100}, {"km", 100000},
    {"in", 2.54}, {"ft", 30.48}, {"mi", 160934.4},
};

enum { UNIT_COUNT = sizeof(UNITS) / sizeof(UNITS[0]) };

static const Unit *find_unit(const char name[]) {
    for (int i = 0; i < UNIT_COUNT; i++) {
        if (strcmp(UNITS[i].name, name) == 0) {
            return &UNITS[i];
        }
    }
    return NULL;
}`
const convert = c`bool convert(double value, const char from[], const char to[], double *result) {
    const Unit *a = find_unit(from), *b = find_unit(to);
    if (a == NULL || b == NULL) {
        return false;
    }
    *result = value * a->cm / b->cm;
    return true;
}`
const tableC = unit(['string.h', '"units.h"'], `${tableTop}\n\n${convert}`)
const tableMain = programWith(U, c`double result = 0;
if (convert(6, "ft", "cm", &result)) {
    printf("6 ft are %.2f cm\n", result);
}
if (convert(5, "km", "mi", &result)) {
    printf("5 km are %.2f mi\n", result);
}
if (!convert(1, "km", "banana", &result)) {
    printf("What is a banana?\n");
}`)

export default makeProject('easy', {
  id: 'proj_converter',
  title: 'A unit converter',
  paragraphs: [
    'Six feet, five miles, 80 degrees Fahrenheit: how much is that? In 1999, a spacecraft was lost on its way to Mars, because one team worked in American units, and the other in metric ones. So a good converter is worth something.',
    'You build it as a module with its own header. `main.c` only asks, and `units.c` knows all the numbers. If a new unit is needed, nobody has to touch `main.c`.',
    'It begins with two simple functions, and constants for the numbers:',
    '```c\n#define CM_PER_INCH 2.54\n#define KM_PER_MILE 1.609344\n```',
    'But for ten units, you would need ninety functions: from each to each. There is a much better way. Every length goes by way of **one** unit, the centimetre:\n\n```text\n6 ft  -- * 30.48 -->  182.88 cm\n182.88 cm  -- / 2.54 -->  72 in\n```',
    'So a table with one number for each unit is enough. That is what the last two challenges are about.',
  ],
  sandboxCode: files({ 'units.h': tableH, 'units.c': tableC, 'main.c': tableMain }),
  sandboxSnippets: [
    snippet('Two functions', files({ 'units.h': simpleH, 'units.c': simpleC, 'main.c': programWith(U, c`printf("%.1f cm\n", inches_to_cm(10));
printf("%.1f km\n", miles_to_km(26.2));`) })),
    snippet('A table of miles', files({ 'units.h': simpleH, 'units.c': simpleC, 'main.c': programWith(U, c`for (int miles = 1; miles <= 5; miles++) {
    printf("%d mi = %5.2f km\n", miles, miles_to_km(miles));
}`) })),
  ],
  challenges: [
    filesTask('easy', 'Names for the numbers', {
      prompt: 'Two magic numbers stand in `units.c`. Make the constants `CM_PER_INCH` and `KM_PER_MILE` in `units.h`, and use them in the functions.',
      files: { 'units.h': simpleH, 'units.c': simpleC, 'main.c': programWith(U, c`printf("%.2f\n", inches_to_cm(2));
printf("%.2f\n", miles_to_km(10));`) },
      starter: {
        'units.h': header('units.h', c`// The two constants

double inches_to_cm(double inches);
double miles_to_km(double miles);`),
        'units.c': unit(U, c`double inches_to_cm(double inches) {
    return inches * 2.54;
}

double miles_to_km(double miles) {
    return miles * 1.609344;
}`),
      },
      hint: '`#define CM_PER_INCH 2.54`, without a semicolon. Then write the name instead of the number.',
      shows: '5.08\n16.09',
      tests: [
        ['The constants are right', isTrue('CM_PER_INCH == 2.54 && KM_PER_MILE == 1.609344')],
        ['units.c uses the names', matches('\\*\\s*CM_PER_INCH[\\s\\S]*\\*\\s*KM_PER_MILE|CM_PER_INCH\\s*\\*[\\s\\S]*KM_PER_MILE\\s*\\*')],
        ['Each number stands there only once', matches('^(?![\\s\\S]*2\\.54[\\s\\S]*2\\.54)(?![\\s\\S]*1\\.609344[\\s\\S]*1\\.609344)')],
      ],
    }),
    filesTask('easy', 'One more function', {
      prompt: 'Add `pounds_to_kg` to the module. A pound is 0.4536 kg. It needs a constant `KG_PER_POUND`, a prototype and the function.',
      files: {
        'units.h': header('units.h', c`#define CM_PER_INCH 2.54
#define KG_PER_POUND 0.4536

double inches_to_cm(double inches);
double pounds_to_kg(double pounds);`),
        'units.c': unit(U, c`double inches_to_cm(double inches) {
    return inches * CM_PER_INCH;
}

double pounds_to_kg(double pounds) {
    return pounds * KG_PER_POUND;
}`),
        'main.c': programWith(U, c`double pounds = 10;
printf("%.3f kg\n", pounds_to_kg(pounds));`),
      },
      starter: {
        'units.h': header('units.h', c`#define CM_PER_INCH 2.54

double inches_to_cm(double inches);`),
        'units.c': unit(U, c`double inches_to_cm(double inches) {
    return inches * CM_PER_INCH;
}`),
      },
      hint: 'Do the same three things as for `inches_to_cm`: two of them in `units.h`, and one in `units.c`.',
      shows: '4.536 kg',
      again: { swap: [['pounds = 10', 'pounds = 100']], shows: '45.360 kg' },
      tests: [['KG_PER_POUND is right', isTrue('KG_PER_POUND == 0.4536')]],
    }),
    filesTask('medium', 'Hot or cold?', {
      prompt: 'Write `to_celsius` and `to_fahrenheit` in `units.c`. Fahrenheit is Celsius times 9, divided by 5, plus 32. The other way round, you first take 32 off.',
      files: {
        'units.h': header('units.h', c`double to_celsius(double fahrenheit);
double to_fahrenheit(double celsius);`),
        'units.c': unit(U, c`double to_celsius(double fahrenheit) {
    return (fahrenheit - 32) * 5 / 9;
}

double to_fahrenheit(double celsius) {
    return celsius * 9 / 5 + 32;
}`),
        'main.c': programWith(U, c`printf("%.1f\n", to_celsius(80));
printf("%.1f\n", to_fahrenheit(100));`),
      },
      starter: { 'units.c': unit(U, '// Write both functions here') },
      hint: '`(fahrenheit - 32) * 5 / 9`: the brackets are important. Don\'t write `5 / 9` by itself, because that is 0.',
      shows: '26.7\n212.0',
      calls: [['to_celsius(32)', 0], ['to_celsius(-40)', -40], ['to_fahrenheit(37)', 98.6]],
      tests: [['There and back again', near('to_celsius(to_fahrenheit(21.5))', '21.5')]],
    }),
    filesTask('medium', 'All by way of centimetres', {
      prompt: 'Write `to_cm`. It gets a value and its unit, and returns the length in centimetres: 1 for `CM`, 100 for `METRE`, 2.54 for `INCH` and 30.48 for `FOOT`. An unknown unit gives -1. Then `convert` in `units.c` works.',
      files: {
        'units.h': header('units.h', c`typedef enum { CM, METRE, INCH, FOOT } Unit;

double to_cm(double value, Unit unit);
double convert(double value, Unit from, Unit to);`),
        'units.c': unit(U, c`double to_cm(double value, Unit unit) {
    switch (unit) {
        case CM: return value;
        case METRE: return value * 100;
        case INCH: return value * 2.54;
        case FOOT: return value * 30.48;
    }
    return -1;
}

double convert(double value, Unit from, Unit to) {
    return to_cm(value, from) / to_cm(1, to);
}`),
        'main.c': programWith(U, c`printf("%.2f\n", to_cm(6, FOOT));
printf("%.2f\n", convert(6, FOOT, INCH));`),
      },
      starter: { 'units.c': unit(U, c`// Write to_cm here

double convert(double value, Unit from, Unit to) {
    return to_cm(value, from) / to_cm(1, to);
}`) },
      hint: 'A `switch (unit)` with one `case` for each name in the enum. After it, `return -1;`.',
      shows: '182.88\n72.00',
      calls: [['to_cm(2, METRE)', 200], ['to_cm(7, CM)', 7], ['convert(254, CM, INCH)', 100], ['to_cm(1, (Unit)9)', -1]],
    }),
    filesTask('hard', 'A table instead', {
      prompt: 'Now with a table. Write the private function `find_unit` in `units.c`, which returns the address of the unit with a name, or `NULL`. Then write `convert`. It returns `false` if one of the units isn\'t known, and otherwise stores the result.',
      files: { 'units.h': tableH, 'units.c': tableC, 'main.c': tableMain },
      starter: { 'units.c': unit(['string.h', '"units.h"'], `${tableTop.slice(0, tableTop.indexOf('static const Unit *find_unit'))}// Write find_unit and convert here`) },
      hint: '`static const Unit *find_unit(const char name[])` goes through the table and compares with `strcmp`. The result is `value * a->cm / b->cm`.',
      shows: '6 ft are 182.88 cm\n5 km are 3.11 mi\nWhat is a banana?',
      tests: [
        ['An unknown first unit', isTrue('({ double r = 5; !convert(1, "xx", "cm", &r) && r == 5; })')],
        ['1 mi is 5280 ft', isTrue('({ double r = 0; convert(1, "mi", "ft", &r) && __builtin_fabs(r - 5280) < 0.001; })')],
        ['find_unit is private', matches('static\\s+const\\s+Unit\\s*\\*\\s*find_unit')],
      ],
    }),
    filesTask('expert', 'The finished converter', {
      prompt: 'The module is ready. Write `main`, which reads lines such as `6 ft cm` until the input ends, and answers each: `6 ft = 182.88 cm`. For an unknown unit it says `6 ft banana? I don\'t know that.` The first number is shown with `%g`, the result with `%.2f`. The input is `6 ft cm` and `2 km mi`.',
      input: '6 ft cm\n2 km mi\n',
      files: { 'units.h': tableH, 'units.c': tableC, 'main.c': programWith(U, c`double value = 0, result = 0;
char from[10] = "", to[10] = "";
while (scanf("%lf %9s %9s", &value, from, to) == 3) {
    if (convert(value, from, to, &result)) {
        printf("%g %s = %.2f %s\n", value, from, result, to);
    } else {
        printf("%g %s %s? I don't know that.\n", value, from, to);
    }
}`) },
      starter: { 'main.c': programWith(U, '// Read and answer here') },
      hint: '`scanf("%lf %9s %9s", …)` returns 3 as long as everything was found, so it can stand in the `while`. The two units need arrays of `char`.',
      shows: '6 ft = 182.88 cm\n2 km = 1.24 mi',
      again: [{ input: '1.5 m in\n', shows: '1.5 m = 59.06 in' }, { input: '3 km pears\n1 in cm\n', shows: "3 km pears? I don't know that.\n1 in = 2.54 cm" }],
    }),
  ],
  questions: [
    mc('Why do all lengths go by way of centimetres?', ['One number for each unit is enough', 'It is more exact', 'C needs it', 'Centimetres are the smallest unit'], 0,
      'Otherwise you would need a number for each pair.'),
    mc('A new unit is added to the table in `units.c`. What has to change in `main.c`?', ['Nothing', 'The #include', 'The loop', 'Everything'], 0,
      'The header is still the same.'),
    mc('Why is `UNITS` in `units.c` `static`?', ['Only this file needs it', 'It must keep its values', 'It becomes a pointer', 'So that it is shorter'], 0,
      'The table is private.'),
    mc('Why does `convert` return a `bool`, and the result through a pointer?', ['So it can say that a unit is unknown', 'A double can\'t be returned', 'It is faster', 'Because of the table'], 0,
      'Every number could be a real result.'),
    mc('What is wrong with `5 / 9 * (f - 32)`?', ['5 / 9 is 0 for whole numbers', 'The brackets', 'Nothing', 'It needs a cast to int'], 0,
      'Then the result would always be 0.'),
    qShort('An inch is 2.54 cm. How many cm are 10 inches?', '25.4', '10 times 2.54.'),
  ],
})
