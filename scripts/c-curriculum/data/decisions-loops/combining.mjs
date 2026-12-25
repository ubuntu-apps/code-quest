// Decisions and loops: Combining conditions. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, gives, inMain, makeTopic, matches, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'combining',
  title: 'Combining conditions',
  paragraphs: [
    'You know `&&` (and), `||` (or) and `!` (not) from First steps. In an `if` they really come into their own.',
    example(c`int age = 30;
int has_ticket = 1;
if (age >= 18 && has_ticket) {
    printf("Come in\n");
} else {
    printf("Sorry\n");
}`),
    '`has_ticket` is 1 or 0, so it can be a condition by itself. `if (has_ticket)` means "if has_ticket isn\'t 0", and `if (!has_ticket)` means "if it is 0".',
    'When you mix them, `&&` is worked out before `||`, just as `*` comes before `+`. Round brackets make it clear, for you and for whoever reads your code: `(a && b) || c`.',
    'C stops as soon as it knows the answer. In `a && b`, when `a` is false, `b` isn\'t even looked at. That makes this safe: when `people` is 0, the division never happens.',
    example(c`int slices = 8, people = 0;
if (people != 0 && slices / people >= 2) {
    printf("At least two each\n");
} else {
    printf("Not enough\n");
}`),
    'An `if` can also go inside another `if`. That fits when the second question only makes sense after the first.',
    'Two rules help you turn a condition round. "Not (a and b)" is the same as "not a, or not b". "Not (a or b)" is the same as "not a, and not b". So the opposite of `x > 1 && x < 5` is `x <= 1 || x >= 5`.',
  ],
  sandboxCode: program(c`int hour = 14;
int holiday = 0;
if (hour >= 9 && hour < 17 && !holiday) {
    printf("Open\n");
} else {
    printf("Closed\n");
}`),
  sandboxSnippets: [
    snippet('And, or', program(c`int day = 6; // 1 is Monday
if (day == 6 || day == 7) {
    printf("Weekend\n");
} else {
    printf("Weekday\n");
}`)),
    snippet('Not', program(c`int logged_in = 0;
if (!logged_in) {
    printf("Please log in\n");
}`)),
    snippet('An if in an if', program(c`int member = 1, points = 120;
if (member) {
    if (points >= 100) {
        printf("Free coffee\n");
    } else {
        printf("%d points to go\n", 100 - points);
    }
} else {
    printf("Join us\n");
}`)),
    snippet('Stops in time', program(c`int people = 0;
if (people != 0 && 8 / people >= 2) {
    printf("Enough\n");
} else {
    printf("No division by zero here\n");
}`)),
  ],
  readMore: CPPREF('language/operator_logical', 'cppreference: logical operators'),
  challenges: [
    inMain('easy', 'Open or closed', {
      prompt: 'The shop is open from 9 up to (but not including) 17. Show `Open` or `Closed` for `hour`.',
      given: c`int hour = 16;`,
      add: c`if (hour >= 9 && hour < 17) {
    printf("Open\n");
} else {
    printf("Closed\n");
}`,
      hint: 'Both must be true: `hour >= 9 && hour < 17`.',
      shows: 'Open',
      again: [{ swap: [['hour = 16', 'hour = 17']], shows: 'Closed' }, { swap: [['hour = 16', 'hour = 8']], shows: 'Closed' }],
    }),
    inMain('easy', 'Weekend', {
      prompt: 'Day 1 is Monday and day 7 is Sunday. Show `Weekend` for days 6 and 7, and `Weekday` for the others.',
      given: c`int day = 7;`,
      add: c`if (day == 6 || day == 7) {
    printf("Weekend\n");
} else {
    printf("Weekday\n");
}`,
      hint: 'One of the two is enough: `day == 6 || day == 7`.',
      shows: 'Weekend',
      again: [{ swap: [['day = 7', 'day = 6']], shows: 'Weekend' }, { swap: [['day = 7', 'day = 5']], shows: 'Weekday' }],
    }),
    inMain('easy', 'Not logged in', {
      prompt: 'Show `Please log in` if `logged_in` is 0, and `Welcome back` if not. Use `!`.',
      given: c`int logged_in = 0;`,
      add: c`if (!logged_in) {
    printf("Please log in\n");
} else {
    printf("Welcome back\n");
}`,
      hint: '`!logged_in` is true when `logged_in` is 0.',
      shows: 'Please log in',
      again: { swap: [['logged_in = 0', 'logged_in = 1']], shows: 'Welcome back' },
      tests: [['Uses !', matches('!\\s*\\(?\\s*logged_in')]],
    }),
    inMain('medium', 'Rent a car', {
      prompt: 'To rent a car you must be at least 21 and have a licence. Show `Yes` or `No`.',
      given: c`int age = 25;
int licence = 1;`,
      add: c`if (age >= 21 && licence) {
    printf("Yes\n");
} else {
    printf("No\n");
}`,
      hint: '`licence` is 1 or 0, so it can be used as it is.',
      shows: 'Yes',
      again: [{ swap: [['age = 25', 'age = 20']], shows: 'No' }, { swap: [['licence = 1', 'licence = 0']], shows: 'No' }],
    }),
    inMain('medium', 'Outside the range', {
      prompt: 'Show `Alarm` if `degrees` is below 2 or above 8, and `Fine` if not.',
      given: c`int degrees = 9;`,
      add: c`if (degrees < 2 || degrees > 8) {
    printf("Alarm\n");
} else {
    printf("Fine\n");
}`,
      hint: 'It can\'t be below 2 and above 8 at once, so use `||`.',
      shows: 'Alarm',
      again: [{ swap: [['degrees = 9', 'degrees = 8']], shows: 'Fine' }, { swap: [['degrees = 9', 'degrees = 1']], shows: 'Alarm' }],
    }),
    inMain('medium', 'Free delivery', {
      prompt: 'Delivery is free for members, and for every order of 50 or more. Show `Free` or `4.95`.',
      given: c`int member = 0;
double order = 62.50;`,
      add: c`if (member || order >= 50) {
    printf("Free\n");
} else {
    printf("4.95\n");
}`,
      hint: 'One of the two is enough: `member || order >= 50`.',
      shows: 'Free',
      again: [
        { swap: [['order = 62.50', 'order = 10.00']], shows: '4.95' },
        { swap: [['member = 0', 'member = 1'], ['order = 62.50', 'order = 10.00']], shows: 'Free' },
      ],
    }),
    inMain('hard', 'An if in an if', {
      prompt: 'If `online` is 0, show `Offline`. If it isn\'t, look at `messages`: show `No messages` for 0, or the number, like `3 messages`.',
      given: c`int online = 1;
int messages = 3;`,
      add: c`if (online) {
    if (messages == 0) {
        printf("No messages\n");
    } else {
        printf("%d messages\n", messages);
    }
} else {
    printf("Offline\n");
}`,
      hint: 'Put a second `if` and `else` inside the part for `online`.',
      shows: '3 messages',
      again: [{ swap: [['messages = 3', 'messages = 0']], shows: 'No messages' }, { swap: [['online = 1', 'online = 0']], shows: 'Offline' }],
    }),
    inMain('hard', 'Safe average', {
      prompt: 'Show `Good` if there are any `tests` and the average (`total / tests`) is at least 7. Otherwise show `Not yet`. It must not divide by zero.',
      given: c`int total = 36;
int tests = 5;`,
      add: c`if (tests > 0 && total / tests >= 7) {
    printf("Good\n");
} else {
    printf("Not yet\n");
}`,
      hint: 'Check `tests > 0` first. With `&&`, C doesn\'t divide when that is false.',
      shows: 'Good',
      again: [{ swap: [['tests = 5', 'tests = 0']], shows: 'Not yet' }, { swap: [['total = 36', 'total = 30']], shows: 'Not yet' }],
    }),
    inMain('expert', 'What kind of triangle?', {
      prompt: 'Read three sides. If the two shorter sides together aren\'t longer than the third, show `Not a triangle`. Otherwise show `All equal`, `Two equal` or `None equal`. The input is `5 5 8`.',
      given: c`int a = 0, b = 0, c = 0;
scanf("%d %d %d", &a, &b, &c);`,
      add: c`if (a + b <= c || a + c <= b || b + c <= a) {
    printf("Not a triangle\n");
} else if (a == b && b == c) {
    printf("All equal\n");
} else if (a == b || b == c || a == c) {
    printf("Two equal\n");
} else {
    printf("None equal\n");
}`,
      hint: 'You don\'t know which side is longest, so test all three: `a + b <= c || a + c <= b || b + c <= a`.',
      input: '5 5 8\n',
      shows: 'Two equal',
      again: [{ input: '9 2 3\n', shows: 'Not a triangle' }, { input: '4 4 4\n', shows: 'All equal' }, { input: '3 4 5\n', shows: 'None equal' }],
    }),
    inMain('expert', 'Turn it round', {
      prompt: 'This works, but the first part is empty, which is hard to read. Rewrite it with one `if` and no `else`. Use the opposite condition, without `!`.',
      starter: c`int age = 70;
if (age >= 18 && age < 65) {
    // nothing to do
} else {
    printf("Reduced price\n");
}
printf("Next\n");`,
      answer: c`int age = 70;
if (age < 18 || age >= 65) {
    printf("Reduced price\n");
}
printf("Next\n");`,
      hint: 'The opposite of "at least 18 and below 65" is "below 18 or at least 65".',
      shows: 'Reduced price\nNext',
      again: [{ swap: [['age = 70', 'age = 18']], shows: 'Next' }, { swap: [['age = 70', 'age = 17']], shows: 'Reduced price\nNext' }],
      tests: [['Has no else and no !', matches('^(?!.*(?:\\belse\\b|!))(?:[\\s\\S](?!\\belse\\b|!))*$')], ['Uses ||', uses('||')]],
    }),
  ],
  questions: [
    mc('Which condition means "from 1 up to and including 10"?', ['n >= 1 && n <= 10', 'n >= 1 || n <= 10', 'n > 1 && n < 10', '1 <= n <= 10'], 0,
      'Both parts must be true, and `<=` includes 10.', gives('1 0', c`int n = 10, m = 11;
printf("%d %d\n", n >= 1 && n <= 10, m >= 1 && m <= 10);`)),
    mc('What does `if (!ready)` mean?', ['If ready is 0', 'If ready is 1', 'If ready doesn\'t exist', 'If ready is negative'], 0,
      '`!` turns 0 into true and every other number into false.', gives('1', c`int ready = 0;
printf("%d\n", !ready);`)),
    mc('Which is worked out first, `&&` or `||`?', ['&&', '||', 'The one on the left', 'Both at once'], 0,
      'Round brackets make your meaning clear.', gives('1', c`int a = 1, b = 0;
printf("%d\n", a || b && b);`)),
    mc('In `a && b`, when is `b` not looked at?', ['When a is false', 'When a is true', 'Never', 'When b is false'], 0,
      'The answer is already known, so C stops there.', gives('0', c`int zero = 0;
printf("%d\n", zero != 0 && 5 / zero > 1);`)),
    mc('In `a || b`, when is `b` not looked at?', ['When a is true', 'When a is false', 'Never', 'When b is true'], 0,
      'One true side is enough for `||`.', gives('1', c`int zero = 0;
printf("%d\n", zero == 0 || 5 / zero > 1);`)),
    mc('What is the opposite of `x > 1 && x < 5`?', ['x <= 1 || x >= 5', 'x <= 1 && x >= 5', 'x < 1 || x > 5', 'x > 5 && x < 1'], 0,
      '`&&` becomes `||`, and each part is turned round.'),
    mc('`int count = 3;` What does `if (count)` do?', ['Its lines run, because 3 isn\'t 0', 'Its lines are skipped', 'It is an error', 'Its lines run 3 times'], 0,
      'Every number except 0 counts as true.', gives('yes', c`int count = 3;
if (count) {
    printf("yes\n");
}`)),
    mc('When does an `if` inside another `if` get checked?', ['Only when the outer condition is true', 'Always', 'Before the outer one', 'Only when the outer condition is false'], 0,
      'It is one of the lines that belong to the outer `if`.'),
    qShort('Which operator means "or"? Type it.', '||', 'Two vertical bars.'),
  ],
})
