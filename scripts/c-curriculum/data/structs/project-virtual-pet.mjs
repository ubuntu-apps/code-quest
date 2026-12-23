// Structs side quest (easy): A virtual pet. Lesson, Try-it snippets, challenges and quiz.
import { after, c, fnGives, fnProgram, fnTask, isTrue, makeProject, mc, snippet } from '../_builders.mjs'

const B = ['stdbool.h']
const PET = c`typedef struct {
    char name[20];
    int food;
    int joy;
    int energy;
} Pet;`
const show = c`void show(const Pet *pet) {
    printf("%s: food %d, joy %d, energy %d\n", pet->name, pet->food, pet->joy, pet->energy);
}`
const change = c`void change(int *value, int amount) {
    *value += amount;
    if (*value < 0) {
        *value = 0;
    }
    if (*value > 10) {
        *value = 10;
    }
}`
const actions = c`void feed(Pet *pet) {
    change(&pet->food, 3);
}

bool play(Pet *pet) {
    if (pet->energy < 2) {
        return false;
    }
    change(&pet->joy, 3);
    change(&pet->energy, -2);
    change(&pet->food, -1);
    return true;
}

void sleep_well(Pet *pet) {
    pet->energy = 10;
    change(&pet->food, -2);
}`
const mood = c`typedef enum { HAPPY, HUNGRY, TIRED, BORED } Mood;

Mood mood(const Pet *pet) {
    if (pet->food < 3) {
        return HUNGRY;
    }
    if (pet->energy < 3) {
        return TIRED;
    }
    if (pet->joy < 3) {
        return BORED;
    }
    return HAPPY;
}`
const ALL = [PET, show, change, actions, mood].join('\n\n')

