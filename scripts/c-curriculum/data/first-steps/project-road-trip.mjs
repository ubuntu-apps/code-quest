// First steps side quest (medium): A road trip planner. Lesson, Try-it snippets, challenges and quiz.
import { c, gives, inMain, makeProject, mc, program, programWith, snippet } from '../_builders.mjs'

export default makeProject('medium', {
  id: 'proj_road_trip',
  title: 'A road trip planner',
  paragraphs: [
    'Plan a trip by car. The program reads the distance, the average speed and the price of fuel, and works out the rest.',
    'For the input `450 80 1.75` the finished program shows:',
    '```text\nDriving time: 5 h 38 min\nBreaks: 2\nFuel: 28.8 litres\nCost: 50.40\n```',
    'The car uses 6.4 litres for every 100 km. You take a break after every 2 full hours of driving.',
    'The driving time in hours is the distance divided by the speed: 450 / 80 = 5.625. Times 60 that is 337.5 minutes, which rounds to 338. With `/ 60` and `% 60` you get 5 hours and 38 minutes.',
    'Do it step by step. The last challenge puts the planner together.',
  ],
  sandboxCode: programWith(['math.h'], c`double km = 450, speed = 80;
int minutes = round(km / speed * 60);
printf("%d minutes\n", minutes);`),
  sandboxSnippets: [
    snippet('Fuel', program(c`double km = 450;
printf("%.2f litres\n", km / 100 * 6.4);`)),
    snippet('Read the trip', program(c`// Type 450 80 1.75 in the Input box
double km = 0, speed = 0, price = 0;
scanf("%lf %lf %lf", &km, &speed, &price);
printf("%.0f km at %.0f km/h, fuel at %.2f\n", km, speed, price);`)),
  ],
  challenges: [
    inMain('easy', 'Litres of fuel', {
      prompt: 'The car uses 6.4 litres for every 100 km. Show how much fuel the trip needs, with 1 decimal, like `28.8 litres`.',
      given: c`double km = 450;`,
      add: c`printf("%.1f litres\n", km / 100 * 6.4);`,
      hint: '`km / 100` tells you how many times 100 km you drive.',
      shows: '28.8 litres',
      again: { swap: [['km = 450', 'km = 220']], shows: '14.1 litres' },
    }),
    inMain('easy', 'Read the trip', {
      prompt: 'Read the distance and the speed as `double` values and show them like `450 km at 80 km/h`. The input is `450 80`.',
      given: c`double km = 0, speed = 0;`,
      add: c`scanf("%lf %lf", &km, &speed);
printf("%.0f km at %.0f km/h\n", km, speed);`,
      hint: 'Read with `%lf` and show with `%.0f`.',
      input: '450 80\n',
      shows: '450 km at 80 km/h',
      again: { input: '120 60\n', shows: '120 km at 60 km/h' },
    }),
    inMain('medium', 'Minutes on the road', {
      prompt: 'Put the driving time in minutes, rounded to the nearest whole minute, in an `int` called `minutes`. Show it.',
      headers: ['math.h'],
      given: c`double km = 450, speed = 80;`,
      add: c`int minutes = round(km / speed * 60);
printf("%d\n", minutes);`,
      hint: 'The time in hours is `km / speed`. Times 60 gives minutes; use `round`.',
      shows: '338',
      again: { swap: [['km = 450, speed = 80', 'km = 100, speed = 70']], shows: '86' },
    }),
    inMain('medium', 'Hours and minutes', {
      prompt: 'Show the driving time as `Driving time: 5 h 38 min`.',
      given: c`int minutes = 338;`,
      add: c`printf("Driving time: %d h %d min\n", minutes / 60, minutes % 60);`,
      hint: 'Whole hours with `/ 60`, the rest with `% 60`.',
      shows: 'Driving time: 5 h 38 min',
      again: { swap: [['minutes = 338', 'minutes = 125']], shows: 'Driving time: 2 h 5 min' },
    }),
    inMain('hard', 'Breaks', {
      prompt: 'You take a break after every 2 full hours of driving. Show the number of breaks, like `Breaks: 2`.',
      given: c`int minutes = 338;`,
      add: c`printf("Breaks: %d\n", minutes / 120);`,
      hint: 'Two hours are 120 minutes. Count how many times they fit completely.',
      shows: 'Breaks: 2',
      again: { swap: [['minutes = 338', 'minutes = 119']], shows: 'Breaks: 0' },
    }),
    inMain('expert', 'The whole planner', {
      prompt: 'Read the distance, the speed and the fuel price, and show all four lines. For the input `450 80 1.75`:\n\n```text\nDriving time: 5 h 38 min\nBreaks: 2\nFuel: 28.8 litres\nCost: 50.40\n```\n\nThe cost is the litres (not rounded) times the price.',
      headers: ['math.h'],
      given: c`double km = 0, speed = 0, price = 0;`,
      add: c`scanf("%lf %lf %lf", &km, &speed, &price);
int minutes = round(km / speed * 60);
double litres = km / 100 * 6.4;
printf("Driving time: %d h %d min\n", minutes / 60, minutes % 60);
printf("Breaks: %d\n", minutes / 120);
printf("Fuel: %.1f litres\n", litres);
printf("Cost: %.2f\n", litres * price);`,
      hint: 'Read all three with one `scanf`, then make `int minutes` and `double litres`. After that it is four `printf` lines.',
      input: '450 80 1.75\n',
      shows: 'Driving time: 5 h 38 min\nBreaks: 2\nFuel: 28.8 litres\nCost: 50.40',
      again: { input: '100 50 2\n', shows: 'Driving time: 2 h 0 min\nBreaks: 1\nFuel: 6.4 litres\nCost: 12.80' },
    }),
  ],
  questions: [
    mc('A trip is 200 km at 80 km/h. How many hours is that?', ['2.5', '2', '0.4', '120'], 0,
      'Distance divided by speed.', gives('2.5', c`printf("%.1f\n", 200.0 / 80);`)),
    mc('What does `338 / 120` give?', ['2', '2.8', '3', '98'], 0,
      'Whole numbers: the part after the point is dropped.', gives('2', c`printf("%d\n", 338 / 120);`)),
    mc('Why are `km` and `speed` of type `double`?', ['So the division keeps its decimals', 'Because scanf can\'t read an int', 'To save memory', 'So they can be shown'], 0,
      'With two `int` values, 450 / 80 would give 5.', gives('5', c`printf("%d\n", 450 / 80);`)),
    mc('Which line reads two doubles?', ['scanf("%lf %lf", &km, &speed);', 'scanf("%f %f", &km, &speed);', 'scanf("%lf %lf", km, speed);', 'scanf("%d %d", &km, &speed);'], 0,
      '`%lf` for a `double`, and `&` before each name.'),
    mc('What does `int minutes = round(337.5);` store?', ['338', '337', '337.5', '340'], 0,
      '`round` takes a half away from zero.', gives('338', c`int minutes = round(337.5);
printf("%d\n", minutes);`, ['math.h'])),
    mc('Why work out the cost with the litres that aren\'t rounded?', ['Rounding too early makes the result less exact', 'printf can\'t round twice', 'The price is an int', 'It is faster'], 0,
      'Round only when you show a value, unless the task says otherwise.'),
  ],
})
