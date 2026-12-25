// Traits and generics side quest (easy): The messenger. Lesson, Try-it snippets, challenges and quiz.
import { fnExample, fnProgram, fnTask, makeProject, mc, rust } from '../_builders.mjs'

export default makeProject('easy', {
  id: 'proj_notifier',
  title: 'The messenger',
  paragraphs: [
    'A program wants to tell people something. Some want an e-mail, others a text message, and somebody a shout across the yard. You build it so that a new way can be added at any time, without changing the rest.',
    'The heart is a small trait:',
    fnExample(rust`trait Channel {
    fn name(&self) -> String;
    fn format(&self, message: &str) -> String;
}

struct Shout;

impl Channel for Shout {
    fn name(&self) -> String {
        "shout".to_string()
    }

    fn format(&self, message: &str) -> String {
        format!("{}!!!", message.to_uppercase())
    }
}`, 'println!("{}: {}", Shout.name(), Shout.format("lunch is ready"));'),
    'With it, you write functions for one channel (`&impl Channel`), and at the end a list of mixed channels (`Vec<Box<dyn Channel>>`).',
  ],
  sandboxCode: fnProgram(rust`trait Channel {
    fn format(&self, message: &str) -> String;
}

struct Quiet;
struct Stars;

impl Channel for Quiet {
    fn format(&self, message: &str) -> String {
        message.to_lowercase()
    }
}

impl Channel for Stars {
    fn format(&self, message: &str) -> String {
        format!("*** {message} ***")
    }
}`, rust`let channels: Vec<Box<dyn Channel>> = vec![Box::new(Quiet), Box::new(Stars)];
for channel in &channels {
    println!("{}", channel.format("Hello Crab"));
}`),
  challenges: [
    fnTask('easy', 'The first channel', {
      prompt: 'Give `Email` the trait `Channel`: `To ana@crab.org: Hi`, with the address and the message.',
      above: 'trait Channel {\n    fn format(&self, message: &str) -> String;\n}\n\nstruct Email {\n    address: String,\n}',
      write: 'impl Channel for Email {\n    fn format(&self, message: &str) -> String {\n        format!("To {}: {message}", self.address)\n    }\n}',
      main: 'println!("{}", Email { address: "ana@crab.org".to_string() }.format("Hi"));',
      hint: '`impl Channel for Email { … }` with one method.',
      shows: 'To ana@crab.org: Hi',
      calls: [['Email { address: "x".to_string() }.format("")', '"To x: "']],
    }),
    fnTask('easy', 'Send it twice', {
      prompt: 'Write `twice(channel: &impl Channel, message: &str) -> String`, which formats the message with any channel, and gives it twice in two lines.',
      above: 'trait Channel {\n    fn format(&self, message: &str) -> String;\n}\n\nstruct Shout;\n\nstruct Arrow;\n\nimpl Channel for Shout {\n    fn format(&self, message: &str) -> String {\n        format!("{}!", message.to_uppercase())\n    }\n}\n\nimpl Channel for Arrow {\n    fn format(&self, message: &str) -> String {\n        format!("-> {message}")\n    }\n}',
      write: 'fn twice(channel: &impl Channel, message: &str) -> String {\n    let line = channel.format(message);\n    format!("{line}\\n{line}")\n}',
      main: 'println!("{}", twice(&Shout, "hi"));\nprintln!("{}", twice(&Arrow, "hi"));',
      hint: 'Format it once, and put the result into the text twice, with `\\n` in between.',
      shows: 'HI!\nHI!\n-> hi\n-> hi',
      calls: [['twice(&Arrow, "")', '"-> \\n-> "']],
    }),
    fnTask('medium', 'Cut to size', {
      prompt: 'A text message has a limit. Write the trait `Channel` with `limit(&self) -> Option<usize>`, by default `None`, and `format(&self, message: &str) -> String` as a default method: the message, or, if it has more characters than the limit, only the first ones and `…` behind them. `Letter` has no limit. `Sms` has one of 10.',
      write: 'trait Channel {\n    fn limit(&self) -> Option<usize> {\n        None\n    }\n\n    fn format(&self, message: &str) -> String {\n        match self.limit() {\n            Some(limit) if message.chars().count() > limit => {\n                let short: String = message.chars().take(limit).collect();\n                format!("{short}…")\n            }\n            _ => message.to_string(),\n        }\n    }\n}\n\nstruct Letter;\n\nstruct Sms;\n\nimpl Channel for Letter {}\n\nimpl Channel for Sms {\n    fn limit(&self) -> Option<usize> {\n        Some(10)\n    }\n}',
      main: 'let message = "The tide is coming in";\nprintln!("{}\\n{}\\n{}", Letter.format(message), Sms.format(message), Sms.format("Hi"));',
      hint: 'Both methods have a body in the trait. `impl Channel for Letter {}` is empty.',
      shows: 'The tide is coming in\nThe tide i…\nHi',
      calls: [['Sms.format("1234567890")', '"1234567890"'], ['Sms.format("éééééééééééé")', '"éééééééééé…"'], ['Letter.limit()', 'None']],
    }),
    fnTask('medium', 'To all at once', {
      prompt: 'Write `send_all(channels: &[Box<dyn Channel>], message: &str) -> Vec<String>`, which gives a line for each channel: `sms: hi`, with its `name()`.',
      above: 'trait Channel {\n    fn name(&self) -> String;\n\n    fn format(&self, message: &str) -> String {\n        message.to_string()\n    }\n}\n\nstruct Sms;\n\nstruct Shout;\n\nimpl Channel for Sms {\n    fn name(&self) -> String {\n        "sms".to_string()\n    }\n}\n\nimpl Channel for Shout {\n    fn name(&self) -> String {\n        "shout".to_string()\n    }\n\n    fn format(&self, message: &str) -> String {\n        message.to_uppercase()\n    }\n}',
      write: 'fn send_all(channels: &[Box<dyn Channel>], message: &str) -> Vec<String> {\n    let mut lines = Vec::new();\n    for channel in channels {\n        lines.push(format!("{}: {}", channel.name(), channel.format(message)));\n    }\n    lines\n}',
      main: 'println!("{:?}", send_all(&[Box::new(Sms), Box::new(Shout)], "hi"));',
      hint: 'A loop over the boxes. The trait has all you need.',
      shows: '["sms: hi", "shout: HI"]',
      calls: [['send_all(&[], "x").len()', 0], ['send_all(&[Box::new(Shout)], "a b")', 'vec!["shout: A B".to_string()]']],
    }),
    fnTask('hard', 'Some may fail', {
      prompt: 'Sending can go wrong. The trait now has `send(&mut self, message: &str) -> Result<(), String>`. Write `Sms { credit: u32 }`, where each message costs 1, and without credit the reason is `no credit`, and `Broken`, which always says `out of order`. Then `broadcast(channels: &mut [Box<dyn Channel>], message: &str) -> (usize, Vec<String>)`: how many worked, and all the reasons.',
      above: 'trait Channel {\n    fn send(&mut self, message: &str) -> Result<(), String>;\n}',
      write: 'struct Sms {\n    credit: u32,\n}\n\nstruct Broken;\n\nimpl Channel for Sms {\n    fn send(&mut self, _message: &str) -> Result<(), String> {\n        self.credit = self.credit.checked_sub(1).ok_or("no credit")?;\n        Ok(())\n    }\n}\n\nimpl Channel for Broken {\n    fn send(&mut self, _message: &str) -> Result<(), String> {\n        Err("out of order".to_string())\n    }\n}\n\nfn broadcast(channels: &mut [Box<dyn Channel>], message: &str) -> (usize, Vec<String>) {\n    let mut sent = 0;\n    let mut problems = Vec::new();\n    for channel in channels.iter_mut() {\n        match channel.send(message) {\n            Ok(()) => sent += 1,\n            Err(reason) => problems.push(reason),\n        }\n    }\n    (sent, problems)\n}',
      main: 'let mut channels: Vec<Box<dyn Channel>> = vec![Box::new(Sms { credit: 1 }), Box::new(Broken), Box::new(Sms { credit: 5 })];\nprintln!("{:?}", broadcast(&mut channels, "one"));\nprintln!("{:?}", broadcast(&mut channels, "two"));',
      hint: '`iter_mut()`, because `send` needs a `&mut self`. One that fails must not stop the others.',
      shows: '(2, ["out of order"])\n(1, ["no credit", "out of order"])',
      calls: [['broadcast(&mut [], "x")', '(0, vec![])'], ['broadcast(&mut [Box::new(Sms { credit: 0 })], "x")', '(0, vec!["no credit".to_string()])']],
    }),
    fnTask('expert', 'The whole messenger', {
      prompt: 'Each line of the input is a command. `add mail ana` adds a mail channel, `add sms ben 1` a text message channel with a credit, and `send Hello you` sends to all, in the order in which they were added. Mail shows `mail to ana: Hello you`. Sms shows `sms to ben: Hell…`: at most 4 characters, and `…` if there were more. Without credit, it shows `ben has no credit`. For everything else, show `What does "…" mean?` with the line. If there are no channels, `send` shows `Nobody is listening`.',
      headers: ['std::io'],
      write: 'trait Channel {\n    fn send(&mut self, message: &str) -> String;\n}\n\nstruct Mail {\n    name: String,\n}\n\nstruct Sms {\n    name: String,\n    credit: u32,\n}\n\nimpl Channel for Mail {\n    fn send(&mut self, message: &str) -> String {\n        format!("mail to {}: {message}", self.name)\n    }\n}\n\nimpl Channel for Sms {\n    fn send(&mut self, message: &str) -> String {\n        if self.credit == 0 {\n            return format!("{} has no credit", self.name);\n        }\n        self.credit -= 1;\n        let mut short: String = message.chars().take(4).collect();\n        if short.len() < message.len() {\n            short.push(\'…\');\n        }\n        format!("sms to {}: {short}", self.name)\n    }\n}\n\nfn channel(words: &[&str]) -> Option<Box<dyn Channel>> {\n    match words {\n        ["mail", name] => Some(Box::new(Mail { name: name.to_string() })),\n        ["sms", name, credit] => Some(Box::new(Sms { name: name.to_string(), credit: credit.parse().ok()? })),\n        _ => None,\n    }\n}\n\nfn run(line: &str, channels: &mut Vec<Box<dyn Channel>>) -> Option<String> {\n    let (command, rest) = line.split_once(\' \')?;\n    match command {\n        "add" => {\n            let words: Vec<&str> = rest.split_whitespace().collect();\n            channels.push(channel(&words)?);\n            Some(String::new())\n        }\n        "send" if channels.is_empty() => Some("Nobody is listening\\n".to_string()),\n        "send" => Some(channels.iter_mut().map(|c| c.send(rest) + "\\n").collect()),\n        _ => None,\n    }\n}',
      main: 'let mut channels = Vec::new();\nfor line in io::stdin().lines() {\n    let line = line.unwrap();\n    match run(&line, &mut channels) {\n        Some(text) => print!("{text}"),\n        None => println!("What does {line:?} mean?"),\n    }\n}',
      hint: '`main` calls `run(line: &str, channels: &mut Vec<Box<dyn Channel>>) -> Option<String>`: `None` if the line isn\'t understood, and otherwise the text to show, with a `\\n` after each line.',
      input: 'send x\nadd mail ana\nadd sms ben 1\nsend Hello you\nsend Hi\n',
      shows: 'Nobody is listening\nmail to ana: Hello you\nsms to ben: Hell…\nmail to ana: Hi\nben has no credit',
      again: [{ input: 'add pigeon leo\nadd sms mia x\nadd sms mia 9\nsend Four\ndance\n', shows: 'What does "add pigeon leo" mean?\nWhat does "add sms mia x" mean?\nsms to mia: Four\nWhat does "dance" mean?' }],
    }),
  ],
  questions: [
    mc('Tomorrow, a new channel is added. What must be changed in `send_all`?', ['Nothing', 'A new arm in a match', 'The type of the list', 'Everything'], 0, 'It only knows the trait.'),
    mc('Why does the list hold boxes?', ['The channels are of different types', 'Boxes are faster', 'It looks tidier', 'Because of the texts'], 0, 'A `Vec` needs one common type: `Box<dyn Channel>`.'),
    mc('What does `impl Channel for Letter {}` mean?', ['Letter takes all default methods as they are', 'Letter has no methods', 'It is an error', 'Letter is empty'], 0, 'That works if every method has a default.'),
    mc('One channel fails. What should happen to the others?', ['They should still get the message', 'They should stop, too', 'The program should panic', 'The message should be deleted'], 0, 'Collect the reasons, and go on.'),
    mc('Why does `send` need a `&mut self` for the text message?', ['The credit gets less', 'The message is changed', 'Because of the Result', 'It doesn\'t'], 0, 'Then all channels have it, because it is in the trait.'),
    mc('A function takes `&impl Channel`. What may you pass?', ['A reference to one value of any type with this trait', 'Only a list', 'Only a Box', 'Any text'], 0, 'One type at a time, and Rust knows it when compiling.'),
  ],
})
