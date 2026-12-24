// Structs and classes side quest (medium): A music player. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const S = ['string']
const SV = ['string', 'vector']
const SONG = cpp`struct Song {
    std::string title;
    std::string artist;
    int seconds = 0;
};`
const PLAYER = cpp`class Player {
public:
    void add(const Song& song) {
        songs_.push_back(song);
    }

    std::string current() const {
        return songs_.empty() ? "nothing" : songs_[place_].title;
    }

    void next() {
        if (!songs_.empty()) {
            place_ = (place_ + 1) % size();
        }
    }

    void previous() {
        if (!songs_.empty()) {
            place_ = (place_ + size() - 1) % size();
        }
    }

    int size() const {
        return static_cast<int>(songs_.size());
    }

private:
    std::vector<Song> songs_;
    int place_ = 0;
};`
export default makeProject('medium', {
  id: 'proj_player',
  title: 'A music player',
  paragraphs: [
    'Build the inside of a music player: songs, a list, and the buttons for the next and the previous one.',
    '```text\nnext\nImagine\nnext\nYesterday\n```',
    'A `Song` is simple data, so it is a struct. The `Player` must watch over a rule: the current place always has to exist in the list. So it is a class.',
    'At the end of the list it goes on at the start, and before the first song comes the last one. The `%` sign does that without any `if`.',
    'The empty list needs care in every function: `% 0` would stop the program.',
  ],
  sandboxCode: fnProgram(`${SONG}\n\n${PLAYER}`, cpp`Player p;
p.add({"Yesterday", "Beatles", 125});
p.add({"Imagine", "Lennon", 183});
p.next();
std::cout << p.current() << "\n";
p.next();
std::cout << p.current() << "\n";`, SV),
  sandboxSnippets: [
    snippet('Round and round', fnProgram(cpp`int next(int place, int size) {
    return (place + 1) % size;
}

int previous(int place, int size) {
    return (place + size - 1) % size;
}`, cpp`std::cout << next(2, 3) << " " << previous(0, 3) << "\n";`)),
  ],
  challenges: [
    fnTask('easy', 'A song', {
      prompt: 'Write a struct `Song` with `title`, `artist` and `seconds` (0), and a member function `text()` that returns `"Imagine - Lennon (3:03)"`, with two digits for the seconds.',
      headers: S,
      write: cpp`struct Song {
    std::string title;
    std::string artist;
    int seconds = 0;

    std::string text() const {
        int rest = seconds % 60;
        return title + " - " + artist + " (" + std::to_string(seconds / 60) + (rest < 10 ? ":0" : ":") + std::to_string(rest) + ")";
    }
};`,
      main: cpp`Song s = {"Imagine", "Lennon", 183};
std::cout << s.text() << "\n";`,
      hint: 'Minutes are `seconds / 60`, the rest is `seconds % 60`. Below 10, a 0 goes in front.',
      shows: 'Imagine - Lennon (3:03)',
      calls: [['Song{"a", "b", 60}.text()', '"a - b (1:00)"'], ['Song{"a", "b", 59}.text()', '"a - b (0:59)"']],
    }),
    fnTask('easy', 'The total time', {
      prompt: 'Write `total_time`, which returns the length of all songs of a vector together, in seconds.',
      headers: SV,
      above: SONG,
      write: cpp`int total_time(const std::vector<Song>& songs) {
    int sum = 0;
    for (const Song& s : songs) {
        sum += s.seconds;
    }
    return sum;
}`,
      main: cpp`std::cout << total_time({{"Yesterday", "Beatles", 125}, {"Imagine", "Lennon", 183}}) << "\n";`,
      hint: 'Add up `s.seconds`.',
      shows: '308',
      calls: [['total_time({})', 0]],
    }),
    fnTask('medium', 'The player', {
      prompt: 'Write a class `Player` with `add(song)`, `current()` (the title of the current song, or `"nothing"`), `next()` and `size()`. The first song added is the current one. After the last comes the first again.',
      headers: SV,
      above: SONG,
      write: cpp`class Player {
public:
    void add(const Song& song) {
        songs_.push_back(song);
    }

    std::string current() const {
        return songs_.empty() ? "nothing" : songs_[place_].title;
    }

    void next() {
        if (!songs_.empty()) {
            place_ = (place_ + 1) % size();
        }
    }

    int size() const {
        return static_cast<int>(songs_.size());
    }

private:
    std::vector<Song> songs_;
    int place_ = 0;
};`,
      main: cpp`Player p;
std::cout << p.current() << "\n";
p.add({"Yesterday", "Beatles", 125});
p.add({"Imagine", "Lennon", 183});
p.next();
std::cout << p.current() << "\n";
p.next();
std::cout << p.current() << "\n";`,
      hint: 'Two private members: the vector and the place. `place_ = (place_ + 1) % size();`, but not for an empty list.',
      shows: 'nothing\nImagine\nYesterday',
      tests: [after('Player p', 'p.next()', 'p.current() == "nothing" && p.size() == 0'), after('Player p', 'p.add({"a", "", 1}); p.next()', 'p.current() == "a"')],
    }),
    fnTask('medium', 'All by one artist', {
      prompt: 'Write `by_artist`, which returns a vector with the titles of all songs by an artist, sorted by the alphabet.',
      headers: ['algorithm', 'string', 'vector'],
      above: SONG,
      write: cpp`std::vector<std::string> by_artist(const std::vector<Song>& songs, const std::string& artist) {
    std::vector<std::string> titles;
    for (const Song& s : songs) {
        if (s.artist == artist) {
            titles.push_back(s.title);
        }
    }
    std::sort(titles.begin(), titles.end());
    return titles;
}`,
      main: cpp`std::vector<Song> songs = {{"Yesterday", "Beatles", 125}, {"Imagine", "Lennon", 183}, {"Help", "Beatles", 139}};
for (const std::string& title : by_artist(songs, "Beatles")) {
    std::cout << title << "\n";
}`,
      hint: 'Collect the titles first and sort them at the end.',
      shows: 'Help\nYesterday',
      calls: [['by_artist({}, "x").empty()', true], ['by_artist({{"a", "x", 1}}, "y").size()', 0]],
    }),
    fnTask('hard', 'Back and away', {
      prompt: 'Add two functions to `Player`: `previous()`, which goes back (before the first comes the last), and `remove_current()`, which takes the current song off the list. The one after it is then current, or the first, if it was the last.',
      headers: SV,
      starter: fnProgram(`${SONG}\n\n${PLAYER.replace(/ {4}void previous\(\) \{[\s\S]*?\n {4}\}\n/, '    // Write previous and remove_current here\n')}`, cpp`Player p;
p.add({"A", "", 1});
p.add({"B", "", 1});
p.add({"C", "", 1});
p.previous();
std::cout << p.current() << "\n";
p.remove_current();
std::cout << p.current() << " " << p.size() << "\n";`, SV),
      answer: fnProgram(`${SONG}\n\n${PLAYER.replace('    int size() const {', cpp`    void remove_current() {
        if (songs_.empty()) {
            return;
        }
        songs_.erase(songs_.begin() + place_);
        if (place_ == size()) {
            place_ = 0;
        }
    }

    int size() const {`)}`, cpp`Player p;
p.add({"A", "", 1});
p.add({"B", "", 1});
p.add({"C", "", 1});
p.previous();
std::cout << p.current() << "\n";
p.remove_current();
std::cout << p.current() << " " << p.size() << "\n";`, SV),
      hint: 'Going back is `(place_ + size() - 1) % size()`. After `erase`, the next song already stands at the same place. Only if the place no longer exists does it become 0.',
      shows: 'C\nA 2',
      tests: [after('Player p', 'p.previous(); p.remove_current()', 'p.current() == "nothing"'), after('Player p; p.add({"a", "", 1}); p.add({"b", "", 1})', 'p.remove_current()', 'p.current() == "b" && p.size() == 1'), after('Player p; p.add({"a", "", 1})', 'p.remove_current(); p.add({"z", "", 1})', 'p.current() == "z"')],
    }),
    fnTask('expert', 'Repeat and play on', {
      prompt: 'Write `enum class Mode { Once, All, One }` and a class `Queue` with a constructor for a number of songs (at least 1) and a mode. `finished()` is called when a song is over, and returns the index of the next one, or -1 if the music stops: `One` plays the same song again, `All` begins at the start after the last, and `Once` stops after the last. After it has stopped, it returns -1 for ever.',
      write: cpp`enum class Mode { Once, All, One };

class Queue {
public:
    Queue(int songs, Mode mode) : songs_(songs), mode_(mode) {}

    int finished() {
        if (place_ == -1 || mode_ == Mode::One) {
            return place_;
        }
        place_++;
        if (place_ == songs_) {
            place_ = mode_ == Mode::All ? 0 : -1;
        }
        return place_;
    }

private:
    int songs_;
    Mode mode_;
    int place_ = 0;
};`,
      main: cpp`Queue once(2, Mode::Once), all(2, Mode::All), one(2, Mode::One);
for (int i = 0; i < 3; i++) {
    std::cout << once.finished() << " " << all.finished() << " " << one.finished() << "\n";
}`,
      hint: 'Keep the place, which begins at 0. With -1 for "stopped", the first question in `finished` is whether it has stopped already.',
      shows: '1 1 0\n-1 0 0\n-1 1 0',
      calls: [['Queue(1, Mode::Once).finished()', -1], ['Queue(1, Mode::All).finished()', 0], ['Queue(5, Mode::One).finished()', 0]],
    }),
  ],
  questions: [
    mc('Why is `Song` a struct and `Player` a class?', ['The player has a rule to watch over, the song is only data', 'Songs are shorter', 'A class can\'t hold texts', 'By chance'], 0, 'The place must always exist in the list.'),
    mc('What is `(2 + 1) % 3`?', ['0, so after the last song comes the first', '3', '1', '2'], 0, 'The rest wraps around.'),
    mc('Why `(place_ + size() - 1) % size()` for going back?', ['So that it never gets negative at place 0', 'It is faster', 'Because of the empty list', 'It goes back two'], 0, '-1 % 3 would be -1, which is no index.'),
    mc('What must `next()` check first?', ['Whether the list is empty', 'Whether the title is long', 'Whether there are exactly two songs', 'Nothing'], 0, '`% 0` stops the program.'),
    mc('After `erase` at the current place, which song stands there?', ['The one that came after it', 'The one before', 'None', 'The first'], 0, 'Everything behind it moves up by one.'),
    mc('What is better about `Mode::One` than about the number 2?', ['You can read what it means, and mistakes don\'t compile', 'It is larger', 'It is faster', 'Nothing'], 0, 'That is what an enum class is for.'),
  ],
})
