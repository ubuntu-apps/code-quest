// Handling errors side quest (medium): The settings file. Lesson, Try-it snippets, challenges and quiz.
import { after, fnExample, fnProgram, fnTask, gives, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('medium', {
  id: 'proj_settings',
  title: 'The settings file',
  paragraphs: [
    'Nearly every program has a file with settings. People change them by hand, so typing mistakes are normal. Your reader should be strict, but helpful:',
    '```text\n# the window\nwidth = 800\nheight = 600\ntitle = Crab Wars\nsound = on\n```',
    'Rules: a line is `name = value`. Lines with a `#` at the beginning are comments. Empty lines don\'t matter. If something is missing, a default is taken.',
    'For the errors, you use an enum of your own with a `Display`:',
    fnExample(rust`use std::fmt;

#[derive(Debug)]
enum SettingError {
    UnknownName(String),
}

impl fmt::Display for SettingError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            SettingError::UnknownName(name) => write!(f, "unknown setting {name}"),
        }
    }
}`, 'println!("{}", SettingError::UnknownName("widht".to_string()));'),
    'At the end, your reader even says what was probably meant: `unknown setting widht, did you mean width?`.',
  ],
  sandboxCode: fnProgram(rust`#[derive(Debug)]
struct Settings {
    width: u32,
    title: String,
}

impl Default for Settings {
    fn default() -> Self {
        Self { width: 640, title: String::from("Untitled") }
    }
}`, rust`let mut s = Settings::default();
s.width = 800;
println!("{s:?}");`),
  sandboxSnippets: [
    snippet('Name and value', program(rust`for line in ["width = 800", "title = a = b", "# note"] {
    if line.starts_with('#') {
        continue;
    }
    if let Some((name, value)) = line.split_once('=') {
        println!("{:?} {:?}", name.trim(), value.trim());
    }
}`)),
  ],
  challenges: [
    fnTask('easy', 'On or off?', {
      prompt: 'Write `switch(value: &str) -> Result<bool, String>`: `on` and `yes` are `true`, `off` and `no` are `false`. Otherwise: `loud is not on or off`.',
      write: 'fn switch(value: &str) -> Result<bool, String> {\n    match value {\n        "on" | "yes" => Ok(true),\n        "off" | "no" => Ok(false),\n        _ => Err(format!("{value} is not on or off")),\n    }\n}',
      main: 'println!("{:?} {:?} {:?}", switch("on"), switch("no"), switch("loud"));',
      hint: 'Three arms, two of them with `|`.',
      shows: 'Ok(true) Ok(false) Err("loud is not on or off")',
      calls: [['switch("yes")', 'Ok(true)'], ['switch("off")', 'Ok(false)'], ['switch("")', 'Err(" is not on or off".to_string())']],
    }),
    fnTask('easy', 'What is in this line?', {
      prompt: 'Write `read_line(line: &str) -> Result<Option<(&str, &str)>, String>`. For an empty line or a comment, it is `Ok(None)`. Otherwise name and value without spaces around, cut at the first `=`. Without a `=`: `no = in …`, with the line.',
      write: "fn read_line(line: &str) -> Result<Option<(&str, &str)>, String> {\n    let line = line.trim();\n    if line.is_empty() || line.starts_with('#') {\n        return Ok(None);\n    }\n    let (name, value) = line.split_once('=').ok_or(format!(\"no = in {line}\"))?;\n    Ok(Some((name.trim(), value.trim())))\n}",
      main: 'for line in ["width = 800", "# hi", "", "width 800"] {\n    println!("{:?}", read_line(line));\n}',
      hint: 'Three possibilities: `Ok(None)`, `Ok(Some((name, value)))` and `Err(reason)`.',
      shows: 'Ok(Some(("width", "800")))\nOk(None)\nOk(None)\nErr("no = in width 800")',
      calls: [['read_line("a=b=c")', 'Ok(Some(("a", "b=c")))'], ['read_line("  # x = y")', 'Ok(None)']],
    }),
    fnTask('medium', 'An error that speaks', {
      prompt: 'Give `SettingError` a `Display`: `line 3: unknown setting widht`, and `line 5: width should be a number, not wide`.',
      headers: ['std::fmt'],
      above: '#[derive(Debug, PartialEq)]\nenum SettingError {\n    Unknown { line: usize, name: String },\n    BadValue { line: usize, name: String, wanted: &\'static str, found: String },\n}',
      write: 'impl fmt::Display for SettingError {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {\n        match self {\n            SettingError::Unknown { line, name } => write!(f, "line {line}: unknown setting {name}"),\n            SettingError::BadValue { line, name, wanted, found } => {\n                write!(f, "line {line}: {name} should be {wanted}, not {found}")\n            }\n        }\n    }\n}',
      main: 'println!("{}", SettingError::Unknown { line: 3, name: "widht".to_string() });\nprintln!("{}", SettingError::BadValue { line: 5, name: "width".to_string(), wanted: "a number", found: "wide".to_string() });',
      hint: 'A `match self` with two arms. Unpack all fields in the pattern.',
      shows: 'line 3: unknown setting widht\nline 5: width should be a number, not wide',
      calls: [['SettingError::Unknown { line: 1, name: "x".to_string() }.to_string()', '"line 1: unknown setting x"']],
    }),
    fnTask('medium', 'With defaults', {
      prompt: 'Write `Settings` with `width: u32`, `title: String` and `sound: bool`, and a `Default`: 640, `Untitled` and `true`. Then `set(&mut self, name: &str, value: &str) -> Result<(), String>`, which changes one of them. The reasons: `width should be a number`, `sound should be on or off`, `unknown setting x`.',
      write: '#[derive(Debug, PartialEq)]\nstruct Settings {\n    width: u32,\n    title: String,\n    sound: bool,\n}\n\nimpl Default for Settings {\n    fn default() -> Self {\n        Self { width: 640, title: "Untitled".to_string(), sound: true }\n    }\n}\n\nimpl Settings {\n    fn set(&mut self, name: &str, value: &str) -> Result<(), String> {\n        match name {\n            "width" => self.width = value.parse().map_err(|_| "width should be a number")?,\n            "title" => self.title = value.to_string(),\n            "sound" => {\n                self.sound = match value {\n                    "on" => true,\n                    "off" => false,\n                    _ => return Err("sound should be on or off".to_string()),\n                }\n            }\n            _ => return Err(format!("unknown setting {name}")),\n        }\n        Ok(())\n    }\n}',
      main: 'let mut s = Settings::default();\nprintln!("{:?} {:?}", s.set("width", "800"), s.set("sound", "off"));\nprintln!("{:?} {:?} {:?}", s.set("width", "wide"), s.set("sound", "loud"), s.set("x", "1"));\nprintln!("{s:?}");',
      hint: 'A `match` on the name. In each arm, turn the value into the right type, or leave with a reason.',
      shows: 'Ok(()) Ok(())\nErr("width should be a number") Err("sound should be on or off") Err("unknown setting x")\nSettings { width: 800, title: "Untitled", sound: false }',
      tests: [after('let mut s = Settings::default()', 's.set("title", "Crab").unwrap()', 's.title == "Crab" && s.width == 640 && s.sound')],
    }),
    fnTask('hard', 'Did you mean …?', {
      prompt: 'Write `suggest(typed: &str, names: &[&str]) -> Option<String>`, which finds the name that was probably meant: the first one that differs in exactly one step. A step is: one letter is wrong, one is missing, one is too many, or two neighbours are swapped.',
      write: 'fn near(a: &[char], b: &[char]) -> bool {\n    let same = a.iter().zip(b).take_while(|(x, y)| x == y).count();\n    let (a, b) = (&a[same..], &b[same..]);\n    match (a, b) {\n        ([], []) => false,\n        ([_, x @ ..], y) if x == y => true,\n        (x, [_, y @ ..]) if x == y => true,\n        ([_, x @ ..], [_, y @ ..]) if x == y => true,\n        ([a1, a2, x @ ..], [b1, b2, y @ ..]) => a1 == b2 && a2 == b1 && x == y,\n        _ => false,\n    }\n}\n\nfn suggest(typed: &str, names: &[&str]) -> Option<String> {\n    let typed: Vec<char> = typed.chars().collect();\n    for name in names {\n        let letters: Vec<char> = name.chars().collect();\n        if near(&typed, &letters) {\n            return Some(name.to_string());\n        }\n    }\n    None\n}',
      main: 'let names = ["width", "height", "title", "sound"];\nfor typed in ["widht", "heigt", "tittle", "bound", "colour"] {\n    println!("{:?}", suggest(typed, &names));\n}',
      hint: 'Collect both words as `Vec<char>`, and skip everything that is the same at the beginning. Now the difference is at the front. Compare the rests: without the first letter of one, of the other, of both, or with the first two swapped.',
      shows: 'Some("width")\nSome("height")\nSome("title")\nSome("sound")\nNone',
      calls: [['suggest("width", &["width"])', 'None'], ['suggest("a", &["b"])', 'Some("b".to_string())'], ['suggest("", &["x"])', 'Some("x".to_string())'], ['suggest("abcd", &["bacx"])', 'None']],
    }),
    fnTask('expert', 'The whole reader', {
      prompt: 'Read a settings file from the input. The settings are `width` (number, default 640), `height` (number, 480) and `title` (text, `Untitled`). Lines with `#` and empty ones are skipped. Show **all** problems, each with its line, in order: `Line 2: no = in this line`, `Line 3: unknown setting depth`, `Line 4: width should be a number, not wide`, `Line 5: width is there twice` (only if an earlier one was good). If there were any, show `2 problems` at the end, and otherwise `Crab Wars: 800 x 600`.',
      headers: ['std::collections::HashMap', 'std::io'],
      write: "fn check(line: &str, found: &HashMap<String, String>) -> Result<(String, String), String> {\n    let (name, value) = line.split_once('=').ok_or(\"no = in this line\")?;\n    let (name, value) = (name.trim(), value.trim());\n    match name {\n        \"title\" => {}\n        \"width\" | \"height\" => {\n            value.parse::<u32>().map_err(|_| format!(\"{name} should be a number, not {value}\"))?;\n        }\n        _ => return Err(format!(\"unknown setting {name}\")),\n    }\n    if found.contains_key(name) {\n        return Err(format!(\"{name} is there twice\"));\n    }\n    Ok((name.to_string(), value.to_string()))\n}\n\nfn read(text: &str) -> (HashMap<String, String>, Vec<String>) {\n    let mut found = HashMap::new();\n    let mut problems = Vec::new();\n    for (i, line) in text.lines().enumerate() {\n        let line = line.trim();\n        if line.is_empty() || line.starts_with('#') {\n            continue;\n        }\n        match check(line, &found) {\n            Ok((name, value)) => {\n                found.insert(name, value);\n            }\n            Err(reason) => problems.push(format!(\"Line {}: {reason}\", i + 1)),\n        }\n    }\n    (found, problems)\n}\n\nfn summary(found: &HashMap<String, String>) -> String {\n    let get = |name: &str, default: &str| found.get(name).cloned().unwrap_or(default.to_string());\n    format!(\"{}: {} x {}\", get(\"title\", \"Untitled\"), get(\"width\", \"640\"), get(\"height\", \"480\"))\n}",
      main: 'let text = io::read_to_string(io::stdin()).unwrap();\nlet (found, problems) = read(&text);\nif problems.is_empty() {\n    println!("{}", summary(&found));\n} else {\n    println!("{}\\n{} problems", problems.join("\\n"), problems.len());\n}',
      hint: '`main` calls `read(&text)`, which gives a pair: what was found, of any type you like, and a `Vec<String>` with the problems. Then `summary(&found) -> String`.',
      input: '# the window\nwidth = 800\nheight = 600\n\ntitle = Crab Wars\n',
      shows: 'Crab Wars: 800 x 600',
      again: [{ input: 'width = 8\nwidth 9\ndepth = 3\nheight = tall\nwidth = 7\n', shows: 'Line 2: no = in this line\nLine 3: unknown setting depth\nLine 4: height should be a number, not tall\nLine 5: width is there twice\n4 problems' }, { input: 'height = 10\n', shows: 'Untitled: 640 x 10' }],
    }),
  ],
  questions: [
    mc('Why does the reader report all problems, and not only the first?', ['So that they can be corrected in one go', 'It is easier to write', 'Rust demands it', 'It looks more important'], 0, 'Correct one, start again, next one … nobody likes that.'),
    mc('A setting is missing in the file. What is the best way?', ['Take a sensible default', 'Panic', 'Take 0 for everything', 'Ask until it is there'], 0, 'So a short file is enough.'),
    mc('A name is written wrongly, such as `widht`. Why shouldn\'t it be ignored?', ['The person would wonder why the setting has no effect', 'It takes memory', 'It would panic later', 'It should be ignored'], 0, 'A message, best with a suggestion, saves an hour of searching.'),
    mc('What does `"a = b = c".split_once(\'=\')` give?', ['Some(("a ", " b = c"))', 'Some(("a = b ", " c"))', 'None', 'Three parts'], 0, 'It cuts only at the first one.', gives('Some(("a ", " b = c"))', 'println!("{:?}", "a = b = c".split_once(\'=\'));')),
    mc('Which trait gives your type a method `default()`?', ['Default', 'Display', 'From', 'Clone'], 0, 'You can write it yourself, or use a `derive`, if the empty values are fine.'),
    mc('What does `Ok(None)` mean in `read_line`?', ['The line is fine, but there is nothing in it', 'The line is broken', 'The file has ended', 'It is a mistake in the program'], 0, 'An empty line isn\'t a problem.'),
  ],
})
