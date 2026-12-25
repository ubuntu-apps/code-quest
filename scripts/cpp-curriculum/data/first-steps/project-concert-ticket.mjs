// First steps side quest (easy): A concert ticket. Lesson, Try-it snippets, challenges and quiz.
import { cpp, gives, inMain, makeProject, mc, programWith, snippet } from '../_builders.mjs'

const MS = ['iomanip', 'string']
export default makeProject('easy', {
  id: 'proj_concert_ticket',
  title: 'A concert ticket',
  paragraphs: [
    'Build a program that prints a concert ticket from a few variables:',
    '```\nstd::string band = "The Pointers";\nchar row = \'F\';\nint seat = 12;\nint hour = 19, minute = 5;\ndouble price = 34.5;\n```',
    'The finished ticket looks like this:',
    '```text\n======================\nThe Pointers live\nSeat:              F12\nTime:            19:05\nPrice:           34.50\n======================\n```',
    'You already know all the parts: strings, `std::setw` for the columns, `std::setfill(\'0\')` for the minutes, and `std::fixed` with `std::setprecision(2)` for the price.',
    'Do it step by step. The last challenge puts the whole ticket together.',
  ],
  sandboxCode: programWith(MS, cpp`char row = 'F';
int seat = 12;
std::string place = row + std::to_string(seat);
std::cout << place << "\n";`),
  sandboxSnippets: [
    snippet('Label and value', programWith(MS, cpp`std::cout << "Seat:" << std::setw(10) << "F12" << "\n";
std::cout << "Price:" << std::setw(9) << 34 << "\n";`)),
    snippet('Time', programWith(MS, cpp`int hour = 19, minute = 5;
std::cout << hour << ":" << std::setfill('0') << std::setw(2) << minute << "\n";`)),
  ],
  challenges: [
    inMain('easy', 'The seat', {
      prompt: 'Show the row and the seat together, like `F12`.',
      given: cpp`char row = 'F';
int seat = 12;`,
      add: cpp`std::cout << row << seat << "\n";`,
      hint: 'Chain the two with nothing between them.',
      shows: 'F12',
      again: { swap: [["row = 'F'", "row = 'B'"], ['seat = 12', 'seat = 3']], shows: 'B3' },
    }),
    inMain('easy', 'The headline', {
      prompt: 'Show the name of the band and the word `live`: `The Pointers live`. Under it, show a line of `=` signs that is just as long as the headline.',
      headers: ['string'],
      given: cpp`std::string band = "The Pointers";`,
      add: cpp`std::string headline = band + " live";
std::cout << headline << "\n";
std::cout << std::string(headline.size(), '=') << "\n";`,
      hint: 'Keep the headline in a string. Then `std::string(headline.size(), \'=\')` is the line.',
      shows: 'The Pointers live\n=================',
      again: { swap: [['"The Pointers"', '"Echo"']], shows: 'Echo live\n=========' },
    }),
    inMain('medium', 'The seat in its column', {
      prompt: 'Now as a line of the ticket, 22 characters wide: `Seat:` and then the seat, with spaces between.\n\n```text\nSeat:              F12\n```\n\nJoin row and number to one string first.',
      headers: MS,
      given: cpp`char row = 'F';
int seat = 12;`,
      add: cpp`std::string place = row + std::to_string(seat);
std::cout << "Seat:" << std::setw(17) << place << "\n";`,
      hint: '`Seat:` takes 5 places, so 17 are left: `std::setw(17) << place`, with `std::string place = row + std::to_string(seat);`.',
      shows: 'Seat:              F12',
      again: { swap: [["row = 'F'", "row = 'C'"], ['seat = 12', 'seat = 7']], shows: 'Seat:               C7' },
    }),
    inMain('medium', 'The price in its column', {
      prompt: 'Show the price in the same way, with 2 decimals and 22 characters in all:\n\n```text\nPrice:           34.50\n```',
      headers: MS,
      given: cpp`double price = 34.5;`,
      add: cpp`std::cout << "Price:" << std::fixed << std::setprecision(2) << std::setw(16) << price << "\n";`,
      hint: '`Price:` takes 6 places, so the price gets `std::setw(16)`.',
      shows: 'Price:           34.50',
      again: { swap: [['price = 34.5', 'price = 120.0']], shows: 'Price:          120.00' },
    }),
    inMain('hard', 'When it ends', {
      prompt: 'The concert starts at `hour`:`minute` and lasts `length` minutes. Show when it ends, like `21:20`. It may go on after midnight: `23:30` plus 60 minutes is `0:30`.',
      headers: ['iomanip'],
      given: cpp`int hour = 19, minute = 5;
int length = 135;`,
      add: cpp`int end = hour * 60 + minute + length;
std::cout << end / 60 % 24 << ":" << std::setfill('0') << std::setw(2) << end % 60 << "\n";`,
      hint: 'Turn the start into minutes since midnight and add the length. The hour is `end / 60 % 24`, the minute `end % 60`.',
      shows: '21:20',
      again: { swap: [['hour = 19, minute = 5', 'hour = 23, minute = 30'], ['length = 135', 'length = 60']], shows: '0:30' },
    }),
    inMain('expert', 'The whole ticket', {
      prompt: 'Show the whole ticket, 22 characters wide:\n\n```text\n======================\nThe Pointers live\nSeat:              F12\nTime:            19:05\nPrice:           34.50\n======================\n```\n\nThe hour always has two digits here.',
      headers: MS,
      given: cpp`std::string band = "The Pointers";
char row = 'F';
int seat = 12;
int hour = 19, minute = 5;
double price = 34.5;`,
      add: cpp`std::string line(22, '=');
std::string place = row + std::to_string(seat);
std::cout << line << "\n";
std::cout << band << " live\n";
std::cout << "Seat:" << std::setw(17) << place << "\n";
std::cout << "Time:" << std::setw(14) << hour << ":";
std::cout << std::setfill('0') << std::setw(2) << minute << std::setfill(' ') << "\n";
std::cout << "Price:" << std::fixed << std::setprecision(2) << std::setw(16) << price << "\n";
std::cout << line << "\n";`,
      hint: 'For the time, the hour gets `std::setw(14)`, then `":"`, then the minutes with `std::setfill(\'0\')`. Go back to `std::setfill(\' \')` after that, or the price is filled with zeros.',
      shows: '======================\nThe Pointers live\nSeat:              F12\nTime:            19:05\nPrice:           34.50\n======================',
      again: { swap: [['"The Pointers"', '"Echo"'], ["row = 'F'", "row = 'C'"], ['seat = 12', 'seat = 7'], ['minute = 5', 'minute = 45'], ['price = 34.5', 'price = 9.0']], shows: '======================\nEcho live\nSeat:               C7\nTime:            19:45\nPrice:            9.00\n======================' },
    }),
  ],
  questions: [
    mc('What does `std::cout << \'B\' << 7;` show?', ['B7', 'B 7', '73', '7B'], 0, 'A `char` in the chain is shown as a character.', gives('B7', cpp`std::cout << 'B' << 7;`)),
    mc('`Total:` takes 6 places. Which width fills a line of 20?', ['14', '20', '26', '6'], 0, '20 minus 6 leaves 14.', gives('Total:             9', cpp`std::cout << "Total:" << std::setw(14) << 9;`, ['iomanip'])),
    mc('Why go back to `std::setfill(\' \')` after the minutes?', ['setfill stays on for everything after it', 'setw needs it', 'It ends the line', 'Otherwise the minutes disappear'], 0, 'The next column would be filled with zeros.', gives('07  5', cpp`std::cout << std::setfill('0') << std::setw(2) << 7 << std::setfill(' ') << std::setw(3) << 5;`, ['iomanip'])),
    mc('How many minutes after midnight is 2:30?', ['150', '230', '32', '90'], 0, '2 times 60, plus 30.', gives('150', cpp`std::cout << 2 * 60 + 30;`)),
    mc('What is `25 % 24`?', ['1', '0', '24', '1.04'], 0, 'So an hour of 25 becomes 1 in the night.', gives('1', cpp`std::cout << 25 % 24;`)),
    mc('What does `\'F\' + std::to_string(12)` give?', ['The text F12', 'The number 82', 'The text F 12', 'An error'], 0, 'A character and a string are joined to a string.', gives('F12', cpp`std::cout << 'F' + std::to_string(12);`, ['string'])),
  ],
})
