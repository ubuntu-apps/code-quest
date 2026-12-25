// The standard library side quest (hard): Finding the way. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const GRAPH = 'using Map = std::map<std::string, std::vector<std::string>>;'
const H = ['map', 'queue', 'string', 'vector']
const PATH = cpp`std::vector<std::string> path(const Map& map, const std::string& from, const std::string& to) {
    std::map<std::string, std::string> came_from = {{from, ""}};
    std::queue<std::string> open;
    open.push(from);
    while (!open.empty()) {
        std::string place = open.front();
        open.pop();
        if (place == to) {
            break;
        }
        if (!map.contains(place)) {
            continue;
        }
        for (const std::string& next : map.at(place)) {
            if (!came_from.contains(next)) {
                came_from[next] = place;
                open.push(next);
            }
        }
    }
    std::vector<std::string> way;
    if (!came_from.contains(to)) {
        return way;
    }
    for (std::string place = to; !place.empty(); place = came_from[place]) {
        way.insert(way.begin(), place);
    }
    return way;
}`
export default makeProject('hard', {
  id: 'proj_routes',
  title: 'Finding the way',
  paragraphs: [
    'You know which stations are joined by a direct line. How do you get from one to another with as few stops as possible?',
    '```text\nPark - Zoo\nZoo - Museum\nMuseum - Harbour\nPark - Harbour\n```',
    'The net is a map: from each station to a vector of its neighbours. `using Map = ...` gives this long type a short name.',
    'The way is found by **breadth-first search**. Begin at the start. Visit all its neighbours, then all of their neighbours, and so on, like a wave. A queue holds the stations that are still to be visited, and a set or map remembers which ones the wave has already reached.',
    'Because the wave spreads evenly, it reaches every station by the shortest way first. If you write down for each one **from where** it was reached, you can walk back from the goal to the start.',
  ],
  sandboxCode: fnProgram(`${GRAPH}\n\n${cpp`void add_line(Map& map, const std::string& a, const std::string& b) {
    map[a].push_back(b);
    map[b].push_back(a);
}`}`, cpp`Map map;
add_line(map, "Park", "Zoo");
add_line(map, "Zoo", "Museum");
for (const std::string& next : map["Zoo"]) {
    std::cout << next << "\n";
}`, ['map', 'string', 'vector']),
  sandboxSnippets: [
    snippet('Watch the wave', fnProgram(GRAPH, cpp`Map map = {{"A", {"B", "C"}}, {"B", {"A", "D"}}, {"C", {"A", "D"}}, {"D", {"B", "C"}}};
std::queue<std::string> open;
std::map<std::string, int> steps = {{"A", 0}};
open.push("A");
while (!open.empty()) {
    std::string place = open.front();
    open.pop();
    std::cout << place << " after " << steps[place] << "\n";
    for (const std::string& next : map[place]) {
        if (!steps.contains(next)) {
            steps[next] = steps[place] + 1;
            open.push(next);
        }
    }
}`, H)),
  ],
  challenges: [
    fnTask('easy', 'Lay a line', {
      prompt: 'Write `add_line`, which joins two stations in the caller\'s map. The line goes both ways, so both become neighbours of each other.',
      headers: ['map', 'string', 'vector'],
      above: GRAPH,
      write: cpp`void add_line(Map& map, const std::string& a, const std::string& b) {
    map[a].push_back(b);
    map[b].push_back(a);
}`,
      main: cpp`Map map;
add_line(map, "Park", "Zoo");
add_line(map, "Zoo", "Museum");
std::cout << map["Zoo"].size() << " " << map["Museum"][0] << "\n";`,
      hint: '`map[a].push_back(b);` and the same the other way round.',
      shows: '2 Zoo',
      tests: [after('Map m', 'add_line(m, "a", "b")', 'm.size() == 2 && m["a"][0] == "b" && m["b"][0] == "a"')],
    }),
    fnTask('easy', 'The largest junction', {
      prompt: 'Write `junction`, which returns the station with the most neighbours, or the first in the alphabet if several are equal. The map is never empty.',
      headers: ['map', 'string', 'vector'],
      above: GRAPH,
      write: cpp`std::string junction(const Map& map) {
    std::string best;
    std::size_t most = 0;
    for (const auto& [place, neighbours] : map) {
        if (best.empty() || neighbours.size() > most) {
            best = place;
            most = neighbours.size();
        }
    }
    return best;
}`,
      main: cpp`std::cout << junction({{"A", {"B"}}, {"B", {"A", "C"}}, {"C", {"B"}}}) << "\n";`,
      hint: 'Go through all entries, and compare `neighbours.size()`.',
      shows: 'B',
      calls: [['junction({{"X", {}}})', '"X"'], ['junction({{"A", {"B"}}, {"B", {"A"}}})', '"A"']],
    }),
    fnTask('medium', 'What can be reached?', {
      prompt: 'Write `reachable`, which returns the set of all stations you can get to from a start, the start included. Use a queue for the stations that are still to be visited.',
      headers: ['map', 'queue', 'set', 'string', 'vector'],
      above: GRAPH,
      write: cpp`std::set<std::string> reachable(const Map& map, const std::string& from) {
    std::set<std::string> seen = {from};
    std::queue<std::string> open;
    open.push(from);
    while (!open.empty()) {
        std::string place = open.front();
        open.pop();
        if (!map.contains(place)) {
            continue;
        }
        for (const std::string& next : map.at(place)) {
            if (seen.insert(next).second) {
                open.push(next);
            }
        }
    }
    return seen;
}`,
      main: cpp`Map map = {{"A", {"B"}}, {"B", {"A", "C"}}, {"C", {"B"}}, {"X", {"Y"}}, {"Y", {"X"}}};
for (const std::string& place : reachable(map, "A")) {
    std::cout << place << " ";
}
std::cout << "\n";`,
      hint: 'Start with the first station in the set and in the queue. While the queue isn\'t empty, take one out, and put in all neighbours that are new in the set.',
      shows: 'A B C',
      calls: [['reachable({}, "Q").size()', 1], ['reachable({{"X", {"Y"}}, {"Y", {"X"}}}, "Y").size()', 2]],
    }),
    fnTask('medium', 'How many stops?', {
      prompt: 'Write `stops`, which returns how many steps the shortest way from one station to another has, or -1 if there is none. From a station to itself it is 0. A map from the station to its number of steps also remembers what you have seen.',
      headers: H,
      above: GRAPH,
      write: cpp`int stops(const Map& map, const std::string& from, const std::string& to) {
    std::map<std::string, int> steps = {{from, 0}};
    std::queue<std::string> open;
    open.push(from);
    while (!open.empty()) {
        std::string place = open.front();
        open.pop();
        if (place == to) {
            return steps[place];
        }
        if (!map.contains(place)) {
            continue;
        }
        for (const std::string& next : map.at(place)) {
            if (!steps.contains(next)) {
                steps[next] = steps[place] + 1;
                open.push(next);
            }
        }
    }
    return -1;
}`,
      main: cpp`Map map = {{"Park", {"Zoo", "Harbour"}}, {"Zoo", {"Park", "Museum"}}, {"Museum", {"Zoo", "Harbour"}}, {"Harbour", {"Museum", "Park"}}};
std::cout << stops(map, "Zoo", "Harbour") << " " << stops(map, "Zoo", "Moon") << "\n";`,
      hint: 'A new neighbour is one step further: `steps[next] = steps[place] + 1;`. When you take the goal out of the queue, you are done.',
      shows: '2 -1',
      calls: [['stops({}, "A", "A")', 0], ['stops({{"A", {"B"}}, {"B", {"A", "C"}}, {"C", {"B", "D"}}, {"D", {"C"}}}, "A", "D")', 3]],
    }),
    fnTask('hard', 'Which way?', {
      prompt: 'Write `path`, which returns the stations of a shortest way, with start and goal, or an empty vector if there is none. Write down for every station from where you reached it. Then walk back from the goal.',
      headers: H,
      above: GRAPH,
      write: PATH,
      main: cpp`Map map = {{"A", {"B", "C"}}, {"B", {"A", "D"}}, {"C", {"A"}}, {"D", {"B", "E"}}, {"E", {"D"}}};
for (const std::string& place : path(map, "A", "E")) {
    std::cout << place << " ";
}
std::cout << "\n";`,
      hint: 'A map `came_from`, in which the start has an empty text. At the end: `for (std::string place = to; !place.empty(); place = came_from[place])`, and put each one at the front of the way.',
      shows: 'A B D E',
      calls: [['path({}, "A", "B").empty()', true], ['path({}, "A", "A")', 'std::vector<std::string>{"A"}'], ['path({{"A", {"B", "C"}}, {"B", {"A", "C"}}, {"C", {"A", "B"}}}, "A", "C").size()', 2]],
    }),
    fnTask('expert', 'The route planner', {
      prompt: 'Read lines up to the word `go`, each with two stations: `Park Zoo`. Then read pairs of start and goal until the input ends. Show the way like `Park > Zoo > Museum (2)`, with the number of steps, or `no way from Park to Moon`. If there are several shortest ways, take the one that the lines give first: visit neighbours in the order in which they were read. `path` is ready.',
      headers: H,
      starter: fnProgram(`${GRAPH}\n\n${PATH}`, '', H),
      answer: fnProgram(`${GRAPH}\n\n${PATH}`, cpp`Map map;
std::string a, b;
while (std::cin >> a && a != "go") {
    std::cin >> b;
    map[a].push_back(b);
    map[b].push_back(a);
}
while (std::cin >> a >> b) {
    std::vector<std::string> way = path(map, a, b);
    if (way.empty()) {
        std::cout << "no way from " << a << " to " << b << "\n";
        continue;
    }
    std::cout << way[0];
    for (std::size_t i = 1; i < way.size(); i++) {
        std::cout << " > " << way[i];
    }
    std::cout << " (" << way.size() - 1 << ")\n";
}`, H),
      hint: 'The first loop fills the map in both directions. The second one asks `path`, and shows the stations with ` > ` between them.',
      input: 'Park Zoo\nZoo Museum\nMuseum Harbour\nPark Harbour\nMoon Mars\ngo\nPark Museum\nZoo Moon\nZoo Zoo\n',
      shows: 'Park > Zoo > Museum (2)\nno way from Zoo to Moon\nZoo (0)',
      again: { input: 'a b\nb c\nc d\na e\ne d\ngo\nd a\n', shows: 'd > e > a (2)' },
    }),
  ],
  questions: [
    mc('What does the map of the net hold?', ['For each station its neighbours', 'For each station its number', 'All ways', 'Only the start'], 0, 'The value is a vector of texts.'),
    mc('Why does breadth-first search find a shortest way?', ['It spreads evenly, so it reaches each station by the fewest steps first', 'It tries all ways', 'It is lucky', 'It always goes left'], 0, 'Like a wave in water.'),
    mc('Which container holds the stations that are still to be visited?', ['A queue', 'A stack', 'A set', 'An optional'], 0, 'What was found first is visited first.'),
    mc('Why must you remember which stations were reached?', ['Otherwise you would go round in circles for ever', 'To sort them', 'For the output', 'It isn\'t necessary'], 0, 'Lines go both ways, so you could always go back.'),
    mc('How do you get the way at the end?', ['Walk back from the goal, each time to where it was reached from', 'Take the whole queue', 'Sort all stations', 'Begin again at the start'], 0, 'That is what `came_from` is for.'),
    mc('What does `using Map = std::map<std::string, std::vector<std::string>>;` do?', ['It gives a long type a short name', 'It makes a map', 'It includes a header', 'It copies a map'], 0, 'Both names mean the same type.'),
  ],
})
