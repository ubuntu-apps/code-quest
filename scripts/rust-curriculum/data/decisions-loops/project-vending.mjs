// Decisions and loops side quest (easy): A vending machine. Lesson, Try-it snippets, challenges and quiz.
import { gives, inMain, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('easy', {
  id: 'proj_vending',
  title: 'A vending machine',
  paragraphs: [
    'Build the program inside a vending machine. All amounts are in cents, so there are no decimals to worry about.',
    'Every drink has a number: 1 is water for 120, 2 is juice for 180, and 3 is cocoa for 250.',
    'Somebody presses a number and then throws in coins, one after the other, until it is enough. The machine shows how much is missing after each coin, and at the end gives the change:',
    '```text\nJuice, please pay 180\nStill 80\nStill 30\nThank you\nChange: 20\n```',
    'You already know all the parts: `match` for the drink, a loop for the coins, and `break` when it is enough.',
  ],
  sandboxCode: program(rust`let mut missing = 180;
for coin in [100, 50, 50] {
    missing -= coin;
    println!("{missing}");
}`),
  sandboxSnippets: [
    snippet('Name and price at once', program(rust`let number = 2;
let (name, price) = match number {
    1 => ("Water", 120),
    2 => ("Juice", 180),
    _ => ("Nothing", 0),
};
println!("{name}: {price}");`)),
    snippet('Until it is enough', program(rust`let mut paid = 0;
for coin in [50, 50, 100, 200] {
    if paid >= 150 {
        break;
    }
    paid += coin;
}
println!("{paid}");`)),
  ],
  challenges: [
    inMain('easy', 'Which drink?', {
      prompt: 'Show the drink that belongs to the number: `Water` for 1, `Juice` for 2, `Cocoa` for 3, and `Nothing here` for all others.',
      given: rust`let number = 3;`,
      add: rust`match number {
    1 => println!("Water"),
    2 => println!("Juice"),
    3 => println!("Cocoa"),
    _ => println!("Nothing here"),
}`,
      hint: 'A `match` with four arms.',
      shows: 'Cocoa',
      again: [{ swap: [['number = 3', 'number = 1']], shows: 'Water' }, { swap: [['number = 3', 'number = 2']], shows: 'Juice' }, { swap: [['number = 3', 'number = 8']], shows: 'Nothing here' }],
    }),
    inMain('easy', 'Enough money?', {
      prompt: 'If `paid` is enough for the price, show the change, such as `Change: 20`. Otherwise show what is missing: `Still 80`.',
      given: rust`let price = 180;
let paid = 200;`,
      add: rust`if paid >= price {
    println!("Change: {}", paid - price);
} else {
    println!("Still {}", price - paid);
}`,
      hint: 'Exactly enough gives `Change: 0`.',
      shows: 'Change: 20',
      again: [{ swap: [['paid = 200', 'paid = 100']], shows: 'Still 80' }, { swap: [['paid = 200', 'paid = 180']], shows: 'Change: 0' }],
    }),
    inMain('medium', 'Only real coins', {
      prompt: 'The machine takes coins of 10, 20, 50, 100 and 200. Add up the good ones, and show `Refused: 5` for every other. At the end, show `Paid: 170`.',
      given: rust`let coins = [100, 5, 50, 20];`,
      add: rust`let mut paid = 0;
for coin in coins {
    match coin {
        10 | 20 | 50 | 100 | 200 => paid += coin,
        _ => println!("Refused: {coin}"),
    }
}
println!("Paid: {paid}");`,
      hint: 'In a `match`, `10 | 20 | 50 | 100 | 200` is a single pattern.',
      shows: 'Refused: 5\nPaid: 170',
      again: { swap: [['[100, 5, 50, 20]', '[200, 10, 1, 2]']], shows: 'Refused: 1\nRefused: 2\nPaid: 210' },
    }),
    inMain('medium', 'Coin by coin', {
      prompt: 'After each coin, show what is missing: `Still 80`. As soon as it is enough, show `Thank you` and stop. Later coins don\'t count. There are always enough coins.',
      given: rust`let price = 180;
let coins = [100, 50, 50, 200];`,
      add: rust`let mut paid = 0;
for coin in coins {
    paid += coin;
    if paid >= price {
        println!("Thank you");
        break;
    }
    println!("Still {}", price - paid);
}`,
      hint: 'Add the coin first, and then ask whether it is enough.',
      shows: 'Still 80\nStill 30\nThank you',
      again: { swap: [['[100, 50, 50, 200]', '[200, 10]']], shows: 'Thank you' },
    }),
    inMain('hard', 'The change in coins', {
      prompt: 'Pay out the change with as few coins as possible: 200, 100, 50, 20 and 10. Show each coin in its own line. The change can always be divided by 10.',
      given: rust`let mut change = 190;`,
      add: rust`for coin in [200, 100, 50, 20, 10] {
    while change >= coin {
        println!("{coin}");
        change -= coin;
    }
}`,
      hint: 'Go through the coins from large to small. A `while` inside takes each one as long as it still fits.',
      shows: '100\n50\n20\n20',
      again: [{ swap: [['change = 190', 'change = 430']], shows: '200\n200\n20\n10' }, { swap: [['change = 190', 'change = 0']], shows: '' }],
    }),
    inMain('expert', 'The whole machine', {
      prompt: 'The first line of the input is the number of the drink, and every further line a coin. Show:\n\n```text\nJuice, please pay 180\nStill 80\nStill 30\nThank you\nChange: 20\n```\n\nWater is 1 and costs 120, juice is 2 and costs 180, cocoa is 3 and costs 250. For every other number, show only `Nothing here`. If the coins run out before it is enough, show `Money back: 100` at the end.',
      headers: ['std::io'],
      starter: rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();
let number: i32 = line.trim().parse().unwrap();
`,
      answer: rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();
let number: i32 = line.trim().parse().unwrap();
let (name, price) = match number {
    1 => ("Water", 120),
    2 => ("Juice", 180),
    3 => ("Cocoa", 250),
    _ => ("", 0),
};
if price == 0 {
    println!("Nothing here");
} else {
    println!("{name}, please pay {price}");
    let mut paid = 0;
    for line in io::stdin().lines() {
        let coin: i32 = line.unwrap().trim().parse().unwrap();
        paid += coin;
        if paid >= price {
            break;
        }
        println!("Still {}", price - paid);
    }
    if paid >= price {
        println!("Thank you");
        println!("Change: {}", paid - price);
    } else {
        println!("Money back: {paid}");
    }
}`,
      hint: 'Let the `match` give name and price at once: `let (name, price) = match number { … };`. After the loop, ask once more whether it was enough.',
      input: '2\n100\n50\n50\n',
      shows: 'Juice, please pay 180\nStill 80\nStill 30\nThank you\nChange: 20',
      again: [{ input: '9\n100\n', shows: 'Nothing here' }, { input: '1\n100\n', shows: 'Water, please pay 120\nStill 20\nMoney back: 100' }, { input: '3\n200\n50\n10\n', shows: 'Cocoa, please pay 250\nStill 50\nThank you\nChange: 0' }],
    }),
  ],
  questions: [
    mc('Why does the machine count in cents?', ['Whole numbers are exact', 'Rust has no decimals', 'Coins are smaller than euros', 'It looks better'], 0, 'Decimal numbers can be off by a tiny bit.', gives('false', rust`println!("{}", 0.1 + 0.2 == 0.3);`)),
    mc('What does `let (name, price) = ("Water", 120);` do?', ['It makes two variables at once', 'It makes a text with a number in it', 'It compares two values', 'It is an error'], 0, 'Such a pair is called a tuple.', gives('Water 120', rust`let (name, price) = ("Water", 120);
println!("{name} {price}");`)),
    mc('Why does paying out begin with the largest coin?', ['So that as few coins as possible are needed', 'Large coins are listed first in Rust', 'Otherwise the loop never ends', 'Small coins run out'], 0, 'The large ones make the amount small very quickly.'),
    mc('Which pattern fits 10, 20 and 50?', ['10 | 20 | 50', '10..50', '10, 20, 50', '10 && 20 && 50'], 0, 'The range would take everything between them, too.', gives('ok', rust`match 20 {
    10 | 20 | 50 => println!("ok"),
    _ => println!("no"),
}`)),
    mc('The customer throws in more coins after it is enough. What keeps them from counting?', ['break leaves the loop', 'continue skips them', 'The match refuses them', 'Nothing'], 0, 'After that, no further coin is looked at.'),
    mc('What is left of 190 after coins of 100, 50 and 20?', ['20', '0', '40', '10'], 0, 'So one more coin of 20 is needed.', gives('20', rust`println!("{}", 190 - 100 - 50 - 20);`)),
  ],
})
