// Text: Letter by letter. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, exampleWith, fails, fnExample, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

const S = ['string.h']
const count = c`int count(const char text[], char wanted) {
    int found = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] == wanted) {
            found++;
        }
    }
    return found;
}`

export default makeTopic({
  id: 'text_loops',
  title: 'Letter by letter',
  paragraphs: [
    'To go through a text, you don\'t need to know how long it is. Just go on until you reach the end mark:',
    example(c`char word[] = "tea";
for (int i = 0; word[i] != '\0'; i++) {
    printf("%c-", word[i]);
}
printf("\n");`),
    'The number of characters in a text is its **length**. The function `strlen`, from `<string.h>`, counts them. The end mark doesn\'t count.',
    exampleWith(S, c`char word[] = "elephant";
int length = strlen(word);
printf("%d letters, the last is %c\n", length, word[length - 1]);`),
    'Put the length in an `int` first. `strlen` gives a special type for sizes, and `printf("%d", strlen(word))` is an error because of that.',
    'Don\'t mix them up: `strlen` is how long the text is **now**, and `sizeof` is how much room the array has.',
    'A function can take a text like any array. And this time you don\'t have to pass the size, because the end mark tells the function where to stop. If it only reads, use `const`:',
    fnExample(count, c`printf("%d\n", count("banana", 'a'));`),
    'As you see, you can also pass a text in double quotes directly.',
  ],
  sandboxCode: fnProgram(count, c`char sentence[] = "She sells sea shells";
int length = strlen(sentence);
printf("%d characters\n", length);
printf("%d times s\n", count(sentence, 's'));
printf("%d spaces\n", count(sentence, ' '));`, S),
  sandboxSnippets: [
    snippet('Backwards', fnProgram('// From the last letter to the first', c`char word[] = "stressed";
for (int i = strlen(word) - 1; i >= 0; i--) {
    printf("%c", word[i]);
}
printf("\n");`, S)),
    snippet('Length and room', fnProgram('// Two different things', c`char name[20] = "Ada";
printf("strlen %d, sizeof %d\n", (int)strlen(name), (int)sizeof(name));`, S)),
    snippet('Each letter twice', program(c`char word[] = "wow";
for (int i = 0; word[i] != '\0'; i++) {
    printf("%c%c", word[i], word[i]);
}
printf("\n");`)),
    snippet('strlen on your own', fnProgram(c`int length_of(const char text[]) {
    int i = 0;
    while (text[i] != '\0') {
        i++;
    }
    return i;
}`, c`printf("%d\n", length_of("hello"));
printf("%d\n", length_of(""));`)),
  ],
  readMore: CPPREF('string/byte/strlen', 'cppreference: strlen'),
  challenges: [
    inMain('easy', 'One under the other', {
      prompt: 'Show each letter of the word on its own line. It must work for words of any length.',
      given: c`char word[] = "bus";`,
      add: c`for (int i = 0; word[i] != '\0'; i++) {
    printf("%c\n", word[i]);
}`,
      hint: 'Repeat while `word[i] != \'\\0\'`.',
      shows: 'b\nu\ns',
      again: { swap: [['"bus"', '"train"']], shows: 't\nr\na\ni\nn' },
    }),
    inMain('easy', 'How long?', {
      prompt: 'Show the number of letters in the word, using `strlen`.',
      headers: S,
      given: c`char word[] = "keyboard";`,
      add: c`int length = strlen(word);
printf("%d\n", length);`,
      hint: 'Keep it in an `int` first: `int length = strlen(word);`',
      shows: '8',
      again: { swap: [['"keyboard"', '"key"']], shows: '3' },
      tests: [['Uses strlen', matches('strlen\\s*\\(')]],
    }),
    inMain('easy', 'The last letter', {
      prompt: 'Show the last letter of the word, however long it is.',
      headers: S,
      given: c`char word[] = "window";`,
      add: c`int length = strlen(word);
printf("%c\n", word[length - 1]);`,
      hint: 'It is at index `length - 1`. At `length` is the end mark.',
      shows: 'w',
      again: { swap: [['"window"', '"sea"']], shows: 'a' },
    }),
    inMain('medium', 'Mirror', {
      prompt: 'Read a word and show it backwards. The input is `drawer`.',
      headers: S,
      given: c`char word[50] = "";
scanf("%49s", word);`,
      add: c`for (int i = strlen(word) - 1; i >= 0; i--) {
    printf("%c", word[i]);
}
printf("\n");`,
      hint: 'Start at `strlen(word) - 1` and count down to 0.',
      input: 'drawer\n',
      shows: 'reward',
      again: { input: 'a1b2\n', shows: '2b1a' },
    }),
    fnTask('medium', 'Count a letter', {
      prompt: 'Write a function `count` that takes a text and a character, and returns how often that character is in the text.',
      write: count,
      main: c`printf("%d\n", count("mississippi", 's'));`,
      hint: 'The parameters are `const char text[], char wanted`. Go on until the end mark.',
      shows: '4',
      calls: [['count("aaa", \'a\')', 3], ['count("", \'a\')', 0], ['count("a b c", \' \')', 2], ['count("Anna", \'a\')', 1]],
    }),
    fnTask('medium', 'Where is it?', {
      prompt: 'Write a function `index_of` that takes a text and a character. It returns the index of the first time that character comes, or -1.',
      write: c`int index_of(const char text[], char wanted) {
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] == wanted) {
            return i;
        }
    }
    return -1;
}`,
      main: c`printf("%d\n", index_of("ada@example.org", '@'));`,
      hint: 'Return `i` at the first match, and -1 after the loop.',
      shows: '3',
      calls: [['index_of("hello", \'l\')', 2], ['index_of("hello", \'z\')', -1], ['index_of("", \'a\')', -1], ['index_of("xyz", \'z\')', 2]],
    }),
    fnTask('hard', 'The same from both sides', {
      prompt: 'A palindrome reads the same from both sides, like `level`. Write a function `is_palindrome` that returns whether a text is one.',
      headers: ['stdbool.h', 'string.h'],
      write: c`bool is_palindrome(const char text[]) {
    int length = strlen(text);
    for (int i = 0; i < length / 2; i++) {
        if (text[i] != text[length - 1 - i]) {
            return false;
        }
    }
    return true;
}`,
      main: c`printf("%s\n", is_palindrome("racecar") ? "Yes" : "No");`,
      hint: 'Compare `text[i]` with `text[length - 1 - i]`, up to the middle.',
      shows: 'Yes',
      calls: [['is_palindrome("noon")', true], ['is_palindrome("a")', true], ['is_palindrome("ab")', false], ['is_palindrome("abca")', false], ['is_palindrome("")', true]],
    }),
    fnTask('hard', 'Double letters', {
      prompt: 'Write a function `doubles` that returns how many times a letter is followed by the same letter. In `balloon` that is 2: ll and oo.',
      write: c`int doubles(const char text[]) {
    int count = 0;
    for (int i = 1; text[0] != '\0' && text[i] != '\0'; i++) {
        if (text[i] == text[i - 1]) {
            count++;
        }
    }
    return count;
}`,
      main: c`printf("%d\n", doubles("balloon"));`,
      hint: 'Start at index 1 and compare with the letter before it. An empty text has no index 1, so check that first.',
      shows: '2',
      calls: [['doubles("aaa")', 2], ['doubles("abc")', 0], ['doubles("")', 0], ['doubles("bookkeeper")', 3]],
    }),
    fnTask('expert', 'The most common letter', {
      prompt: 'Write a function `most_common` that takes a text of small letters (a to z) and returns the letter that comes most often. When two come equally often, the one that is first in the alphabet counts.',
      write: c`char most_common(const char text[]) {
    int counts[26] = {0};
    for (int i = 0; text[i] != '\0'; i++) {
        counts[text[i] - 'a']++;
    }
    int best = 0;
    for (int i = 1; i < 26; i++) {
        if (counts[i] > counts[best]) {
            best = i;
        }
    }
    return 'a' + best;
}`,
      main: c`printf("%c\n", most_common("strawberry"));`,
      hint: 'Count with an array of 26 places, as in the quest on arrays. The letter for index `best` is `\'a\' + best`.',
      shows: 'r',
      calls: [['most_common("banana")', "'a'"], ['most_common("zz")', "'z'"], ['most_common("ba")', "'a'"], ['most_common("abcc")', "'c'"]],
    }),
    fnTask('expert', 'Made of the same letters', {
      prompt: 'Two words are anagrams when they have exactly the same letters in a different order, like `listen` and `silent`. Write a function `are_anagrams` for two words of small letters.',
      headers: ['stdbool.h'],
      write: c`bool are_anagrams(const char a[], const char b[]) {
    int counts[26] = {0};
    for (int i = 0; a[i] != '\0'; i++) {
        counts[a[i] - 'a']++;
    }
    for (int i = 0; b[i] != '\0'; i++) {
        counts[b[i] - 'a']--;
    }
    for (int i = 0; i < 26; i++) {
        if (counts[i] != 0) {
            return false;
        }
    }
    return true;
}`,
      main: c`printf("%s\n", are_anagrams("listen", "silent") ? "Yes" : "No");`,
      hint: 'Count the letters of the first word up, and those of the second word down. At the end, every counter must be 0.',
      shows: 'Yes',
      calls: [['are_anagrams("aab", "abb")', false], ['are_anagrams("abc", "ab")', false], ['are_anagrams("ab", "abc")', false], ['are_anagrams("evil", "vile")', true]],
    }),
  ],
  questions: [
    mc('Which condition goes through a whole text?', ['text[i] != \'\\0\'', 'text[i] != \'0\'', 'i < 100', 'text != i'], 0,
      'Go on until the end mark.'),
    mc('What does `strlen("cat")` give?', ['3', '4', '2', 'c'], 0,
      'The end mark doesn\'t count.', fnGives('3', '#include <string.h>', c`printf("%d\n", (int)strlen("cat"));`)),
    mc('After `char s[50] = "hi";`, what are `strlen(s)` and `sizeof(s)`?', ['2 and 50', '50 and 2', '2 and 3', '50 and 50'], 0,
      'The length of the text now, and the room in the array.', fnGives('2 50', '#include <string.h>', c`char s[50] = "hi";
printf("%d %d\n", (int)strlen(s), (int)sizeof(s));`)),
    mc('At which index is the last letter of a text with length `n`?', ['n - 1', 'n', 'n + 1', '0'], 0,
      'At index `n` is the end mark.'),
    mc('Why does a function for text not need the size?', ['The end mark shows where the text stops', 'Text always has the same length', 'C passes the size itself', 'It does need it'], 0,
      'For an array of numbers there is no such mark.'),
    mc('Which header do you need for `strlen`?', ['string.h', 'text.h', 'stdio.h', 'stdlib.h'], 0,
      'It has all the usual functions for text.', fails('undeclared library function', c`int n = strlen("a");
printf("%d\n", n);`)),
    mc('What does this show?\n\n```\nchar w[] = "abc";\nfor (int i = 0; w[i] != \'\\0\'; i++) {\n    printf("%c", w[i] + 1);\n}\n```', ['bcd', 'abc', 'cde', '234'], 0,
      'Each code plus 1 is the next letter.', gives('bcd', c`char w[] = "abc";
for (int i = 0; w[i] != '\0'; i++) {
    printf("%c", w[i] + 1);
}`)),
    mc('What does `for (int i = 0; w[i] != \'\\0\'; i++)` do for an empty text?', ['Nothing at all', 'One round', 'It never ends', 'It gives an error'], 0,
      'The first character is already the end mark.'),
    qShort('What does `strlen("a b")` give?', '3', 'A space is a character too.', fnGives('3', '#include <string.h>', c`printf("%d\n", (int)strlen("a b"));`)),
  ],
})
