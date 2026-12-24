// First steps side quest (hard): A taxi meter. Lesson, Try-it snippets, challenges and quiz.
import { cpp, gives, inMain, makeProject, mc, programWith, snippet } from '../_builders.mjs'

export default makeProject('hard', {
  id: 'proj_taxi',
  title: 'A taxi meter',
  paragraphs: [
    'Write the program inside a taxi meter. It reads the distance in kilometres, the waiting time as minutes and seconds, and the name of the customer:',
    '```text\n12.4 6:30\nAna Lima\n```',
    'The prices: 4.50 to start, 2.20 for each kilometre, and 0.60 for each **started** minute of waiting. The total is rounded to 10 cents. Then the meter prints the receipt:',
    '```text\nAna Lima\nStart          4.50\nDistance      27.28\nWaiting        4.20\nTotal         36.00\n```',
    'It is a good idea to count the waiting time in seconds first: 6:30 is 390 seconds. Started minutes are then `(seconds + 59) / 60`.',
    'Keep every step in a variable with a good name. That makes the last challenge easy to put together.',
  ],
  sandboxCode: programWith(['cmath'], cpp`int minutes = 6, seconds = 30;
int waiting = minutes * 60 + seconds;
std::cout << (waiting + 59) / 60 << "\n";
std::cout << std::round(35.98 * 10) / 10 << "\n";`),
  sandboxSnippets: [
    snippet('Started minutes', programWith([], cpp`std::cout << (60 + 59) / 60 << "\n";
std::cout << (61 + 59) / 60 << "\n";`)),
    snippet('Round to 10 cents', programWith(['cmath'], cpp`double price = 7.26;
std::cout << std::round(price * 10) / 10 << "\n";`)),
  ],
  challenges: [
    inMain('easy', 'The distance', {
      prompt: 'Read the kilometres and show what they cost at 2.20 each, with 2 decimals. For `12.4`, show `27.28`.',
      headers: ['iomanip'],
      add: cpp`double km = 0;
std::cin >> km;
std::cout << std::fixed << std::setprecision(2) << km * 2.20 << "\n";`,
      hint: 'The kilometres have decimals, so read them into a `double`.',
      input: '12.4\n',
      shows: '27.28',
      again: { input: '5\n', shows: '11.00' },
    }),
    inMain('easy', 'Waiting in seconds', {
      prompt: 'Read a waiting time such as `6:30` and show it in seconds: `390`.',
      add: cpp`int minutes = 0, seconds = 0;
char colon = ' ';
std::cin >> minutes >> colon >> seconds;
std::cout << minutes * 60 + seconds << "\n";`,
      hint: 'Read a number, a `char` for the colon and another number.',
      input: '6:30\n',
      shows: '390',
      again: { input: '0:05\n', shows: '5' },
    }),
    inMain('medium', 'Started minutes', {
      prompt: 'Show what `waiting` seconds cost, at 0.60 for each started minute, with 2 decimals. 390 seconds are 7 started minutes: `4.20`.',
      headers: ['iomanip'],
      given: cpp`int waiting = 390;`,
      add: cpp`int started = (waiting + 59) / 60;
std::cout << std::fixed << std::setprecision(2) << started * 0.60 << "\n";`,
      hint: 'Add 59 before you divide by 60, and a started minute counts as a whole one.',
      shows: '4.20',
      again: [
        { swap: [['waiting = 390', 'waiting = 120']], shows: '1.20' },
        { swap: [['waiting = 390', 'waiting = 0']], shows: '0.00' },
      ],
    }),
    inMain('medium', 'Round the total', {
      prompt: 'Show the sum of the three amounts, rounded to 10 cents, with 2 decimals. Here 35.98 becomes `36.00`.',
      headers: ['cmath', 'iomanip'],
      given: cpp`double start = 4.50, distance = 27.28, waiting = 4.20;`,
      add: cpp`double total = std::round((start + distance + waiting) * 10) / 10;
std::cout << std::fixed << std::setprecision(2) << total << "\n";`,
      hint: 'Ten times the sum, rounded with `std::round`, and divided by 10 again.',
      shows: '36.00',
      again: { swap: [['distance = 27.28', 'distance = 11.03'], ['waiting = 4.20', 'waiting = 0']], shows: '15.50' },
    }),
    inMain('hard', 'All the input', {
      prompt: 'Read the whole input: the kilometres and the waiting time on the first line, the full name on the second. Show it like this:\n\n```text\nAna Lima: 12.4 km, 390 s\n```',
      headers: ['string'],
      add: cpp`double km = 0;
int minutes = 0, seconds = 0;
char colon = ' ';
std::string name;
std::cin >> km >> minutes >> colon >> seconds;
std::getline(std::cin >> std::ws, name);
std::cout << name << ": " << km << " km, " << minutes * 60 + seconds << " s\n";`,
      hint: 'After `>>`, the end of the line is still waiting: read the name with `std::getline(std::cin >> std::ws, name);`.',
      input: '12.4 6:30\nAna Lima\n',
      shows: 'Ana Lima: 12.4 km, 390 s',
      again: { input: '3 0:45\nJoe van Dam\n', shows: 'Joe van Dam: 3 km, 45 s' },
    }),
    inMain('expert', 'The receipt', {
      prompt: 'Now the whole meter. Read the input and print the receipt: the labels take 9 places on the left, the amounts 10 places on the right, with 2 decimals. The total is rounded to 10 cents.\n\n```text\nAna Lima\nStart          4.50\nDistance      27.28\nWaiting        4.20\nTotal         36.00\n```',
      headers: ['cmath', 'iomanip', 'string'],
      given: cpp`double km = 0;
int minutes = 0, seconds = 0;
char colon = ' ';
std::string name;
std::cin >> km >> minutes >> colon >> seconds;
std::getline(std::cin >> std::ws, name);`,
      add: cpp`const double start = 4.50;
double distance = km * 2.20;
double waiting = (minutes * 60 + seconds + 59) / 60 * 0.60;
double total = std::round((start + distance + waiting) * 10) / 10;
std::cout << name << "\n" << std::fixed << std::setprecision(2);
std::cout << std::left << std::setw(9) << "Start" << std::right << std::setw(10) << start << "\n";
std::cout << std::left << std::setw(9) << "Distance" << std::right << std::setw(10) << distance << "\n";
std::cout << std::left << std::setw(9) << "Waiting" << std::right << std::setw(10) << waiting << "\n";
std::cout << std::left << std::setw(9) << "Total" << std::right << std::setw(10) << total << "\n";`,
      hint: 'First the four amounts, each in a variable. Then five lines of output, where the last four have the same pattern.',
      input: '12.4 6:30\nAna Lima\n',
      shows: 'Ana Lima\nStart          4.50\nDistance      27.28\nWaiting        4.20\nTotal         36.00',
      again: { input: '3 1:00\nJoe van Dam\n', shows: 'Joe van Dam\nStart          4.50\nDistance       6.60\nWaiting        0.60\nTotal         11.70' },
    }),
  ],
  questions: [
    mc('How many started minutes are 61 seconds?', ['2', '1', '61', '1.02'], 0, 'The second minute has begun.', gives('2', cpp`std::cout << (61 + 59) / 60;`)),
    mc('What does `std::round(7.26 * 10) / 10` give?', ['7.3', '7.2', '7', '73'], 0, '72.6 is rounded to 73, and then divided by 10.', gives('7.3', cpp`std::cout << std::round(7.26 * 10) / 10;`, ['cmath'])),
    mc('Why is the waiting time first turned into seconds?', ['One number is easier to calculate with than two', 'std::cin can only read seconds', 'Minutes can\'t be an int', 'It looks better on the receipt'], 0, 'The same trick helps with hours and minutes.'),
    mc('What does the `char` do in `std::cin >> minutes >> colon >> seconds`?', ['It takes the colon out of the way', 'It counts the characters', 'It checks the input', 'It adds a colon'], 0, 'After that, the seconds can be read as a number.'),
    mc('What happens if you leave out `std::ws` before reading the name?', ['The name is empty', 'The program doesn\'t compile', 'The name has two lines', 'Nothing changes'], 0, '`getline` would read only the end of the first line.'),
    mc('Why is `start` a good place for `const`?', ['The price never changes while the program runs', 'It is a decimal number', 'const makes it round', 'It is shown first'], 0, 'The compiler then makes sure that nothing changes it by accident.'),
  ],
})
