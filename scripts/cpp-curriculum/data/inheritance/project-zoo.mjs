// Inheritance and polymorphism side quest (easy): A day at the zoo. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnGives, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const H = ['memory', 'string', 'utility', 'vector']
const ANIMAL = cpp`class Animal {
public:
    explicit Animal(const std::string& name) : name_(name) {}
    virtual ~Animal() = default;

    const std::string& name() const { return name_; }
    virtual std::string kind() const = 0;
    virtual int food() const = 0;
    virtual std::string sound() const { return "..."; }

private:
    std::string name_;
};`
const KINDS = cpp`class Lion : public Animal {
public:
    using Animal::Animal;
    std::string kind() const override { return "lion"; }
    int food() const override { return 7; }
    std::string sound() const override { return "roar"; }
};

class Giraffe : public Animal {
public:
    using Animal::Animal;
    std::string kind() const override { return "giraffe"; }
    int food() const override { return 30; }
};`
const BASE = `${ANIMAL}\n\n${KINDS}\n\nusing Zoo = std::vector<std::unique_ptr<Animal>>;`
const SAMPLE = cpp`Zoo zoo;
zoo.push_back(std::make_unique<Lion>("Leo"));
zoo.push_back(std::make_unique<Giraffe>("Gigi"));
zoo.push_back(std::make_unique<Lion>("Lea"));`

