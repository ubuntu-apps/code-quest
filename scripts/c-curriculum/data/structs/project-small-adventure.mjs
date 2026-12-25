// Structs side quest (hard): A small adventure. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, isTrue, makeProject, mc, snippet } from '../_builders.mjs'

const S = ['string.h']
const BS = ['stdbool.h', 'string.h']
const TYPES = c`typedef enum { NORTH, EAST, SOUTH, WEST, NOWHERE } Direction;

typedef struct {
    const char *name;
    int exits[4];
} Room;

typedef struct {
    const char *name;
    int room;
} Item;

typedef struct {
    Room rooms[5];
    Item items[3];
    int player;
} Game;

enum { NO_EXIT = -1, CARRIED = -2 };`
const newGame = c`Game new_game(void) {
    return (Game){
        .rooms = {
            {"hall", {1, 2, NO_EXIT, NO_EXIT}},
            {"garden", {NO_EXIT, NO_EXIT, 0, NO_EXIT}},
            {"kitchen", {NO_EXIT, NO_EXIT, 3, 0}},
            {"cellar", {2, 4, NO_EXIT, NO_EXIT}},
            {"treasury", {NO_EXIT, NO_EXIT, NO_EXIT, 3}}
        },
        .items = {{"key", 1}, {"lamp", 2}, {"crown", 4}},
        .player = 0
    };
}`
const toDirection = c`Direction to_direction(const char word[]) {
    const char *words[4] = {"north", "east", "south", "west"};
    for (int i = 0; i < 4; i++) {
        if (strcmp(words[i], word) == 0) {
            return i;
        }
    }
    return NOWHERE;
}`
const findItem = c`Item *find_item(Game *game, const char name[]) {
    for (int i = 0; i < 3; i++) {
        if (strcmp(game->items[i].name, name) == 0) {
            return &game->items[i];
        }
    }
    return NULL;
}`
const take = c`bool take(Game *game, const char name[]) {
    Item *item = find_item(game, name);
    if (item == NULL || item->room != game->player) {
        return false;
    }
    item->room = CARRIED;
    return true;
}

bool drop(Game *game, const char name[]) {
    Item *item = find_item(game, name);
    if (item == NULL || item->room != CARRIED) {
        return false;
    }
    item->room = game->player;
    return true;
}`
const has = c`bool has(Game *game, const char name[]) {
    Item *item = find_item(game, name);
    return item != NULL && item->room == CARRIED;
}`
const move = c`typedef enum { MOVED, NO_WAY, TOO_DARK, IS_LOCKED } Answer;

Answer move(Game *game, Direction direction) {
    if (direction == NOWHERE) {
        return NO_WAY;
    }
    int next = game->rooms[game->player].exits[direction];
    if (next == NO_EXIT) {
        return NO_WAY;
    }
    if (next == 3 && !has(game, "lamp")) {
        return TOO_DARK;
    }
    if (next == 4 && !has(game, "key")) {
        return IS_LOCKED;
    }
    game->player = next;
    return MOVED;
}`
const look = c`void look(const Game *game) {
    printf("You are in the %s\n", game->rooms[game->player].name);
    for (int i = 0; i < 3; i++) {
        if (game->items[i].room == game->player) {
            printf("There is a %s\n", game->items[i].name);
        }
    }
}`
const BASE = `${TYPES}\n\n${newGame}`

