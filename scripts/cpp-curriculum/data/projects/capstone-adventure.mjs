// Capstone: A text adventure. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet, throws } from '../_builders.mjs'

const H = ['map', 'set', 'stdexcept', 'string']
const TYPES = cpp`struct Room {
    std::string text;
    std::map<std::string, std::string> exits; // direction -> name of the room
    std::set<std::string> items;
};

using World = std::map<std::string, Room>;`
const JOIN = cpp`// "key, lamp", or the other text if there is nothing
std::string list_of(const std::set<std::string>& things, const std::string& nothing) {
    std::string text;
    for (const std::string& t : things) {
        text += (text.empty() ? "" : ", ") + t;
    }
    return text.empty() ? nothing : text;
}`
const LOOK = cpp`std::string look(const World& world, const std::string& place) {
    const Room& room = world.at(place);
    std::set<std::string> directions;
    for (const auto& [direction, target] : room.exits) {
        directions.insert(direction);
    }
    return place + ": " + room.text + "\nexits: " + list_of(directions, "none") + "\nyou see: " + list_of(room.items, "nothing") + "\n";
}`
const OPPOSITE = cpp`std::string opposite(const std::string& direction) {
    static const std::map<std::string, std::string> pairs = {
        {"north", "south"}, {"south", "north"}, {"east", "west"}, {"west", "east"}, {"up", "down"}, {"down", "up"},
    };
    auto it = pairs.find(direction);
    if (it == pairs.end()) {
        throw std::invalid_argument("no such direction: " + direction);
    }
    return it->second;
}`
const CONNECT = cpp`void connect(World& world, const std::string& from, const std::string& direction, const std::string& to) {
    Room& a = world.at(from);
    Room& b = world.at(to);
    std::string back = opposite(direction);
    a.exits[direction] = to;
    b.exits[back] = from;
}`
const GAME = cpp`class Game {
public:
    Game(World world, const std::string& start) : world_(std::move(world)), place_(start) {}

    std::string look() const { return ::look(world_, place_); }

    std::string go(const std::string& direction) {
        const auto& exits = world_.at(place_).exits;
        auto it = exits.find(direction);
        if (it == exits.end()) {
            return "You can't go there.\n";
        }
        place_ = it->second;
        return look();
    }

    const std::string& place() const { return place_; }

    std::string take(const std::string& item) {
        if (world_.at(place_).items.erase(item) == 0) {
            return "There is no " + item + " here.\n";
        }
        bag_.insert(item);
        return "You take the " + item + ".\n";
    }

    std::string drop(const std::string& item) {
        if (bag_.erase(item) == 0) {
            return "You have no " + item + ".\n";
        }
        world_.at(place_).items.insert(item);
        return "You drop the " + item + ".\n";
    }

    std::string bag() const { return "you have: " + list_of(bag_, "nothing") + "\n"; }

private:
    World world_;
    std::string place_;
    std::set<std::string> bag_;
};`
const COMMAND = cpp`struct Command {
    std::string verb, thing;
    bool operator==(const Command&) const = default;
};

Command parse_command(const std::string& line) {
    static const std::map<std::string, Command> short_forms = {
        {"n", {"go", "north"}}, {"s", {"go", "south"}}, {"e", {"go", "east"}}, {"w", {"go", "west"}}, {"l", {"look", ""}}, {"i", {"bag", ""}},
    };
    std::istringstream in(line);
    std::string word;
    Command c;
    while (in >> word) {
        for (char& letter : word) {
            letter = static_cast<char>(std::tolower(letter));
        }
        if (word == "the" || word == "a") {
            continue;
        }
        if (c.verb.empty()) {
            c.verb = word;
        } else {
            c.thing += (c.thing.empty() ? "" : " ") + word;
        }
    }
    auto it = short_forms.find(c.verb);
    return it != short_forms.end() && c.thing.empty() ? it->second : c;
}`
const LOAD = cpp`World load_world(std::istream& in) {
    World world;
    std::string line, word, from, direction, to;
    while (std::getline(in, line) && line != "end") {
        std::istringstream parts(line);
        parts >> word;
        if (word == "room") {
            parts >> from;
            std::getline(parts >> std::ws, world[from].text);
        } else if (word == "item") {
            parts >> from >> to;
            world.at(from).items.insert(to);
        } else {
            parts >> from >> direction >> to;
            connect(world, from, direction, to);
        }
    }
    return world;
}`
const join = (...parts) => parts.join('\n\n')
const SMALL = cpp`World world;
world["hall"] = {"A large, dark hall.", {}, {"lamp"}};
world["kitchen"] = {"It smells of soup.", {}, {}};
world["cellar"] = {"It is cold here.", {}, {"key", "coin"}};`
const CONNECTED = `${SMALL}\nconnect(world, "hall", "east", "kitchen");\nconnect(world, "kitchen", "down", "cellar");`
const G = [...H, 'utility']
const ALL = ['cctype', ...G, 'sstream']

