// Grid: Less to write. repeat() and minmax().
import { codeHas, codeHasNot, column, count, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task } from '../_builders.mjs'
import { demo, has, inside, on, sheet, styled } from '../_css.mjs'

const N = (n) => Array.from({ length: n }, (_, i) => String(i + 1))
const TWELVE = inside('grid', 'cell', ...N(12))
const CELL = '.cell{background-color:mediumturquoise;padding:12px}'

export default makeTopic({
  id: 'repeat',
  title: 'Less to write',
  paragraphs: [
    'Seven times `1fr` is tiring to write and hard to count. `repeat` does it for you:',
    demo(sheet(`.grid{display:grid;grid-template-columns:repeat(4, 1fr);gap:8px} ${CELL}`), TWELVE),
    'First **how many**, then **what**. You can mix it with other columns: `200px repeat(3, 1fr)` is one wide column and three equal ones. You can also repeat a pattern: `repeat(2, 1fr 2fr)` is the same as `1fr 2fr 1fr 2fr`.',
    `**minmax** sets a smallest and a largest size. \`minmax(100px, 1fr)\` says: never narrower than 100 pixels, and otherwise one part of the rest:\n\n${demo(sheet(`.grid{display:grid;grid-template-columns:minmax(100px, 200px) 1fr;gap:8px} ${CELL}`), inside('grid', 'cell', 'Between 100 and 200', 'The rest'))}`,
    '**The trap with 1fr.** A column with `1fr` never gets narrower than its content. A long word or a wide picture can push it apart, and suddenly the "equal" columns aren\'t equal any more. `minmax(0, 1fr)` helps. You know that already: it is the brother of `min-width: 0`.',
    'So whenever columns have to be **exactly** equal, whatever stands in them: `repeat(3, minmax(0, 1fr))`.',
    'Both also work for rows.',
  ],
  sandboxCode: page(sheet(`.grid{display:grid;grid-template-columns:repeat(4, 1fr);gap:8px} ${CELL}`), TWELVE),
  sandboxSnippets: [
    snippet('A pattern', page(sheet(`.grid{display:grid;grid-template-columns:repeat(3, 1fr 2fr);gap:8px} ${CELL}`), TWELVE)),
    snippet('A long word', page(sheet(`.grid{display:grid;grid-template-columns:repeat(3, 1fr);gap:8px;margin-bottom:16px} .equal{grid-template-columns:repeat(3, minmax(0, 1fr))} ${CELL} .cell{overflow:hidden;text-overflow:ellipsis}`), `${inside('grid', 'cell', 'Pushed', 'Marmaladejarcollector', 'Pushed')}\n${inside('grid equal', 'cell', 'Equal', 'Marmaladejarcollector', 'Equal')}`)),
    snippet('A hundred boxes', page(sheet('.grid{display:grid;grid-template-columns:repeat(10, 1fr);gap:2px} .cell{background-color:mediumturquoise;aspect-ratio:1}'), inside('grid', 'cell', ...Array(100).fill('')))),
  ],
  readMore: MDN('Web/CSS/Reference/Values/repeat', 'MDN: repeat()'),
  challenges: [
    styled('easy', 'Write it shorter', {
      html: TWELVE, before: sheet(`.grid{display:grid;grid-template-columns:1fr 1fr 1fr 1fr 1fr 1fr;gap:4px} ${CELL}`), after: sheet(`.grid{display:grid;grid-template-columns:repeat(6, 1fr);gap:4px} ${CELL}`),
      prompt: 'Write the six columns with `repeat`. The page should look the same.',
      hint: '`repeat(6, 1fr)`',
      tests: [['There are six equal columns', style('.grid', 'grid-template-columns', 'repeat(6, 1fr)')], ['`repeat` does the work', has('\\.grid', 'grid-template(-columns)?', '[^;]*repeat\\(\\s*6')]],
    }),
    styled('easy', 'One wide, three narrow', {
      html: inside('grid', 'cell', 'Name', 'Mon', 'Tue', 'Wed', 'Ida', '3', '1', '4', 'Omar', '1', '5', '9'), before: sheet(`.grid{display:grid;grid-template-columns:repeat(4, 1fr);gap:4px} ${CELL}`), after: sheet(`.grid{display:grid;grid-template-columns:120px repeat(3, 1fr);gap:4px} ${CELL}`),
      prompt: 'The first column holds names. Make it `120px` wide. After it come three equal columns, written with `repeat`.',
      hint: 'First the `120px`, then a space, then the `repeat`.',
      tests: [['The columns are right', style('.grid', 'grid-template-columns', '120px repeat(3, 1fr)')], ['`repeat` writes the last three', has('\\.grid', 'grid-template(-columns)?', '[^;]*repeat\\(\\s*3')]],
    }),
    styled('easy', 'Between two sizes', {
      html: inside('page', 'part', 'The menu', 'The page'), before: sheet('.page{display:grid;grid-template-columns:1fr 1fr;gap:12px} .part{background-color:thistle;padding:16px}'), after: sheet('.page{display:grid;grid-template-columns:minmax(120px, 220px) 1fr;gap:12px} .part{background-color:thistle;padding:16px}'),
      prompt: 'The left column should never be narrower than `120px`, and never wider than `220px`. The right one takes the rest.',
      hint: '`minmax(120px, 220px)`, and then `1fr`.',
      tests: [['The columns are right', has('\\.page', 'grid-template(-columns)?', '[^;]*minmax\\(\\s*120px\\s*,\\s*220px\\s*\\)\\s+1fr')], ['They stand side by side', row('.part')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'A pattern', {
      html: inside('list', 'cell', 'Ida', '12', 'Omar', '9', 'Lea', '31', 'Max', '0'), before: sheet('.list{display:grid;gap:4px} .cell{background-color:palegoldenrod;padding:10px}'), after: sheet('.list{display:grid;grid-template-columns:repeat(2, 1fr 50px);gap:4px} .cell{background-color:palegoldenrod;padding:10px}'),
      prompt: 'Names and points should stand like this: name, points, name, points. The columns for the names share the width, and those for the points are `50px` wide. Write the pattern **once**, and repeat it twice.',
      hint: 'After the comma, there may be two values: `1fr 50px`.',
      tests: [['The columns are right', style('.list', 'grid-template-columns', '1fr 50px 1fr 50px')], ['The pattern is repeated', has('\\.list', 'grid-template(-columns)?', '[^;]*repeat\\(\\s*2\\s*,\\s*1fr\\s+50px')], ['Four stand side by side', row('.cell:nth-child(-n+4)', PHONE)]],
    }),
    styled('medium', 'Really equal', {
      html: inside('names', 'name', 'Bo', 'Bartholomew-Maximilian-the-Third', 'Jo'), before: sheet('.names{display:grid;grid-template-columns:repeat(3, 1fr);gap:8px} .name{background-color:lightcoral;padding:10px;overflow-wrap:break-word}'), after: sheet('.names{display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));gap:8px} .name{background-color:lightcoral;padding:10px;overflow-wrap:break-word}'),
      prompt: 'One name is very long, and takes the space of the others. Make the three columns **exactly** equal, whatever stands in them.',
      hint: 'Instead of `1fr`, write `minmax(0, 1fr)`.',
      tests: [['The columns may get narrower than their content', has('\\.names', 'grid-template(-columns)?', '[^;]*minmax\\(\\s*0(px)?\\s*,\\s*1fr')], ['There are still three', row('.name', PHONE)], ['The columns are equal', style('.names', 'grid-template-columns', 'repeat(3, minmax(0, 1fr))', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'Rows, too', {
      html: inside('board', 'field', ...Array(12).fill('')), after: sheet('.board{display:grid;grid-template-columns:repeat(4, 1fr);grid-template-rows:repeat(3, 70px);gap:6px} .field{background-color:slateblue;border-radius:50%}'),
      prompt: 'Build four equal columns and three rows of `70px`, both with `repeat`. The gap is `6px`. The fields are `slateblue`, with corners of `50%`.',
      hint: '`repeat(3, 70px)` for the rows.',
      tests: [...on('.board', { 'There are four columns': 'grid-template-columns: repeat(4, 1fr)', 'And three rows of 70 pixels': 'grid-template-rows: repeat(3, 70px)', 'The gap is 6 pixels': 'column-gap: 6px' }), ['`repeat` is there twice', codeHas('repeat\\([^}]*repeat\\(')], ...on('.field', { 'The fields are blue': 'background-color: slateblue', 'They are round': 'border-radius: 50%' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'Three sizes of screens', {
      html: inside('shelf', 'book', 'Fog', 'More fog', 'Where was I?', 'The end', 'The beginning', 'Index'), after: sheet('.shelf{display:grid;grid-template-columns:repeat(2, 1fr);gap:14px} .book{background-color:rosybrown;color:white;padding:40px 12px} @media (min-width:600px){.shelf{grid-template-columns:repeat(3, 1fr)}} @media (min-width:900px){.shelf{grid-template-columns:repeat(6, 1fr)}}'),
      prompt: 'Start with the phone:\n\n- two equal columns with a gap of `14px`\n- from `600px` on (`min-width`), three columns\n- from `900px` on, six columns\n\nThe books are `rosybrown` with `white` text, and have a padding of `40px 12px`. Write all the columns with `repeat`.',
      hint: 'Two `@media`, the one with 900 at the end. Otherwise the one with 600 would win again.',
      tests: [['On a phone, there are two columns', style('.shelf', 'grid-template-columns', 'repeat(2, 1fr)', PHONE)], ['On a tablet, three', style('.shelf', 'grid-template-columns', 'repeat(3, 1fr)', 700)], ['On a wide screen, six', style('.shelf', 'grid-template-columns', 'repeat(6, 1fr)', 1000)], ['The gap is 14 pixels', style('.shelf', 'column-gap', '14px')], ...on('.book', { 'The books are brown': 'background-color: rosybrown', 'Their text is white': 'color: white', 'They have a padding': 'padding: 40px 12px' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'Tiles that grow', {
      html: inside('tiles', 'tile', 'Rain', 'It has been raining since Tuesday, and the ducks have opened an office', 'Sun', 'Wind'), after: sheet('.tiles{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));grid-auto-rows:minmax(100px, auto);gap:10px} .tile{background-color:cornflowerblue;color:white;padding:14px;border-radius:12px}'),
      prompt: '- two exactly equal columns, which may get narrower than their content\n- every row is at least `100px` high, and higher if the text needs it\n- the gap is `10px`\n- the tiles are `cornflowerblue` with `white` text, a padding of `14px`, and corners of `12px`',
      hint: '`minmax` appears twice: `minmax(0, 1fr)` for the columns, and `minmax(100px, auto)` for the rows.',
      tests: [['There are two equal columns', style('.tiles', 'grid-template-columns', 'repeat(2, minmax(0, 1fr))')], ['They may get narrow', has('\\.tiles', 'grid-template(-columns)?', '[^;]*minmax\\(\\s*0(px)?\\s*,\\s*1fr')], ...on('.tiles', { 'The rows are at least 100 pixels high': 'grid-auto-rows: minmax(100px, auto)', 'The gap is 10 pixels': 'column-gap: 10px' }), ...on('.tile', { 'The tiles are blue': 'background-color: cornflowerblue', 'Their text is white': 'color: white', 'They have a padding': 'padding: 14px', 'Their corners are round': 'border-radius: 12px' }), ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'A plan for the week', {
      prompt: 'Write a table for three people and three days with a grid. In a `div` with the class `plan` stand sixteen `span`, row by row. First an empty one, then `Mon`, `Tue`, `Wed`. Then a name and three times `✓` or `–`, for `Ida`, `Omar` and `Lea`.\n\n- the first column is between `70px` and `140px` wide. The other three share the rest, written with `repeat`\n- all rows are `44px` high\n- the gap is `1px`, and the plan is `silver`, so the gaps look like lines. The `span` are `white`',
      starter: page('', ''),
      hint: '`minmax(70px, 140px) repeat(3, 1fr)` and `grid-auto-rows: 44px`.',
      solution: page(sheet('.plan{display:grid;grid-template-columns:minmax(70px, 140px) repeat(3, 1fr);grid-auto-rows:44px;gap:1px;background-color:silver} .plan span{background-color:white}'), `<div class="plan">\n${['', 'Mon', 'Tue', 'Wed', 'Ida', '✓', '–', '✓', 'Omar', '–', '–', '✓', 'Lea', '✓', '✓', '–'].map((words) => `  <span>${words}</span>`).join('\n')}\n</div>`),
      tests: [['There are sixteen fields', count('.plan > span', 16)], ['The first one is empty', count('.plan > span:first-child:empty', 1)], ['The first column has two limits', has('\\.plan', 'grid-template(-columns)?', '[^;]*minmax\\(\\s*70px\\s*,\\s*140px')], ['The others share the rest', has('\\.plan', 'grid-template(-columns)?', '[^;]*repeat\\(\\s*3\\s*,')], ['Four stand side by side', row('.plan > :nth-child(-n+4)', PHONE)], ['The names stand below each other', column('.plan > :nth-child(4n+1)')], ...on('.plan', { 'The rows are 44 pixels high': 'grid-auto-rows: 44px', 'The lines are 1 pixel wide': 'column-gap: 1px', 'They are silver': 'background-color: silver' }), ['The fields are white', style('.plan > span', 'background-color', 'white')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'A picture of boxes', {
      prompt: 'Draw a heart from small squares. In a `div` with the class `pixels` stand 25 `div`, five in each row. The ones that belong to the heart have the class `on`:\n\n```text\n. X . X .\nX X X X X\nX X X X X\n. X X X .\n. . X . .\n```\n\n- five columns of `30px`, and rows of `30px`, both with `repeat`, and a gap of `2px`\n- the squares are `mistyrose`, and those with `on` are `crimson`',
      starter: page('', ''),
      hint: 'There are 16 squares with the class `on`.',
      solution: page(sheet('.pixels{display:grid;grid-template-columns:repeat(5, 30px);grid-template-rows:repeat(5, 30px);gap:2px} .pixels div{background-color:mistyrose} .pixels .on{background-color:crimson}'), `<div class="pixels">\n${[...'.X.X.XXXXXXXXXX.XXX...X..'].map((sign) => (sign === 'X' ? '  <div class="on"></div>' : '  <div></div>')).join('\n')}\n</div>`),
      tests: [['There are 25 squares', count('.pixels > div', 25)], ['16 belong to the heart', count('.pixels > .on', 16)], ['The first row is right', count('.pixels > .on:nth-child(2), .pixels > .on:nth-child(4)', 2)], ['The corners are empty', count('.pixels > :nth-child(1):not(.on), .pixels > :nth-child(5):not(.on), .pixels > :nth-child(21):not(.on), .pixels > :nth-child(25):not(.on)', 4)], ['The tip is right', count('.pixels > .on:nth-child(23)', 1)], ...on('.pixels', { 'There are five columns': 'grid-template-columns: repeat(5, 30px)', 'And five rows': 'grid-template-rows: repeat(5, 30px)', 'The gap is 2 pixels': 'column-gap: 2px' }), ['`repeat` does the work', codeHasNot('30px\\s+30px')], ['The heart is red', style('.on', 'background-color', 'crimson')], ['The rest is pale', style('.pixels > :not(.on)', 'background-color', 'mistyrose')]],
    }),
  ],
  questions: [
    mc('What does `repeat(5, 1fr)` stand for?', ['Five equal columns', 'One column of five parts', 'Five rows of one pixel', 'A page that loads five times'], 0, 'First how many, then what.', shows(page(sheet('div{display:grid;grid-template-columns:repeat(5, 1fr)}'), '<div><p>1</p><p>2</p><p>3</p><p>4</p><p>5</p></div>'), row('p'))),
    mc('`repeat(2, 100px 1fr)` makes how many columns?', ['Four', 'Two', 'Three', 'One'], 0, 'The pattern has two values, and it is there twice.', shows(page(sheet('div{display:grid;grid-template-columns:repeat(2, 100px 1fr)}'), '<div><p>1</p><p>2</p><p>3</p><p>4</p></div>'), row('p'))),
    mc('What does `minmax(150px, 1fr)` mean?', ['At least 150 pixels, otherwise a part of the rest', 'At most 150 pixels', 'Between 1 and 150 pixels', 'Exactly 150 pixels'], 0, 'First the smallest, then the largest size.'),
    mc('Three columns with `1fr` aren\'t equally wide. What is the reason?', ['The content of one is too wide', '`1fr` is a random width', 'The page is too narrow for `fr`', 'There is a `gap`'], 0, 'A `1fr` column never gets narrower than its content.'),
    mc('What is the cure?', ['`minmax(0, 1fr)`', '`1fr 0`', '`repeat(0, 1fr)`', '`max-width: 1fr`'], 0, 'Then a column may get narrower than its content.'),
    mc('How do you write one column of `200px` and four equal ones?', ['`200px repeat(4, 1fr)`', '`repeat(5, 200px)`', '`200px 4fr`', '`repeat(4, 200px 1fr)`'], 0, '`repeat` can stand next to other values.'),
    mc('Does `repeat` work for rows?', ['Yes, in `grid-template-rows`', 'No, only for columns', 'Only on phones', 'Only with `fr`'], 0, 'For example `repeat(3, 80px)`.', shows(page(sheet('div{display:grid;grid-template-rows:repeat(3, 80px)}'), '<div><p>a</p></div>'), style('div', 'grid-template-rows', '80px 80px 80px'))),
    mc('Which rows let a tile grow with its text?', ['`minmax(100px, auto)`', '`100px`', '`minmax(auto, 100px)`', '`repeat(100px)`'], 0, 'At least 100 pixels, and more if needed.'),
    qShort('How do you write eight equal columns with `repeat`? Write only the value.', 'repeat(8, 1fr)', 'First how many, then what.'),
  ],
})
