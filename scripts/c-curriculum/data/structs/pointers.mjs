// Structs: Pointers to structs. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, after, c, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string.h']
const PERSON = c`typedef struct {
    char name[20];
    int age;
} Person;`
const birthday = c`void birthday(Person *p) {
    p->age++;
}`
const ACCOUNT = c`typedef struct {
    char owner[20];
    int money;
} Account;`
const PLAYER = c`typedef struct {
    int health;
    int coins;
} Player;`

export default makeTopic({
  id: 'struct_pointers',
  title: 'Pointers to structs',
  paragraphs: [
    'When a function should **change** a struct, it needs the address, as with numbers. In the function you then use an arrow, `->`, instead of the dot:',
    fnExample(`${PERSON}\n\n${birthday}`, c`Person ann = {"Ann", 12};
birthday(&ann);
printf("%d\n", ann.age);`),
    '`p->age` means: go to the struct that `p` points at, and take its member `age`. It is short for `(*p).age`. The brackets there are needed, and nobody likes them. So everyone writes the arrow.',
    'It is easy to remember: a **dot** after a struct, an **arrow** after a pointer. If you mix them up, C tells you which one it wants.',
    'There is a second reason for pointers. A struct can be large, and every call copies all of it. An address is always small. So big structs are passed by pointer even when nothing changes. Then write `const` before it, as a promise to only read:',
    fnExample(`${PERSON}\n\n${c`void show(const Person *p) {
    printf("%s (%d)\n", p->name, p->age);
}`}`, c`Person ann = {"Ann", 12};
show(&ann);`),
    'Such a pointer can be `NULL` too, and then `p->age` stops the program. Check it first if that can happen.',
    'And as a rule of thumb: a small struct such as a point goes in as a copy, and a large one, or one that should change, as a pointer.',
  ],
  sandboxCode: fnProgram(`${PLAYER}\n\n${c`void hit(Player *p, int strength) {
    p->health -= strength;
    if (p->health < 0) {
        p->health = 0;
    }
}

void find_coins(Player *p, int coins) {
    p->coins += coins;
}`}`, c`Player hero = {100, 0};
hit(&hero, 30);
find_coins(&hero, 12);
hit(&hero, 25);
printf("%d health, %d coins\n", hero.health, hero.coins);`),
  sandboxSnippets: [
    snippet('Which one?', fnProgram(PLAYER, c`Player ann = {100, 5}, ben = {60, 9};
Player *current = &ann;
current->coins++;
current = &ben;
current->coins++;
printf("%d %d\n", ann.coins, ben.coins);`)),
    snippet('Two ways', fnProgram(PERSON, c`Person ann = {"Ann", 12};
Person *p = &ann;
printf("%d %d\n", p->age, (*p).age);`)),
    snippet('Pass it on', fnProgram(`${PERSON}\n\n${birthday}\n\n${c`void many_birthdays(Person *p, int years) {
    for (int i = 0; i < years; i++) {
        birthday(p); // p is already an address
    }
}`}`, c`Person ann = {"Ann", 12};
many_birthdays(&ann, 10);
printf("%d\n", ann.age);`)),
    snippet('Dot or arrow', fnProgram(`// Shows an error: p is a pointer, so it needs an arrow.\n${PERSON}`, c`Person ann = {"Ann", 12};
Person *p = &ann;
printf("%d\n", p.age);`)),
  ],
  readMore: CPPREF('language/operator_member_access', 'cppreference: . and ->'),
  challenges: [
    fnTask('easy', 'With an arrow', {
      prompt: 'Show the name and the age through the pointer `p`, like this: `Ben 41`.',
      starter: fnProgram(PERSON, c`Person ben = {"Ben", 41};
Person *p = &ben;
// Your line here`),
      answer: fnProgram(PERSON, c`Person ben = {"Ben", 41};
Person *p = &ben;
printf("%s %d\n", p->name, p->age);`),
      hint: '`p->name` and `p->age`.',
      shows: 'Ben 41',
      again: { swap: [['{"Ben", 41}', '{"Cy", 5}']], shows: 'Cy 5' },
      tests: [['Uses ->', JSON.stringify({ uses: '->' })]],
    }),
    fnTask('easy', 'Happy birthday', {
      prompt: 'Write a function `birthday` that makes a person one year older.',
      above: PERSON,
      write: birthday,
      main: c`Person ann = {"Ann", 12};
birthday(&ann);
birthday(&ann);
printf("%d\n", ann.age);`,
      hint: 'The parameter is `Person *p`, and the line in it `p->age++;`.',
      shows: '14',
      tests: [after('Person a = {"A", 0}', 'birthday(&a)', 'a.age == 1')],
    }),
    fnTask('easy', 'Dots and arrows', {
      prompt: 'There are two wrong signs in this program. Fix them.',
      starter: fnProgram(`${PLAYER}\n\n${c`void heal(Player *p) {
    p.health = 100;
}`}`, c`Player hero = {35, 2};
heal(&hero);
printf("%d %d\n", hero->health, hero.coins);`),
      answer: fnProgram(`${PLAYER}\n\n${c`void heal(Player *p) {
    p->health = 100;
}`}`, c`Player hero = {35, 2};
heal(&hero);
printf("%d %d\n", hero.health, hero.coins);`),
      hint: 'In the function, `p` is a pointer. In `main`, `hero` is the struct itself.',
      shows: '100 2',
      again: { swap: [['{35, 2}', '{1, 50}']], shows: '100 50' },
    }),
    fnTask('medium', 'Pay for it', {
      prompt: 'Write a function `buy` that takes the address of a `Player` and a price. If there are enough coins, it takes them away and returns `true`. Otherwise it changes nothing and returns `false`.',
      headers: ['stdbool.h'],
      above: PLAYER,
      write: c`bool buy(Player *p, int price) {
    if (p->coins < price) {
        return false;
    }
    p->coins -= price;
    return true;
}`,
      main: c`Player hero = {100, 20};
printf("%d", buy(&hero, 15));
printf("%d\n", buy(&hero, 15));
printf("%d\n", hero.coins);`,
      hint: 'Check `p->coins < price` first, and return `false` there.',
      shows: '10\n5',
      tests: [after('Player a = {1, 7}', 'buy(&a, 7)', 'a.coins == 0 && a.health == 1')],
    }),
    fnTask('medium', 'A new name', {
      prompt: 'Write a function `rename_person` that gives a person a new name. If the name is too long, it is cut off so that it fits.',
      headers: S,
      above: PERSON,
      write: c`void rename_person(Person *p, const char name[]) {
    snprintf(p->name, sizeof(p->name), "%s", name);
}`,
      main: c`Person p = {"Marie", 30};
rename_person(&p, "Maria");
printf("%s\n", p.name);`,
      hint: '`snprintf(p->name, sizeof(p->name), "%s", name);`',
      shows: 'Maria',
      tests: [
        ['A long name is cut off', isTrue('({ Person a = {"A", 7}; rename_person(&a, "Bartholomew the Great"); strcmp(a.name, "Bartholomew the Gre") == 0 && a.age == 7; })')],
      ],
    }),
    fnTask('medium', 'Only read', {
      prompt: 'Write a function `show` that shows an account as `Ann has 250`. It takes a pointer, and promises with `const` not to change anything.',
      above: ACCOUNT,
      write: c`void show(const Account *a) {
    printf("%s has %d\n", a->owner, a->money);
}`,
      main: c`const Account ann = {"Ann", 250};
show(&ann);`,
      hint: 'The parameter is `const Account *a`.',
      shows: 'Ann has 250',
      again: { swap: [['{"Ann", 250}', '{"Bo", 0}']], shows: 'Bo has 0' },
    }),
    fnTask('hard', 'Send money', {
      prompt: 'Write a function `transfer` that moves an amount from one account to the other, and returns `true` if it worked. It returns `false` and changes nothing if the amount isn\'t above 0, if there isn\'t enough money, or if both pointers point at the **same** account.',
      headers: ['stdbool.h'],
      above: ACCOUNT,
      write: c`bool transfer(Account *from, Account *to, int amount) {
    if (from == to || amount <= 0 || from->money < amount) {
        return false;
    }
    from->money -= amount;
    to->money += amount;
    return true;
}`,
      main: c`Account ann = {"Ann", 100}, ben = {"Ben", 10};
printf("%d", transfer(&ann, &ben, 60));
printf("%d", transfer(&ann, &ben, 60));
printf("%d\n", transfer(&ann, &ann, 10));
printf("%d %d\n", ann.money, ben.money);`,
      hint: 'Two pointers are equal when they point at the same struct: `from == to`.',
      shows: '100\n40 70',
      tests: [
        after('Account a = {"A", 5}, b = {"B", 5}', 'transfer(&a, &b, -3)', 'a.money == 5 && b.money == 5'),
        ['Sending to yourself is false', isTrue('({ Account a = {"A", 5}; !transfer(&a, &a, 5) && a.money == 5; })')],
      ],
    }),
    fnTask('hard', 'The older one', {
      prompt: 'Write a function `older` that takes two pointers, and returns the pointer to the older person. With the same age, it returns the first one. `main` then changes that person.',
      headers: S,
      above: PERSON,
      write: c`Person *older(Person *a, Person *b) {
    return b->age > a->age ? b : a;
}`,
      main: c`Person ann = {"Ann", 12}, ben = {"Ben", 41};
Person *p = older(&ann, &ben);
strcpy(p->name, "The boss");
printf("%s, %s\n", ann.name, ben.name);`,
      hint: 'The return type is `Person *`. Compare `a->age` with `b->age`, and return `a` or `b`.',
      shows: 'Ann, The boss',
      tests: [
        ['With the same age, it is the first', isTrue('({ Person a = {"A", 5}, b = {"B", 5}; older(&a, &b) == &a; })')],
        ['It can be the first one', isTrue('({ Person a = {"A", 9}, b = {"B", 5}; older(&a, &b) == &a; })')],
      ],
    }),
    fnTask('expert', 'A fight', {
      prompt: 'Write a function `fight`. The two fighters hit each other in turn, and `a` begins. A hit takes away as much health as the other one\'s `strength`. When someone has no health left (0 or below), the fight is over. Return a pointer to the winner. Both have a strength above 0.',
      above: c`typedef struct {
    char name[20];
    int health;
    int strength;
} Fighter;`,
      write: c`Fighter *fight(Fighter *a, Fighter *b) {
    Fighter *attacker = a, *other = b;
    while (true) {
        other->health -= attacker->strength;
        if (other->health <= 0) {
            return attacker;
        }
        Fighter *kept = attacker;
        attacker = other;
        other = kept;
    }
}`,
      main: c`Fighter knight = {"Knight", 50, 8};
Fighter dragon = {"Dragon", 40, 12};
Fighter *winner = fight(&knight, &dragon);
printf("%s wins with %d health\n", winner->name, winner->health);`,
      headers: ['stdbool.h'],
      hint: 'Use two pointers, `attacker` and `other`. After each hit, swap the two pointers. Don\'t swap the structs.',
      shows: 'Knight wins with 2 health',
      again: { swap: [['50, 8', '50, 7']], shows: 'Dragon wins with 5 health' },
      tests: [['The one who hits first can win at once', isTrue('({ Fighter a = {"A", 1, 9}, b = {"B", 9, 9}; fight(&a, &b) == &a && a.health == 1 && b.health == 0; })')]],
    }),
    fnTask('expert', 'A counter for averages', {
      prompt: 'Write three functions for the type `Stats`. `add_value` takes in one more number, `average` returns the average so far (0 without any numbers), and `reset` starts again. The smallest and the largest number are kept too.',
      above: c`typedef struct {
    int count;
    double sum;
    double low;
    double high;
} Stats;`,
      write: c`void add_value(Stats *s, double value) {
    if (s->count == 0 || value < s->low) {
        s->low = value;
    }
    if (s->count == 0 || value > s->high) {
        s->high = value;
    }
    s->sum += value;
    s->count++;
}

double average(const Stats *s) {
    return s->count == 0 ? 0 : s->sum / s->count;
}

void reset(Stats *s) {
    *s = (Stats){0};
}`,
      main: c`Stats s = {0};
double number = 0;
while (scanf("%lf", &number) == 1) {
    add_value(&s, number);
}
printf("%.2f, from %.1f to %.1f\n", average(&s), s.low, s.high);
reset(&s);
printf("%d %.1f\n", s.count, average(&s));`,
      hint: 'The first number is both the smallest and the largest, so check `s->count == 0`. In `reset`, you can set everything at once: `*s = (Stats){0};`.',
      input: '-3 -5.5 -1\n',
      shows: '-3.17, from -5.5 to -1.0\n0 0.0',
      again: { input: '8 2 5\n', shows: '5.00, from 2.0 to 8.0\n0 0.0' },
    }),
  ],
  questions: [
    mc('`Person *p = &ann;` How do you get the age through `p`?', ['p->age', 'p.age', '*p.age', 'p[age]'], 0,
      'An arrow after a pointer.', fnFails("did you mean to use '->'", PERSON, c`Person ann = {"Ann", 12};
Person *p = &ann;
printf("%d\n", p.age);`)),
    mc('What is `p->age` short for?', ['(*p).age', '*(p.age)', '*p.age', '&p.age'], 0,
      'Go to the struct first, then take the member.', fnGives('12', PERSON, c`Person ann = {"Ann", 12};
Person *p = &ann;
printf("%d\n", (*p).age);`)),
    mc('How do you call `void birthday(Person *p)` for `ann`?', ['birthday(&ann);', 'birthday(ann);', 'birthday(*ann);', 'birthday->ann;'], 0,
      'It wants an address.', fnFails('take the address', `${PERSON}\n\n${birthday}`, c`Person ann = {"Ann", 12};
birthday(ann);`)),
    mc('Why is a large struct often passed by pointer, even if nothing changes?', ['Then it isn\'t copied each time', 'It is easier to read', 'C needs it', 'It can\'t be copied'], 0,
      'With `const`, it is still safe.'),
    mc('What does `const Person *p` promise?', ['The function only reads the person', 'p can\'t be NULL', 'The age is always the same', 'The person is deleted'], 0,
      'C checks that.', fnFails('const', `${PERSON}\n\nvoid f(const Person *p) { p->age = 1; }`, 'printf("x\\n");')),
    mc('What does this show?\n\n```\nPerson a = {"Ann", 1}, b = {"Ben", 2};\nPerson *p = &a;\np = &b;\np->age = 9;\nprintf("%d %d\\n", a.age, b.age);\n```', ['1 9', '9 2', '9 9', '1 2'], 0,
      'When the age changes, `p` points at `b`.', fnGives('1 9', PERSON, c`Person a = {"Ann", 1}, b = {"Ben", 2};
Person *p = &a;
p = &b;
p->age = 9;
printf("%d %d\n", a.age, b.age);`)),
    mc('And what does `*p = b;` do?', ['It copies all of b into the struct p points at', 'It makes p point at b', 'It copies only the age', 'It is an error'], 0,
      'The star means the whole struct.', fnGives('Ben 2', PERSON, c`Person a = {"Ann", 1}, b = {"Ben", 2};
Person *p = &a;
*p = b;
printf("%s %d\n", a.name, a.age);`)),
    mc('What happens with `Person *p = NULL; printf("%d\\n", p->age);`?', ['The program is stopped', 'It shows 0', 'It shows NULL', 'It makes a person'], 0,
      'There is no struct at that address.', fnFails('pointer', PERSON, c`Person *p = NULL;
printf("%d\n", p->age);`)),
    qShort('Which sign goes between a pointer and a member, as in `p…age`?', '->', 'A minus and a greater-than sign.'),
  ],
})
