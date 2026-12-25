// Inheritance and polymorphism side quest (medium): A little dungeon. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnGives, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const H = ['algorithm', 'memory', 'string', 'utility', 'vector']
const HERO = cpp`struct Hero {
    int health = 10;
    int gold = 0;
    int keys = 0;
};

class Room {
public:
    virtual ~Room() = default;
    // Something happens to the hero. Returns what is shown.
    virtual std::string enter(Hero& h) = 0;
};`
const ROOMS = cpp`class Empty : public Room {
public:
    std::string enter(Hero&) override { return "It is quiet here."; }
};

class Treasure : public Room {
public:
    explicit Treasure(int gold) : gold_(gold) {}

    std::string enter(Hero& h) override {
        if (gold_ == 0) {
            return "An empty chest.";
        }
        h.gold += gold_;
        std::string text = "You find " + std::to_string(gold_) + " gold.";
        gold_ = 0;
        return text;
    }

private:
    int gold_;
};

class Trap : public Room {
public:
    explicit Trap(int damage) : damage_(damage) {}

    std::string enter(Hero& h) override {
        h.health -= damage_;
        return "Ouch! You lose " + std::to_string(damage_) + " health.";
    }

private:
    int damage_;
};`
const BASE = `${HERO}\n\n${ROOMS}\n\nusing Dungeon = std::vector<std::unique_ptr<Room>>;`

