// Collections side quest (hard): Out of the maze. Lesson, Try-it snippets, challenges and quiz.
import { fnTask, gives, makeProject, mc, program, programWith, rust, snippet } from '../_builders.mjs'

export default makeProject('hard', {
  id: 'proj_maze',
  title: 'Out of the maze',
  paragraphs: [
    'A maze of characters: `#` is a wall, `.` is free, and you want to get from `S` to `E`.',
    '```text\nS.#.\n..#E\n#...\n```',
    'How does a computer find the **shortest** way? Think of water that runs out of the start. After one step, it is at all neighbours, after two at their neighbours, and so on. As soon as it reaches the exit, you know the smallest number of steps.',
    'For that, you need a queue of places. Take one out at the front, and put its free neighbours that are still dry in at the back. This is called **breadth-first search**, and it is one of the most famous recipes of all. Navigation systems use a cousin of it.',
    'What you need: a `Vec<Vec<char>>` for the map, a `VecDeque` for the queue, and a map or grid that remembers how far each place is from the start.',
    'If you also remember **from where** the water came to each place, you can go back from the exit to the start. That is the way.',
  ],
  sandboxCode: programWith(['std::collections::VecDeque'], rust`// Water in a corridor: how far is each place from place 2?
let mut distance = vec![None; 7];
let mut queue = VecDeque::from([2usize]);
distance[2] = Some(0);
while let Some(place) = queue.pop_front() {
    let steps = distance[place].unwrap_or(0);
    for next in [place.wrapping_sub(1), place + 1] {
        if next < distance.len() && distance[next].is_none() {
            distance[next] = Some(steps + 1);
            queue.push_back(next);
        }
    }
}
println!("{distance:?}");`),
  sandboxSnippets: [
    snippet('Four directions', program(rust`let (row, column) = (3, 0);
for (dr, dc) in [(-1, 0), (0, 1), (1, 0), (0, -1)] {
    println!("{} {}", row + dr, column + dc);
}`)),
  ],
  challenges: [
    fnTask('easy', 'Read the map', {
      prompt: 'Write `read_map(text: &str) -> Vec<Vec<char>>`, which makes a grid out of the text, one row for each line.',
      write: 'fn read_map(text: &str) -> Vec<Vec<char>> {\n    let mut map = Vec::new();\n    for line in text.lines() {\n        map.push(line.chars().collect());\n    }\n    map\n}',
      main: 'let map = read_map("S.#\\n..E");\nprintln!("{} {} {}", map.len(), map[0].len(), map[1][2]);',
      hint: 'For each line, `line.chars().collect()` makes a row.',
      shows: '2 3 E',
      calls: [['read_map("").len()', 0], ['read_map("ab\\nc")', "vec![vec!['a', 'b'], vec!['c']]"]],
    }),
    fnTask('easy', 'Where is it?', {
      prompt: 'Write `find(map: &[Vec<char>], wanted: char) -> Option<(usize, usize)>`, which gives row and column of a character.',
      write: 'fn find(map: &[Vec<char>], wanted: char) -> Option<(usize, usize)> {\n    for (r, row) in map.iter().enumerate() {\n        for (c, &place) in row.iter().enumerate() {\n            if place == wanted {\n                return Some((r, c));\n            }\n        }\n    }\n    None\n}',
      main: "let map = vec![vec!['.', 'S'], vec!['E', '#']];\nprintln!(\"{:?} {:?} {:?}\", find(&map, 'S'), find(&map, 'E'), find(&map, 'x'));",
      hint: 'Two loops with `enumerate()`, and `return Some((r, c))` as soon as you have it.',
      shows: 'Some((0, 1)) Some((1, 0)) None',
      calls: [["find(&[], 'S')", 'None'], ["find(&[vec!['a', 'a']], 'a')", 'Some((0, 0))']],
    }),
    fnTask('medium', 'Where can I go?', {
      prompt: 'Write `neighbours(map: &[Vec<char>], place: (usize, usize)) -> Vec<(usize, usize)>`, which gives all neighbours that are on the map and aren\'t a wall, in the order up, right, down, left.',
      write: "fn neighbours(map: &[Vec<char>], place: (usize, usize)) -> Vec<(usize, usize)> {\n    let mut result = Vec::new();\n    for (dr, dc) in [(-1, 0), (0, 1), (1, 0), (0, -1)] {\n        let r = place.0 as i32 + dr;\n        let c = place.1 as i32 + dc;\n        if r < 0 || c < 0 {\n            continue;\n        }\n        let (r, c) = (r as usize, c as usize);\n        if r < map.len() && c < map[r].len() && map[r][c] != '#' {\n            result.push((r, c));\n        }\n    }\n    result\n}",
      main: "let map = vec![vec!['S', '.', '#'], vec!['.', '.', 'E']];\nprintln!(\"{:?}\", neighbours(&map, (0, 0)));\nprintln!(\"{:?}\", neighbours(&map, (1, 1)));",
      hint: 'Calculate with `i32`, leave out everything below 0, and go back to `usize` for the check at the other edge.',
      shows: '[(0, 1), (1, 0)]\n[(0, 1), (1, 2), (1, 0)]',
      calls: [["neighbours(&[vec!['S']], (0, 0)).len()", 0], ["neighbours(&[vec!['#', '.', '#']], (0, 1)).len()", 0]],
    }),
    fnTask('medium', 'How many steps?', {
      prompt: '`neighbours` and `find` are there. Write `steps(map: &[Vec<char>]) -> Option<usize>`, which gives the number of steps on the shortest way from `S` to `E`, or `None` if there is none.',
      above: "fn find(map: &[Vec<char>], wanted: char) -> Option<(usize, usize)> {\n    for (r, row) in map.iter().enumerate() {\n        for (c, &place) in row.iter().enumerate() {\n            if place == wanted {\n                return Some((r, c));\n            }\n        }\n    }\n    None\n}\n\nfn neighbours(map: &[Vec<char>], (r, c): (usize, usize)) -> Vec<(usize, usize)> {\n    let mut result = Vec::new();\n    for (r, c) in [(r.wrapping_sub(1), c), (r, c + 1), (r + 1, c), (r, c.wrapping_sub(1))] {\n        if r < map.len() && c < map[r].len() && map[r][c] != '#' {\n            result.push((r, c));\n        }\n    }\n    result\n}\n\nfn read_map(text: &str) -> Vec<Vec<char>> {\n    text.lines().map(|line| line.chars().collect()).collect()\n}",
      headers: ['std::collections::{HashMap, VecDeque}'],
      write: "fn steps(map: &[Vec<char>]) -> Option<usize> {\n    let start = find(map, 'S')?;\n    let end = find(map, 'E')?;\n    let mut distance = HashMap::from([(start, 0)]);\n    let mut queue = VecDeque::from([start]);\n    while let Some(place) = queue.pop_front() {\n        let so_far = distance[&place];\n        if place == end {\n            return Some(so_far);\n        }\n        for next in neighbours(map, place) {\n            if !distance.contains_key(&next) {\n                distance.insert(next, so_far + 1);\n                queue.push_back(next);\n            }\n        }\n    }\n    None\n}",
      main: 'println!("{:?}", steps(&read_map("S.#.\\n..#E\\n#...")));\nprintln!("{:?}", steps(&read_map("S#E")));',
      hint: 'A queue with the start, and a `HashMap` from place to distance. Take a place out at the front, and put in all neighbours without a distance at the back, with one step more.',
      shows: 'Some(6)\nNone',
      calls: [['steps(&read_map("SE"))', 'Some(1)'], ['steps(&read_map("S..\\n.#.\\n..E"))', 'Some(4)'], ['steps(&read_map("S.."))', 'None'], ['steps(&vec![vec![\'.\'; 60]; 60])', 'None']],
    }),
    fnTask('hard', 'The way back', {
      prompt: 'The search has remembered for each place from where it came. Write `way(from: &HashMap<(usize, usize), (usize, usize)>, start: (usize, usize), end: (usize, usize)) -> Option<Vec<(usize, usize)>>`, which goes back from the end to the start, and gives the way in the right order, with both ends. If the trail stops before the start, it is `None`.',
      headers: ['std::collections::HashMap'],
      write: 'fn way(from: &HashMap<(usize, usize), (usize, usize)>, start: (usize, usize), end: (usize, usize)) -> Option<Vec<(usize, usize)>> {\n    let mut places = vec![end];\n    let mut place = end;\n    while place != start {\n        place = *from.get(&place)?;\n        places.push(place);\n    }\n    places.reverse();\n    Some(places)\n}',
      main: 'let from = HashMap::from([((0, 1), (0, 0)), ((1, 1), (0, 1)), ((1, 0), (0, 0)), ((1, 2), (1, 1))]);\nprintln!("{:?}", way(&from, (0, 0), (1, 2)));\nprintln!("{:?}", way(&from, (0, 0), (9, 9)));',
      hint: 'Begin with a list that holds only the end. As long as you aren\'t at the start: `place = *from.get(&place)?;`, and push it. Then turn the list round.',
      shows: 'Some([(0, 0), (0, 1), (1, 1), (1, 2)])\nNone',
      calls: [['way(&HashMap::new(), (3, 3), (3, 3))', 'Some(vec![(3, 3)])'], ['way(&HashMap::from([((0, 1), (0, 0))]), (0, 0), (0, 1))', 'Some(vec![(0, 0), (0, 1)])']],
    }),
    fnTask('expert', 'Draw the way', {
      prompt: 'The input is a maze. Find the shortest way from `S` to `E`, and draw the maze with `o` on all places of the way, except for `S` and `E`. After it, show `6 steps`. If there is no way, show only `No way out`. In the tests, there is only one shortest way.',
      headers: ['std::collections::{HashMap, VecDeque}', 'std::io'],
      write: "type Place = (usize, usize);\n\nfn find(map: &[Vec<char>], wanted: char) -> Option<Place> {\n    for (r, row) in map.iter().enumerate() {\n        if let Some(c) = row.iter().position(|&place| place == wanted) {\n            return Some((r, c));\n        }\n    }\n    None\n}\n\nfn neighbours(map: &[Vec<char>], (r, c): Place) -> Vec<Place> {\n    let mut result = Vec::new();\n    for (r, c) in [(r.wrapping_sub(1), c), (r, c + 1), (r + 1, c), (r, c.wrapping_sub(1))] {\n        if r < map.len() && c < map[r].len() && map[r][c] != '#' {\n            result.push((r, c));\n        }\n    }\n    result\n}\n\nfn solve(map: &mut Vec<Vec<char>>) -> Option<usize> {\n    let start = find(map, 'S')?;\n    let end = find(map, 'E')?;\n    let mut from = HashMap::from([(start, start)]);\n    let mut queue = VecDeque::from([start]);\n    while let Some(place) = queue.pop_front() {\n        for next in neighbours(map, place) {\n            if !from.contains_key(&next) {\n                from.insert(next, place);\n                queue.push_back(next);\n            }\n        }\n    }\n    let mut place = *from.get(&end)?;\n    let mut steps = 1;\n    while place != start {\n        map[place.0][place.1] = 'o';\n        place = from[&place];\n        steps += 1;\n    }\n    Some(steps)\n}",
      main: "let mut map: Vec<Vec<char>> = Vec::new();\nfor line in io::stdin().lines() {\n    map.push(line.unwrap().chars().collect());\n}\nmatch solve(&mut map) {\n    Some(steps) => {\n        for row in &map {\n            println!(\"{}\", row.iter().collect::<String>());\n        }\n        println!(\"{steps} steps\");\n    }\n    None => println!(\"No way out\"),\n}",
      hint: '`main` calls `solve(map: &mut Vec<Vec<char>>) -> Option<usize>`. Instead of the distance, keep in the map from where you came. At the end, go back from `E` and paint.',
      input: 'S.###\n#.#E.\n#...#\n',
      shows: 'So###\n#o#E.\n#ooo#\n6 steps',
      again: [{ input: 'S#E\n', shows: 'No way out' }, { input: 'SE\n', shows: 'SE\n1 steps' }, { input: '#S#..\n....#\n###.#\nE...#\n', shows: '#S#..\n.ooo#\n###o#\nEooo#\n8 steps' }],
    }),
  ],
  questions: [
    mc('Why does breadth-first search find the shortest way?', ['It reaches all places with fewer steps first', 'It is lucky', 'It always goes to the right', 'It tries every way in the maze'], 0, 'Places with 5 steps come only after all those with 4.'),
    mc('Which collection keeps the places that are still to visit?', ['A queue, VecDeque', 'A stack, Vec', 'A HashSet', 'A BinaryHeap'], 0, 'First in, first out. With a stack, you would find a way, but not the shortest one.'),
    mc('Why must you remember which places have been visited?', ['Otherwise you would go round in circles for ever', 'To count the walls', 'For the drawing only', 'You needn\'t'], 0, 'Every place has its neighbour as a neighbour again.'),
    mc('How do you find the way itself, and not only its length?', ['Remember for each place from where you came', 'Count the steps', 'Search a second time', 'Guess'], 0, 'Then go back from the exit.'),
    mc('Why does `(r.wrapping_sub(1), c)` not go wrong in row 0?', ['It becomes a huge number, which isn\'t on the map', 'It becomes -1', 'It stays 0', 'It does go wrong'], 0, 'The check `r < map.len()` then leaves it out.', gives('true', 'println!("{}", 0usize.wrapping_sub(1) > 1000);')),
    mc('What does `from.get(&place)?` do in a function that gives an `Option`?', ['It leaves with None if the place isn\'t in the map', 'It stops the program', 'It inserts the place', 'It gives true or false'], 0, 'Otherwise it gives the value.'),
  ],
})
