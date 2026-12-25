// Collections: Lists of your own types. Lesson, Try-it snippets, challenges and quiz.
import { after, fnExample, fnFails, fnProgram, fnTask, gives, isTrue, makeTopic, mc, qShort, rust, snippet, STD, task } from '../_builders.mjs'

export default makeTopic({
  id: 'struct_lists',
  title: 'Lists of your own types',
  paragraphs: [
    'Real programs mostly work with lists of structs: contacts, orders, films. Now everything from the last quests comes together.',
    fnExample(rust`#[derive(Debug)]
struct Film {
    title: String,
    year: i32,
    stars: f64,
}

struct Library {
    films: Vec<Film>,
}

impl Library {
    fn find(&self, title: &str) -> Option<&Film> {
        self.films.iter().find(|film| film.title == title)
    }
}`, rust`let library = Library {
    films: vec![Film { title: String::from("Crab Wars"), year: 2024, stars: 4.5 }],
};
if let Some(film) = library.find("Crab Wars") {
    println!("{} ({}): {}", film.title, film.year, film.stars);
}`),
    'Three short searches that you will need all the time. Each gets a tiny function that asks a question about one value:',
    '| Method | What it gives |\n| --- | --- |\n| `iter().find(\\|f\\| …)` | the first that fits: `Option<&Film>` |\n| `iter_mut().find(\\|f\\| …)` | the same to change: `Option<&mut Film>` |\n| `iter().position(\\|f\\| …)` | the place of the first one: `Option<usize>` |\n| `iter().any(\\|f\\| …)` | is there one? `bool` |\n| `iter().all(\\|f\\| …)` | do all fit? `bool` |',
    'Give back references if somebody only wants to look. The list keeps its films, and nothing is copied.',
    '**Give each thing a number.** Names can be there twice, and places change when something is removed. A field `id` that is given only once is safe.',
    'Sums over a field need a loop, or, shorter, `iter().map(|f| f.stars).sum::<f64>()`. More about this in quest 9.',
  ],
  sandboxCode: fnProgram(rust`struct Item {
    name: &'static str,
    price: i32,
}`, rust`let items = vec![
    Item { name: "tea", price: 3 },
    Item { name: "cake", price: 4 },
];
println!("{}", items.iter().any(|item| item.price > 3));
println!("{}", items.iter().map(|item| item.price).sum::<i32>());
for item in &items {
    println!("{}: {}", item.name, item.price);
}`),
  sandboxSnippets: [
    snippet('Taken out of the list', fnProgram(rust`// Shows an error: the name can't move out of a list that is only lent.
struct Pet {
    name: String,
}`, rust`let pets = vec![Pet { name: String::from("Ferris") }];
let name = pets[0].name;
println!("{name}");`)),
    snippet('Change the one you found', fnProgram(rust`#[derive(Debug)]
struct Item {
    name: &'static str,
    count: i32,
}`, rust`let mut items = vec![Item { name: "tea", count: 1 }, Item { name: "cake", count: 2 }];
if let Some(item) = items.iter_mut().find(|item| item.name == "cake") {
    item.count += 10;
}
println!("{items:?}");`)),
  ],
  readMore: STD('iter/trait.Iterator', 'Rust reference: Iterator'),
  challenges: [
    fnTask('easy', 'All together', {
      prompt: 'Write `total(items: &[Item]) -> i32`: price times count for each item, all added up.',
      above: 'struct Item {\n    name: String,\n    price: i32,\n    count: i32,\n}\n\nfn item(name: &str, price: i32, count: i32) -> Item {\n    Item { name: name.to_string(), price, count }\n}',
      write: 'fn total(items: &[Item]) -> i32 {\n    let mut sum = 0;\n    for item in items {\n        sum += item.price * item.count;\n    }\n    sum\n}',
      main: 'println!("{}", total(&[item("tea", 3, 2), item("cake", 4, 1)]));',
      hint: 'A loop, and `item.price * item.count` each time.',
      shows: '10',
      calls: [['total(&[])', 0], ['total(&[item("x", 5, 0)])', 0], ['total(&[item("x", 5, 3)])', 15]],
    }),
    fnTask('easy', 'Is there one?', {
      prompt: 'Write `has_vegan(dishes: &[Dish]) -> bool` with `any`, and `all_cheap(dishes: &[Dish]) -> bool` with `all`: does every dish cost less than 10?',
      above: 'struct Dish {\n    price: i32,\n    vegan: bool,\n}',
      write: 'fn has_vegan(dishes: &[Dish]) -> bool {\n    dishes.iter().any(|dish| dish.vegan)\n}\n\nfn all_cheap(dishes: &[Dish]) -> bool {\n    dishes.iter().all(|dish| dish.price < 10)\n}',
      main: 'let dishes = [Dish { price: 8, vegan: false }, Dish { price: 12, vegan: true }];\nprintln!("{} {}", has_vegan(&dishes), all_cheap(&dishes));',
      hint: '`dishes.iter().any(|dish| dish.vegan)`',
      shows: 'true false',
      calls: [['has_vegan(&[])', false], ['all_cheap(&[])', true], ['all_cheap(&[Dish { price: 10, vegan: true }])', false], ['has_vegan(&[Dish { price: 1, vegan: false }])', false]],
    }),
    fnTask('easy', 'Find the contact', {
      prompt: 'Write `phone_of(contacts: &[Contact], name: &str) -> Option<String>`, which gives a copy of the number, or `None`.',
      above: 'struct Contact {\n    name: String,\n    phone: String,\n}\n\nfn contact(name: &str, phone: &str) -> Contact {\n    Contact { name: name.to_string(), phone: phone.to_string() }\n}',
      write: 'fn phone_of(contacts: &[Contact], name: &str) -> Option<String> {\n    for contact in contacts {\n        if contact.name == name {\n            return Some(contact.phone.clone());\n        }\n    }\n    None\n}',
      main: 'let list = [contact("Ana", "555-1"), contact("Ben", "555-2")];\nprintln!("{:?} {:?}", phone_of(&list, "Ben"), phone_of(&list, "Mia"));',
      hint: 'A loop with a `return`, or `contacts.iter().find(|c| c.name == name).map(|c| c.phone.clone())`.',
      shows: 'Some("555-2") None',
      calls: [['phone_of(&[], "x")', 'None'], ['phone_of(&[contact("a", "1"), contact("a", "2")], "a")', 'Some("1".to_string())']],
    }),
    fnTask('medium', 'The best film', {
      prompt: 'Write `best(films: &[Film]) -> Option<&Film>`, which gives a **reference** to the film with the most stars. If two have the same number, it is the first one.',
      above: '#[derive(Debug)]\nstruct Film {\n    title: &\'static str,\n    stars: f64,\n}',
      write: 'fn best(films: &[Film]) -> Option<&Film> {\n    let mut best: Option<&Film> = None;\n    for film in films {\n        match best {\n            Some(b) if b.stars >= film.stars => {}\n            _ => best = Some(film),\n        }\n    }\n    best\n}',
      main: 'let films = [Film { title: "Crab Wars", stars: 4.5 }, Film { title: "The Shell", stars: 4.8 }];\nif let Some(film) = best(&films) {\n    println!("{}", film.title);\n}',
      hint: 'Begin with `None`, and keep a reference to the best one so far.',
      shows: 'The Shell',
      tests: [['Without films, there is none', isTrue('best(&[]).is_none()')], ['The first of two equal ones', isTrue('best(&[Film { title: "a", stars: 3.5 }, Film { title: "b", stars: 3.5 }]).unwrap().title == "a"')]],
    }),
    fnTask('medium', 'More points', {
      prompt: 'Write `add_points(players: &mut Vec<Player>, name: &str, points: i32)`, which adds points to the player with this name. If there is no such player yet, a new one is added with these points.',
      above: '#[derive(Debug, PartialEq)]\nstruct Player {\n    name: String,\n    points: i32,\n}',
      write: 'fn add_points(players: &mut Vec<Player>, name: &str, points: i32) {\n    match players.iter_mut().find(|player| player.name == name) {\n        Some(player) => player.points += points,\n        None => players.push(Player { name: name.to_string(), points }),\n    }\n}',
      main: 'let mut players = Vec::new();\nadd_points(&mut players, "Ana", 5);\nadd_points(&mut players, "Ben", 3);\nadd_points(&mut players, "Ana", 2);\nfor p in &players {\n    println!("{} {}", p.name, p.points);\n}',
      hint: '`players.iter_mut().find(|player| player.name == name)` gives an `Option<&mut Player>`.',
      shows: 'Ana 7\nBen 3',
      tests: [after('let mut p = Vec::new()', 'add_points(&mut p, "x", -1)', 'p.len() == 1 && p[0].points == -1')],
    }),
    fnTask('medium', 'Remove the right one', {
      prompt: 'Write `remove(tasks: &mut Vec<Task>, id: u32) -> Option<Task>`, which takes the task with this number out of the list and gives it back.',
      above: '#[derive(Debug, PartialEq)]\nstruct Task {\n    id: u32,\n    text: String,\n}\n\nfn task(id: u32, text: &str) -> Task {\n    Task { id, text: text.to_string() }\n}',
      write: 'fn remove(tasks: &mut Vec<Task>, id: u32) -> Option<Task> {\n    let place = tasks.iter().position(|task| task.id == id)?;\n    Some(tasks.remove(place))\n}',
      main: 'let mut tasks = vec![task(1, "cook"), task(7, "sleep"), task(9, "code")];\nprintln!("{:?}", remove(&mut tasks, 7));\nprintln!("{:?} {}", remove(&mut tasks, 7), tasks.len());',
      hint: '`position` gives the place as an `Option`, and with a `?` you leave if there is none.',
      shows: 'Some(Task { id: 7, text: "sleep" })\nNone 2',
      tests: [after('let mut t = vec![task(3, "a"), task(4, "b")]', 'remove(&mut t, 3)', 't == [task(4, "b")]')],
    }),
    fnTask('hard', 'A library with numbers', {
      prompt: 'Write `Library` with `new() -> Self`, `add(&mut self, title: &str) -> u32`, which gives each book its own number, beginning with 1, `lend(&mut self, id: u32) -> bool` and `give_back(&mut self, id: u32) -> bool`. A book that is out can\'t be lent, and one that is there can\'t come back. `available(&self) -> Vec<&str>` gives the titles that are there, in their order.',
      write: 'struct Book {\n    id: u32,\n    title: String,\n    out: bool,\n}\n\nstruct Library {\n    books: Vec<Book>,\n}\n\nimpl Library {\n    fn new() -> Self {\n        Self { books: Vec::new() }\n    }\n\n    fn add(&mut self, title: &str) -> u32 {\n        let id = self.books.len() as u32 + 1;\n        self.books.push(Book { id, title: title.to_string(), out: false });\n        id\n    }\n\n    fn change(&mut self, id: u32, out: bool) -> bool {\n        match self.books.iter_mut().find(|book| book.id == id) {\n            Some(book) if book.out != out => {\n                book.out = out;\n                true\n            }\n            _ => false,\n        }\n    }\n\n    fn lend(&mut self, id: u32) -> bool {\n        self.change(id, true)\n    }\n\n    fn give_back(&mut self, id: u32) -> bool {\n        self.change(id, false)\n    }\n\n    fn available(&self) -> Vec<&str> {\n        let mut titles = Vec::new();\n        for book in &self.books {\n            if !book.out {\n                titles.push(book.title.as_str());\n            }\n        }\n        titles\n    }\n}',
      main: 'let mut library = Library::new();\nlet crab = library.add("Crab Wars");\nlibrary.add("The Shell");\nprintln!("{} {}", library.lend(crab), library.lend(crab));\nprintln!("{:?}", library.available());\nprintln!("{} {:?}", library.give_back(crab), library.available());',
      hint: '`lend` and `give_back` do nearly the same. A private helper `change(id, out)` saves you half of the work.',
      shows: 'true false\n["The Shell"]\ntrue ["Crab Wars", "The Shell"]',
      tests: [['Unknown numbers are refused', isTrue('{ let mut l = Library::new(); l.add("a") == 1 && l.add("b") == 2 && !l.lend(9) && !l.give_back(1) }')]],
    }),
    fnTask('hard', 'Average for each kind', {
      prompt: 'Write `averages(sales: &[Sale]) -> Vec<(String, f64)>`, which gives the average amount for each kind, sorted by the alphabet.',
      above: 'struct Sale {\n    kind: String,\n    amount: f64,\n}\n\nfn sale(kind: &str, amount: f64) -> Sale {\n    Sale { kind: kind.to_string(), amount }\n}',
      headers: ['std::collections::BTreeMap'],
      write: 'fn averages(sales: &[Sale]) -> Vec<(String, f64)> {\n    let mut groups: BTreeMap<String, (f64, i32)> = BTreeMap::new();\n    for sale in sales {\n        let group = groups.entry(sale.kind.clone()).or_default();\n        group.0 += sale.amount;\n        group.1 += 1;\n    }\n    let mut result = Vec::new();\n    for (kind, (sum, n)) in groups {\n        result.push((kind, sum / n as f64));\n    }\n    result\n}',
      main: 'let sales = [sale("tea", 3.0), sale("cake", 5.0), sale("tea", 4.0)];\nfor (kind, average) in averages(&sales) {\n    println!("{kind}: {average:.2}");\n}',
      hint: 'A `BTreeMap` from the kind to a pair of sum and number. `or_default()` begins with `(0.0, 0)`.',
      shows: 'cake: 5.00\ntea: 3.50',
      calls: [['averages(&[]).len()', 0], ['averages(&[sale("b", 1.0), sale("a", 2.5), sale("b", 2.0)])', 'vec![("a".to_string(), 2.5), ("b".to_string(), 1.5)]']],
    }),
    fnTask('expert', 'Who works with whom?', {
      prompt: 'Two lists belong together by a number. Write `report(people: &[Person], teams: &[Team]) -> Vec<String>`, which gives one line for each team, in the order of the teams: `Crabs: Ana, Mia`. The names are sorted. A team without anybody gives `Shells: nobody`. People whose team doesn\'t exist come at the end: `no team: Leo`, but only if there are any.',
      above: 'struct Person {\n    name: &\'static str,\n    team_id: u32,\n}\n\nstruct Team {\n    id: u32,\n    name: &\'static str,\n}',
      write: 'fn names_of(people: &[&Person]) -> String {\n    let mut names = Vec::new();\n    for person in people {\n        names.push(person.name);\n    }\n    names.sort();\n    names.join(", ")\n}\n\nfn report(people: &[Person], teams: &[Team]) -> Vec<String> {\n    let mut lines = Vec::new();\n    for team in teams {\n        let members: Vec<&Person> = people.iter().filter(|p| p.team_id == team.id).collect();\n        let names = if members.is_empty() { "nobody".to_string() } else { names_of(&members) };\n        lines.push(format!("{}: {names}", team.name));\n    }\n    let lost: Vec<&Person> = people.iter().filter(|p| !teams.iter().any(|t| t.id == p.team_id)).collect();\n    if !lost.is_empty() {\n        lines.push(format!("no team: {}", names_of(&lost)));\n    }\n    lines\n}',
      main: 'let people = [Person { name: "Mia", team_id: 1 }, Person { name: "Leo", team_id: 9 }, Person { name: "Ana", team_id: 1 }];\nlet teams = [Team { id: 1, name: "Crabs" }, Team { id: 2, name: "Shells" }];\nfor line in report(&people, &teams) {\n    println!("{line}");\n}',
      hint: 'For each team, collect the names of its people into a list, sort it, and `join(", ")`. For the rest: `!teams.iter().any(|t| t.id == p.team_id)`.',
      shows: 'Crabs: Ana, Mia\nShells: nobody\nno team: Leo',
      calls: [['report(&[], &[]).len()', 0], ['report(&[Person { name: "A", team_id: 1 }], &[Team { id: 1, name: "T" }])', 'vec!["T: A".to_string()]']],
    }),
    fnTask('expert', 'The cheapest basket', {
      prompt: 'Several shops sell the same things at different prices. Write `best_shop(offers: &[Offer], wanted: &[&str]) -> Option<(String, i32)>`, which finds the shop where **everything** you want can be bought, for the smallest sum. If two cost the same, take the first one by the alphabet. If no shop has everything, it is `None`. `wanted` isn\'t empty.',
      above: 'struct Offer {\n    shop: &\'static str,\n    item: &\'static str,\n    price: i32,\n}',
      headers: ['std::collections::{BTreeMap, HashMap}'],
      write: 'fn best_shop(offers: &[Offer], wanted: &[&str]) -> Option<(String, i32)> {\n    let mut shops: BTreeMap<&str, HashMap<&str, i32>> = BTreeMap::new();\n    for offer in offers {\n        shops.entry(offer.shop).or_default().insert(offer.item, offer.price);\n    }\n    let mut best: Option<(String, i32)> = None;\n    for (shop, prices) in shops {\n        let mut sum = 0;\n        let mut has_all = true;\n        for item in wanted {\n            match prices.get(item) {\n                Some(price) => sum += price,\n                None => has_all = false,\n            }\n        }\n        let cheaper = match &best {\n            Some((_, least)) => sum < *least,\n            None => true,\n        };\n        if has_all && cheaper {\n            best = Some((shop.to_string(), sum));\n        }\n    }\n    best\n}',
      main: 'let offers = [\n    Offer { shop: "Bay", item: "tea", price: 2 },\n    Offer { shop: "Bay", item: "milk", price: 3 },\n    Offer { shop: "Reef", item: "tea", price: 1 },\n    Offer { shop: "Cove", item: "milk", price: 1 },\n    Offer { shop: "Cove", item: "tea", price: 5 },\n];\nprintln!("{:?}", best_shop(&offers, &["tea", "milk"]));\nprintln!("{:?} {:?}", best_shop(&offers, &["tea"]), best_shop(&offers, &["soup"]));',
      hint: 'A map of maps: from the shop to its price list. With a `BTreeMap`, the shops come by the alphabet, so only a truly smaller sum may replace the best one.',
      shows: 'Some(("Bay", 5))\nSome(("Reef", 1)) None',
      calls: [['best_shop(&[], &["x"])', 'None'], ['best_shop(&[Offer { shop: "b", item: "x", price: 1 }, Offer { shop: "a", item: "x", price: 1 }], &["x"])', 'Some(("a".to_string(), 1))']],
    }),
  ],
  questions: [
    mc('What does `list.iter().find(|x| …)` give?', ['An Option with a reference to the first that fits', 'All that fit', 'The place of the first one', 'true or false'], 0, 'If none fits, it is `None`.', gives('Some(4)', 'println!("{:?}", [1, 4, 6].iter().find(|x| **x > 2));')),
    mc('And `list.iter().position(|x| …)`?', ['The place of the first that fits', 'The first that fits', 'How many fit', 'The last place'], 0, 'As an `Option<usize>`.', gives('Some(1)', 'println!("{:?}", [1, 4, 6].iter().position(|x| *x > 2));')),
    mc('What is `any` for an empty list?', ['false', 'true', 'None', 'An error'], 0, 'There is none that fits.', gives('false', 'let v: Vec<i32> = vec![];\nprintln!("{}", v.iter().any(|x| *x > 0));')),
    mc('And `all` for an empty list?', ['true', 'false', 'None', 'An error'], 0, 'There is none that breaks the rule.', gives('true', 'let v: Vec<i32> = vec![];\nprintln!("{}", v.iter().all(|x| *x > 0));')),
    mc('Why should each task have an `id`, instead of using its place in the list?', ['Places change when something is removed', 'Places are too large', 'Lists have no places', 'It is only prettier'], 0, 'What was at place 5 may be at place 4 a moment later.'),
    mc('You found a film and want to change it. What do you need?', ['iter_mut().find(…)', 'iter().find(…)', 'position only', 'clone()'], 0, 'It gives an `Option<&mut Film>`.'),
    mc('Why does `let name = pets[0].name;` fail for a `String`?', ['The name would move out of the list', 'Lists can\'t hold structs', 'name is private', 'pets is empty'], 0, 'Take a `&pets[0].name`, or a clone.', fnFails('E0507', 'struct P {\n    name: String,\n}', 'let pets = vec![P { name: String::new() }];\nlet name = pets[0].name;')),
    mc('What does a function that gives back `Option<&Film>` save?', ['A copy of the film', 'The search', 'The list', 'Nothing'], 0, 'The film stays in the list, and you may look at it.'),
    qShort('Which method asks whether **every** value fits? Write its name only.', 'all', 'And `any` asks whether there is at least one.'),
  ],
})
