// Text: Comparing and finding. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, exampleWith, fnFails, fnGives, fnProgram, fnTask, inMain, makeTopic, matches, mc, programWith, qShort, snippet } from '../_builders.mjs'

const S = ['string.h']
const H = '#include <string.h>'

export default makeTopic({
  id: 'comparing_text',
  title: 'Comparing and finding',
  paragraphs: [
    'Two texts can\'t be compared with `==`. That would ask whether they are the same **array**, not whether they contain the same letters. Use `strcmp` from `<string.h>`:',
    exampleWith(S, c`char password[20] = "sesame";
if (strcmp(password, "sesame") == 0) {
    printf("Come in\n");
} else {
    printf("Go away\n");
}`),
    'Watch out: `strcmp` gives **0** when the texts are **equal**. Think of it as "the difference is 0". So always write the `== 0`. The line `if (strcmp(a, b))` means the opposite of what it seems to say!',
    'When they differ, the result tells you the order. It is below 0 when the first text comes first in the alphabet, and above 0 when it comes later:',
    exampleWith(S, c`if (strcmp("apple", "banana") < 0) {
    printf("apple comes first\n");
}`),
    'The order goes by the codes of the characters. All capitals come before all small letters, so `"Zebra"` comes before `"apple"`.',
    '`strncmp(a, b, 3)` only compares the first 3 characters. It is good for "does it begin with …?": `strncmp(text, "www", 3) == 0`.',
    'Is one text somewhere inside another? `strstr(text, "ll") != NULL` is true if it is. And `strchr(text, \'@\') != NULL` does the same for one character. `NULL` means "nothing found". What else these two can do comes with the quest on pointers.',
  ],
  sandboxCode: programWith(S, c`// Type two words in the Input box
char a[30] = "", b[30] = "";
scanf("%29s %29s", a, b);
int order = strcmp(a, b);
if (order == 0) {
    printf("The same\n");
} else if (order < 0) {
    printf("%s, %s\n", a, b);
} else {
    printf("%s, %s\n", b, a);
}`),
  sandboxSnippets: [
    snippet('The result', programWith(S, c`printf("%d\n", strcmp("cat", "cat"));
printf("%d\n", strcmp("cat", "dog"));
printf("%d\n", strcmp("dog", "cat"));
printf("%d\n", strcmp("cat", "Cat"));`)),
    snippet('Begins with', programWith(S, c`char address[] = "https://example.org";
if (strncmp(address, "https://", 8) == 0) {
    printf("A safe connection\n");
}`)),
    snippet('Is it in there?', programWith(S, c`char song[] = "yellow submarine";
printf("%s\n", strstr(song, "marine") != NULL ? "found" : "not found");
printf("%s\n", strstr(song, "boat") != NULL ? "found" : "not found");`)),
    snippet('Not with ==', programWith(S, c`// Shows an error: use strcmp for text.
char answer[] = "yes";
if (answer == "yes") {
    printf("Good\n");
}`)),
  ],
  readMore: CPPREF('string/byte/strcmp', 'cppreference: strcmp'),
  challenges: [
    inMain('easy', 'The magic word', {
      prompt: 'Read a word. Show `Welcome` if it is `please`, and `Try again` if not. The input is `please`.',
      headers: S,
      given: c`char word[20] = "";
scanf("%19s", word);`,
      add: c`if (strcmp(word, "please") == 0) {
    printf("Welcome\n");
} else {
    printf("Try again\n");
}`,
      hint: '`if (strcmp(word, "please") == 0)`: 0 means equal.',
      input: 'please\n',
      shows: 'Welcome',
      again: [{ input: 'pleas\n', shows: 'Try again' }, { input: 'pleased\n', shows: 'Try again' }],
    }),
    inMain('easy', 'The wrong way round', {
      prompt: 'This says `Different` for equal texts, and the other way round. Fix the condition.',
      headers: S,
      starter: c`char a[] = "tree";
char b[] = "tree";
if (strcmp(a, b)) {
    printf("Equal\n");
} else {
    printf("Different\n");
}`,
      answer: c`char a[] = "tree";
char b[] = "tree";
if (strcmp(a, b) == 0) {
    printf("Equal\n");
} else {
    printf("Different\n");
}`,
      hint: '`strcmp` gives 0 for equal texts, and 0 counts as false. Add `== 0`.',
      shows: 'Equal',
      again: { swap: [['b[] = "tree"', 'b[] = "free"']], shows: 'Different' },
    }),
    inMain('easy', 'In the alphabet', {
      prompt: 'Show the word that comes first in the alphabet.',
      headers: S,
      given: c`char a[] = "pear";
char b[] = "melon";`,
      add: c`if (strcmp(a, b) < 0) {
    printf("%s\n", a);
} else {
    printf("%s\n", b);
}`,
      hint: '`strcmp(a, b) < 0` means that `a` comes first.',
      shows: 'melon',
      again: [{ swap: [['"pear"', '"apple"']], shows: 'apple' }, { swap: [['"melon"', '"peach"']], shows: 'peach' }],
    }),
    fnTask('medium', 'Safe or not', {
      prompt: 'Write a function `is_safe` that returns whether a web address begins with `https://`.',
      headers: ['stdbool.h', 'string.h'],
      write: c`bool is_safe(const char address[]) {
    return strncmp(address, "https://", 8) == 0;
}`,
      main: c`printf("%s\n", is_safe("https://example.org") ? "Safe" : "Not safe");`,
      hint: 'Compare only the first 8 characters: `strncmp(address, "https://", 8) == 0`.',
      shows: 'Safe',
      calls: [['is_safe("http://example.org")', false], ['is_safe("see https://a.org")', false], ['is_safe("https://")', true], ['is_safe("")', false]],
    }),
    inMain('medium', 'Until stop', {
      prompt: 'Read words and show each one, until the word `stop` comes. Don\'t show that one. The input is `go left stop right`.',
      headers: S,
      given: c`char word[30] = "";`,
      add: c`while (scanf("%29s", word) == 1) {
    if (strcmp(word, "stop") == 0) {
        break;
    }
    printf("%s\n", word);
}`,
      hint: 'In the loop: `if (strcmp(word, "stop") == 0) { break; }`.',
      input: 'go left stop right\n',
      shows: 'go\nleft',
      again: [{ input: 'stopped by\n', shows: 'stopped\nby' }, { input: 'one stop stop\n', shows: 'one' }],
    }),
    fnTask('medium', 'Is it spam?', {
      prompt: 'Write a function `is_spam` that returns whether a message has the text `free money` or the text `click here` somewhere in it.',
      headers: ['stdbool.h', 'string.h'],
      write: c`bool is_spam(const char message[]) {
    return strstr(message, "free money") != NULL || strstr(message, "click here") != NULL;
}`,
      main: c`printf("%s\n", is_spam("Get free money today") ? "Spam" : "Good");`,
      hint: 'Use `strstr(message, "…") != NULL` twice, with `||`.',
      shows: 'Spam',
      calls: [['is_spam("please click here now")', true], ['is_spam("Lunch at noon?")', false], ['is_spam("free the money")', false], ['is_spam("free money")', true]],
    }),
    fnTask('hard', 'Ends with', {
      prompt: 'There is no ready function for the end of a text. Write `ends_with`, which returns whether a text ends with another one: `ends_with("photo.jpg", ".jpg")` is true.',
      headers: ['stdbool.h', 'string.h'],
      write: c`bool ends_with(const char text[], const char end[]) {
    int start = (int)strlen(text) - (int)strlen(end);
    if (start < 0) {
        return false;
    }
    for (int i = 0; end[i] != '\0'; i++) {
        if (text[start + i] != end[i]) {
            return false;
        }
    }
    return true;
}`,
      main: c`printf("%s\n", ends_with("photo.jpg", ".jpg") ? "A picture" : "Something else");`,
      hint: 'The end must begin at the index `strlen(text) - strlen(end)`. Put both lengths in an `int` first. If the result is below 0, the text is too short.',
      shows: 'A picture',
      calls: [['ends_with("photo.jpg.txt", ".jpg")', false], ['ends_with("g", ".jpg")', false], ['ends_with("abc", "")', true], ['ends_with("jpg", "jpg")', true], ['ends_with("xpg", "jpg")', false]],
    }),
    fnTask('hard', 'Big or small doesn\'t matter', {
      prompt: 'Write a function `same_word` that returns whether two texts are equal when you don\'t care about capitals: `Yes` and `yES` are the same.',
      headers: ['ctype.h', 'stdbool.h'],
      write: c`bool same_word(const char a[], const char b[]) {
    int i = 0;
    while (a[i] != '\0' && tolower(a[i]) == tolower(b[i])) {
        i++;
    }
    return a[i] == '\0' && b[i] == '\0';
}`,
      main: c`printf("%s\n", same_word("Yes", "yES") ? "Same" : "Different");`,
      hint: 'Go on while the letters are the same, with `tolower` on both. At the end, both texts must be finished.',
      shows: 'Same',
      calls: [['same_word("ab", "abc")', false], ['same_word("abc", "ab")', false], ['same_word("", "")', true], ['same_word("a1", "A2")', false], ['same_word("HELLO", "hello")', true]],
    }),
    fnTask('expert', 'How often is it there?', {
      prompt: 'Write a function `count_text` that returns how often one text is found inside another. After a match, go on behind it: in `aaaa`, `aa` is there 2 times. The wanted text is never empty.',
      headers: S,
      write: c`int count_text(const char text[], const char wanted[]) {
    int count = 0, i = 0;
    int length = strlen(wanted);
    while (text[i] != '\0') {
        int j = 0;
        while (wanted[j] != '\0' && text[i + j] == wanted[j]) {
            j++;
        }
        if (j == length) {
            count++;
            i += length;
        } else {
            i++;
        }
    }
    return count;
}`,
      main: c`printf("%d\n", count_text("the cat and the hat", "the"));`,
      hint: 'At each index `i`, compare `text[i + j]` with `wanted[j]` until they differ. Did you get to the end of `wanted`? Then it is a match, and you jump behind it.',
      shows: '2',
      calls: [['count_text("aaaa", "aa")', 2], ['count_text("abc", "x")', 0], ['count_text("ab", "abc")', 0], ['count_text("aab", "ab")', 1], ['count_text("", "a")', 0]],
    }),
    fnTask('expert', 'Your own strcmp', {
      prompt: 'Write a function `compare` that does the same as `strcmp`: it returns 0 when two texts are equal, -1 when the first comes first, and 1 when it comes later. Don\'t use `strcmp`.',
      write: c`int compare(const char a[], const char b[]) {
    int i = 0;
    while (a[i] != '\0' && a[i] == b[i]) {
        i++;
    }
    if (a[i] == b[i]) {
        return 0;
    }
    return a[i] < b[i] ? -1 : 1;
}`,
      main: c`printf("%d\n", compare("card", "care"));`,
      hint: 'Go to the first place where they differ. The end mark has the code 0, so a shorter text comes first by itself.',
      shows: '-1',
      calls: [['compare("same", "same")', 0], ['compare("car", "card")', -1], ['compare("card", "car")', 1], ['compare("b", "abc")', 1], ['compare("", "")', 0]],
      tests: [['Does it without strcmp', matches('^(?![\\s\\S]*\\bstrn?cmp\\s*\\()')]],
    }),
  ],
  questions: [
    mc('What does `strcmp(a, b)` give when both texts are equal?', ['0', '1', '-1', 'true'], 0,
      'Zero difference.', fnGives('0', H, c`printf("%d\n", strcmp("hi", "hi"));`)),
    mc('Which condition checks whether `word` is `yes`?', ['strcmp(word, "yes") == 0', 'word == "yes"', 'strcmp(word, "yes")', 'word = "yes"'], 0,
      'Don\'t forget the `== 0`.', fnFails('string literal', H, c`char word[] = "yes";
if (word == "yes") {
    printf("!\n");
}`)),
    mc('What does `strcmp("ant", "bee") < 0` mean?', ['ant comes first in the alphabet', 'bee comes first', 'They are equal', 'ant is shorter'], 0,
      'Below 0: the first one comes first.', fnGives('1', H, c`printf("%d\n", strcmp("ant", "bee") < 0);`)),
    mc('Which comes first for `strcmp`: `"Zoo"` or `"ant"`?', ['Zoo', 'ant', 'They are equal', 'It changes'], 0,
      'Capitals have lower codes than small letters.', fnGives('Zoo', H, c`printf("%s\n", strcmp("Zoo", "ant") < 0 ? "Zoo" : "ant");`)),
    mc('How do you check whether `file` begins with `img`?', ['strncmp(file, "img", 3) == 0', 'strcmp(file, "img") == 0', 'file[0] == "img"', 'strstr("img", file) == 3'], 0,
      'It compares only the first 3 characters.', fnGives('1', H, c`char file[] = "img_01.png";
printf("%d\n", strncmp(file, "img", 3) == 0);`)),
    mc('What does `strstr(text, "or") != NULL` check?', ['Whether "or" is somewhere in the text', 'Whether the text is "or"', 'Whether the text is empty', 'Whether the text ends with "or"'], 0,
      '`NULL` means that nothing was found.', fnGives('1', H, c`printf("%d\n", strstr("forest", "or") != NULL);`)),
    mc('May you compare two single characters with `==`?', ['Yes', 'No, use strcmp', 'Only capitals', 'Only digits'], 0,
      'A character is just a number. Only whole texts need `strcmp`.'),
    mc('What is wrong with `if (strcmp(a, b)) printf("equal");`?', ['It shows equal when they are different', 'strcmp needs three values', 'It never shows anything', 'Nothing'], 0,
      '0 for equal counts as false.', fnGives('equal', H, c`char a[] = "x", b[] = "y";
if (strcmp(a, b)) {
    printf("equal\n");
}`)),
    qShort('What does `strncmp("carpet", "carbon", 3)` give?', '0', 'The first three characters, car, are equal.', fnGives('0', H, c`printf("%d\n", strncmp("carpet", "carbon", 3));`)),
  ],
})
