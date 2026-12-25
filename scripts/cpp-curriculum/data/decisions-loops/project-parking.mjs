// Decisions and loops side quest (easy): A parking garage. Lesson, Try-it snippets, challenges and quiz.
import { cpp, gives, inMain, makeProject, mc, program, programWith, snippet } from '../_builders.mjs'

export default makeProject('easy', {
  id: 'proj_parking',
  title: 'A parking garage',
  paragraphs: [
    'Write the program for the barrier of a parking garage. It reads how many minutes a car was parked, and works out the price:',
    '- The first 30 minutes are free.\n- After that, every **started** hour costs 2 euros, counted from the beginning.\n- A day never costs more than 15 euros.',
    'So 31 minutes cost 2 euros, 61 minutes cost 4, and 10 hours cost 15.',
    'Later it handles a whole evening: many cars one after the other, until a `0` closes the garage. It shows each price and, at the end, a summary.',
  ],
  sandboxCode: program(cpp`int minutes = 61;
int hours = (minutes + 59) / 60;
std::cout << hours << " started hours\n";`),
  sandboxSnippets: [
    snippet('At most 15', programWith(['algorithm'], cpp`std::cout << std::min(24, 15) << "\n";
std::cout << std::min(6, 15) << "\n";`)),
    snippet('Until 0', program(cpp`int minutes = 0;
while (std::cin >> minutes && minutes != 0) {
    std::cout << "car: " << minutes << "\n";
}`)),
  ],
  challenges: [
    inMain('easy', 'Free or not?', {
      prompt: 'Read the minutes. Up to 30 show `free`, otherwise `please pay`.',
      given: cpp`int minutes = 0;
std::cin >> minutes;`,
      add: cpp`if (minutes <= 30) {
    std::cout << "free\n";
} else {
    std::cout << "please pay\n";
}`,
      hint: '"Up to 30" includes 30: `minutes <= 30`.',
      input: '30\n',
      shows: 'free',
      again: { input: '31\n', shows: 'please pay' },
    }),
    inMain('easy', 'Started hours', {
      prompt: 'Read the minutes and show how many hours have been started: 60 gives `1`, and 61 gives `2`.',
      given: cpp`int minutes = 0;
std::cin >> minutes;`,
      add: cpp`std::cout << (minutes + 59) / 60 << "\n";`,
      hint: 'Add 59 before you divide by 60.',
      input: '61\n',
      shows: '2',
      again: [{ input: '60\n', shows: '1' }, { input: '180\n', shows: '3' }],
    }),
    inMain('medium', 'The price', {
      prompt: 'Read the minutes and show the price in euros: 0 up to 30 minutes, then 2 for every started hour, but never more than 15.',
      headers: ['algorithm'],
      given: cpp`int minutes = 0;
std::cin >> minutes;`,
      add: cpp`int price = 0;
if (minutes > 30) {
    price = std::min(15, (minutes + 59) / 60 * 2);
}
std::cout << price << "\n";`,
      hint: 'Start with `int price = 0;`. If it was more than 30 minutes, work out the price and limit it with `std::min(15, ...)`.',
      input: '61\n',
      shows: '4',
      again: [{ input: '30\n', shows: '0' }, { input: '31\n', shows: '2' }, { input: '600\n', shows: '15' }, { input: '420\n', shows: '14' }],
    }),
    inMain('medium', 'One car after the other', {
      prompt: 'Read the minutes of many cars until a `0` comes. Show the price of each on its own line.',
      headers: ['algorithm'],
      add: cpp`int minutes = 0;
while (std::cin >> minutes && minutes != 0) {
    int price = 0;
    if (minutes > 30) {
        price = std::min(15, (minutes + 59) / 60 * 2);
    }
    std::cout << price << "\n";
}`,
      hint: '`while (std::cin >> minutes && minutes != 0)` ends at the 0. In the loop, use the price from the last challenge.',
      input: '20 95 600 0\n',
      shows: '0\n4\n15',
      again: { input: '60 0 50\n', shows: '2' },
    }),
    inMain('hard', 'The cash at closing time', {
      prompt: 'Read cars until `0` again, but show only the summary: how many cars there were, how many of them parked for free, and all the money.\n\n```text\nCars: 4\nFree: 1\nMoney: 21\n```',
      headers: ['algorithm'],
      add: cpp`int minutes = 0, cars = 0, free_cars = 0, money = 0;
while (std::cin >> minutes && minutes != 0) {
    cars++;
    if (minutes <= 30) {
        free_cars++;
    } else {
        money += std::min(15, (minutes + 59) / 60 * 2);
    }
}
std::cout << "Cars: " << cars << "\n";
std::cout << "Free: " << free_cars << "\n";
std::cout << "Money: " << money << "\n";`,
      hint: 'Three variables before the loop, all starting at 0. Show them after it.',
      input: '20 95 600 45 0\n',
      shows: 'Cars: 4\nFree: 1\nMoney: 21',
      again: { input: '0\n', shows: 'Cars: 0\nFree: 0\nMoney: 0' },
    }),
    inMain('expert', 'Full house', {
      prompt: 'The garage has `places` places. Read `in` and `out` until the input ends. For `in`, show `welcome` and how many places are left, like `welcome, 1 left`, or `full` if there is none. `out` frees a place, but there can\'t be more free places than there are. At the end show how many cars were turned away: `turned away: 1`.',
      headers: ['string'],
      given: cpp`int places = 2;`,
      add: cpp`int left = places, away = 0;
std::string move;
while (std::cin >> move) {
    if (move == "in") {
        if (left > 0) {
            left--;
            std::cout << "welcome, " << left << " left\n";
        } else {
            std::cout << "full\n";
            away++;
        }
    } else if (left < places) {
        left++;
    }
}
std::cout << "turned away: " << away << "\n";`,
      hint: 'Count the free places in `left`. `in` takes one if `left > 0`. `out` gives one back only if `left < places`.',
      input: 'out in in in out in\n',
      shows: 'welcome, 1 left\nwelcome, 0 left\nfull\nwelcome, 0 left\nturned away: 1',
      again: { input: 'in in out out out in\n', shows: 'welcome, 1 left\nwelcome, 0 left\nwelcome, 1 left\nturned away: 0' },
    }),
  ],
  questions: [
    mc('What do 61 minutes cost?', ['4 euros', '2 euros', '3 euros', '0 euros'], 0, 'Two hours have been started.'),
    mc('What does `std::min(15, 24)` give?', ['15', '24', '9', '39'], 0, 'The smaller one, so it works as an upper limit.', gives('15', cpp`std::cout << std::min(15, 24);`, ['algorithm'])),
    mc('What does `(120 + 59) / 60` give?', ['2', '3', '2.98', '1'], 0, 'Exactly two hours aren\'t rounded up.', gives('2', cpp`std::cout << (120 + 59) / 60;`)),
    mc('Why does `while (std::cin >> minutes && minutes != 0)` read first and compare then?', ['&& looks at the left side first', 'The order doesn\'t matter', 'Because 0 is false', 'It compares first'], 0, 'So the comparison always sees the new value.'),
    mc('Where do `cars` and `money` begin?', ['Before the loop, at 0', 'Inside the loop', 'After the loop', 'At 1'], 0, 'Inside, they would be 0 again for each car.'),
    mc('Which test shows best that "up to 30 is free" is right?', ['30 and 31', '10 and 20', '100', '0'], 0, 'Mistakes hide at the limits, so try both sides of them.'),
  ],
})
