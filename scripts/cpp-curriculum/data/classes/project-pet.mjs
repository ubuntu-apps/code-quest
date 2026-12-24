// Structs and classes side quest (easy): A pet to care for. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnGives, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const S = ['string']
const PET = cpp`class Pet {
public:
    explicit Pet(const std::string& name) : name_(name) {}

    void feed() {
        hunger_ = limit(hunger_ - 3);
    }

    void play() {
        mood_ = limit(mood_ + 2);
        hunger_ = limit(hunger_ + 1);
    }

    void wait() {
        hunger_ = limit(hunger_ + 1);
        mood_ = limit(mood_ - 1);
    }

    const std::string& name() const { return name_; }
    int hunger() const { return hunger_; }
    int mood() const { return mood_; }

private:
    static int limit(int n) {
        return n < 0 ? 0 : n > 10 ? 10 : n;
    }

    std::string name_;
    int hunger_ = 5;
    int mood_ = 5;
};`
export default makeProject('easy', {
  id: 'proj_pet',
  title: 'A pet to care for',
  paragraphs: [
    'Build a small animal that lives in your program. It gets hungry, it wants to play, and it tells you how it feels.',
    '```text\nplay\nMimi feels great\nwait\nwait\nMimi feels fine\n```',
    'The pet is a class. Its name, its hunger and its mood are private. The only way to change them is to do something with the pet: `feed`, `play` and `wait`.',
    'Hunger and mood always stay between 0 and 10. That is the rule the class watches over, so a private helper `limit` is worth it.',
  ],
  sandboxCode: fnProgram(PET, cpp`Pet mimi("Mimi");
mimi.play();
mimi.wait();
std::cout << mimi.name() << ": hunger " << mimi.hunger() << ", mood " << mimi.mood() << "\n";`, S),
  sandboxSnippets: [
    snippet('Never above 10', fnProgram(PET, cpp`Pet rex("Rex");
for (int i = 0; i < 20; i++) {
    rex.wait();
}
std::cout << rex.hunger() << " " << rex.mood() << "\n";`, S)),
  ],
  challenges: [
    fnTask('easy', 'It is born', {
      prompt: 'Write a class `Pet` with a constructor for the name, and the getters `name()`, `hunger()` and `mood()`. Hunger and mood begin at 5. All members are private.',
      headers: S,
      write: cpp`class Pet {
public:
    explicit Pet(const std::string& name) : name_(name) {}

    const std::string& name() const { return name_; }
    int hunger() const { return hunger_; }
    int mood() const { return mood_; }

private:
    std::string name_;
    int hunger_ = 5;
    int mood_ = 5;
};`,
      main: cpp`Pet p("Mimi");
std::cout << p.name() << " " << p.hunger() << " " << p.mood() << "\n";`,
      hint: 'The constructor: `explicit Pet(const std::string& name) : name_(name) {}`.',
      shows: 'Mimi 5 5',
      calls: [['Pet("Rex").name()', '"Rex"'], ['Pet("x").mood()', 5]],
    }),
    fnTask('easy', 'Keep it within limits', {
      prompt: 'Write `limit`, which returns a number, but 0 if it is below 0 and 10 if it is above 10.',
      write: cpp`int limit(int n) {
    if (n < 0) {
        return 0;
    }
    if (n > 10) {
        return 10;
    }
    return n;
}`,
      main: cpp`std::cout << limit(-3) << " " << limit(4) << " " << limit(99) << "\n";`,
      hint: 'Two `if` with a `return` each, and `return n;` at the end.',
      shows: '0 4 10',
      calls: [['limit(0)', 0], ['limit(10)', 10], ['limit(11)', 10]],
    }),
    fnTask('medium', 'Do something with it', {
      prompt: 'Add three functions: `feed()` lowers the hunger by 3, `play()` raises the mood by 2 and the hunger by 1, and `wait()` raises the hunger by 1 and lowers the mood by 1. Everything stays between 0 and 10.',
      headers: S,
      starter: fnProgram(cpp`class Pet {
public:
    explicit Pet(const std::string& name) : name_(name) {}

    // Write feed, play and wait here

    int hunger() const { return hunger_; }
    int mood() const { return mood_; }

private:
    static int limit(int n) {
        return n < 0 ? 0 : n > 10 ? 10 : n;
    }

    std::string name_;
    int hunger_ = 5;
    int mood_ = 5;
};`, cpp`Pet p("Mimi");
p.play();
p.wait();
p.feed();
std::cout << p.hunger() << " " << p.mood() << "\n";`, S),
      answer: fnProgram(PET, cpp`Pet p("Mimi");
p.play();
p.wait();
p.feed();
std::cout << p.hunger() << " " << p.mood() << "\n";`, S),
      hint: '`hunger_ = limit(hunger_ - 3);`',
      shows: '4 6',
      tests: [after('Pet p("x")', 'p.feed(); p.feed()', 'p.hunger() == 0'), after('Pet p("x")', 'p.play(); p.play(); p.play()', 'p.mood() == 10 && p.hunger() == 8'), after('Pet p("x"); for (int i = 0; i < 9; i++) p.wait()', 'p.wait()', 'p.mood() == 0 && p.hunger() == 10')],
    }),
    fnTask('medium', 'How does it feel?', {
      prompt: 'Write `feeling`, a function outside the class that takes a `Pet` and returns a text: `"hungry"` from hunger 8 on, otherwise `"great"` from mood 7 on, `"fine"` from mood 4 on, and `"sad"` below.',
      headers: S,
      above: PET,
      write: cpp`std::string feeling(const Pet& p) {
    if (p.hunger() >= 8) {
        return "hungry";
    }
    if (p.mood() >= 7) {
        return "great";
    }
    return p.mood() >= 4 ? "fine" : "sad";
}`,
      main: cpp`Pet p("Mimi");
std::cout << feeling(p) << "\n";
p.play();
std::cout << feeling(p) << "\n";`,
      hint: 'It isn\'t part of the class, so it uses the getters: `p.hunger()`.',
      shows: 'fine\ngreat',
      tests: [after('Pet p("x")', 'p.wait(); p.wait(); p.wait()', 'feeling(p) == "hungry"'), after('Pet p("x")', 'p.wait(); p.wait(); p.feed()', 'feeling(p) == "sad"')],
    }),
    fnTask('hard', 'Show it', {
      prompt: 'Write `operator<<` for `Pet`. It shows the name and two bars of ten signs each: `Mimi hunger [#####.....] mood [#####.....]`. Write a helper `bar` for the bars.',
      headers: ['sstream', 'string'],
      above: PET,
      write: cpp`std::string bar(int n) {
    return "[" + std::string(n, '#') + std::string(10 - n, '.') + "]";
}

std::ostream& operator<<(std::ostream& out, const Pet& p) {
    return out << p.name() << " hunger " << bar(p.hunger()) << " mood " << bar(p.mood());
}`,
      main: cpp`Pet p("Mimi");
std::cout << p << "\n";
p.play();
std::cout << p << "\n";`,
      hint: "`std::string(n, '#')` gives n signs, and `std::string(10 - n, '.')` the rest.",
      shows: 'Mimi hunger [#####.....] mood [#####.....]\nMimi hunger [######....] mood [#######...]',
      tests: [after('Pet p("x"); p.feed(); p.feed(); std::ostringstream out', 'out << p', 'out.str() == "x hunger [..........] mood [#####.....]"')],
    }),
    fnTask('expert', 'The whole game', {
      prompt: 'Read a name and then commands until the input ends: `feed`, `play` and `wait`. After each one, show how the pet feels, like `Mimi feels great`. For an unknown command, show `Mimi looks puzzled`, and nothing changes. If the pet has hunger 10, it runs away: show `Mimi ran away` instead, and the program ends. `Pet` and `feeling` are ready.',
      headers: S,
      starter: fnProgram(`${PET}\n\n${cpp`std::string feeling(const Pet& p) {
    if (p.hunger() >= 8) return "hungry";
    if (p.mood() >= 7) return "great";
    return p.mood() >= 4 ? "fine" : "sad";
}`}`, '', S),
      answer: fnProgram(`${PET}\n\n${cpp`std::string feeling(const Pet& p) {
    if (p.hunger() >= 8) return "hungry";
    if (p.mood() >= 7) return "great";
    return p.mood() >= 4 ? "fine" : "sad";
}`}`, cpp`std::string name, command;
std::cin >> name;
Pet pet(name);
while (std::cin >> command) {
    if (command == "feed") {
        pet.feed();
    } else if (command == "play") {
        pet.play();
    } else if (command == "wait") {
        pet.wait();
    } else {
        std::cout << pet.name() << " looks puzzled\n";
        continue;
    }
    if (pet.hunger() == 10) {
        std::cout << pet.name() << " ran away\n";
        break;
    }
    std::cout << pet.name() << " feels " << feeling(pet) << "\n";
}`, S),
      hint: 'First do what the command says, then check the hunger, then show the feeling. `break` ends the loop.',
      input: 'Mimi\nplay\nsing\nwait\nwait\nfeed\n',
      shows: 'Mimi feels great\nMimi looks puzzled\nMimi feels fine\nMimi feels hungry\nMimi feels fine',
      again: { input: 'Rex\nwait\nwait\nwait\nwait\nwait\nplay\n', shows: 'Rex feels fine\nRex feels sad\nRex feels hungry\nRex feels hungry\nRex ran away' },
    }),
  ],
  questions: [
    mc('Why are hunger and mood private?', ['So that they always stay between 0 and 10', 'To make the pet faster', 'So that nobody can read them', 'Because they are numbers'], 0, 'Only the class\'s own functions change them, and those use `limit`.'),
    mc('Why does `feeling` use `p.hunger()` and not `p.hunger_`?', ['It stands outside the class, where private members are closed', 'hunger_ is a text', 'It is shorter', 'hunger_ doesn\'t exist'], 0, 'The getter is the front door.'),
    mc('Why is `limit` a `static` function of the class?', ['It needs no members of a certain pet', 'It never changes', 'It is public', 'Static functions are private'], 0, 'It works only with its parameter.'),
    mc('What is the pet\'s hunger after `play()` and then `feed()`, if it was 5?', ['3', '6', '2', '0'], 0, '5 + 1 - 3.'),
    mc('Why does `Pet p;` not compile?', ['The constructor wants a name', 'Pet is private', 'p is too short', 'It does compile'], 0, 'A pet without a name isn\'t possible.'),
    mc('What does this show?\n```\nstruct P { int h = 5; void feed() { h -= 3; } };\nint main() { P a, b; a.feed(); std::cout << a.h << b.h; }\n```', ['25', '22', '55', '52'], 0, 'Only a was fed.', fnGives('25', 'struct P { int h = 5; void feed() { h -= 3; } };', 'P a, b; a.feed(); std::cout << a.h << b.h;')),
  ],
})
