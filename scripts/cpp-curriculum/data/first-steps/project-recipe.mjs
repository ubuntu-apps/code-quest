// First steps side quest (medium): A recipe for more people. Lesson, Try-it snippets, challenges and quiz.
import { cpp, gives, inMain, makeProject, mc, programWith, snippet } from '../_builders.mjs'

export default makeProject('medium', {
  id: 'proj_recipe',
  title: 'A recipe for more people',
  paragraphs: [
    'A pancake recipe is written for 4 people: 250 g flour, 500 ml milk and 3 eggs. Your program reads how many people are coming, and works out the shopping list.',
    'For 10 people it shows:',
    '```text\nPancakes for 10\nFlour       625 g\nMilk       1250 ml\nEggs          8\nCartons       3\n```',
    'Each amount is the one for 4 people, divided by 4 and multiplied by the number of people. In which order you do this matters with whole numbers: multiply first, then divide.',
    'You can\'t buy half an egg, so the eggs are rounded up. Milk comes in cartons of 500 ml, and a started carton counts as well.',
  ],
  sandboxCode: programWith(['cmath'], cpp`int people = 10;
std::cout << 250 * people / 4 << "\n";
std::cout << 250 / 4 * people << "\n";
std::cout << std::ceil(3 * people / 4.0) << "\n";`),
  sandboxSnippets: [
    snippet('Round up', programWith(['cmath'], cpp`std::cout << std::ceil(7.5) << "\n";
std::cout << std::ceil(7.0) << "\n";`)),
    snippet('Columns', programWith(['iomanip'], cpp`std::cout << std::left << std::setw(8) << "Flour" << std::right << std::setw(7) << 625 << " g\n";`)),
  ],
  challenges: [
    inMain('easy', 'How many are coming?', {
      prompt: 'Read the number of people and show the headline: for `10`, `Pancakes for 10`.',
      add: cpp`int people = 0;
std::cin >> people;
std::cout << "Pancakes for " << people << "\n";`,
      hint: 'Make an `int people`, read it with `std::cin >>`, and chain it after the text.',
      input: '10\n',
      shows: 'Pancakes for 10',
      again: { input: '3\n', shows: 'Pancakes for 3' },
    }),
    inMain('easy', 'The flour', {
      prompt: 'Read the number of people. Show the grams of flour as a whole number: 250 for 4 people, so `625` for 10. For 3 people it is `187`.',
      given: cpp`int people = 0;
std::cin >> people;`,
      add: cpp`std::cout << 250 * people / 4 << "\n";`,
      hint: 'Multiply first: `250 * people / 4`. With `250 / 4` first, you would lose half a gram for every person.',
      input: '10\n',
      shows: '625',
      again: { input: '3\n', shows: '187' },
    }),
    inMain('medium', 'The eggs', {
      prompt: 'Three eggs are enough for 4 people. Show how many eggs you need, rounded up: `8` for 10 people.',
      headers: ['cmath'],
      given: cpp`int people = 0;
std::cin >> people;`,
      add: cpp`std::cout << std::ceil(3 * people / 4.0) << "\n";`,
      hint: 'Divide by `4.0`, so that the half egg isn\'t lost, then use `std::ceil`.',
      input: '10\n',
      shows: '8',
      again: [
        { input: '8\n', shows: '6' },
        { input: '1\n', shows: '1' },
      ],
    }),
    inMain('medium', 'The cartons', {
      prompt: 'Show the milk in ml (500 for 4 people), and on the next line how many cartons of 500 ml that takes. For 10 people: `1250` and `3`.',
      given: cpp`int people = 0;
std::cin >> people;`,
      add: cpp`int milk = 500 * people / 4;
std::cout << milk << "\n";
std::cout << (milk + 499) / 500 << "\n";`,
      hint: 'Keep the milk in a variable. A started carton counts: `(milk + 499) / 500`, or `std::ceil`.',
      input: '10\n',
      shows: '1250\n3',
      again: { input: '8\n', shows: '1000\n2' },
    }),
    inMain('hard', 'What it costs', {
      prompt: 'Flour costs 1.20 per 1000 g, one egg 0.35, and a carton of milk 0.85. The three amounts are given. Show the price for everything with 2 decimals, and under it the price for each person:\n\n```text\nTotal: 6.10\nEach: 0.61\n```',
      headers: ['iomanip'],
      given: cpp`int people = 10;
int flour = 625, eggs = 8, cartons = 3;`,
      add: cpp`double total = flour * 1.20 / 1000 + eggs * 0.35 + cartons * 0.85;
std::cout << std::fixed << std::setprecision(2);
std::cout << "Total: " << total << "\n";
std::cout << "Each: " << total / people << "\n";`,
      hint: 'Flour: `flour * 1.20 / 1000`. Add the eggs and the cartons, and keep the sum in a `double`.',
      shows: 'Total: 6.10\nEach: 0.61',
      again: { swap: [['people = 10', 'people = 4'], ['flour = 625, eggs = 8, cartons = 3', 'flour = 250, eggs = 3, cartons = 1']], shows: 'Total: 2.20\nEach: 0.55' },
    }),
    inMain('expert', 'The shopping list', {
      prompt: 'Read the number of people and show the whole list. The names take 8 places on the left, the numbers 7 places on the right:\n\n```text\nPancakes for 10\nFlour       625 g\nMilk       1250 ml\nEggs          8\nCartons       3\n```',
      headers: ['iomanip'],
      given: cpp`int people = 0;
std::cin >> people;`,
      add: cpp`int flour = 250 * people / 4;
int milk = 500 * people / 4;
int eggs = (3 * people + 3) / 4;
int cartons = (milk + 499) / 500;
std::cout << "Pancakes for " << people << "\n";
std::cout << std::left << std::setw(8) << "Flour" << std::right << std::setw(7) << flour << " g\n";
std::cout << std::left << std::setw(8) << "Milk" << std::right << std::setw(7) << milk << " ml\n";
std::cout << std::left << std::setw(8) << "Eggs" << std::right << std::setw(7) << eggs << "\n";
std::cout << std::left << std::setw(8) << "Cartons" << std::right << std::setw(7) << cartons << "\n";`,
      hint: 'Work out all four amounts first. Every line has the same pattern: `std::left << std::setw(8)`, the name, `std::right << std::setw(7)`, the number.',
      input: '10\n',
      shows: 'Pancakes for 10\nFlour       625 g\nMilk       1250 ml\nEggs          8\nCartons       3',
      again: { input: '3\n', shows: 'Pancakes for 3\nFlour       187 g\nMilk        375 ml\nEggs          3\nCartons       1' },
    }),
  ],
  questions: [
    mc('What does `250 / 4 * 10` give in C++?', ['620', '625', '6.25', '2500'], 0, '250 / 4 is 62, because the half is dropped too early.', gives('620', cpp`std::cout << 250 / 4 * 10;`)),
    mc('And `250 * 10 / 4`?', ['625', '620', '100', '2500'], 0, 'Multiplying first keeps everything until the end.', gives('625', cpp`std::cout << 250 * 10 / 4;`)),
    mc('What does `(1000 + 499) / 500` give?', ['2', '3', '2.998', '1'], 0, 'Exactly full cartons aren\'t rounded up.', gives('2', cpp`std::cout << (1000 + 499) / 500;`)),
    mc('What does `std::ceil(6.0)` give?', ['6', '7', '5', '6.5'], 0, 'A whole number stays as it is.', gives('6', cpp`std::cout << std::ceil(6.0);`, ['cmath'])),
    mc('Why not write `std::ceil(3 * people / 4)`?', ['The division would drop the rest before ceil sees it', 'ceil only takes ints', 'It is the same', 'people must be a double'], 0, 'With `4.0` the decimals are still there.', gives('7 8', cpp`int people = 10;
std::cout << std::ceil(3 * people / 4) << " " << std::ceil(3 * people / 4.0);`, ['cmath'])),
    mc('Where does the program get the number of people from?', ['From the input, with std::cin', 'From std::cout', 'From the headline', 'It is always 10'], 0, 'So the same program works for every party.'),
  ],
})
