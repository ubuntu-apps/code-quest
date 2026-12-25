// Structs side quest (medium): Sports day. Lesson, Try-it snippets, challenges and quiz.
import { after, c, fnGives, fnProgram, fnTask, isTrue, makeProject, mc, snippet } from '../_builders.mjs'

const H = ['stdbool.h', 'stdlib.h', 'string.h']
const MATCH = c`typedef struct {
    char home[20];
    char away[20];
    int home_goals;
    int away_goals;
} Match;`
const TABLE = c`typedef struct {
    char name[20];
    int games, points, scored, conceded;
} Team;

typedef struct {
    Team teams[20];
    int count;
} Table;`
const readMatch = c`bool read_match(const char line[], Match *match) {
    Match m = {0};
    if (sscanf(line, "%19s %d - %d %19s", m.home, &m.home_goals, &m.away_goals, m.away) != 4) {
        return false;
    }
    if (m.home_goals < 0 || m.away_goals < 0 || strcmp(m.home, m.away) == 0) {
        return false;
    }
    *match = m;
    return true;
}`
const getTeam = c`Team *get_team(Table *table, const char name[]) {
    for (int i = 0; i < table->count; i++) {
        if (strcmp(table->teams[i].name, name) == 0) {
            return &table->teams[i];
        }
    }
    if (table->count == 20) {
        return NULL;
    }
    Team *team = &table->teams[table->count];
    table->count++;
    *team = (Team){0};
    snprintf(team->name, sizeof(team->name), "%s", name);
    return team;
}`
const addResult = c`void add_result(Team *team, int scored, int conceded) {
    team->games++;
    team->scored += scored;
    team->conceded += conceded;
    if (scored > conceded) {
        team->points += 3;
    } else if (scored == conceded) {
        team->points += 1;
    }
}`
const ranking = c`int ranking(const void *a, const void *b) {
    const Team *x = a;
    const Team *y = b;
    int x_difference = x->scored - x->conceded;
    int y_difference = y->scored - y->conceded;
    if (x->points != y->points) {
        return y->points - x->points;
    }
    if (x_difference != y_difference) {
        return y_difference - x_difference;
    }
    if (x->scored != y->scored) {
        return y->scored - x->scored;
    }
    return strcmp(x->name, y->name);
}`
const ALL = [MATCH, TABLE, readMatch, getTeam, addResult, ranking].join('\n\n')

