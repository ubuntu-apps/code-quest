// Text: Text and numbers. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, changes, exampleWith, fnGives, fnExample, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, programWith, qShort, snippet } from '../_builders.mjs'

const L = ['stdlib.h']
const toNumber = c`int to_number(const char text[]) {
    int number = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        number = number * 10 + (text[i] - '0');
    }
    return number;
}`

export default makeTopic({
  id: 'text_numbers',
  title: 'Text and numbers',
  paragraphs: [
    '`"42"` is a text with two characters. `42` is a number you can calculate with. Programs often have to turn one into the other.',
    'One digit is easy. The codes of `\'0\'` to `\'9\'` come one after the other, so `ch - \'0\'` is the number of a digit, and `\'0\' + n` is the digit of a number.',
    'For more digits, go from left to right. For each new digit, multiply what you have by 10 and add it:',
    fnExample(toNumber, c`printf("%d\n", to_number("2026") + 1);`),
    'There is also a ready function in `<stdlib.h>`: `atoi("42")` gives the `int` 42, and `atof("2.5")` the `double` 2.5. They read as far as they can: `atoi("12 eggs")` is 12. For a text without a number they give 0, so you can\'t see whether something went wrong.',
    '`sscanf` can do more. It works like `scanf`, but reads from a text. It tells you how many values it found, so you can check that:',
    exampleWith([], c`char size[] = "640x480";
int width = 0, height = 0;
if (sscanf(size, "%dx%d", &width, &height) == 2) {
    printf("%d pixels\n", width * height);
}`),
    'For the other direction, from numbers to text, you already know `snprintf`: `snprintf(text, 20, "%d", number);`.',
  ],
  sandboxCode: fnProgram(toNumber, c`char a[] = "15", b[] = "27";
printf("%s + %s\n", a, b);
printf("%d\n", to_number(a) + to_number(b));`),
  sandboxSnippets: [
    snippet('Ready functions', programWith(L, c`printf("%d\n", atoi("42") * 2);
printf("%d\n", atoi("12 eggs"));
printf("%d\n", atoi("eggs"));
printf("%.2f\n", atof("2.5") * 2);`)),
    snippet('A time', program(c`// Type a time such as 9:05 in the Input box
char text[20] = "";
int hour = 0, minute = 0;
scanf("%19s", text);
if (sscanf(text, "%d:%d", &hour, &minute) == 2) {
    printf("%d minutes after midnight\n", hour * 60 + minute);
} else {
    printf("That is not a time\n");
}`)),
    snippet('Number to text', program(c`char text[20] = "";
int number = 90210;
snprintf(text, 20, "%d", number);
for (int i = 0; text[i] != '\0'; i++) {
    printf("%c ", text[i]);
}
printf("\n");`)),
    snippet('Sum of digits', program(c`char digits[] = "4711";
int total = 0;
for (int i = 0; digits[i] != '\0'; i++) {
    total += digits[i] - '0';
}
printf("%d\n", total);`)),
  ],
  readMore: CPPREF('io/fscanf', 'cppreference: scanf and sscanf'),
  challenges: [
    inMain('easy', 'Add two texts', {
      prompt: 'Both numbers are texts. Turn them into numbers with `atoi`, and show their sum.',
      headers: L,
      given: c`char a[] = "120";
char b[] = "45";`,
      add: c`printf("%d\n", atoi(a) + atoi(b));`,
      hint: '`atoi(a)` gives an `int`.',
      shows: '165',
      again: { swap: [['"120"', '"-5"'], ['"45"', '"5"']], shows: '0' },
    }),
    inMain('easy', 'Sum of the digits', {
      prompt: 'Show the sum of all digits in the text.',
      given: c`char digits[] = "8512";`,
      add: c`int total = 0;
for (int i = 0; digits[i] != '\0'; i++) {
    total += digits[i] - '0';
}
printf("%d\n", total);`,
      hint: 'The number of one digit is `digits[i] - \'0\'`.',
      shows: '16',
      again: [{ swap: [['"8512"', '"99999"']], shows: '45' }, { swap: [['"8512"', '"7"']], shows: '7' }],
    }),
    inMain('easy', 'Width and height', {
      prompt: 'Read the two numbers from the text with `sscanf`, and show the area (width times height).',
      given: c`char size[] = "30x12";
int width = 0, height = 0;`,
      add: c`sscanf(size, "%dx%d", &width, &height);
printf("%d\n", width * height);`,
      hint: 'The pattern looks like the text: `sscanf(size, "%dx%d", &width, &height);`',
      shows: '360',
      again: { swap: [['"30x12"', '"7x100"']], shows: '700' },
      tests: [['Uses sscanf', matches('sscanf\\s*\\(')]],
    }),
    fnTask('medium', 'Your own atoi', {
      prompt: 'Write a function `to_number` that turns a text of digits into an `int`, without `atoi`.',
      write: toNumber,
      main: c`printf("%d\n", to_number("365") * 2);`,
      hint: 'For each digit: `number = number * 10 + (text[i] - \'0\');`',
      shows: '730',
      calls: [['to_number("0")', 0], ['to_number("007")', 7], ['to_number("1000000")', 1000000]],
      tests: [['Does it without ready functions', matches('^(?![\\s\\S]*\\b(?:atoi|atol|strtol|sscanf)\\s*\\()')]],
    }),
    fnTask('medium', 'Minutes', {
      prompt: 'Write a function `minutes_of` that takes a time such as `"9:05"` and returns the minutes since midnight. If the text isn\'t a time in this form, or the hour or minute is impossible, it returns -1.',
      write: c`int minutes_of(const char time[]) {
    int hour = 0, minute = 0;
    if (sscanf(time, "%d:%d", &hour, &minute) != 2) {
        return -1;
    }
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
        return -1;
    }
    return hour * 60 + minute;
}`,
      main: c`printf("%d\n", minutes_of("9:05"));`,
      hint: '`sscanf(time, "%d:%d", &hour, &minute)` must give 2. Then check that both numbers are possible.',
      shows: '545',
      calls: [['minutes_of("23:59")', 1439], ['minutes_of("24:00")', -1], ['minutes_of("noon")', -1], ['minutes_of("0:00")', 0], ['minutes_of("8:75")', -1]],
    }),
    fnTask('medium', 'The clock', {
      prompt: 'Write a function `clock_text` that takes a number of minutes since midnight and puts the time into `result`, always with two digits each: `545` becomes `09:05`. The array has 6 places.',
      write: c`void clock_text(int minutes, char result[]) {
    snprintf(result, 6, "%02d:%02d", minutes / 60, minutes % 60);
}`,
      main: c`char text[6] = "";
clock_text(545, text);
printf("%s\n", text);`,
      hint: '`snprintf(result, 6, "%02d:%02d", …)`. The hours are `minutes / 60` and the rest is `minutes % 60`.',
      shows: '09:05',
      tests: [changes('', 'clock_text(0, t)', '00:00'), changes('', 'clock_text(1439, t)', '23:59')],
    }),
    fnTask('hard', 'With a minus', {
      prompt: 'Write `to_number` so that it also understands a sign at the start: `"-42"` gives -42 and `"+7"` gives 7. Don\'t use a ready function.',
      write: c`int to_number(const char text[]) {
    int number = 0, sign = 1, i = 0;
    if (text[0] == '-' || text[0] == '+') {
        if (text[0] == '-') {
            sign = -1;
        }
        i = 1;
    }
    for (; text[i] != '\0'; i++) {
        number = number * 10 + (text[i] - '0');
    }
    return sign * number;
}`,
      main: c`printf("%d\n", to_number("-42") + 2);`,
      hint: 'Look at `text[0]` first. If it is a sign, remember it and start at index 1.',
      shows: '-40',
      calls: [['to_number("+7")', 7], ['to_number("15")', 15], ['to_number("-0")', 0], ['to_number("-100")', -100]],
      tests: [['Does it without ready functions', matches('^(?![\\s\\S]*\\b(?:atoi|atol|strtol|sscanf)\\s*\\()')]],
    }),
    fnTask('hard', 'From binary', {
      prompt: 'Write a function `from_binary` that turns a text of zeros and ones into a number: `"1101"` is 13. If there is any other character, it returns -1.',
      write: c`int from_binary(const char text[]) {
    int number = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] != '0' && text[i] != '1') {
            return -1;
        }
        number = number * 2 + (text[i] - '0');
    }
    return number;
}`,
      main: c`printf("%d\n", from_binary("1101"));`,
      hint: 'It is the same as with ten digits, but you multiply by 2.',
      shows: '13',
      calls: [['from_binary("0")', 0], ['from_binary("11111111")', 255], ['from_binary("102")', -1], ['from_binary("abc")', -1]],
    }),
    fnTask('expert', 'Any base', {
      prompt: 'Write a function `to_base` that puts a number into `result` in a base from 2 to 16. Above 9, use the letters `A` to `F`: 255 in base 16 is `FF`. The number is 0 or more.',
      headers: ['string.h'],
      write: c`void to_base(int number, int base, char result[]) {
    char digits[] = "0123456789ABCDEF";
    int length = 0;
    do {
        result[length] = digits[number % base];
        length++;
        number /= base;
    } while (number > 0);
    result[length] = '\0';
    for (int i = 0; i < length / 2; i++) {
        char kept = result[i];
        result[i] = result[length - 1 - i];
        result[length - 1 - i] = kept;
    }
}`,
      main: c`char text[40] = "";
to_base(255, 16, text);
printf("%s\n", text);`,
      hint: '`number % base` gives the last digit, and `number /= base` takes it off. The digits come out backwards, so turn the text round at the end. A text `"0123456789ABCDEF"` gives you the sign for each digit.',
      shows: 'FF',
      tests: [changes('', 'to_base(13, 2, t)', '1101'), changes('', 'to_base(0, 10, t)', '0'), changes('', 'to_base(2026, 10, t)', '2026'), changes('', 'to_base(171, 16, t)', 'AB')],
    }),
    fnTask('expert', 'A small calculator', {
      prompt: 'Write a function `calculate` that takes a text such as `"12 + 30"` and returns the result as a `double`. It knows `+`, `-`, `*` and `/`. For anything else, or a division by 0, it returns 0.',
      write: c`double calculate(const char text[]) {
    double a = 0, b = 0;
    char sign = '?';
    if (sscanf(text, "%lf %c %lf", &a, &sign, &b) != 3) {
        return 0;
    }
    switch (sign) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return b == 0 ? 0 : a / b;
        default: return 0;
    }
}`,
      main: c`printf("%.2f\n", calculate("12 + 30"));
printf("%.2f\n", calculate("7 / 2"));`,
      hint: 'Read three things: `sscanf(text, "%lf %c %lf", &a, &sign, &b)`. Then use a `switch` with the sign.',
      shows: '42.00\n3.50',
      calls: [['calculate("2.5 * 4")', 10], ['calculate("1 - 3")', -2], ['calculate("5 / 0")', 0], ['calculate("hello")', 0], ['calculate("6*7")', 42]],
    }),
  ],
  questions: [
    mc('What is `\'8\' - \'0\'`?', ['8', '56', '48', '\'8\''], 0,
      'The codes of the digits come one after the other.', gives('8', c`printf("%d\n", '8' - '0');`)),
    mc('What does `atoi("15") + 1` give?', ['16', '151', '"16"', 'An error'], 0,
      '`atoi` makes a number of the text.', fnGives('16', '#include <stdlib.h>', c`printf("%d\n", atoi("15") + 1);`)),
    mc('What does `atoi("hello")` give?', ['0', 'An error', '-1', '5'], 0,
      'So you can\'t tell it from a real 0.', fnGives('0', '#include <stdlib.h>', c`printf("%d\n", atoi("hello"));`)),
    mc('What is the difference between `scanf` and `sscanf`?', ['sscanf reads from a text', 'sscanf reads slowly', 'sscanf reads only words', 'There is none'], 0,
      'The text is its first value.'),
    mc('`sscanf("3 cats", "%d %d", &a, &b)`: what does it give?', ['1', '2', '3', '0'], 0,
      'It could read only one number.', gives('1', c`int a = 0, b = 0;
int n = sscanf("3 cats", "%d %d", &a, &b);
printf("%d\n", n);`)),
    mc('You have read the digits 4 and 7 so far, as 47. The next digit is 2. What do you calculate?', ['47 * 10 + 2', '47 + 2', '47 * 2', '2 * 100 + 47'], 0,
      'Everything moves one place to the left.'),
    mc('How do you put the number `n` into a text?', ['snprintf(text, 20, "%d", n);', 'text = n;', 'atoi(n);', 'strcpy(text, n);'], 0,
      '`atoi` goes the other way.', gives('123', c`char text[20] = "";
int n = 123;
snprintf(text, 20, "%d", n);
printf("%s\n", text);`)),
    mc('What is `\'0\' + 6`?', ['The character \'6\'', 'The number 6', 'The text "06"', 'An error'], 0,
      'Its code is 54.', gives('6', c`printf("%c\n", '0' + 6);`)),
    qShort('What does `atoi("20 July")` give?', '20', 'It reads as far as it can.', fnGives('20', '#include <stdlib.h>', c`printf("%d\n", atoi("20 July"));`)),
  ],
})
