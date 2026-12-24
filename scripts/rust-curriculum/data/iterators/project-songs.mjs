// Closures, iterators and tests side quest (easy): The music collection. Lesson, Try-it snippets, challenges and quiz.
import { fnExample, fnTask, gives, makeProject, mc, program, rust } from '../_builders.mjs'

export default makeProject('easy', {
  id: 'proj_songs',
  title: 'The music collection',
  paragraphs: [
    'You have a list of songs and many questions: which one is the longest? How long is everything by one artist? What should be played next? With iterators, each answer is a line or two.',
    fnExample(rust`#[derive(Debug, Clone, PartialEq)]
struct Song {
    title: String,
    artist: String,
    seconds: u32,
}

fn song(title: &str, artist: &str, seconds: u32) -> Song {
    Song { title: title.to_string(), artist: artist.to_string(), seconds }
}`, rust`let songs = [song("Low Tide", "The Crabs", 200), song("Reef", "Coral", 95)];
let total: u32 = songs.iter().map(|s| s.seconds).sum();
println!("{total}");`),
    'Try to write every challenge as a chain first. If it gets confusing, take a loop. Both are fine.',
  ],
  sandboxCode: program(rust`let songs = [("Low Tide", 200), ("Reef", 95), ("Big Wave", 260)];
let longest = songs.iter().max_by_key(|s| s.1);
println!("{longest:?}");
let short: Vec<&str> = songs.iter().filter(|s| s.1 < 240).map(|s| s.0).collect();
println!("{}", short.join(", "));`),
  challenges: [
    fnTask('easy', 'All by one artist', {
      prompt: 'Write `by_artist(songs: &[Song], artist: &str) -> Vec<String>`, the titles of all songs by this artist, in their order.',
      above: 'struct Song {\n    title: String,\n    artist: String,\n}\n\nfn song(title: &str, artist: &str) -> Song {\n    Song { title: title.to_string(), artist: artist.to_string() }\n}',
      write: 'fn by_artist(songs: &[Song], artist: &str) -> Vec<String> {\n    songs.iter().filter(|s| s.artist == artist).map(|s| s.title.clone()).collect()\n}',
      main: 'let songs = [song("Low Tide", "Crabs"), song("Reef", "Coral"), song("Sand", "Crabs")];\nprintln!("{:?}", by_artist(&songs, "Crabs"));',
      hint: 'First `filter`, then `map`, then `collect`.',
      shows: '["Low Tide", "Sand"]',
      calls: [['by_artist(&[], "x").len()', 0], ['by_artist(&[song("a", "b")], "a").len()', 0]],
    }),
    fnTask('easy', 'How long is that?', {
      prompt: 'Write `playing_time(seconds: &[u32]) -> String`, the total time as `9:05` in minutes and seconds.',
      write: 'fn playing_time(seconds: &[u32]) -> String {\n    let total: u32 = seconds.iter().sum();\n    format!("{}:{:02}", total / 60, total % 60)\n}',
      main: 'println!("{}", playing_time(&[200, 95, 250]));',
      hint: '`let total: u32 = seconds.iter().sum();`',
      shows: '9:05',
      calls: [['playing_time(&[])', '"0:00"'], ['playing_time(&[59, 1])', '"1:00"']],
    }),
    fnTask('medium', 'Who has the most?', {
      prompt: 'Write `ranking(songs: &[(&str, &str)]) -> Vec<(String, usize)>`. Each pair is title and artist. Give each artist with the number of songs, the most first, and with a tie in alphabetical order.',
      headers: ['std::collections::BTreeMap'],
      write: 'fn ranking(songs: &[(&str, &str)]) -> Vec<(String, usize)> {\n    let mut counts = BTreeMap::new();\n    for (_, artist) in songs {\n        *counts.entry(artist.to_string()).or_insert(0) += 1;\n    }\n    let mut list: Vec<(String, usize)> = counts.into_iter().collect();\n    list.sort_by(|a, b| b.1.cmp(&a.1));\n    list\n}',
      main: 'println!("{:?}", ranking(&[("a", "Reef"), ("b", "Crabs"), ("c", "Crabs"), ("d", "Coral")]));',
      hint: 'Count with a `BTreeMap`, which is in alphabetical order already. `sort_by` keeps this order with a tie.',
      shows: '[("Crabs", 2), ("Coral", 1), ("Reef", 1)]',
      calls: [['ranking(&[]).len()', 0]],
    }),
    fnTask('medium', 'As many as fit', {
      prompt: 'You have `limit` seconds. Write `fitting(songs: &[(&str, u32)], limit: u32) -> Vec<String>`, which takes the songs in their order. One that doesn\'t fit any more is skipped, and maybe a later, shorter one fits.',
      write: 'fn fitting(songs: &[(&str, u32)], limit: u32) -> Vec<String> {\n    let mut left = limit;\n    songs\n        .iter()\n        .filter(|song| {\n            let fits = song.1 <= left;\n            if fits {\n                left -= song.1;\n            }\n            fits\n        })\n        .map(|song| song.0.to_string())\n        .collect()\n}',
      main: 'println!("{:?}", fitting(&[("a", 200), ("b", 300), ("c", 90), ("d", 20)], 300));',
      hint: 'A closure in `filter` may change a variable from outside: `left -= song.1`. A loop is fine, too.',
      shows: '["a", "c"]',
      calls: [['fitting(&[("a", 5)], 5)', 'vec!["a".to_string()]'], ['fitting(&[("a", 5)], 0).len()', 0], ['fitting(&[], 9).len()', 0]],
    }),
    fnTask('hard', 'Well mixed', {
      prompt: 'Write `mixed(songs: &[(&str, &str)]) -> Vec<String>`. It shouldn\'t play the same artist twice in a row: take the first song of each artist, then the second of each, and so on. The artists stay in the order in which they first appear. Give the titles.',
      write: 'fn mixed(songs: &[(&str, &str)]) -> Vec<String> {\n    let mut artists: Vec<(&str, Vec<&str>)> = Vec::new();\n    for (title, artist) in songs {\n        match artists.iter_mut().find(|a| a.0 == *artist) {\n            Some(found) => found.1.push(title),\n            None => artists.push((artist, vec![title])),\n        }\n    }\n    let most = artists.iter().map(|a| a.1.len()).max().unwrap_or(0);\n    (0..most).flat_map(|i| artists.iter().filter_map(move |a| a.1.get(i))).map(|title| title.to_string()).collect()\n}',
      main: 'println!("{:?}", mixed(&[("a1", "A"), ("a2", "A"), ("a3", "A"), ("b1", "B"), ("c1", "C"), ("b2", "B")]));',
      hint: 'First a list of `(artist, titles)`. Then for `i` = 0, 1, 2 …, the title number `i` of each artist, if there is one: `titles.get(i)`.',
      shows: '["a1", "b1", "c1", "a2", "b2", "a3"]',
      calls: [['mixed(&[]).len()', 0], ['mixed(&[("x", "A"), ("y", "A")])', 'vec!["x".to_string(), "y".to_string()]']],
    }),
    fnTask('expert', 'Questions to the collection', {
      prompt: 'First come songs, one in each line: `Low Tide - Crabs - 3:20`. After an empty line come questions: `longest` gives the title of the longest song (with a tie, the first), `by Crabs` the titles, joined with `, `, or `nothing`, `total` the time of all, such as `12:05`, and `find tide` all titles with this word in them, no matter whether capital letters are used, or `nothing`. For everything else, show `?`. Lines of songs that are wrong are skipped. Without songs, `longest` is `nothing`.',
      headers: ['std::io'],
      write: "struct Song {\n    title: String,\n    artist: String,\n    seconds: u32,\n}\n\nfn read(line: &str) -> Option<Song> {\n    let parts: Vec<&str> = line.split(\" - \").collect();\n    let [title, artist, time] = parts[..] else {\n        return None;\n    };\n    let (minutes, seconds) = time.split_once(':')?;\n    let seconds = minutes.parse::<u32>().ok()? * 60 + seconds.parse::<u32>().ok()?;\n    Some(Song { title: title.to_string(), artist: artist.to_string(), seconds })\n}\n\nfn titles<'a>(songs: impl Iterator<Item = &'a Song>) -> String {\n    let titles: Vec<&str> = songs.map(|song| song.title.as_str()).collect();\n    if titles.is_empty() { \"nothing\".to_string() } else { titles.join(\", \") }\n}\n\nfn answer(songs: &[Song], question: &str) -> String {\n    match question.split_once(' ').unwrap_or((question, \"\")) {\n        (\"longest\", \"\") => titles(songs.iter().rev().max_by_key(|song| song.seconds).into_iter()),\n        (\"by\", artist) => titles(songs.iter().filter(|song| song.artist == artist)),\n        (\"total\", \"\") => {\n            let total: u32 = songs.iter().map(|song| song.seconds).sum();\n            format!(\"{}:{:02}\", total / 60, total % 60)\n        }\n        (\"find\", word) => {\n            let word = word.to_lowercase();\n            titles(songs.iter().filter(|song| song.title.to_lowercase().contains(&word)))\n        }\n        _ => \"?\".to_string(),\n    }\n}",
      main: 'let text = io::read_to_string(io::stdin()).unwrap();\nlet (songs, questions) = text.split_once("\\n\\n").unwrap_or((&text, ""));\nlet songs: Vec<Song> = songs.lines().filter_map(read).collect();\nfor question in questions.lines() {\n    println!("{}", answer(&songs, question));\n}',
      hint: '`main` calls `read(line: &str) -> Option<Song>` and `answer(songs: &[Song], question: &str) -> String`. `max_by_key` gives the last one with a tie, so go through the list with `rev()`.',
      input: 'Low Tide - Crabs - 3:20\nReef - Coral - 1:35\noops\nHigh Tide - Crabs - 3:20\n\nlongest\nby Crabs\nby Nobody\ntotal\nfind TIDE\ndance\n',
      shows: 'Low Tide\nLow Tide, High Tide\nnothing\n8:15\nLow Tide, High Tide\n?',
      again: [{ input: 'x\n\nlongest\ntotal\nfind a\n', shows: 'nothing\n0:00\nnothing' }],
    }),
  ],
  questions: [
    mc('Which chain gives the titles of all long songs?', ['filter, then map, then collect', 'map, then sum', 'collect, then filter', 'count, then map'], 0, 'First choose, then take what you need, then collect.'),
    mc('What does `max_by_key` give if two songs are equally long?', ['The last one', 'The first one', 'Both', 'None'], 0, 'If you want the first one, go through the list with `rev()`.', gives('Some(("b", 5))', 'println!("{:?}", [("a", 5), ("b", 5)].iter().max_by_key(|s| s.1));')),
    mc('Why is `s.title.clone()` needed in the `map`, if the result is a `Vec<String>`?', ['The songs are only lent', 'Titles are short', 'map always needs it', 'So that it is faster'], 0, 'The title belongs to the song, and must stay there.'),
    mc('What does `titles.join(", ")` do with an empty list?', ['It gives an empty text', 'It panics', 'It gives ", "', 'It gives None'], 0, 'So ask before, if you want to show `nothing`.'),
    mc('May the closure of a `filter` change a variable outside?', ['Yes, filter accepts FnMut', 'No, never', 'Only with unsafe', 'Only a String'], 0, 'But use it sparingly. A loop often shows it more clearly.'),
    mc('What does `text.split_once("\\n\\n")` do?', ['It cuts at the first empty line', 'It cuts at every line', 'It removes all breaks', 'It counts the lines'], 0, 'Two breaks behind each other mean that a line is empty.'),
  ],
})