export default makeProject('medium', {
  id: 'proj_rooms',
  title: 'A little dungeon',
  paragraphs: [
    'A hero walks through a dark dungeon, from room to room. In each one, something else happens:',
    '```text\nYou find 5 gold.\nOuch! You lose 3 health.\nIt is quiet here.\n```',
    'Every room is a `Room` with a single function: `enter(hero)`. What it does to the hero is its own business. The game only opens one door after the other.',
    'Rooms can also remember something: a chest is empty the second time.',
  ],
  sandboxCode: fnProgram(BASE, cpp`Dungeon d;
d.push_back(std::make_unique<Treasure>(5));
d.push_back(std::make_unique<Trap>(3));
d.push_back(std::make_unique<Empty>());
Hero h;
for (const auto& room : d) {
    std::cout << room->enter(h) << "\n";
}
std::cout << h.health << " health, " << h.gold << " gold\n";`, H),
  sandboxSnippets: [
    snippet('Twice in the same room', fnProgram(BASE, cpp`Treasure t(7);
Hero h;
std::cout << t.enter(h) << "\n" << t.enter(h) << "\n" << h.gold << "\n";`, H)),
  ],
  challenges: [
    fnTask('easy', 'A place to rest', {
      prompt: 'Write a room `Bed`: the hero has 10 health again (or keeps it, if there is more), and it returns `You sleep well.`.',
      headers: H,
      above: BASE,
      write: cpp`class Bed : public Room {
public:
    std::string enter(Hero& h) override {
        h.health = std::max(h.health, 10);
        return "You sleep well.";
    }
};`,
      main: cpp`Hero h;
Trap(4).enter(h);
Bed bed;
std::cout << bed.enter(h) << " " << h.health << "\n";`,
      hint: '`std::max(h.health, 10)`',
      shows: 'You sleep well. 10',
      tests: [after('Hero h; h.health = 15; Bed b', 'b.enter(h)', 'h.health == 15')],
    }),
    fnTask('easy', 'Key and door', {
      prompt: 'Write two rooms. `KeyRoom` gives the hero one key the first time (`You find a key.`), and then `Nothing left here.`. `Vault` needs a key: without one it returns `The vault is locked.`, and with one it takes the key, gives 50 gold, and returns `You open the vault: 50 gold!`. After that it is `Nothing left here.` as well.',
      headers: H,
      above: BASE,
      write: cpp`class KeyRoom : public Room {
public:
    std::string enter(Hero& h) override {
        if (taken_) {
            return "Nothing left here.";
        }
        taken_ = true;
        h.keys++;
        return "You find a key.";
    }

private:
    bool taken_ = false;
};

class Vault : public Room {
public:
    std::string enter(Hero& h) override {
        if (open_) {
            return "Nothing left here.";
        }
        if (h.keys == 0) {
            return "The vault is locked.";
        }
        open_ = true;
        h.keys--;
        h.gold += 50;
        return "You open the vault: 50 gold!";
    }

private:
    bool open_ = false;
};`,
      main: cpp`Hero h;
Vault v;
KeyRoom k;
std::cout << v.enter(h) << "\n" << k.enter(h) << "\n" << v.enter(h) << "\n" << v.enter(h) << "\n";`,
      hint: 'Both need a private `bool` that remembers whether they were used already.',
      shows: 'The vault is locked.\nYou find a key.\nYou open the vault: 50 gold!\nNothing left here.',
      tests: [after('Hero h; KeyRoom k; Vault v', 'k.enter(h); k.enter(h); v.enter(h)', 'h.keys == 0 && h.gold == 50')],
    }),
    fnTask('medium', 'Through the dungeon', {
      prompt: 'Write `explore`, which leads the hero through all rooms in turn, showing what happens. If the health is 0 or less after a room, show `You faint.` and stop. The function returns whether the hero got through.',
      headers: H,
      above: BASE,
      write: cpp`bool explore(Dungeon& d, Hero& h) {
    for (const auto& room : d) {
        std::cout << room->enter(h) << "\n";
        if (h.health <= 0) {
            std::cout << "You faint.\n";
            return false;
        }
    }
    return true;
}`,
      main: cpp`Dungeon d;
d.push_back(std::make_unique<Trap>(6));
d.push_back(std::make_unique<Treasure>(3));
Hero h;
std::cout << std::boolalpha << explore(d, h) << "\n";
std::cout << explore(d, h) << "\n";`,
      hint: 'A loop that shows `room->enter(h)`, and asks for the health after each room.',
      shows: 'Ouch! You lose 6 health.\nYou find 3 gold.\ntrue\nOuch! You lose 6 health.\nYou faint.\nfalse',
      tests: [after('Dungeon d; Hero h', '(void)h.gold', 'explore(d, h)')],
    }),
    fnTask('medium', 'A monster that fights', {
      prompt: 'Write a room `Monster` with a constructor for a name, its health and its strength. When the hero enters, they fight in rounds: first the hero takes 3 health from the monster, and if it is still alive, it takes its strength from the hero. That goes on until one of them has 0 or less. Returned is `You beat the rat.` or `The rat is too strong.`. If the monster is beaten already, it is `The rat is gone.`.',
      headers: H,
      above: BASE,
      write: cpp`class Monster : public Room {
public:
    Monster(const std::string& name, int health, int strength) : name_(name), health_(health), strength_(strength) {}

    std::string enter(Hero& h) override {
        if (health_ <= 0) {
            return "The " + name_ + " is gone.";
        }
        while (h.health > 0) {
            health_ -= 3;
            if (health_ <= 0) {
                return "You beat the " + name_ + ".";
            }
            h.health -= strength_;
        }
        return "The " + name_ + " is too strong.";
    }

private:
    std::string name_;
    int health_, strength_;
};`,
      main: cpp`Hero h;
Monster rat("rat", 6, 2), dragon("dragon", 100, 5);
std::cout << rat.enter(h) << " " << h.health << "\n" << rat.enter(h) << "\n" << dragon.enter(h) << " " << h.health << "\n";`,
      hint: 'A loop as long as the hero has health. In it, the hero strikes first.',
      shows: 'You beat the rat. 8\nThe rat is gone.\nThe dragon is too strong. -2',
      tests: [after('Hero h; Monster m("m", 3, 9)', 'm.enter(h)', 'h.health == 10')],
    }),
    fnTask('hard', 'Rooms that change others', {
      prompt: 'Write a room `Dark`, which wraps another room that it owns. When the hero enters, the first time they stumble and lose 1 health, and the text gets `You stumble in the dark. ` in front. Then the inner room does what it does. From the second time on, there is a light, and only the inner room counts.',
      headers: H,
      above: BASE,
      write: cpp`class Dark : public Room {
public:
    explicit Dark(std::unique_ptr<Room> inner) : inner_(std::move(inner)) {}

    std::string enter(Hero& h) override {
        std::string text;
        if (!light_) {
            light_ = true;
            h.health--;
            text = "You stumble in the dark. ";
        }
        return text + inner_->enter(h);
    }

private:
    std::unique_ptr<Room> inner_;
    bool light_ = false;
};`,
      main: cpp`Dark d(std::make_unique<Treasure>(5));
Hero h;
std::cout << d.enter(h) << "\n" << d.enter(h) << "\n" << h.health << " " << h.gold << "\n";`,
      hint: '`Dark` is a `Room` and has a `std::unique_ptr<Room>`. It adds its own part, and hands the hero on.',
      shows: 'You stumble in the dark. You find 5 gold.\nAn empty chest.\n9 5',
      tests: [after('Hero h; Dark d(std::make_unique<Dark>(std::make_unique<Empty>()))', 'd.enter(h)', 'h.health == 8')],
    }),
    fnTask('expert', 'The whole game', {
      prompt: 'First comes a line with the plan: `gold 5`, `trap 3`, `empty` in any number and order, up to `go`. The rooms stand in a row, and the hero is in front of the first. Then come commands: `forward` enters the next room, `back` the one before (it is entered again!), and `look` shows `room 2, health 7, gold 5`, with the room counted from 1, or 0 in front of the first. At either end, show `A wall.`. Going back out in front of the first room isn\'t possible. If the health is 0 or less, show `You faint.` and end.',
      headers: H,
      starter: fnProgram(BASE, '', H),
      answer: fnProgram(BASE, cpp`Dungeon d;
std::string word;
while (std::cin >> word && word != "go") {
    int n = 0;
    if (word != "empty") {
        std::cin >> n;
    }
    if (word == "gold") {
        d.push_back(std::make_unique<Treasure>(n));
    } else if (word == "trap") {
        d.push_back(std::make_unique<Trap>(n));
    } else {
        d.push_back(std::make_unique<Empty>());
    }
}
Hero h;
int at = 0, last = static_cast<int>(d.size());
while (std::cin >> word) {
    if (word == "look") {
        std::cout << "room " << at << ", health " << h.health << ", gold " << h.gold << "\n";
        continue;
    }
    int next = word == "forward" ? at + 1 : at - 1;
    if (next < 1 || next > last) {
        std::cout << "A wall.\n";
        continue;
    }
    at = next;
    std::cout << d[at - 1]->enter(h) << "\n";
    if (h.health <= 0) {
        std::cout << "You faint.\n";
        break;
    }
}`, H),
      hint: 'Keep the number of the room, 0 at first. The room itself is then `d[at - 1]`.',
      input: 'gold 5 trap 3 go look back forward forward back look forward forward\n',
      shows: 'room 0, health 10, gold 0\nA wall.\nYou find 5 gold.\nOuch! You lose 3 health.\nAn empty chest.\nroom 1, health 7, gold 5\nOuch! You lose 3 health.\nA wall.',
      again: [{ input: 'trap 10 empty go forward forward look\n', shows: 'Ouch! You lose 10 health.\nYou faint.' }, { input: 'go forward look\n', shows: 'A wall.\nroom 0, health 10, gold 0' }],
    }),
  ],
  questions: [
    mc('What does the game need to know about a room?', ['Only that it can be entered', 'Its class', 'Its gold', 'Its size'], 0, 'Everything else is the business of the room.'),
    mc('Why isn\'t `enter` marked `const`?', ['Rooms may change, such as a chest that gets empty', 'It is forgotten', 'The hero is const', 'const is not allowed with virtual'], 0, 'They remember something.'),
    mc('Why does `enter` take `Hero&`?', ['It changes the real hero', 'It copies the hero', 'It owns the hero', 'Because heroes are large'], 0, 'With a copy, no gold would arrive.'),
    mc('How often can `Treasure(5)` give gold?', ['Once', 'Always', 'Five times', 'Never'], 0, 'Then its member is 0.', fnGives('5', BASE, 'Treasure t(5);\nHero h;\nt.enter(h);\nt.enter(h);\nstd::cout << h.gold;', H)),
    mc('What can stand inside a `Dark` room?', ['Any room, even another dark one', 'Only a treasure', 'Only a trap', 'Nothing'], 0, 'It only knows that it has a `Room`.'),
    mc('You want a room with a riddle. What do you write?', ['One new class', 'A new game loop', 'A new hero', 'A longer explore function'], 0, 'The rest stays as it is.'),
  ],
})