export default makeProject('easy', {
  id: 'proj_virtual_pet',
  title: 'A virtual pet',
  paragraphs: [
    'In the 1990s, millions of people carried a small plastic egg with a pet in it. It wanted food, games and sleep, and it beeped when something was missing. You will build one:',
    '```text\nMilo: food 5, joy 5, energy 5\nMilo is happy\n```',
    'The pet is a struct with a name and three values, from 0 to 10. Everything you can do with it is a function that gets its address.',
    'No value may go below 0 or above 10. Write that rule **once**, in a function `change`, and use it everywhere. It gets the address of one single member: `&pet->food`.',
    'What the pet needs most is its mood, an enum. At the end you read commands, and your pet comes to life.',
  ],
  sandboxCode: fnProgram(`${PET}\n\n${show}`, c`Pet milo = {"Milo", 5, 5, 5};
show(&milo);
milo.food += 3;
milo.energy -= 1;
show(&milo);`),
  sandboxSnippets: [
    snippet('The address of a member', fnProgram(`${PET}\n\n${c`void add_two(int *value) {
    *value += 2;
}`}`, c`Pet milo = {"Milo", 5, 5, 5};
add_two(&milo.joy);
printf("%d %d %d\n", milo.food, milo.joy, milo.energy);`)),
    snippet('Moods', fnProgram(c`typedef enum { HAPPY, HUNGRY, TIRED, BORED } Mood;`, c`const char *words[] = {"happy", "hungry", "tired", "bored"};
Mood mood = TIRED;
printf("Milo is %s\n", words[mood]);`)),
  ],
  challenges: [
    fnTask('easy', 'Show the pet', {
      prompt: 'Write a function `show` that shows a pet like this: `Milo: food 5, joy 4, energy 3`. It only reads the pet.',
      above: PET,
      write: show,
      main: c`Pet milo = {"Milo", 5, 4, 3};
show(&milo);`,
      hint: 'The parameter is `const Pet *pet`, so use arrows: `pet->food`.',
      shows: 'Milo: food 5, joy 4, energy 3',
      again: { swap: [['{"Milo", 5, 4, 3}', '{"Bo", 0, 10, 9}']], shows: 'Bo: food 0, joy 10, energy 9' },
    }),
    fnTask('easy', 'From 0 to 10', {
      prompt: 'Write a function `change` that takes the address of an `int` and an amount. It adds the amount, but the value never goes below 0 or above 10.',
      above: PET,
      write: change,
      main: c`Pet milo = {"Milo", 5, 9, 1};
change(&milo.food, 2);
change(&milo.joy, 3);
change(&milo.energy, -4);
printf("%d %d %d\n", milo.food, milo.joy, milo.energy);`,
      hint: 'Add first. Then, if `*value` is below 0, make it 0, and if it is above 10, make it 10.',
      shows: '7 10 0',
      tests: [after('int a = 8', 'change(&a, 2)', 'a == 10'), after('int a = 2', 'change(&a, -1)', 'a == 1')],
    }),
    fnTask('medium', 'Feed, play, sleep', {
      prompt: 'Write three functions. `feed` adds 3 to the food. `play` needs at least 2 energy: without that it returns `false` and changes nothing. Otherwise it adds 3 joy, takes away 2 energy and 1 food, and returns `true`. `sleep_well` sets the energy to 10 and takes away 2 food. Use `change`.',
      headers: B,
      above: `${PET}\n\n${change}`,
      write: actions,
      main: c`Pet milo = {"Milo", 5, 5, 3};
feed(&milo);
printf("%d", play(&milo));
printf("%d\n", play(&milo));
printf("%d %d %d\n", milo.food, milo.joy, milo.energy);
sleep_well(&milo);
printf("%d %d %d\n", milo.food, milo.joy, milo.energy);`,
      hint: 'All three get a `Pet *pet`. For the food it is `change(&pet->food, 3);`.',
      shows: '10\n7 8 1\n5 8 10',
      tests: [
        after('Pet p = {"A", 9, 0, 0}', 'feed(&p)', 'p.food == 10 && p.joy == 0'),
        after('Pet p = {"A", 0, 9, 2}', 'play(&p)', 'p.food == 0 && p.joy == 10 && p.energy == 0'),
      ],
    }),
    fnTask('medium', 'What does it need?', {
      prompt: 'Write a function `mood`. It returns `HUNGRY` if the food is below 3, otherwise `TIRED` if the energy is below 3, otherwise `BORED` if the joy is below 3, and otherwise `HAPPY`.',
      above: c`${PET}

typedef enum { HAPPY, HUNGRY, TIRED, BORED } Mood;`,
      write: mood.slice(mood.indexOf('Mood mood')),
      main: c`const char *words[] = {"happy", "hungry", "tired", "bored"};
Pet milo = {"Milo", 5, 1, 2};
printf("%s is %s\n", milo.name, words[mood(&milo)]);`,
      hint: 'Check in this order, with one `if` and `return` for each.',
      shows: 'Milo is tired',
      tests: [
        ['Hunger comes first', isTrue('({ Pet p = {"A", 2, 0, 0}; mood(&p) == HUNGRY; })')],
        ['With 3 of everything it is happy', isTrue('({ Pet p = {"A", 3, 3, 3}; mood(&p) == HAPPY; })')],
        ['Without joy it is bored', isTrue('({ Pet p = {"A", 3, 2, 3}; mood(&p) == BORED; })')],
      ],
    }),
    fnTask('hard', 'Time goes by', {
      prompt: 'Write a function `wait_hours`. Each hour takes 1 food, and 1 joy. In every **second** hour (the 2nd, the 4th, …) it also takes 1 energy. The function stops early as soon as the food is 0, and returns how many hours went by.',
      above: `${PET}\n\n${change}`,
      write: c`int wait_hours(Pet *pet, int hours) {
    int passed = 0;
    while (passed < hours && pet->food > 0) {
        passed++;
        change(&pet->food, -1);
        change(&pet->joy, -1);
        if (passed % 2 == 0) {
            change(&pet->energy, -1);
        }
    }
    return passed;
}`,
      main: c`Pet milo = {"Milo", 6, 2, 8};
printf("%d hours\n", wait_hours(&milo, 5));
printf("%d %d %d\n", milo.food, milo.joy, milo.energy);
printf("%d hours\n", wait_hours(&milo, 5));`,
      hint: 'Go on while there are hours left **and** `pet->food > 0`. Count the hours, and use `% 2` for every second one.',
      shows: '5 hours\n1 0 6\n1 hours',
      tests: [after('Pet p = {"A", 0, 5, 5}', 'wait_hours(&p, 3)', 'p.food == 0 && p.joy == 5 && p.energy == 5'), ['wait_hours(&p, 0) returns 0', isTrue('({ Pet p = {"A", 5, 5, 5}; wait_hours(&p, 0) == 0 && p.food == 5; })')]],
    }),
    fnTask('expert', 'It is alive', {
      prompt: 'Read words until the input ends. `feed`, `play` and `sleep` call the right function. If it can\'t play, show `Milo is too tired`. `show` shows the pet, and then its mood as `Milo is happy`. For any other word, show `Milo tilts his head`.',
      headers: ['stdbool.h', 'string.h'],
      starter: fnProgram(ALL, c`const char *words[] = {"happy", "hungry", "tired", "bored"};
Pet milo = {"Milo", 5, 5, 3};
char word[20] = "";
// Read the words`, ['stdbool.h', 'string.h']),
      answer: fnProgram(ALL, c`const char *words[] = {"happy", "hungry", "tired", "bored"};
Pet milo = {"Milo", 5, 5, 3};
char word[20] = "";
while (scanf("%19s", word) == 1) {
    if (strcmp(word, "feed") == 0) {
        feed(&milo);
    } else if (strcmp(word, "play") == 0) {
        if (!play(&milo)) {
            printf("%s is too tired\n", milo.name);
        }
    } else if (strcmp(word, "sleep") == 0) {
        sleep_well(&milo);
    } else if (strcmp(word, "show") == 0) {
        show(&milo);
        printf("%s is %s\n", milo.name, words[mood(&milo)]);
    } else {
        printf("%s tilts his head\n", milo.name);
    }
}`, ['stdbool.h', 'string.h']),
      hint: 'Compare the word with `strcmp(word, "feed") == 0`, and so on. The word for the mood is `words[mood(&milo)]`.',
      input: 'show play play dance sleep show\n',
      shows: 'Milo: food 5, joy 5, energy 3\nMilo is happy\nMilo is too tired\nMilo tilts his head\nMilo: food 2, joy 8, energy 10\nMilo is hungry',
      again: { input: 'feed play show\n', shows: 'Milo: food 7, joy 8, energy 1\nMilo is tired' },
    }),
  ],
  questions: [
    mc('Why does `change` get `int *value` and not `Pet *pet`?', ['So it works for each of the three values', 'A pet can\'t be changed', 'It is faster', 'Because of the name'], 0,
      'The caller decides which member is meant.'),
    mc('What is `&pet->food`, if `pet` is a pointer?', ['The address of the food of that pet', 'The food', 'The address of the pointer', 'An error'], 0,
      'First the arrow, then the `&`.', fnGives('7', `${PET}\n\n${change}`, c`Pet milo = {"Milo", 5, 5, 5};
Pet *pet = &milo;
change(&pet->food, 2);
printf("%d\n", milo.food);`)),
    mc('The rule "from 0 to 10" stands only in `change`. Why is that good?', ['It can\'t be forgotten anywhere', 'The pet lives longer', 'C needs it', 'It saves a struct'], 0,
      'And if you want 0 to 20 later, you change one place.'),
    mc('Why does `show` get a `const Pet *`?', ['It only reads the pet', 'The name is fixed', 'The pet is large', 'It returns nothing'], 0,
      'So C makes sure of it.'),
    mc('A pet is hungry **and** tired. What does `mood` return?', ['HUNGRY, because it is checked first', 'TIRED', 'Both', 'HAPPY'], 0,
      'The first `return` ends the function.'),
    mc('How do you get from the enum to the word?', ['words[mood(&milo)]', 'printf("%s", mood)', 'mood.word', 'strcpy(word, mood)'], 0,
      'The enum is the index in a list of texts.'),
  ],
})
