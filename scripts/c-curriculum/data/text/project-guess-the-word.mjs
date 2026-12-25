// Text side quest (hard): Guess the word. Lesson, Try-it snippets, challenges and quiz.
import { c, changes, fnGives, fnProgram, fnTask, gives, makeProject, mc, snippet } from '../_builders.mjs'

const HEADERS = ['ctype.h', 'stdbool.h', 'string.h']
const hide = c`void hide(const char word[], char shown[]) {
    int i = 0;
    while (word[i] != '\0') {
        shown[i] = '_';
        i++;
    }
    shown[i] = '\0';
}`
const reveal = c`int reveal(const char word[], char shown[], char letter) {
    int found = 0;
    for (int i = 0; word[i] != '\0'; i++) {
        if (word[i] == letter && shown[i] == '_') {
            shown[i] = letter;
            found++;
        }
    }
    return found;
}`
const spaced = c`void show_spaced(const char text[]) {
    for (int i = 0; text[i] != '\0'; i++) {
        if (i > 0) {
            printf(" ");
        }
        printf("%c", text[i]);
    }
    printf("\n");
}`
const contains = c`bool contains(const char text[], char letter) {
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] == letter) {
            return true;
        }
    }
    return false;
}`

export default makeProject('hard', {
  id: 'proj_guess_the_word',
  title: 'Guess the word',
  paragraphs: [
    'One player thinks of a word, the other guesses letters. You see where the right ones are, and you may only be wrong a few times:',
    '```text\n_ _ _ _ _ _\n> n\n_ _ n _ n _\n> x\nNo x. 5 left\n```',
    'The program keeps two texts of the same length: the secret `word`, and `shown`, which starts with only `_` signs. Each right guess replaces some of them by the letter.',
    'The player has won when `shown` and `word` are equal. That is one call to `strcmp`.',
    'A third text collects the letters that were already guessed, so nobody loses a turn by mistake.',
    'The words have only small letters. Guesses can also be capitals, so make them small first.',
  ],
  sandboxCode: fnProgram([hide, reveal, spaced].join('\n\n'), c`char word[] = "banana";
char shown[20] = "";
hide(word, shown);
show_spaced(shown);
reveal(word, shown, 'n');
show_spaced(shown);
reveal(word, shown, 'b');
show_spaced(shown);`, HEADERS),
  sandboxSnippets: [
    snippet('Won or not?', fnProgram(`${hide}\n\n${reveal}`, c`char word[] = "egg";
char shown[20] = "";
hide(word, shown);
reveal(word, shown, 'e');
printf("%s %d\n", shown, strcmp(word, shown) == 0);
reveal(word, shown, 'g');
printf("%s %d\n", shown, strcmp(word, shown) == 0);`, HEADERS)),
    snippet('A random word', fnProgram('// Run it a few times', c`char words[4][20] = {"planet", "kitchen", "orange", "window"};
srand(time(NULL));
printf("%s\n", words[rand() % 4]);`, ['stdlib.h', 'time.h'])),
  ],
  challenges: [
    fnTask('easy', 'Only lines', {
      prompt: 'Write a function `hide` that fills `shown` with as many `_` signs as the word has letters.',
      headers: HEADERS,
      write: hide,
      main: c`char shown[20] = "old text here";
hide("banana", shown);
printf("%s\n", shown);`,
      hint: 'Go through the word and write a `_` for each letter. Close `shown` with an end mark.',
      shows: '______',
      tests: [changes('', 'hide("hi", t)', '__'), changes('', 'hide("", t)', '')],
    }),
    fnTask('easy', 'With spaces', {
      prompt: 'Write a function `show_spaced` that shows a text with a space **between** its characters, and then goes to the next line: `_a_` is shown as `_ a _`.',
      headers: HEADERS,
      write: spaced,
      main: c`show_spaced("_a_a_a");`,
      hint: 'Show a space before each character except the first.',
      shows: '_ a _ a _ a',
      again: [{ swap: [['"_a_a_a"', '"cat"']], shows: 'c a t' }, { swap: [['"_a_a_a"', '"x"']], shows: 'x' }],
    }),
    fnTask('medium', 'Reveal', {
      prompt: 'Write a function `reveal` that takes the word, the shown text and a letter. Where the word has that letter and it isn\'t shown yet, it puts the letter into `shown`. It returns how many places it filled in.',
      headers: HEADERS,
      write: reveal,
      main: c`char shown[] = "______";
printf("%d\n", reveal("banana", shown, 'a'));
printf("%s\n", shown);`,
      hint: 'Both texts have the same indexes. Check `word[i] == letter && shown[i] == \'_\'`.',
      shows: '3\n_a_a_a',
      tests: [changes('_a_a_a', 'reveal("banana", t, \'n\')', '_anana'), changes('___', 'reveal("cat", t, \'x\')', '___')],
      calls: [['reveal("cat", c[\'c\', \'_\', \'_\', 0], \'c\')', 0], ['reveal("egg", c[\'_\', \'_\', \'_\', 0], \'g\')', 2]],
    }),
    fnTask('medium', 'Guessed before', {
      prompt: 'Write two functions. `contains` returns whether a letter is in a text. `remember` puts a letter behind a text, if it isn\'t in there yet.',
      headers: HEADERS,
      write: `${contains}

${c`void remember(char guessed[], char letter) {
    if (contains(guessed, letter)) {
        return;
    }
    int length = strlen(guessed);
    guessed[length] = letter;
    guessed[length + 1] = '\0';
}`}`,
      main: c`char guessed[30] = "";
remember(guessed, 'a');
remember(guessed, 'x');
remember(guessed, 'a');
printf("%s\n", guessed);`,
      hint: '`strcat` needs a text, not a single letter. So write the letter at index `length`, and a new end mark after it.',
      shows: 'ax',
      calls: [['contains("abc", \'c\')', true], ['contains("", \'c\')', false]],
      tests: [changes('ab', 'remember(t, \'c\')', 'abc'), changes('ab', 'remember(t, \'b\')', 'ab')],
    }),
    fnTask('hard', 'One turn', {
      prompt: 'Write a function `turn` that takes the word, the shown text, the letters guessed so far and a new guess. It makes the guess a small letter first. It returns:\n\n```text\n\'?\'  not a letter\n\'=\'  guessed before\n\'+\'  in the word (show it)\n\'-\'  not in the word\n```\n\nIn the last two cases, the letter is added to `guessed`.',
      headers: HEADERS,
      above: `${reveal}\n\n${contains}`,
      write: c`char turn(const char word[], char shown[], char guessed[], char guess) {
    guess = tolower(guess);
    if (!isalpha(guess)) {
        return '?';
    }
    if (contains(guessed, guess)) {
        return '=';
    }
    int length = strlen(guessed);
    guessed[length] = guess;
    guessed[length + 1] = '\0';
    return reveal(word, shown, guess) > 0 ? '+' : '-';
}`,
      main: c`char shown[] = "____";
char guessed[30] = "";
printf("%c", turn("tree", shown, guessed, 'E'));
printf("%c", turn("tree", shown, guessed, 'x'));
printf("%c", turn("tree", shown, guessed, 'e'));
printf("%c\n", turn("tree", shown, guessed, '7'));
printf("%s %s\n", shown, guessed);`,
      hint: 'Check one case after the other, with a `return` in each. Only after "not a letter" and "guessed before" do you add the letter and reveal it.',
      shows: '+-=?\n__ee ex',
      again: { swap: [["'E'", "'T'"], ["guessed, 'x')", "guessed, 'R')"]], shows: '+++?\ntree tre' },
    }),
    fnTask('expert', 'The whole game', {
      prompt: 'Play the game. The input has the secret word and then the guesses, one letter each. The player may be wrong 6 times. Start by showing the hidden word. After each right guess, show it again. After a wrong one, show for example `No x. 5 left`. A letter that was guessed before, or a sign that isn\'t a letter, is skipped. Stop as soon as the player has won or lost, with `You win!` or `You lose. It was kiwi`. For the input `kiwi i x k w`:\n\n```text\n_ _ _ _\n_ i _ i\nNo x. 5 left\nk i _ i\nk i w i\nYou win!\n```',
      starter: fnProgram([hide, reveal, spaced, contains].join('\n\n'), c`char word[20] = "", shown[20] = "", guessed[30] = "";
char guess = '?';
int left = 6;
scanf("%19s", word);
hide(word, shown);
show_spaced(shown);
// Play the game`, HEADERS),
      answer: fnProgram([hide, reveal, spaced, contains].join('\n\n'), c`char word[20] = "", shown[20] = "", guessed[30] = "";
char guess = '?';
int left = 6;
scanf("%19s", word);
hide(word, shown);
show_spaced(shown);
while (left > 0 && strcmp(word, shown) != 0 && scanf(" %c", &guess) == 1) {
    guess = tolower(guess);
    if (!isalpha(guess) || contains(guessed, guess)) {
        continue;
    }
    int length = strlen(guessed);
    guessed[length] = guess;
    guessed[length + 1] = '\0';
    if (reveal(word, shown, guess) > 0) {
        show_spaced(shown);
    } else {
        left--;
        printf("No %c. %d left\n", guess, left);
    }
}
if (strcmp(word, shown) == 0) {
    printf("You win!\n");
} else if (left == 0) {
    printf("You lose. It was %s\n", word);
}`, HEADERS),
      hint: 'Repeat while there are chances left, the word isn\'t complete, and `scanf(" %c", &guess) == 1`. With `continue` you skip a guess. After the loop, find out why it ended.',
      input: 'kiwi\ni x k w\n',
      shows: '_ _ _ _\n_ i _ i\nNo x. 5 left\nk i _ i\nk i w i\nYou win!',
      again: [
        { input: 'egg\na b c d f h g\n', shows: '_ _ _\nNo a. 5 left\nNo b. 4 left\nNo c. 3 left\nNo d. 2 left\nNo f. 1 left\nNo h. 0 left\nYou lose. It was egg' },
        { input: 'egg\nE z z 3 G e a\n', shows: '_ _ _\ne _ _\nNo z. 5 left\ne g g\nYou win!' },
      ],
    }),
  ],
  questions: [
    mc('How does the program know that the player has won?', ['strcmp(word, shown) == 0', 'word == shown', 'left == 0', 'strlen(shown) == 0'], 0,
      'All letters are revealed when both texts are equal.'),
    mc('Why does `hide` write an end mark?', ['Otherwise the old text or anything else would follow', 'To count the letters', 'To hide the first letter', 'strcmp needs two'], 0,
      'Every text you build yourself needs one.'),
    mc('Why can\'t you write `strcat(guessed, letter)` for a `char letter`?', ['strcat needs a text, not one character', 'guessed is const', 'strcat only works once', 'The letter must be a capital'], 0,
      'So put it in place yourself, and then a new end mark.', { code: fnProgram('#include <string.h>', c`char guessed[10] = "";
char letter = 'a';
strcat(guessed, letter);`), error: 'incompatible' }),
    mc('What does `reveal("egg", shown, \'g\')` return when nothing is shown yet?', ['2', '1', '0', '3'], 0,
      'The g comes twice.', fnGives('2', reveal, c`char shown[] = "___";
printf("%d\n", reveal("egg", shown, 'g'));`)),
    mc('Why is there a space in `scanf(" %c", &guess)`?', ['It skips spaces and the \\n before the letter', 'It reads two letters', 'It shows a space', 'It isn\'t needed'], 0,
      '`%c` would otherwise read a space as the guess.', gives('b', c`char a = '?', b = '?';
sscanf("a b", "%c %c", &a, &b);
printf("%c\n", b);`)),
    mc('Why are guesses changed with `tolower`?', ['The word only has small letters', 'Capitals aren\'t letters', 'To count them', 'It makes the game harder'], 0,
      '`E` and `e` have different codes.'),
  ],
})