export default makeProject('hard', {
  id: 'proj_small_adventure',
  title: 'A small adventure',
  paragraphs: [
    'The first adventure games had no pictures. You typed `north` or `take lamp`, and the game told you what happened. Yours has five rooms, and a crown to bring home:',
    '```text\n  garden\n    |\n   hall --- kitchen\n               |\n            cellar --- treasury\n```',
    'All of the world is data. A `Room` has a name and four exits: for each direction the **index** of the next room, or `NO_EXIT`. An `Item` has a name, and the index of the room where it lies. If you carry it, that number is `CARRIED`. The player is only a number too: the room where you are.',
    'The whole game is one struct, `Game`. So you could keep a copy of it, and go back to it later.',
    'Two doors are special. The cellar (3) is too dark without the lamp, and the treasury (4) is locked without the key. Whoever stands in the hall with the crown has won.',
    'Look at `new_game` in the code: to build another world, you only change the data there, and not a single function.',
  ],
  sandboxCode: fnProgram(`${BASE}\n\n${look}`, c`Game game = new_game();
look(&game);
game.player = game.rooms[game.player].exits[EAST];
look(&game);`),
  sandboxSnippets: [
    snippet('All exits', fnProgram(BASE, c`Game game = new_game();
const char *words[4] = {"north", "east", "south", "west"};
Room room = game.rooms[2];
for (int i = 0; i < 4; i++) {
    if (room.exits[i] != NO_EXIT) {
        printf("%s: %s\n", words[i], game.rooms[room.exits[i]].name);
    }
}`)),
    snippet('Save and load', fnProgram(BASE, c`Game game = new_game();
Game saved = game;
game.player = 4;
printf("%s\n", game.rooms[game.player].name);
game = saved;
printf("%s\n", game.rooms[game.player].name);`)),
  ],
  challenges: [
    fnTask('easy', 'Look around', {
      prompt: 'Write a function `look` that shows where the player is, as `You are in the hall`. Then it shows one line for each item that lies there, such as `There is a lamp`.',
      above: BASE,
      write: look,
      main: c`Game game = new_game();
look(&game);
game.player = 2;
look(&game);`,
      hint: 'The room is `game->rooms[game->player]`. An item lies there if `game->items[i].room == game->player`.',
      shows: 'You are in the hall\nYou are in the kitchen\nThere is a lamp',
      again: { swap: [['game.player = 2', 'game.player = 4']], shows: 'You are in the hall\nYou are in the treasury\nThere is a crown' },
    }),
    fnTask('medium', 'Which way?', {
      prompt: 'Write a function `to_direction` that turns the words `north`, `east`, `south` and `west` into a `Direction`. For any other word, it returns `NOWHERE`.',
      headers: S,
      above: TYPES,
      write: toDirection,
      main: c`printf("%d\n", to_direction("south"));
printf("%d\n", to_direction("up") == NOWHERE);`,
      hint: 'Make a list of the four words in the same order as in the enum. The index is the direction.',
      shows: '2\n1',
      calls: [['to_direction("north")', 'NORTH'], ['to_direction("west")', 'WEST'], ['to_direction("")', 'NOWHERE']],
    }),
    fnTask('medium', 'Take and drop', {
      prompt: '`find_item` is ready. Write `take`, which works if the item lies in the room where the player is: then it is `CARRIED`. Write `drop`, which works if the player carries it: then it lies in this room. Both return whether it worked.',
      headers: BS,
      above: `${BASE}\n\n${findItem}`,
      write: take,
      main: c`Game game = new_game();
printf("%d", take(&game, "lamp"));
game.player = 2;
printf("%d", take(&game, "lamp"));
printf("%d", take(&game, "lamp"));
game.player = 0;
printf("%d", drop(&game, "lamp"));
printf("%d\n", drop(&game, "crown"));
printf("The lamp is in the %s\n", game.rooms[game.items[1].room].name);`,
      hint: 'Get a pointer with `find_item`. It can be `NULL`, so check that first. Then compare `item->room`.',
      shows: '01010\nThe lamp is in the hall',
      tests: [['An unknown item does no harm', isTrue('({ Game g = new_game(); !take(&g, "dragon") && !drop(&g, "dragon"); })')]],
    }),
    fnTask('hard', 'Go through the doors', {
      prompt: 'Write a function `move`. If there is no exit that way (or the direction is `NOWHERE`), it returns `NO_WAY`. Into the cellar (room 3) you need the lamp, or it returns `TOO_DARK`. Into the treasury (room 4) you need the key, or it returns `IS_LOCKED`. Otherwise the player goes there, and it returns `MOVED`. `has` tells you if the player carries an item.',
      headers: BS,
      above: `${BASE}\n\n${findItem}\n\n${has}\n\ntypedef enum { MOVED, NO_WAY, TOO_DARK, IS_LOCKED } Answer;`,
      write: move.slice(move.indexOf('Answer move')),
      main: c`Game game = new_game();
printf("%d", move(&game, WEST));
printf("%d", move(&game, EAST));
printf("%d", move(&game, SOUTH));
game.items[1].room = CARRIED;
printf("%d", move(&game, SOUTH));
printf("%d\n", move(&game, EAST));
printf("%s\n", game.rooms[game.player].name);`,
      hint: 'Check `NOWHERE` first: it isn\'t an index. Then `int next = game->rooms[game->player].exits[direction];`, and one check after the other.',
      shows: '10203\ncellar',
      tests: [
        ['NOWHERE is no way', isTrue('({ Game g = new_game(); move(&g, NOWHERE) == NO_WAY && g.player == 0; })')],
        ['With the key you get into the treasury', isTrue('({ Game g = new_game(); g.items[0].room = CARRIED; g.player = 3; move(&g, EAST) == MOVED && g.player == 4; })')],
        ['You can always leave the cellar', isTrue('({ Game g = new_game(); g.player = 3; move(&g, NORTH) == MOVED && g.player == 2; })')],
      ],
    }),
    fnTask('expert', 'How far is it?', {
      prompt: 'Write a function `distance` that returns how many steps it takes from one room to another, or -1 if there is no way. Doors, light and keys don\'t matter here. Start with a list of distances: 0 for the first room, and -1 (unknown) for all others. Then go through all rooms again and again: from each room with a known distance, a room behind an exit that is still unknown is one step further.',
      above: BASE,
      write: c`int distance(const Game *game, int from, int to) {
    int steps[5] = {-1, -1, -1, -1, -1};
    steps[from] = 0;
    for (int round = 0; round < 5; round++) {
        for (int room = 0; room < 5; room++) {
            if (steps[room] != round) {
                continue;
            }
            for (int i = 0; i < 4; i++) {
                int next = game->rooms[room].exits[i];
                if (next != NO_EXIT && steps[next] == -1) {
                    steps[next] = round + 1;
                }
            }
        }
    }
    return steps[to];
}`,
      main: c`Game game = new_game();
printf("%d\n", distance(&game, 0, 4));
printf("%d\n", distance(&game, 1, 3));
game.rooms[2].exits[SOUTH] = NO_EXIT;
printf("%d\n", distance(&game, 0, 4));`,
      hint: 'In round 0, look only at rooms with 0 steps, in round 1 at those with 1 step, and so on. That way, you always find the shortest way. Five rounds are enough for five rooms.',
      shows: '3\n3\n-1',
      tests: [
        ['From a room to itself it is 0', isTrue('({ Game g = new_game(); distance(&g, 2, 2) == 0; })')],
        ['It finds the shorter of two ways', isTrue('({ Game g = new_game(); g.rooms[1].exits[EAST] = 4; distance(&g, 0, 4) == 2 && distance(&g, 0, 3) == 2; })')],
        ['An exit can lead in one direction only', isTrue('({ Game g = new_game(); g.rooms[4].exits[WEST] = NO_EXIT; distance(&g, 4, 3) == -1 && distance(&g, 3, 4) == 1; })')],
      ],
    }),
    fnTask('expert', 'Bring the crown home', {
      prompt: 'Now the game itself. First `look`. Then read words until the input ends. `take` and `drop` are followed by a second word, the item: show `OK` or `You can\'t`. `look` looks around. Any other word is a direction: after `MOVED`, look around, and otherwise show `No way`, `Too dark` or `Locked`. As soon as the player is in the hall with the crown, show `You win!` and stop.',
      headers: BS,
      starter: fnProgram([BASE, toDirection, findItem, take, has, move, look].join('\n\n'), c`const char *answers[] = {"", "No way", "Too dark", "Locked"};
Game game = new_game();
char word[20] = "", name[20] = "";
look(&game);
// Read the words`, BS),
      answer: fnProgram([BASE, toDirection, findItem, take, has, move, look].join('\n\n'), c`const char *answers[] = {"", "No way", "Too dark", "Locked"};
Game game = new_game();
char word[20] = "", name[20] = "";
look(&game);
while (scanf("%19s", word) == 1) {
    if (strcmp(word, "look") == 0) {
        look(&game);
    } else if (strcmp(word, "take") == 0 || strcmp(word, "drop") == 0) {
        scanf("%19s", name);
        bool worked = word[0] == 't' ? take(&game, name) : drop(&game, name);
        printf("%s\n", worked ? "OK" : "You can't");
    } else {
        Answer answer = move(&game, to_direction(word));
        if (answer == MOVED) {
            look(&game);
        } else {
            printf("%s\n", answers[answer]);
        }
    }
    if (game.player == 0 && has(&game, "crown")) {
        printf("You win!\n");
        break;
    }
}`, BS),
      hint: 'For `take` and `drop`, read the second word with another `scanf`. For a direction: `Answer answer = move(&game, to_direction(word));`. At the end of each round, check if the game is won.',
      input: 'north take key south east take lamp south east take crown west north west look\n',
      shows: `You are in the hall
You are in the garden
There is a key
OK
You are in the hall
You are in the kitchen
There is a lamp
OK
You are in the cellar
You are in the treasury
There is a crown
OK
You are in the cellar
You are in the kitchen
You are in the hall
You win!`,
      again: { input: 'fly east south take crown take lamp south east drop lamp look\n', shows: `You are in the hall
No way
You are in the kitchen
There is a lamp
Too dark
You can't
OK
You are in the cellar
Locked
OK
You are in the cellar
There is a lamp` },
    }),
  ],
  questions: [
    mc('How does a room know its neighbours?', ['By their index in the list of rooms', 'By their names', 'By their size', 'It doesn\'t'], 0,
      '`-1`, or `NO_EXIT`, means a wall.', fnGives('garden', BASE, c`Game game = new_game();
printf("%s\n", game.rooms[game.rooms[0].exits[NORTH]].name);`)),
    mc('What does it mean when `item->room` is `CARRIED`?', ['The player has the item', 'It is in room 2', 'It is lost', 'It lies in the hall'], 0,
      'It is a number that no room has.'),
    mc('How do you save the whole game?', ['Game saved = game;', 'By writing down each room', 'With strcpy', 'You can\'t'], 0,
      'Everything is in one struct.'),
    mc('Why must `move` check for `NOWHERE` before it looks at the exits?', ['It is 4, and exits has only the indexes 0 to 3', 'It is negative', 'It is a text', 'To save time'], 0,
      'Otherwise it would read outside the array.'),
    mc('You want a sixth room. What do you have to change?', ['Only the data and the sizes', 'Every function', 'The enum Direction', 'Nothing at all'], 0,
      'The functions work with whatever rooms there are. A name for the number of rooms would be even better than the 5.'),
    mc('Why is `Answer` an enum and not just `true` or `false`?', ['There are three different reasons why it didn\'t work', 'It is shorter', 'bool can\'t be returned', 'For the names of the rooms'], 0,
      'So the player can be told what is wrong.'),
  ],
})