export default makeProject('medium', {
  id: 'proj_sports_day',
  title: 'Sports day',
  paragraphs: [
    'The school has a football day. Someone types in the results, and your program makes the table:',
    '```text\nReds 3 - 1 Blues\nBlues 2 - 2 Lions\nLions 0 - 1 Reds\n\n1. Reds    2  4:1   6\n2. Lions   2  2:3   1\n3. Blues   2  3:5   1\n```',
    'There are two kinds of rows. A `Match` is one line of the input. A `Team` is one line of the table, with its games, points and goals. A `Table` holds all the teams and their number.',
    'A win gives 3 points, a draw 1, and a defeat 0. Each match counts for **two** teams. For the home team, 3 - 1 means 3 scored and 1 conceded (let in), and for the other team it is just the other way round.',
    'Nobody tells you the names of the teams first. A team gets its row when its name comes up for the first time.',
    'At equal points, the better goal difference counts, then the number of goals, and at last the name.',
  ],
  sandboxCode: fnProgram(MATCH, c`Match m = {"Reds", "Blues", 3, 1};
printf("%s against %s\n", m.home, m.away);
if (m.home_goals > m.away_goals) {
    printf("%s win\n", m.home);
}`),
  sandboxSnippets: [
    snippet('Read a line', fnProgram('// In sscanf, the - must really be there', c`char home[20] = "", away[20] = "";
int a = 0, b = 0;
int read = sscanf("Reds 3 - 1 Blues", "%19s %d - %d %19s", home, &a, &b, away);
printf("%d parts: %s, %d, %d, %s\n", read, home, a, b, away);`)),
    snippet('Columns', fnProgram('// %-8s fills up on the right, %3d on the left', c`printf("%-8s%3d\n", "Reds", 6);
printf("%-8s%3d\n", "Lions", 10);`)),
  ],
  challenges: [
    fnTask('easy', 'One result', {
      prompt: 'Write a function `add_result` that adds one game to a team: the number of games, the goals `scored` and `conceded`, and the points (3 for a win, 1 for a draw).',
      above: TABLE,
      write: addResult,
      main: c`Team reds = {.name = "Reds"};
add_result(&reds, 3, 1);
add_result(&reds, 2, 2);
add_result(&reds, 0, 1);
printf("%d games, %d points, %d:%d\n", reds.games, reds.points, reds.scored, reds.conceded);`,
      hint: 'The parameters are `Team *team, int scored, int conceded`. Compare the two numbers for the points.',
      shows: '3 games, 4 points, 5:4',
      tests: [after('Team t = {.name = "A", .points = 5}', 'add_result(&t, 0, 2)', 't.points == 5 && t.games == 1 && t.conceded == 2')],
    }),
    fnTask('medium', 'Read a match', {
      prompt: 'Write a function `read_match` that takes a line such as `Reds 3 - 1 Blues` and fills in a `Match`. It returns `false`, and leaves the caller\'s match alone, if a part is missing, if the goals are negative, or if a team plays against itself.',
      headers: ['stdbool.h', 'string.h'],
      above: MATCH,
      write: readMatch,
      main: c`const char *lines[4] = {"Reds 3 - 1 Blues", "Reds 3 Blues", "Reds 1 - 1 Reds", "Lions 0 - 0 Reds"};
for (int i = 0; i < 4; i++) {
    Match m = {0};
    if (read_match(lines[i], &m)) {
        printf("%s %d, %s %d\n", m.home, m.home_goals, m.away, m.away_goals);
    } else {
        printf("Wrong line\n");
    }
}`,
      hint: 'Use `sscanf(line, "%19s %d - %d %19s", …)` with a match of your own. It must return 4. Check the rest, and at the end `*match = m;`.',
      shows: 'Reds 3, Blues 1\nWrong line\nWrong line\nLions 0, Reds 0',
      tests: [
        ['A wrong line changes nothing', isTrue('({ Match m = {"X", "Y", 7, 8}; !read_match("Reds 1 - 1 Reds", &m) && m.home_goals == 7 && strcmp(m.home, "X") == 0; })')],
        ['An empty line is wrong', isTrue('({ Match m = {0}; !read_match("", &m); })')],
      ],
    }),
    fnTask('medium', 'A row for each team', {
      prompt: 'Write a function `get_team` that returns a pointer to the row of a team. If the team isn\'t in the table yet, it gets a new row with its name, and 0 for everything else. If there is no room (20 teams), return `NULL`.',
      headers: ['string.h'],
      above: TABLE,
      write: getTeam,
      main: c`Table table = {0};
get_team(&table, "Reds")->points = 3;
get_team(&table, "Blues")->points = 1;
get_team(&table, "Reds")->points += 3;
for (int i = 0; i < table.count; i++) {
    printf("%s %d\n", table.teams[i].name, table.teams[i].points);
}`,
      hint: 'Look for the name first. If it isn\'t there, take `&table->teams[table->count]`, add 1 to the count, and copy the name with `snprintf`.',
      shows: 'Reds 6\nBlues 1',
      tests: [
        ['The 21st team gives NULL', isTrue('({ static Table t; char n[10]; for (int i = 0; i < 20; i++) { snprintf(n, 10, "T%d", i); get_team(&t, n); } t.count == 20 && get_team(&t, "New") == NULL && get_team(&t, "T19") == &t.teams[19]; })')],
      ],
    }),
    fnTask('hard', 'Who is first?', {
      prompt: 'Write a function `ranking` for `qsort`. More points come first. Then the better goal difference (scored minus conceded), then more goals scored, and then the names in alphabetical order.',
      headers: ['stdlib.h', 'string.h'],
      above: TABLE,
      write: ranking,
      main: c`Team teams[5] = {
    {"Reds", 2, 3, 4, 4},
    {"Blues", 2, 3, 5, 4},
    {"Lions", 2, 6, 2, 0},
    {"Bears", 2, 3, 6, 5},
    {"Ants", 2, 3, 4, 4}
};
qsort(teams, 5, sizeof(teams[0]), ranking);
for (int i = 0; i < 5; i++) {
    printf("%s\n", teams[i].name);
}`,
      hint: 'Work out both differences first. Then check one rule after the other, and return as soon as something is different.',
      shows: 'Lions\nBears\nBlues\nAnts\nReds',
      again: { swap: [['{"Reds", 2, 3, 4, 4}', '{"Reds", 2, 6, 3, 0}']], shows: 'Reds\nLions\nBears\nBlues\nAnts' },
    }),
    fnTask('hard', 'One match, two teams', {
      prompt: 'Write a function `play` that puts a match into the table, for both teams. Then write `goals`, which returns how many goals were scored by all teams together.',
      headers: ['string.h'],
      above: [MATCH, TABLE, getTeam, addResult].join('\n\n'),
      write: c`void play(Table *table, const Match *match) {
    Team *home = get_team(table, match->home);
    Team *away = get_team(table, match->away);
    if (home == NULL || away == NULL) {
        return;
    }
    add_result(home, match->home_goals, match->away_goals);
    add_result(away, match->away_goals, match->home_goals);
}

int goals(const Table *table) {
    int sum = 0;
    for (int i = 0; i < table->count; i++) {
        sum += table->teams[i].scored;
    }
    return sum;
}`,
      main: c`Table table = {0};
Match matches[3] = {{"Reds", "Blues", 3, 1}, {"Blues", "Lions", 2, 2}, {"Lions", "Reds", 0, 1}};
for (int i = 0; i < 3; i++) {
    play(&table, &matches[i]);
}
for (int i = 0; i < table.count; i++) {
    Team t = table.teams[i];
    printf("%s %d %d:%d\n", t.name, t.points, t.scored, t.conceded);
}
printf("%d goals\n", goals(&table));`,
      hint: 'Get both teams with `get_team`. Call `add_result` twice, and swap the goals for the away team. The parameters are `Table *table, const Match *match`.',
      shows: 'Reds 6 4:1\nBlues 1 3:5\nLions 1 2:3\n9 goals',
      tests: [['An empty table has 0 goals', isTrue('({ Table t = {0}; goals(&t) == 0; })')]],
    }),
    fnTask('expert', 'The final table', {
      prompt: 'Read lines until the input ends. Lines that aren\'t a match are skipped, and counted. Then show the table, sorted, with this format for each team: `"%d. %-8s%2d %2d:%d %3d\\n"` for the place, name, games, goals scored and conceded, and points. If lines were skipped, show at the end for example `2 lines skipped`. All functions are ready.',
      headers: H,
      starter: fnProgram(ALL, c`Table table = {0};
char line[100] = "";
int skipped = 0;
// Read the lines, then show the table`, H),
      answer: fnProgram(ALL, c`Table table = {0};
char line[100] = "";
int skipped = 0;
while (fgets(line, 100, stdin) != NULL) {
    Match m = {0};
    if (!read_match(line, &m)) {
        skipped++;
        continue;
    }
    Team *home = get_team(&table, m.home);
    Team *away = get_team(&table, m.away);
    if (home != NULL && away != NULL) {
        add_result(home, m.home_goals, m.away_goals);
        add_result(away, m.away_goals, m.home_goals);
    }
}
qsort(table.teams, table.count, sizeof(table.teams[0]), ranking);
for (int i = 0; i < table.count; i++) {
    Team t = table.teams[i];
    printf("%d. %-8s%2d %2d:%d %3d\n", i + 1, t.name, t.games, t.scored, t.conceded, t.points);
}
if (skipped > 0) {
    printf("%d lines skipped\n", skipped);
}`, H),
      hint: 'Read with `fgets`, and give the line to `read_match`. If it is a match, call `add_result` for both teams. To sort: `qsort(table.teams, table.count, sizeof(table.teams[0]), ranking);`',
      input: 'Reds 3 - 1 Blues\nrain\nBlues 2 - 2 Lions\nLions 0 - 1 Reds\nReds 1 - 1 Reds\n',
      shows: '1. Reds     2  4:1   6\n2. Lions    2  2:3   1\n3. Blues    2  3:5   1\n2 lines skipped',
      again: { input: 'B 0 - 0 A\n', shows: '1. A        1  0:0   1\n2. B        1  0:0   1' },
    }),
  ],
  questions: [
    mc('Why are there two types, `Match` and `Team`?', ['A line of the input isn\'t a line of the table', 'C allows only four members', 'Names must be short', 'One is for reading, one is const'], 0,
      'Each type describes one kind of thing.'),
    mc('Reds 3 - 1 Blues. Which call is right for the Blues?', ['add_result(blues, 1, 3);', 'add_result(blues, 3, 1);', 'add_result(blues, 1, 1);', 'add_result(blues, 3, 3);'], 0,
      'They scored 1, and let in 3.', fnGives('0', `${TABLE}\n\n${addResult}`, c`Team blues = {.name = "Blues"};
add_result(&blues, 1, 3);
printf("%d\n", blues.points);`)),
    mc('Why does `get_team` return a pointer?', ['The caller can change the row in the table', 'A team is too large', 'To save time', 'It can\'t return a struct'], 0,
      'With a copy, the points in the table would stay the same.'),
    mc('Three teams play once against each other. How many games are in the column "games" altogether?', ['6', '3', '9', '2'], 0,
      'Three matches, and each counts for two teams.'),
    mc('Why does `read_match` fill in a match of its own first?', ['A wrong line then changes nothing for the caller', 'sscanf needs it', 'It is faster', 'match is const'], 0,
      'Only when everything is right, it is copied.'),
    mc('Two teams have equal points. What decides next in `ranking`?', ['The goal difference', 'The name', 'The number of games', 'Nothing'], 0,
      'Then the goals, and at last the name.'),
  ],
})
