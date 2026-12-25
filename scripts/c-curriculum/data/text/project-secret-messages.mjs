// Text side quest (medium): Secret messages. Lesson, Try-it snippets, challenges and quiz.
import { c, changes, fnGives, fnProgram, fnTask, gives, makeProject, mc, snippet } from '../_builders.mjs'

const HEADERS = ['ctype.h', 'string.h']
const shift = c`char shift_letter(char ch, int by) {
    if (isupper(ch)) {
        return 'A' + (ch - 'A' + by) % 26;
    }
    if (islower(ch)) {
        return 'a' + (ch - 'a' + by) % 26;
    }
    return ch;
}`
const encrypt = c`void encrypt(char text[], int by) {
    for (int i = 0; text[i] != '\0'; i++) {
        text[i] = shift_letter(text[i], by);
    }
}`
const decrypt = c`void decrypt(char text[], int by) {
    encrypt(text, 26 - by);
}`

export default makeProject('medium', {
  id: 'proj_secret_messages',
  title: 'Secret messages',
  paragraphs: [
    'More than 2000 years ago, Julius Caesar sent secret letters. He replaced each letter by the one three places further on in the alphabet: A became D, B became E, and so on.',
    '```text\nMeet me at noon!\nPhhw ph dw qrrq!\n```',
    'After Z, the alphabet starts again at A, so X becomes A. Capitals stay capitals, and spaces and signs stay as they are.',
    'How far each letter moves is the **key**. It is a number from 1 to 25. To read the message, you need the same key and move every letter back.',
    'It is a nice code to learn with, but not a safe one. There are only 25 keys, so a computer can try them all in no time. In the last challenges, yours will.',
  ],
  sandboxCode: fnProgram(`${shift}\n\n${encrypt}`, c`char message[] = "Meet me at noon!";
encrypt(message, 3);
printf("%s\n", message);`, HEADERS),
  sandboxSnippets: [
    snippet('Round and round', fnProgram('// After 25 comes 0 again', c`for (int place = 22; place < 26; place++) {
    printf("%c -> %c\n", 'A' + place, 'A' + (place + 3) % 26);
}`)),
    snippet('Key 13, twice', fnProgram(`${shift}\n\n${encrypt}`, c`char message[] = "Meet me at noon!";
encrypt(message, 13);
printf("%s\n", message);
encrypt(message, 13);
printf("%s\n", message);`, HEADERS)),
  ],
  challenges: [
    fnTask('easy', 'The place in the alphabet', {
      prompt: 'Write a function `place_of` that takes a letter, big or small, and returns its place in the alphabet, from 0 for A to 25 for Z. For anything else it returns -1.',
      headers: HEADERS,
      write: c`int place_of(char ch) {
    if (!isalpha(ch)) {
        return -1;
    }
    return tolower(ch) - 'a';
}`,
      main: c`printf("%d %d\n", place_of('A'), place_of('d'));`,
      hint: 'Make it a small letter and take `\'a\'` off.',
      shows: '0 3',
      calls: [["place_of('Z')", 25], ["place_of('z')", 25], ["place_of('!')", -1], ["place_of(' ')", -1]],
    }),
    fnTask('easy', 'One small letter', {
      prompt: 'Write a function `shift_small` that takes a small letter and a key, and returns the letter that many places further on. After z comes a again.',
      headers: HEADERS,
      write: c`char shift_small(char ch, int by) {
    return 'a' + (ch - 'a' + by) % 26;
}`,
      main: c`printf("%c %c\n", shift_small('a', 3), shift_small('y', 3));`,
      hint: 'The new place is `(ch - \'a\' + by) % 26`. Add `\'a\'` to get the letter.',
      shows: 'd b',
      calls: [["shift_small('z', 1)", "'a'"], ["shift_small('m', 0)", "'m'"], ["shift_small('b', 25)", "'a'"]],
    }),
    fnTask('medium', 'Any character', {
      prompt: 'Write a function `shift_letter` that does the same for capitals and small letters. Any other character stays the same.',
      headers: HEADERS,
      write: shift,
      main: c`printf("%c%c%c%c\n", shift_letter('X', 3), shift_letter('b', 3), shift_letter('!', 3), shift_letter('Z', 25));`,
      hint: 'Use `isupper` and `islower`. For capitals, calculate from `\'A\'`.',
      shows: 'Ae!Y',
      calls: [["shift_letter('A', 1)", "'B'"], ["shift_letter('z', 1)", "'a'"], ["shift_letter(' ', 5)", "' '"], ["shift_letter('7', 5)", "'7'"]],
    }),
    fnTask('medium', 'The whole message', {
      prompt: 'Write two functions that change a text: `encrypt` moves every letter `by` places on, and `decrypt` moves them back.',
      headers: HEADERS,
      above: shift,
      write: `${encrypt}\n\n${decrypt}`,
      main: c`char message[] = "Meet me at noon!";
encrypt(message, 3);
printf("%s\n", message);
decrypt(message, 3);
printf("%s\n", message);`,
      hint: 'Moving 3 back is the same as moving 26 - 3 on. So `decrypt` can use `encrypt`.',
      shows: 'Phhw ph dw qrrq!\nMeet me at noon!',
      tests: [changes('xyz', 'encrypt(t, 5)', 'cde'), changes('Cde', 'decrypt(t, 5)', 'Xyz')],
    }),
    fnTask('hard', 'All the keys', {
      prompt: 'You have found a message without the key. Show all 25 possible texts, each with its key in 2 places, like ` 1: Gdkkn` for the first one. The input is `Hello`; read a whole line.',
      starter: fnProgram([shift, encrypt, decrypt].join('\n\n'), c`char message[200] = "";
char attempt[200] = "";
fgets(message, 200, stdin);
message[strcspn(message, "\n")] = '\0';
// Try all the keys`, HEADERS),
      answer: fnProgram([shift, encrypt, decrypt].join('\n\n'), c`char message[200] = "";
char attempt[200] = "";
fgets(message, 200, stdin);
message[strcspn(message, "\n")] = '\0';
for (int key = 1; key <= 25; key++) {
    strcpy(attempt, message);
    decrypt(attempt, key);
    printf("%2d: %s\n", key, attempt);
}`, HEADERS),
      hint: '`decrypt` changes the text. So for each key, first copy the message to `attempt`, and work with that.',
      input: 'Hello\n',
      shows: Array.from({ length: 25 }, (_, i) => `${String(i + 1).padStart(2)}: ${caesar('Hello', i + 1)}`).join('\n'),
      again: { input: 'Ab, z!\n', shows: Array.from({ length: 25 }, (_, i) => `${String(i + 1).padStart(2)}: ${caesar('Ab, z!', i + 1)}`).join('\n') },
    }),
    fnTask('expert', 'Break the code', {
      prompt: 'Can the computer find the key by itself? In long English texts, `e` is the most common letter. Write a function `guess_key` that finds the most common letter of a text (big and small count together), and returns the key that turns `e` into it. If the text has no letters, return 0. When two come equally often, take the first in the alphabet.',
      headers: HEADERS,
      above: `${shift}\n\n${encrypt}\n\n${decrypt}`,
      write: c`int guess_key(const char text[]) {
    int counts[26] = {0};
    for (int i = 0; text[i] != '\0'; i++) {
        if (isalpha(text[i])) {
            counts[tolower(text[i]) - 'a']++;
        }
    }
    int best = 0;
    for (int i = 1; i < 26; i++) {
        if (counts[i] > counts[best]) {
            best = i;
        }
    }
    if (counts[best] == 0) {
        return 0;
    }
    return (best - 4 + 26) % 26;
}`,
      main: c`char message[] = "Aol zljyla tlzzhnl pz olyl: tlla tl ilopuk aol ayll.";
int key = guess_key(message);
decrypt(message, key);
printf("%d %s\n", key, message);`,
      hint: 'Count the letters in an array of 26 places. `e` has place 4, so the key is the place of the most common letter minus 4. That can be negative: add 26, and take `% 26`.',
      shows: '7 The secret message is here: meet me behind the tree.',
      calls: [['guess_key("eee")', 0], ['guess_key("FFf a")', 1], ['guess_key("aaa")', 22], ['guess_key("123")', 0]],
    }),
  ],
  questions: [
    mc('The key is 3. What does the letter Y become?', ['B', 'A', 'V', 'Z'], 0,
      'Y, Z, A, B: after Z it starts again.', gives('B', c`printf("%c\n", 'A' + ('Y' - 'A' + 3) % 26);`)),
    mc('What is the `% 26` good for?', ['After Z it goes on with A', 'It leaves out the spaces', 'It makes capitals', 'It counts the letters'], 0,
      'Place 26 becomes place 0.'),
    mc('A message was made with the key 5. Which key, moved on once more, brings it back?', ['21', '5', '26', '-1'], 0,
      '5 + 21 is 26, one whole round.', fnGives('Hi', `${shift}\n\n${encrypt}`, c`char m[] = "Hi";
encrypt(m, 5);
encrypt(m, 21);
printf("%s\n", m);`, HEADERS)),
    mc('Why does the program copy the message before trying a key?', ['decrypt changes the text', 'The message is const', 'Copies are faster', 'It needs an end mark'], 0,
      'Otherwise the next key would be used on an already changed text.'),
    mc('Why isn\'t this code safe?', ['There are only 25 keys to try', 'It is too old', 'It only works in Latin', 'Spaces are missing'], 0,
      'Modern codes have more keys than there are atoms in a glass of water, and many more.'),
    mc('What happens when you use the key 13 twice?', ['You get the message back', 'Every letter moves 26 places too far', 'All letters become A', 'An error'], 0,
      '13 + 13 is 26.', fnGives('Hello', `${shift}\n\n${encrypt}`, c`char m[] = "Hello";
encrypt(m, 13);
encrypt(m, 13);
printf("%s\n", m);`, HEADERS)),
  ],
})

/** The expected output: every letter `by` places back. */
function caesar(text, by) {
  return text.replace(/[a-z]/gi, (letter) => {
    const first = letter < 'a' ? 65 : 97
    return String.fromCharCode(first + ((letter.charCodeAt(0) - first + 26 - by) % 26))
  })
}
