// Text side quest (easy): Facts about a text. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, gives, makeProject, mc, snippet } from '../_builders.mjs'

const HEADERS = ['ctype.h', 'stdbool.h', 'string.h']
const letters = c`int count_letters(const char text[]) {
    int count = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (isalpha(text[i])) {
            count++;
        }
    }
    return count;
}`
const words = c`int count_words(const char text[]) {
    int count = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (!isspace(text[i]) && (i == 0 || isspace(text[i - 1]))) {
            count++;
        }
    }
    return count;
}`
const sentences = c`int count_sentences(const char text[]) {
    int count = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        bool end = text[i] == '.' || text[i] == '!' || text[i] == '?';
        bool more = text[i + 1] == '.' || text[i + 1] == '!' || text[i + 1] == '?';
        if (end && !more) {
            count++;
        }
    }
    return count;
}`
const longest = c`int longest_word(const char text[]) {
    int longest = 0, length = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (isalpha(text[i])) {
            length++;
            if (length > longest) {
                longest = length;
            }
        } else {
            length = 0;
        }
    }
    return longest;
}`

export default makeProject('easy', {
  id: 'proj_text_facts',
  title: 'Facts about a text',
  paragraphs: [
    'Many writing programs show how long a text is and how hard it is to read. Yours will too:',
    '```text\nLetters: 37\nWords: 12\nSentences: 3\nLongest word: 5\nLetters per word: 3.1\n```',
    'You write one small function for each fact. All of them take a text, go through it once, and return a number.',
    'A **word** begins at a character that isn\'t a space, when there is a space before it or when it is the first one. A **sentence** ends with `.`, `!` or `?`. Several of them in a row, as in `What?!`, count as one end.',
    'At the end, `main` reads the text from the input and shows all the facts.',
  ],
  sandboxCode: fnProgram(letters, c`char text[] = "Hello there! How are you?";
printf("Length: %d\n", (int)strlen(text));
printf("Letters: %d\n", count_letters(text));`, HEADERS),
  sandboxSnippets: [
    snippet('Where words begin', fnProgram('// Shows the first letter of each word', c`char text[] = "The end is near.";
for (int i = 0; text[i] != '\0'; i++) {
    if (!isspace(text[i]) && (i == 0 || isspace(text[i - 1]))) {
        printf("%d: %c\n", i, text[i]);
    }
}`, HEADERS)),
    snippet('The next character', fnProgram('// The end mark is the neighbour of the last character', c`char text[] = "Wow!!";
for (int i = 0; text[i] != '\0'; i++) {
    printf("%c is followed by code %d\n", text[i], text[i + 1]);
}`)),
  ],
  challenges: [
    fnTask('easy', 'Letters', {
      prompt: 'Write a function `count_letters` that returns how many letters are in a text. Spaces, digits and signs don\'t count.',
      headers: HEADERS,
      write: letters,
      main: c`printf("%d\n", count_letters("Hello there!"));`,
      hint: 'Use `isalpha` in a loop.',
      shows: '10',
      calls: [['count_letters("a1 b2")', 2], ['count_letters("")', 0], ['count_letters("...")', 0]],
    }),
    fnTask('easy', 'Words', {
      prompt: 'Write a function `count_words` that returns how many words are in a text.',
      headers: HEADERS,
      write: words,
      main: c`printf("%d\n", count_words("It was a dark night."));`,
      hint: 'Count the places where a word begins: no space here, and a space before it (or `i == 0`).',
      shows: '5',
      calls: [['count_words("  two  words ")', 2], ['count_words("")', 0], ['count_words("One")', 1]],
    }),
    fnTask('medium', 'Sentences', {
      prompt: 'Write a function `count_sentences`. A sentence ends with `.`, `!` or `?`, and several of these in a row count as one.',
      headers: HEADERS,
      write: sentences,
      main: c`printf("%d\n", count_sentences("Really?! Yes. Good..."));`,
      hint: 'Count such a sign only when the next character isn\'t one too. The next character always exists: at the end it is the end mark.',
      shows: '3',
      calls: [['count_sentences("No end")', 0], ['count_sentences("A. B! C?")', 3], ['count_sentences("Hm...")', 1], ['count_sentences("")', 0]],
    }),
    fnTask('medium', 'The longest word', {
      prompt: 'Write a function `longest_word` that returns how many letters the longest word has. Only letters count, so `end.` has 3.',
      headers: HEADERS,
      write: longest,
      main: c`printf("%d\n", longest_word("The elephant sleeps."));`,
      hint: 'Count letters in a row. Anything else sets the counter back to 0. Remember the highest count.',
      shows: '8',
      calls: [['longest_word("")', 0], ['longest_word("a bb ccc")', 3], ['longest_word("wonderful!")', 9], ['longest_word("it\'s")', 2]],
    }),
    fnTask('hard', 'The first letters', {
      prompt: 'Write a function `preview` that puts the beginning of a text into `result`: at most `most` characters. If something was cut off, add `...` behind it. `preview("Once upon a time", 9, result)` gives `Once upon...`.',
      headers: HEADERS,
      write: c`void preview(const char text[], int most, char result[]) {
    int i = 0;
    while (i < most && text[i] != '\0') {
        result[i] = text[i];
        i++;
    }
    result[i] = '\0';
    if (text[i] != '\0') {
        strcat(result, "...");
    }
}`,
      main: c`char result[50] = "";
preview("Once upon a time", 9, result);
printf("%s\n", result);`,
      hint: 'Copy until you have `most` characters or the text ends. Close the result. If the text wasn\'t finished yet, add the dots with `strcat`.',
      shows: 'Once upon...',
      tests: [
        ['preview("Hi", 5, t) puts "Hi" in t', JSON.stringify({ expr: '({ char t[20] = "xxxxxxxxxx"; preview("Hi", 5, t); strcmp(t, "Hi") == 0; })' })],
        ['preview("Hello", 5, t) puts "Hello" in t', JSON.stringify({ expr: '({ char t[20] = "xxxxxxxxxx"; preview("Hello", 5, t); strcmp(t, "Hello") == 0; })' })],
        ['preview("Hello", 4, t) puts "Hell..." in t', JSON.stringify({ expr: '({ char t[20] = "xxxxxxxxxx"; preview("Hello", 4, t); strcmp(t, "Hell...") == 0; })' })],
      ],
    }),
    fnTask('expert', 'All the facts', {
      prompt: 'Read one line of text and show all the facts. The functions are ready. The last line is the number of letters divided by the number of words, with 1 decimal; without any words, show 0.0. For the input `It rains! We stay in and read. What else can we do?`:\n\n```text\nLetters: 37\nWords: 12\nSentences: 3\nLongest word: 5\nLetters per word: 3.1\n```',
      starter: fnProgram([letters, words, sentences, longest].join('\n\n'), c`char text[500] = "";
// Read a line and show the facts`, HEADERS),
      answer: fnProgram([letters, words, sentences, longest].join('\n\n'), c`char text[500] = "";
fgets(text, 500, stdin);
int all_letters = count_letters(text);
int all_words = count_words(text);
printf("Letters: %d\n", all_letters);
printf("Words: %d\n", all_words);
printf("Sentences: %d\n", count_sentences(text));
printf("Longest word: %d\n", longest_word(text));
printf("Letters per word: %.1f\n", all_words == 0 ? 0.0 : (double)all_letters / all_words);`, HEADERS),
      hint: 'Read with `fgets(text, 500, stdin);`. The `\\n` at the end does no harm here, because it counts as a space. Use a cast for the division.',
      input: 'It rains! We stay in and read. What else can we do?\n',
      shows: 'Letters: 37\nWords: 12\nSentences: 3\nLongest word: 5\nLetters per word: 3.1',
      again: [{ input: 'Hello\n', shows: 'Letters: 5\nWords: 1\nSentences: 0\nLongest word: 5\nLetters per word: 5.0' }, { input: '\n', shows: 'Letters: 0\nWords: 0\nSentences: 0\nLongest word: 0\nLetters per word: 0.0' }],
    }),
  ],
  questions: [
    mc('Why may you look at `text[i + 1]` in the loop, even for the last character?', ['After it comes the end mark', 'C makes the array larger', 'It is always a space', 'You may not'], 0,
      'The end mark is part of the array.', gives('0', c`char t[] = "a";
printf("%d\n", t[1]);`)),
    mc('How many sentences does `count_sentences` find in `What?!`', ['1', '2', '0', '6'], 0,
      'Several signs in a row count as one end.', fnGives('1', sentences, c`printf("%d\n", count_sentences("What?!"));`, HEADERS)),
    mc('Why does the program check whether there are any words?', ['To avoid a division by 0', 'To save time', 'Empty texts are not allowed', 'For the end mark'], 0,
      'The average is letters divided by words.'),
    mc('Which function reads a line with spaces?', ['fgets', 'scanf with %s', 'strlen', 'printf'], 0,
      '`%s` would stop at the first space.'),
    mc('Why do the functions have `const` in their parameter?', ['They only read the text', 'The text is always the same', 'It makes them faster', 'Without it they don\'t work'], 0,
      'So C makes sure that nothing changes.'),
    mc('What does `longest_word("a-bc")` give?', ['2', '4', '3', '1'], 0,
      'The `-` isn\'t a letter, so it sets the counter back.', fnGives('2', longest, c`printf("%d\n", longest_word("a-bc"));`, HEADERS)),
  ],
})
