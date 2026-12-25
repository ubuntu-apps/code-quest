// Structs and classes side quest (hard): A dungeon to explore. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, filesTask, fnProgram, fnTask, header, makeProject, mc, snippet, unit } from '../_builders.mjs'

const SV = ['string', 'vector']
const POSITION = cpp`struct Position {
    int row = 0;
    int column = 0;

    bool operator==(const Position&) const = default;
};`
const MAP = cpp`class Map {
public:
    explicit Map(const std::vector<std::string>& rows) : rows_(rows) {}

    char at(Position p) const {
        if (p.row < 0 || p.row >= static_cast<int>(rows_.size())
            || p.column < 0 || p.column >= static_cast<int>(rows_[p.row].size())) {
            return '#';
        }
        return rows_[p.row][p.column];
    }

    void clear(Position p) {
        if (at(p) != '#') {
            rows_[p.row][p.column] = '.';
        }
    }

private:
    std::vector<std::string> rows_;
};`
const MOVED = cpp`Position moved(Position p, char direction) {
    switch (direction) {
        case 'n': p.row--; break;
        case 's': p.row++; break;
        case 'w': p.column--; break;
        case 'e': p.column++; break;
    }
    return p;
}`
export default makeProject('hard', {
  id: 'proj_dungeon',
  title: 'A dungeon to explore',
  paragraphs: [
    'A hero walks through a dungeon, collects gold and looks for the exit:',
    '```text\n#######\n#h..$.#\n#.##..#\n#..$.x#\n#######\n```',
    '`#` is a wall, `$` is gold, `x` the exit, and `h` the hero\'s place at the start. The hero understands `n`, `s`, `w` and `e` for the four directions.',
    'Three types share the work. A `Position` is a place with a row and a column. The `Map` knows what is where, and treats everything outside as a wall. The `Game` knows the hero, the gold and the rules.',
    'A good trick: work out first **where the hero would be**, then ask the map whether that is allowed, and only then move.',
  ],
  sandboxCode: fnProgram(`${POSITION}\n\n${MAP}\n\n${MOVED}`, cpp`Map map({"####", "#.$#", "####"});
Position hero = {1, 1};
Position next = moved(hero, 'e');
std::cout << map.at(next) << map.at(moved(next, 'e')) << map.at({50, 50}) << "\n";`, SV),
  sandboxSnippets: [
    snippet('Equal places', fnProgram(POSITION, cpp`Position a = {2, 3}, b = {2, 3};
std::cout << std::boolalpha << (a == b) << "\n";`)),
  ],
  challenges: [
    fnTask('easy', 'A step', {
      prompt: 'Write `moved`, which returns the place one step further: `n` is one row up (row - 1), `s` down, `w` left, `e` right. For any other letter the place stays the same.',
      above: POSITION,
      write: MOVED,
      main: cpp`Position p = moved({3, 3}, 'n');
std::cout << p.row << " " << p.column << "\n";`,
      hint: 'Take the position by copy, change it in a `switch`, and return it.',
      shows: '2 3',
      calls: [["moved({3, 3}, 's') == Position{4, 3}", true], ["moved({3, 3}, 'w') == Position{3, 2}", true], ["moved({3, 3}, 'e') == Position{3, 4}", true], ["moved({3, 3}, '?') == Position{3, 3}", true]],
    }),
    fnTask('easy', 'What is there?', {
      prompt: 'Write a class `Map` with a constructor for a vector of texts, and `at(position)`, which returns the sign at a place, or `#` for everything outside. The rows may have different lengths.',
      headers: SV,
      above: POSITION,
      write: cpp`class Map {
public:
    explicit Map(const std::vector<std::string>& rows) : rows_(rows) {}

    char at(Position p) const {
        if (p.row < 0 || p.row >= static_cast<int>(rows_.size())
            || p.column < 0 || p.column >= static_cast<int>(rows_[p.row].size())) {
            return '#';
        }
        return rows_[p.row][p.column];
    }

private:
    std::vector<std::string> rows_;
};`,
      main: cpp`Map map({"#.$", "x"});
std::cout << map.at({0, 2}) << map.at({1, 0}) << map.at({1, 1}) << map.at({-1, 0}) << "\n";`,
      hint: 'Check the row first, then the column with the size of that row.',
      shows: '$x##',
      calls: [['Map({}).at({0, 0})', "'#'"], ['Map({"abc"}).at({0, 1})', "'b'"]],
    }),
    fnTask('medium', 'Look for a sign', {
      prompt: 'Add `find(sign)` to `Map`, which returns the place of the first such sign (row by row), or `{-1, -1}`, and `count(sign)`, which returns how many there are.',
      headers: SV,
      starter: fnProgram(`${POSITION}\n\n${cpp`class Map {
public:
    explicit Map(const std::vector<std::string>& rows) : rows_(rows) {}

    // Write find and count here

private:
    std::vector<std::string> rows_;
};`}`, cpp`Map map({"####", "#$h#", "#$$#"});
Position hero = map.find('h');
std::cout << hero.row << " " << hero.column << " " << map.count('$') << "\n";`, SV),
      answer: fnProgram(`${POSITION}\n\n${cpp`class Map {
public:
    explicit Map(const std::vector<std::string>& rows) : rows_(rows) {}

    Position find(char sign) const {
        for (std::size_t r = 0; r < rows_.size(); r++) {
            std::size_t c = rows_[r].find(sign);
            if (c != std::string::npos) {
                return {static_cast<int>(r), static_cast<int>(c)};
            }
        }
        return {-1, -1};
    }

    int count(char sign) const {
        int result = 0;
        for (const std::string& row : rows_) {
            for (char c : row) {
                if (c == sign) {
                    result++;
                }
            }
        }
        return result;
    }

private:
    std::vector<std::string> rows_;
};`}`, cpp`Map map({"####", "#$h#", "#$$#"});
Position hero = map.find('h');
std::cout << hero.row << " " << hero.column << " " << map.count('$') << "\n";`, SV),
      hint: 'For `find`, `rows_[r].find(sign)` helps: it gives the column, or `std::string::npos`.',
      shows: '1 2 3',
      calls: [["Map({\"ab\"}).find('z') == Position{-1, -1}", true], ["Map({}).count('a')", 0], ["Map({\"ab\", \"ab\"}).find('b') == Position{0, 1}", true]],
    }),
    fnTask('medium', 'The hero', {
      prompt: 'Write a class `Hero` with a constructor for the first position. `go(map, direction)` moves the hero if there is no wall, and returns whether that worked. `position()` returns the place, and `steps()` how many steps were really taken.',
      headers: SV,
      above: `${POSITION}\n\n${MAP}\n\n${MOVED}`,
      write: cpp`class Hero {
public:
    explicit Hero(Position start) : position_(start) {}

    bool go(const Map& map, char direction) {
        Position next = moved(position_, direction);
        if (map.at(next) == '#') {
            return false;
        }
        position_ = next;
        steps_++;
        return true;
    }

    Position position() const { return position_; }
    int steps() const { return steps_; }

private:
    Position position_;
    int steps_ = 0;
};`,
      main: cpp`Map map({"####", "#..#", "####"});
Hero hero({1, 1});
std::cout << std::boolalpha << hero.go(map, 'e') << " " << hero.go(map, 'e') << " " << hero.steps() << "\n";`,
      hint: 'Work out the new place with `moved`, ask `map.at(next)`, and only then change the position.',
      shows: 'true false 1',
      tests: [after('Map m({"..", ".."}); Hero h({0, 0})', "h.go(m, 's'); h.go(m, 'e'); h.go(m, 'n')", 'h.position() == Position{0, 1} && h.steps() == 3'), after('Map m({"."}); Hero h({0, 0})', "bool ok = h.go(m, 'n')", '!ok && h.position() == Position{0, 0}')],
    }),
    fnTask('hard', 'The game', {
      prompt: 'Write a class `Game` with a constructor for a `Map` and the hero\'s place. `step(direction)` moves the hero (walls stop them). If there is gold (`$`), it is collected and the cell is cleared. `gold()` returns how much was collected, `won()` whether the hero stands on the exit `x`. After that, `step` does nothing any more.',
      headers: SV,
      above: `${POSITION}\n\n${MAP}\n\n${MOVED}`,
      write: cpp`class Game {
public:
    Game(const Map& map, Position hero) : map_(map), hero_(hero) {}

    void step(char direction) {
        Position next = moved(hero_, direction);
        if (won() || map_.at(next) == '#') {
            return;
        }
        hero_ = next;
        if (map_.at(hero_) == '$') {
            gold_++;
            map_.clear(hero_);
        }
    }

    int gold() const { return gold_; }
    bool won() const { return map_.at(hero_) == 'x'; }

private:
    Map map_;
    Position hero_;
    int gold_ = 0;
};`,
      main: cpp`Game game(Map({"#####", "#.$x#", "#####"}), {1, 1});
for (char c : std::string("ewewe")) {
    game.step(c);
}
std::cout << game.gold() << " " << std::boolalpha << game.won() << "\n";
game.step('e');
std::cout << game.won() << "\n";`,
      hint: 'The game has the map as a member, by copy, because it changes it. `won()` simply asks what is under the hero.',
      shows: '1 false\ntrue',
      tests: [after('Game g(Map({".x$"}), {0, 0})', "g.step('e'); g.step('e')", 'g.won() && g.gold() == 0'), after('Game g(Map({".$$"}), {0, 0})', "g.step('e'); g.step('e'); g.step('w')", 'g.gold() == 2 && !g.won()')],
    }),
    filesTask('expert', 'The whole dungeon', {
      prompt: 'Put it together. `position.h` and `map.h` are ready. `main` reads the map up to an empty line, then the steps as one word. Write the class `Game` in `game.h` and `game.cpp` with `step`, `gold`, `won` and `picture()`, which returns the map with an `h` at the hero\'s place, each row with a line end.',
      files: {
        'position.h': header('position.h', `${POSITION}\n\n${MOVED.replace('Position moved', 'inline Position moved')}`),
        'map.h': header('map.h', MAP.replace('private:\n', 'public:\n    const std::vector<std::string>& rows() const { return rows_; }\n\nprivate:\n'), ['string', 'vector', '"position.h"']),
        'game.h': header('game.h', cpp`class Game {
public:
    Game(const Map& map, Position hero);

    void step(char direction);
    int gold() const;
    bool won() const;
    std::string picture() const;

private:
    Map map_;
    Position hero_;
    int gold_ = 0;
};`, ['string', '"map.h"']),
        'game.cpp': unit(['"game.h"'], cpp`Game::Game(const Map& map, Position hero) : map_(map), hero_(hero) {}

void Game::step(char direction) {
    Position next = moved(hero_, direction);
    if (won() || map_.at(next) == '#') {
        return;
    }
    hero_ = next;
    if (map_.at(hero_) == '$') {
        gold_++;
        map_.clear(hero_);
    }
}

int Game::gold() const {
    return gold_;
}

bool Game::won() const {
    return map_.at(hero_) == 'x';
}

std::string Game::picture() const {
    std::string result;
    std::vector<std::string> rows = map_.rows();
    rows[hero_.row][hero_.column] = 'h';
    for (const std::string& row : rows) {
        result += row + "\n";
    }
    return result;
}`),
        'main.cpp': cpp`#include <iostream>
#include <string>
#include <vector>
#include "game.h"

int main() {
    std::vector<std::string> rows;
    std::string line, steps;
    Position hero;
    while (std::getline(std::cin, line) && !line.empty()) {
        std::size_t place = line.find('h');
        if (place != std::string::npos) {
            hero = {static_cast<int>(rows.size()), static_cast<int>(place)};
            line[place] = '.';
        }
        rows.push_back(line);
    }
    std::cin >> steps;

    Game game(Map(rows), hero);
    for (char c : steps) {
        game.step(c);
    }
    std::cout << game.picture();
    std::cout << "gold: " << game.gold() << (game.won() ? ", you made it!" : "") << "\n";
}`,
      },
      starter: { 'game.h': header('game.h', '// Write the class Game here', ['string', '"map.h"']), 'game.cpp': unit(['"game.h"'], '// Write its functions here') },
      hint: '`map_.rows()` gives the rows. For the picture, take a copy of them and put the `h` in there, so that the real map stays as it is.',
      input: '######\n#h.$.#\n#.##x#\n######\n\neees\n',
      shows: '######\n#....#\n#.##h#\n######\ngold: 1, you made it!',
      again: { input: '####\n#$h#\n####\n\nwnse\n', shows: '####\n#.h#\n####\ngold: 1' },
    }),
  ],
  questions: [
    mc('Why does `at` return `#` for places outside?', ['Then everything outside counts as a wall, and nobody has to check again', 'There really are walls', 'It is a mistake', 'So that the map gets larger'], 0, 'One check in one place protects the whole program.'),
    mc('Why does `go` first work out `next`?', ['So that the hero only moves if the place is allowed', 'It is faster', 'next is needed for the gold', 'To count the steps'], 0, 'Otherwise you would have to take the step back.'),
    mc('Why can you write `a == b` for two positions?', ['Because of the operator== with = default', 'It works for every struct', 'Because they are numbers', 'You can\'t'], 0, 'One line in the struct is enough.'),
    mc('Which class knows how much gold was collected?', ['Game', 'Map', 'Position', 'None'], 0, 'The map only knows what is still lying there.'),
    mc('What happens after the hero has reached the exit?', ['step does nothing any more', 'The hero goes on', 'The gold is lost', 'The program crashes'], 0, '`won()` is asked first in `step`.'),
    mc('Why does `picture()` work with a copy of the rows?', ['So that the h doesn\'t end up in the real map', 'Copies are faster', 'The rows are too long', 'It returns the copy'], 0, 'It is `const`, so it couldn\'t change the map anyway.'),
  ],
})
