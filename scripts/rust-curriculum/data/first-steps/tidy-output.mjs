// First steps: Tidy columns. Lesson, Try-it snippets, challenges and quiz.
import { example, gives, inMain, makeTopic, mc, program, qShort, rust, snippet, STD } from '../_builders.mjs'

export default makeTopic({
  id: 'tidy_output',
  title: 'Tidy columns',
  paragraphs: [
    'Lists of prices or points are easier to read in columns. After the colon in `{}`, you can say how many places a value should take.',
    `Numbers then stand on the right, and text on the left. The rest is filled with spaces:\n\n${example(rust`println!("[{:6}]", 42);
println!("[{:6}]", "tea");`)}`,
    `If you want it differently, \`<\` means left, \`>\` right, and \`^\` in the middle:\n\n${example(rust`println!("[{:<6}]", 42);
println!("[{:>6}]", "tea");
println!("[{:^7}]", "tea");`)}`,
    'A value that is too long is never cut. It just takes more room.',
    `Together with a name, the colon comes after it. And the decimals go last: \`{price:8.2}\` means 8 places in all, 2 of them after the point.\n\n${example(rust`let item = "Bread";
let price = 2.5;
println!("{item:<10}{price:8.2}");
println!("{:<10}{:8.2}", "Olive oil", 11.9);`)}`,
    `A \`0\` before the width fills up with zeros, which is just right for times and dates:\n\n${example(rust`let hour = 9;
let minute = 5;
println!("{hour}:{minute:02}");`)}`,
    'You can fill up with any other character as well. It stands before `<`, `>` or `^`: `{:.<12}` fills with dots, and `{:*^12}` puts the text between stars.',
  ],
  sandboxCode: program(rust`println!("{:<8}{:>5}", "Ana", 120);
println!("{:<8}{:>5}", "Maxim", 7);`),
  sandboxSnippets: [
    snippet('Left, middle, right', program(rust`println!("[{:<9}]", "tea");
println!("[{:^9}]", "tea");
println!("[{:>9}]", "tea");`)),
    snippet('Zeros in front', program(rust`println!("{:05}", 42);`)),
    snippet('Dots', program(rust`println!("{:.<12}{}", "Soup", 4);`)),
    snippet('Too long', program(rust`println!("[{:3}]", 12345);`)),
  ],
  readMore: STD('fmt/index', 'Rust reference: formatting'),
  challenges: [
    inMain('easy', 'Six places', {
      prompt: 'Show `points` in 6 places between square brackets: `[    42]`.',
      given: rust`let points = 42;`,
      add: rust`println!("[{points:6}]");`,
      hint: 'Write `:6` after the name. Numbers stand on the right by themselves.',
      shows: '[    42]',
      again: { swap: [['points = 42', 'points = 9000']], shows: '[  9000]' },
    }),
    inMain('easy', 'On the right', {
      prompt: 'Show `drink` in 8 places, but on the right:\n\n`[     tea]`',
      given: rust`let drink = "tea";`,
      add: rust`println!("[{drink:>8}]");`,
      hint: '`>` before the 8 moves it to the right.',
      shows: '[     tea]',
      again: { swap: [['"tea"', '"coffee"']], shows: '[  coffee]' },
    }),
    inMain('easy', 'Agent 007', {
      prompt: 'Show the number with zeros in front, always 3 digits: `007`.',
      given: rust`let agent = 7;`,
      add: rust`println!("{agent:03}");`,
      hint: 'A `0` before the width: `:03`.',
      shows: '007',
      again: { swap: [['agent = 7', 'agent = 86']], shows: '086' },
    }),
    inMain('medium', 'A clock', {
      prompt: 'Show the time as `09:05`, with two digits for both.',
      given: rust`let hour = 9;
let minute = 5;`,
      add: rust`println!("{hour:02}:{minute:02}");`,
      hint: 'Both numbers need `:02`. The colon between them stands outside the brackets.',
      shows: '09:05',
      again: { swap: [['hour = 9', 'hour = 18'], ['minute = 5', 'minute = 30']], shows: '18:30' },
    }),
    inMain('medium', 'Prices under each other', {
      prompt: 'Show both prices with 2 decimals in 8 places:\n\n```text\n    4.50\n  120.00\n```',
      given: rust`let small = 4.5;
let large = 120.0;`,
      add: rust`println!("{small:8.2}");
println!("{large:8.2}");`,
      hint: 'First the width, then the decimals: `:8.2`.',
      shows: '    4.50\n  120.00',
      again: { swap: [['small = 4.5', 'small = 19.99'], ['large = 120.0', 'large = 7.0']], shows: '   19.99\n    7.00' },
    }),
    inMain('medium', 'Between stars', {
      prompt: 'Show the word in the middle of 12 places, filled up with stars: `****menu****`.',
      given: rust`let word = "menu";`,
      add: rust`println!("{word:*^12}");`,
      hint: 'The star comes first, then `^` for the middle, then the width.',
      shows: '****menu****',
      again: { swap: [['"menu"', '"drinks"']], shows: '***drinks***' },
    }),
    inMain('hard', 'Menu with dots', {
      prompt: 'Show the dish in 14 places filled up with dots, then the price: `Soup..........4`.',
      given: rust`let dish = "Soup";
let price = 4;`,
      add: rust`println!("{dish:.<14}{price}");`,
      hint: 'The dish stays on the left: `:.<14`.',
      shows: 'Soup..........4',
      again: { swap: [['"Soup"', '"Fish and rice"'], ['price = 4', 'price = 15']], shows: 'Fish and rice.15' },
    }),
    inMain('hard', 'Name and points', {
      prompt: 'Show both players: the name on the left in 8 places, the points on the right in 5 places.\n\n```text\nAna       120\nMaxim       7\n```',
      given: rust`let first = "Ana";
let second = "Maxim";
let points_first = 120;
let points_second = 7;`,
      add: rust`println!("{first:<8}{points_first:>5}");
println!("{second:<8}{points_second:>5}");`,
      hint: 'Both lines have the same pattern: `{…:<8}{…:>5}`.',
      shows: 'Ana       120\nMaxim       7',
      again: { swap: [['"Ana"', '"Jo"'], ['points_second = 7', 'points_second = 3400']], shows: 'Jo        120\nMaxim    3400' },
    }),
    inMain('expert', 'A date for file names', {
      prompt: 'Put the name of a photo together: the date with dashes, and the number with 4 digits. Show it in capital letters, too:\n\n```text\n2026-03-09_photo_0042.jpg\n2026-03-09_PHOTO_0042.JPG\n```',
      given: rust`let year = 2026;
let month = 3;
let day = 9;
let photo = 42;`,
      add: rust`let name = format!("{year}-{month:02}-{day:02}_photo_{photo:04}.jpg");
println!("{name}");
println!("{}", name.to_uppercase());`,
      hint: '`format!` knows the same signs as `println!`. Keep the text in a variable.',
      shows: '2026-03-09_photo_0042.jpg\n2026-03-09_PHOTO_0042.JPG',
      again: { swap: [['month = 3', 'month = 11'], ['day = 9', 'day = 24'], ['photo = 42', 'photo = 1805']], shows: '2026-11-24_photo_1805.jpg\n2026-11-24_PHOTO_1805.JPG' },
    }),
    inMain('expert', 'A price list', {
      prompt: 'Show the list: names on the left in 10 places, prices on the right in 8 places with 2 decimals, and a line of 18 dashes before the total.\n\n```text\nBread         2.80\nCheese        6.45\n------------------\nTotal         9.25\n```',
      given: rust`let a = "Bread";
let b = "Cheese";
let price_a = 2.8;
let price_b = 6.45;`,
      add: rust`println!("{a:<10}{price_a:8.2}");
println!("{b:<10}{price_b:8.2}");
println!("{}", "-".repeat(18));
println!("{:<10}{:8.2}", "Total", price_a + price_b);`,
      hint: 'All three price lines have the same pattern. The dashes are `"-".repeat(18)`.',
      shows: 'Bread         2.80\nCheese        6.45\n------------------\nTotal         9.25',
      again: { swap: [['"Bread"', '"Olive oil"'], ['price_a = 2.8', 'price_a = 112.5']], shows: 'Olive oil   112.50\nCheese        6.45\n------------------\nTotal       118.95' },
    }),
  ],
  questions: [
    mc('What does `println!("{:5}", 42);` show?', ['Three spaces, then 42', '42, then three spaces', '00042', '42.00000'], 0, 'Numbers stand on the right of their places.', gives('[   42]', rust`println!("[{:5}]", 42);`)),
    mc('Where does a **text** stand in `{:8}`?', ['On the left', 'On the right', 'In the middle', 'It is cut to 8 characters'], 0, 'Text goes left and numbers right, unless you say otherwise.', gives('[ab      ]', rust`println!("[{:8}]", "ab");`)),
    mc('What happens when the value is longer than the width?', ['It is shown in full', 'It is cut', 'You get an error', 'Stars are shown'], 0, 'A width is the least room it takes, never the most.', gives('12345', rust`println!("{:2}", 12345);`)),
    mc('What does `println!("{:04}", 9);` show?', ['0009', '9000', '9', '00009'], 0, 'Zeros fill up the places in front.', gives('0009', rust`println!("{:04}", 9);`)),
    mc('What does `^` do in `{:^10}`?', ['It puts the value in the middle', 'It moves it up', 'It makes capital letters', 'It puts it on the right'], 0, '`<` is left and `>` right.', gives('[  ab  ]', rust`println!("[{:^6}]", "ab");`)),
    mc('What does `println!("{:-<6}", "ab");` show?', ['ab----', '----ab', '--ab--', 'ab-6'], 0, 'The text is on the left, and dashes fill the rest.', gives('ab----', rust`println!("{:-<6}", "ab");`)),
    mc('What does `{:8.2}` mean?', ['8 places in all, with 2 decimals', '8 places before the point and 2 after it', '8 or 2 places', '8 decimals'], 0, 'The point counts as one of the 8 places.', gives('[    3.50]', rust`println!("[{:8.2}]", 3.5);`)),
    mc('`minute` is 5. Which one shows `05`?', ['{minute:02}', '{minute:2}', '{02:minute}', '{minute:.2}'], 0, 'First the name, then the colon, then zero and width.', gives('05', rust`let minute = 5;
println!("{minute:02}");`)),
    qShort('What does `println!("{:*>4}", 77);` show?', '**77', 'Two places are left, and stars fill them.', gives('**77', rust`println!("{:*>4}", 77);`)),
  ],
})