export default makeTopic({
  id: 'capstone_adventure',
  title: 'A text adventure',
  paragraphs: [
    'You know all the parts of C++ now that you need for real programs. In this quest, you put them together. There are four projects, and each one grows step by step: every challenge adds a piece, and the pieces from before are already there.',
    'The first project is a **text adventure**. The player walks through rooms, looks around, and picks things up. All with words:\n\n```text\n> go east\nkitchen: It smells of soup.\nexits: down, west\nyou see: nothing\n> take soup\nThere is no soup here.\n```',
    'Every program begins with a question: **what does it have to remember?** Here it is a world of rooms. Each has a text, exits to other rooms, and things that lie there:',
    `\`\`\`cpp\n${TYPES}\n\`\`\``,
    'The exits hold only the **names** of other rooms, no pointers. So a world can be copied, saved and loaded, and nothing can point to a room that is gone. What a name means is looked up in the map.',
    'The functions of the game don\'t show anything themselves. They return a text. This way, you can test them, and later show the same game in a window.',
    'Notice how little the parts know of each other: the world knows nothing of the player, and the one who reads the commands knows nothing of the rooms.',
  ],
  sandboxCode: fnProgram(join(TYPES, JOIN, LOOK, OPPOSITE, CONNECT, GAME), `${CONNECTED}\nGame game(world, "hall");\nstd::cout << game.look() << game.take("lamp") << game.go("east") << game.go("up") << game.bag();`, G),
  sandboxSnippets: [
    snippet('A little walk', fnProgram(join(TYPES, JOIN, LOOK, OPPOSITE, CONNECT, GAME), `${CONNECTED}\nGame game(world, "hall");\nfor (std::string direction : {"east", "down", "north", "up"}) {\n    std::cout << "> go " << direction << "\\n" << game.go(direction);\n}`, G)),
  ],
  readMore: { label: 'Wikipedia: Text adventure', url: 'https://en.wikipedia.org/wiki/Interactive_fiction', source: 'en.wikipedia.org' },
  challenges: [
    fnTask('easy', 'A list as a text', {
      prompt: 'Write `list_of(things, nothing)`, which joins a set of texts with `, `. If the set is empty, it returns the second parameter.',
      headers: ['set', 'string'],
      write: JOIN,
      main: 'std::cout << list_of({"lamp", "key"}, "nothing") << "\\n" << list_of({}, "nothing") << "\\n";',
      hint: 'A comma goes in front of all but the first.',
      shows: 'key, lamp\nnothing',
      calls: [['list_of({"a"}, "-")', '"a"'], ['list_of({"c", "b", "a"}, "-")', '"a, b, c"']],
    }),
    fnTask('easy', 'And back again', {
      prompt: 'If a door leads to the east, it leads back to the west. Write `opposite`, which returns the opposite direction for `north`, `south`, `east`, `west`, `up` and `down`, and throws a `std::invalid_argument` for everything else.',
      headers: H,
      write: OPPOSITE,
      main: 'std::cout << opposite("east") << " " << opposite("down") << "\\n";',
      hint: 'A map with all six pairs, or a chain of `if`.',
      shows: 'west up',
      calls: [['opposite("north")', '"south"'], ['opposite(opposite("west"))', '"west"']],
      tests: [throws('opposite("left")', 'std::invalid_argument')],
    }),
    fnTask('easy', 'Look around', {
      prompt: 'Write `look(world, place)`, which returns three lines as **one** text: the name and the text of the room, the directions of its exits, and what lies there. `list_of` is there: without exits it is `none`, without things `nothing`.',
      headers: H,
      above: join(TYPES, JOIN),
      write: LOOK,
      main: `${SMALL}\nworld["cellar"].exits = {{"up", "kitchen"}};\nstd::cout << look(world, "cellar") << look(world, "kitchen");`,
      hint: 'Collect the directions in a `std::set<std::string>`, and hand it to `list_of`. `world.at(place)` works with a `const` map.',
      shows: 'cellar: It is cold here.\nexits: up\nyou see: coin, key\nkitchen: It smells of soup.\nexits: none\nyou see: nothing',
      again: { swap: [['"key", "coin"', '"key"']], shows: 'cellar: It is cold here.\nexits: up\nyou see: key\nkitchen: It smells of soup.\nexits: none\nyou see: nothing' },
    }),
    fnTask('medium', 'Build a door', {
      prompt: 'Write `connect(world, from, direction, to)`, which connects two rooms in both directions. If one of the rooms doesn\'t exist (`std::out_of_range`, from `at`) or the direction is wrong, the exception flies on, and **nothing** may have been changed.',
      headers: H,
      above: join(TYPES, JOIN, LOOK, OPPOSITE),
      write: CONNECT,
      main: `${CONNECTED}\nstd::cout << world["kitchen"].exits["west"] << " " << world["kitchen"].exits["down"] << " " << world["cellar"].exits["up"] << "\\n";\ntry {\n    connect(world, "hall", "north", "garden");\n} catch (const std::out_of_range&) {\n    std::cout << "no garden, " << world["hall"].exits.size() << " exit\\n";\n}`,
      hint: 'First get everything that may throw: both rooms as references, and the opposite direction. Then write.',
      shows: 'hall cellar kitchen\nno garden, 1 exit',
      tests: [after('World w; w["a"]; w["b"]', 'try { connect(w, "a", "left", "b"); } catch (const std::invalid_argument&) {}', 'w["a"].exits.empty() && w["b"].exits.empty()')],
    }),
    fnTask('medium', 'The player walks', {
      prompt: 'Write a class `Game` with a constructor for a world and the name of the first room. `look()` returns the text for the current room, `place()` its name. `go(direction)` goes there and returns what is to be seen then, or `You can\'t go there.` with a line break. The function outside has the same name: from inside the class, it is called with `::look(world, place)`.',
      headers: G,
      above: join(TYPES, JOIN, LOOK, OPPOSITE, CONNECT),
      write: cpp`class Game {
public:
    Game(World world, const std::string& start) : world_(std::move(world)), place_(start) {}

    std::string look() const { return ::look(world_, place_); }

    std::string go(const std::string& direction) {
        const auto& exits = world_.at(place_).exits;
        auto it = exits.find(direction);
        if (it == exits.end()) {
            return "You can't go there.\n";
        }
        place_ = it->second;
        return look();
    }

    const std::string& place() const { return place_; }

private:
    World world_;
    std::string place_;
};`,
      main: `${CONNECTED}\nGame game(world, "hall");\nstd::cout << game.go("up") << game.go("east") << game.place() << "\\n";`,
      hint: 'Take the world by value and move it into the member. So the game has its own.',
      shows: 'You can\'t go there.\nkitchen: It smells of soup.\nexits: down, west\nyou see: nothing\nkitchen',
      tests: [after('World w; w["a"]; w["b"]; connect(w, "a", "up", "b"); Game g(w, "a")', 'g.go("up"); g.go("up"); g.go("down")', 'g.place() == "a"')],
    }),
    fnTask('medium', 'Into the bag', {
      prompt: 'Now the player has a bag. Add to `Game`: `take(item)` moves a thing from the room into the bag (`You take the key.`, or `There is no key here.`), `drop(item)` the other way round (`You drop the key.`, or `You have no key.`), and `bag()` returns `you have: coin, key`, or `you have: nothing`. All texts end with a line break.',
      headers: G,
      starter: fnProgram(join(TYPES, JOIN, LOOK, OPPOSITE, CONNECT, GAME.replace(/    std::string take[\s\S]*?(?=private:)/, '    // Write take, drop and bag here\n\n').replace('    std::set<std::string> bag_;\n', '')), `${CONNECTED}\nGame game(world, "hall");\nstd::cout << game.take("key") << game.take("lamp") << game.bag();\ngame.go("east");\nstd::cout << game.drop("lamp") << game.drop("lamp") << game.look();`, G),
      answer: fnProgram(join(TYPES, JOIN, LOOK, OPPOSITE, CONNECT, GAME), `${CONNECTED}\nGame game(world, "hall");\nstd::cout << game.take("key") << game.take("lamp") << game.bag();\ngame.go("east");\nstd::cout << game.drop("lamp") << game.drop("lamp") << game.look();`, G),
      hint: '`erase(item)` on a set returns how many it has removed: 0 or 1. The bag is a `std::set<std::string>` too.',
      shows: 'There is no key here.\nYou take the lamp.\nyou have: lamp\nYou drop the lamp.\nYou have no lamp.\nkitchen: It smells of soup.\nexits: down, west\nyou see: lamp',
      tests: [after('World w; w["a"].items = {"x"}; Game g(w, "a")', 'g.take("x")', 'g.bag() == "you have: x\\n" && g.take("x") == "There is no x here.\\n"')],
    }),
    fnTask('hard', 'Understand the player', {
      prompt: 'People type `Take the KEY`, `take key` or just `n`. Write `parse_command`, which makes a `Command` with `verb` and `thing` from a line: everything in small letters, the words `the` and `a` left out, the first word as the verb, and the rest as the thing, with one space in between. The short forms `n`, `s`, `e`, `w` stand for `go north` and so on, `l` for `look`, and `i` for `bag`, but only if the line consists of nothing else. An empty line gives two empty texts.',
      headers: ['cctype', 'map', 'sstream', 'string'],
      write: COMMAND,
      main: cpp`std::string line;
while (std::getline(std::cin, line)) {
    Command c = parse_command(line);
    std::cout << "[" << c.verb << "][" << c.thing << "]\n";
}`,
      hint: 'Take the line apart with a string stream. A map from the short form to a whole `Command` saves many `if`s.',
      input: 'Take the KEY\nn\n  open  a  Red   door\ni\n\n',
      shows: '[take][key]\n[go][north]\n[open][red door]\n[bag][]\n[][]',
      again: { input: 'look\nS\nn door\nthe\nl\n', shows: '[look][]\n[go][south]\n[n][door]\n[][]\n[look][]' },
      calls: [['parse_command("GO West").thing', '"west"']],
    }),
    fnTask('hard', 'Worlds from a text', {
      prompt: 'So that others can invent worlds too, they are written as a text. Write `load_world(in)`, which reads lines up to `end`: `room hall A large, dark hall.` (name and text), `item cellar key`, and `door hall east kitchen`. Names have no spaces. A door or a thing for a room that doesn\'t exist (yet) throws a `std::out_of_range`.',
      headers: [...H, 'sstream'],
      above: join(TYPES, JOIN, LOOK, OPPOSITE, CONNECT),
      write: LOAD,
      main: cpp`try {
    World world = load_world(std::cin);
    for (const auto& [name, room] : world) {
        std::cout << look(world, name);
    }
} catch (const std::out_of_range&) {
    std::cout << "no such room\n";
}`,
      hint: 'A string stream for each line. For the text of a room: `std::getline(parts >> std::ws, text)`, where `std::ws` skips the space. `connect` is ready, and throws by itself.',
      input: 'room hall A large, dark hall.\nroom cellar Cold.\nitem cellar key\ndoor hall down cellar\nend\nitem x y\n',
      shows: 'cellar: Cold.\nexits: up\nyou see: key\nhall: A large, dark hall.\nexits: down\nyou see: nothing',
      again: { input: 'room a A room.\nitem b key\nend\n', shows: 'no such room' },
    }),
    fnTask('expert', 'The whole game', {
      prompt: 'Put everything together. The input begins with a world up to `end`. The game starts in the room `start` and shows it at once. Then come commands, a line for each. `go`, `take` and `drop` need a thing: without one, show `What?`, as for any unknown verb. `look` and `bag` are there as well, and `quit` ends the game with `Bye!`. Empty lines do nothing. Whoever takes the `treasure` has won: after the usual text comes `You have won after 5 commands!`, and the game ends. All lines that aren\'t empty count, including wrong ones.',
      headers: ALL,
      starter: fnProgram(join(TYPES, JOIN, LOOK, OPPOSITE, CONNECT, GAME, COMMAND, LOAD), '', ALL),
      answer: fnProgram(join(TYPES, JOIN, LOOK, OPPOSITE, CONNECT, GAME, COMMAND, LOAD), cpp`Game game(load_world(std::cin), "start");
std::cout << game.look();
std::string line;
int count = 0;
while (std::getline(std::cin, line)) {
    Command c = parse_command(line);
    if (c.verb.empty()) {
        continue;
    }
    count++;
    if (c.verb == "quit") {
        std::cout << "Bye!\n";
        break;
    }
    if (c.verb == "look") {
        std::cout << game.look();
    } else if (c.verb == "bag") {
        std::cout << game.bag();
    } else if (c.thing.empty()) {
        std::cout << "What?\n";
    } else if (c.verb == "go") {
        std::cout << game.go(c.thing);
    } else if (c.verb == "take") {
        std::string answer = game.take(c.thing);
        std::cout << answer;
        if (answer == "You take the treasure.\n") {
            std::cout << "You have won after " << count << " commands!\n";
            break;
        }
    } else if (c.verb == "drop") {
        std::cout << game.drop(c.thing);
    } else {
        std::cout << "What?\n";
    }
}`, ALL),
      hint: 'A loop over the lines, and `parse_command` for each. Handle the verbs that need no thing first. Then a missing thing needs only one check.',
      input: 'room start A cave.\nroom deep Deeper.\nitem deep treasure\ndoor start down deep\nend\nTake treasure\n\ndance\ngo down\ntake the Treasure\nlook\n',
      shows: 'start: A cave.\nexits: down\nyou see: nothing\nThere is no treasure here.\nWhat?\ndeep: Deeper.\nexits: up\nyou see: treasure\nYou take the treasure.\nYou have won after 4 commands!',
      again: { input: 'room start Home.\nitem start cup\nend\ngo\ntake cup\ni\ndrop cup\nl\nquit\ni\n', shows: 'start: Home.\nexits: none\nyou see: cup\nWhat?\nYou take the cup.\nyou have: cup\nYou drop the cup.\nstart: Home.\nexits: none\nyou see: cup\nBye!' },
    }),
    fnTask('expert', 'The shortest way', {
      prompt: 'Is the world of an inventor solvable at all? Write `way(world, from, to)`, which returns the directions of a shortest way as a vector: first all rooms that are one step away, then two, and so on. If there are several shortest ways, any will do. If there is none, throw a `std::runtime_error`. From a room to itself, the way is empty.',
      headers: ['queue', ...H, 'vector'],
      above: join(TYPES, JOIN, LOOK, OPPOSITE, CONNECT),
      write: cpp`std::vector<std::string> way(const World& world, const std::string& from, const std::string& to) {
    std::map<std::string, std::vector<std::string>> ways = {{from, {}}};
    std::queue<std::string> next;
    next.push(from);
    while (!next.empty()) {
        std::string place = next.front();
        next.pop();
        if (place == to) {
            return ways[place];
        }
        for (const auto& [direction, target] : world.at(place).exits) {
            if (!ways.contains(target)) {
                ways[target] = ways[place];
                ways[target].push_back(direction);
                next.push(target);
            }
        }
    }
    throw std::runtime_error("no way from " + from + " to " + to);
}`,
      main: `${CONNECTED}\nworld["tower"] = {"High up.", {}, {}};\nfor (const std::string& d : way(world, "hall", "cellar")) {\n    std::cout << d << " ";\n}\ntry {\n    way(world, "hall", "tower");\n} catch (const std::runtime_error&) {\n    std::cout << "| no way\\n";\n}`,
      hint: 'A `std::queue` with the rooms whose exits you still have to look at, and a map from each room that was reached to the way there. A room that is in the map already is left out.',
      shows: 'east down | no way',
      calls: [['way(World{{"a", {}}}, "a", "a").empty()', true]],
      tests: [after('World w; w["a"]; w["b"]; w["c"]; w["d"]; connect(w, "a", "east", "b"); connect(w, "b", "east", "c"); connect(w, "c", "east", "d"); connect(w, "a", "up", "d")', 'auto s = way(w, "a", "d"), t = way(w, "a", "c")', 's.size() == 1 && t.size() == 2')],
    }),
  ],
  questions: [
    mc('What is the first question for a new program?', ['What does it have to remember?', 'Which colours does it have?', 'How many files does it have?', 'Which loop comes first?'], 0, 'The data decide what the functions look like.'),
    mc('Why do the exits hold names, and no pointers to rooms?', ['A world can be copied and saved, and nothing can point to a dead room', 'Names are shorter', 'Pointers can\'t be in a map', 'So that they can be shown'], 0, 'In a copy, pointers would still lead to the old world.'),
    mc('Why do the functions of the game return texts, instead of showing them?', ['They can be tested, and used in another program', 'It is faster', 'std::cout is forbidden in classes', 'It saves memory'], 0, 'Working out and showing stay apart.'),
    mc('Why is it better to load the world from a text?', ['Others can invent worlds without changing the program', 'The program gets faster', 'It is a must', 'Then there are no mistakes'], 0, 'Data and code are separate.'),
    mc('What does `set.erase("key")` return?', ['How many were removed: 0 or 1', 'The key', 'Nothing', 'The new size'], 0, 'So you know at once whether it was there.', fnGives('10', '', 'std::set<std::string> s = {"key"};\nstd::cout << s.erase("key") << s.erase("key");', ['set', 'string'])),
    mc('In which order does the search for the shortest way go?', ['All rooms one step away, then two steps, and so on', 'By the alphabet', 'One way to its end, then the next', 'At random'], 0, 'So the first way that is found is a shortest one.'),
    mc('Which container fits such a search?', ['std::queue', 'std::stack', 'std::string', 'std::optional'], 0, 'What came in first has its turn first.'),
    mc('Why does the search remember which rooms it has reached?', ['Otherwise it would walk in circles forever', 'To show them', 'To delete them', 'It doesn\'t have to'], 0, 'Doors lead back as well.'),
    qShort('Which function of a map gives a value, but throws if the key is missing? Write it without brackets.', 'at', '`world.at("hall")`'),
  ],
})