export default makeProject('easy', {
  id: 'proj_zoo',
  title: 'A day at the zoo',
  paragraphs: [
    'You run a small zoo. Every animal has a name, makes a sound, and eats a certain amount a day:',
    '```text\nLeo the lion: roar\nGigi the giraffe: ...\nfood today: 37 kg\n```',
    'All animals stand in one list, whatever kind they are. The program that feeds them and makes the signs doesn\'t know the kinds at all. That is why a new animal is quickly added.',
  ],
  sandboxCode: fnProgram(BASE, `${SAMPLE}\nfor (const auto& a : zoo) {\n    std::cout << a->name() << " the " << a->kind() << ": " << a->sound() << "\\n";\n}`, H),
  sandboxSnippets: [
    snippet('A newcomer', fnProgram(`${BASE}\n\n${cpp`class Snake : public Animal {
public:
    using Animal::Animal;
    std::string kind() const override { return "snake"; }
    int food() const override { return 1; }
    std::string sound() const override { return "sss"; }
};`}`, `${SAMPLE}\nzoo.push_back(std::make_unique<Snake>("Siri"));\nstd::cout << zoo.back()->name() << " says " << zoo.back()->sound() << "\\n";`, H)),
  ],
  challenges: [
    fnTask('easy', 'Penguins move in', {
      prompt: 'Write a class `Penguin`: its kind is `penguin`, it eats 2 kg, and its sound is `honk`.',
      headers: H,
      above: BASE,
      write: cpp`class Penguin : public Animal {
public:
    using Animal::Animal;
    std::string kind() const override { return "penguin"; }
    int food() const override { return 2; }
    std::string sound() const override { return "honk"; }
};`,
      main: cpp`std::unique_ptr<Animal> p = std::make_unique<Penguin>("Pingu");
std::cout << p->name() << " " << p->kind() << " " << p->food() << " " << p->sound() << "\n";`,
      hint: 'Take `Lion` as a model.',
      shows: 'Pingu penguin 2 honk',
      again: { swap: [['"Pingu"', '"Pip"']], shows: 'Pip penguin 2 honk' },
    }),
    fnTask('easy', 'How much food?', {
      prompt: 'Write `total_food`, which returns how much all animals of a zoo eat in a day.',
      headers: H,
      above: BASE,
      write: cpp`int total_food(const Zoo& zoo) {
    int sum = 0;
    for (const auto& a : zoo) {
        sum += a->food();
    }
    return sum;
}`,
      main: `${SAMPLE}\nstd::cout << total_food(zoo) << "\\n";`,
      hint: 'A loop with `const auto& a`.',
      shows: '44',
      calls: [['total_food({})', 0]],
    }),
    fnTask('medium', 'A sign for each', {
      prompt: 'Write `sign`, which returns for example `Leo the lion (7 kg): roar`. If the animal has no sound (`...`), the end is left out: `Gigi the giraffe (30 kg)`.',
      headers: H,
      above: BASE,
      write: cpp`std::string sign(const Animal& a) {
    std::string text = a.name() + " the " + a.kind() + " (" + std::to_string(a.food()) + " kg)";
    if (a.sound() != "...") {
        text += ": " + a.sound();
    }
    return text;
}`,
      main: `${SAMPLE}\nfor (const auto& a : zoo) {\n    std::cout << sign(*a) << "\\n";\n}`,
      hint: 'The function takes a `const Animal&`, and is called with `*a`.',
      shows: 'Leo the lion (7 kg): roar\nGigi the giraffe (30 kg)\nLea the lion (7 kg): roar',
      calls: [['sign(Lion("x"))', '"x the lion (7 kg): roar"']],
    }),
    fnTask('medium', 'One moves out', {
      prompt: 'Write `move_out`, which takes the animal with a certain name out of the zoo and returns it, or an empty pointer if there is none. The animal must live on, since another zoo gets it.',
      headers: H,
      above: BASE,
      write: cpp`std::unique_ptr<Animal> move_out(Zoo& zoo, const std::string& name) {
    for (auto it = zoo.begin(); it != zoo.end(); ++it) {
        if ((*it)->name() == name) {
            auto animal = std::move(*it);
            zoo.erase(it);
            return animal;
        }
    }
    return nullptr;
}`,
      main: `${SAMPLE}\nauto gigi = move_out(zoo, "Gigi");\nstd::cout << gigi->kind() << " " << zoo.size() << " " << std::boolalpha << (move_out(zoo, "Gigi") == nullptr) << "\\n";`,
      hint: 'First move the pointer out of its place, then remove the empty place with `erase`, and return the animal.',
      shows: 'giraffe 2 true',
      tests: [after('Zoo a, b; a.push_back(std::make_unique<Lion>("L"))', 'b.push_back(move_out(a, "L"))', 'a.empty() && b[0]->name() == "L"')],
    }),
    fnTask('hard', 'Young ones eat less', {
      prompt: 'Write a class `Young`, which is an `Animal` and wraps another one that it owns. Its name is the one of the other, its kind has `young ` in front, and it eats half as much, but at least 1. It makes the sound of the other in brackets: `(roar)`. If the other has none, it stays `...`.',
      headers: ['algorithm', ...H],
      above: BASE,
      write: cpp`class Young : public Animal {
public:
    explicit Young(std::unique_ptr<Animal> inner) : Animal(inner->name()), inner_(std::move(inner)) {}

    std::string kind() const override { return "young " + inner_->kind(); }
    int food() const override { return std::max(1, inner_->food() / 2); }

    std::string sound() const override {
        std::string s = inner_->sound();
        return s == "..." ? s : "(" + s + ")";
    }

private:
    std::unique_ptr<Animal> inner_;
};`,
      main: cpp`Young y(std::make_unique<Lion>("Simba"));
std::cout << y.name() << " " << y.kind() << " " << y.food() << " " << y.sound() << "\n";`,
      hint: 'The base is built first, so `Animal(inner->name())` still can use the pointer. After that, move it into the member.',
      shows: 'Simba young lion 3 (roar)',
      calls: [['Young(std::make_unique<Giraffe>("g")).sound()', '"..."'], ['Young(std::make_unique<Young>(std::make_unique<Young>(std::make_unique<Lion>("l")))).food()', 1]],
    }),
    fnTask('expert', 'The zoo\'s computer', {
      prompt: 'Read commands until the input ends. `new lion Leo` takes in an animal (kinds: lion, giraffe; others show `we don\'t have any cow`). `bye Leo` lets one go, or shows `who is Leo?`. `food` shows the amount for all. `list` shows all in one line, with the kinds, in the order of their arrival: `Leo (lion), Gigi (giraffe)`, or `nobody`. Names appear only once.',
      headers: H,
      starter: fnProgram(BASE, '', H),
      answer: fnProgram(`${BASE}\n\n${cpp`std::unique_ptr<Animal> make_animal(const std::string& kind, const std::string& name) {
    if (kind == "lion") {
        return std::make_unique<Lion>(name);
    }
    if (kind == "giraffe") {
        return std::make_unique<Giraffe>(name);
    }
    return nullptr;
}`}`, cpp`Zoo zoo;
std::string command, kind, name;
while (std::cin >> command) {
    if (command == "new") {
        std::cin >> kind >> name;
        if (auto a = make_animal(kind, name)) {
            zoo.push_back(std::move(a));
        } else {
            std::cout << "we don't have any " << kind << "\n";
        }
    } else if (command == "bye") {
        std::cin >> name;
        if (std::erase_if(zoo, [&name](const auto& a) { return a->name() == name; }) == 0) {
            std::cout << "who is " << name << "?\n";
        }
    } else if (command == "food") {
        int sum = 0;
        for (const auto& a : zoo) {
            sum += a->food();
        }
        std::cout << sum << "\n";
    } else {
        std::string text;
        for (const auto& a : zoo) {
            text += (text.empty() ? "" : ", ") + a->name() + " (" + a->kind() + ")";
        }
        std::cout << (text.empty() ? "nobody" : text) << "\n";
    }
}`, H),
      hint: 'A function `make_animal(kind, name)` returns an empty pointer for unknown kinds. `std::erase_if` returns how many it has removed.',
      input: 'list new lion Leo new cow Moo new giraffe Gigi list food bye Leo bye Leo list\n',
      shows: 'nobody\nwe don\'t have any cow\nLeo (lion), Gigi (giraffe)\n37\nwho is Leo?\nGigi (giraffe)',
      again: { input: 'food new lion A new lion B food\n', shows: '0\n14' },
    }),
  ],
  questions: [
    mc('Why can lions and giraffes stand in the same list?', ['The list holds pointers to their base Animal', 'They are the same size', 'The list has two types', 'They can\'t'], 0, 'Both are animals.'),
    mc('What must a new class have?', ['kind() and food(), for the base has no body for them', 'sound() only', 'A list', 'All functions of a lion'], 0, 'They are pure virtual.'),
    mc('What does a giraffe\'s `sound()` give?', ['The version of the base: ...', 'roar', 'An error', 'Nothing'], 0, 'It isn\'t replaced.', fnGives('...', BASE, 'std::cout << Giraffe("g").sound();', H)),
    mc('Why must `move_out` move the pointer before `erase`?', ['Otherwise the animal would end together with its place', 'It is faster', 'To sort the list', 'Because of the name'], 0, 'The list owns the animals.'),
    mc('What do you have to change in `total_food` for penguins?', ['Nothing', 'One more if', 'The type of the list', 'The loop'], 0, 'That is the point of virtual functions.'),
    mc('What is the pattern called in which `Young` wraps another animal?', ['Decorator', 'Observer', 'State', 'Registry'], 0, 'Like the milk around the coffee.'),
  ],
})
