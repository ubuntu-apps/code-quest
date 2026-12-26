// Parts of a page: Pieces that stand alone. article, section and aside.
import { attribute, code, column, count, exists, fits, gap, makeTopic, mc, MDN, order, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const NEWS = '<main>\n  <h1>Village news</h1>\n  <article>\n    <h2>Goat elected mayor</h2>\n    <p>It was a close race.</p>\n  </article>\n  <article>\n    <h2>Bridge is a bridge again</h2>\n    <p>The river is disappointed.</p>\n  </article>\n</main>'

export default makeTopic({
  id: 'pieces',
  title: 'Pieces that stand alone',
  paragraphs: [
    'Inside of `main` there is often more than one thing: several posts, several chapters, a box with a tip. There are three elements for that.',
    `**\`article\`** is a piece that makes sense on its own: a news story, a post, a comment, a product. Ask yourself: could I cut it out and hang it on a wall?\n\n${code('<article>', '  <h2>Goat elected mayor</h2>', '  <p>It was a close race.</p>', '</article>')}`,
    `**\`section\`** is a part of something larger, like a chapter. It needs its heading, and it belongs to what stands around it:\n\n${code('<section>', '  <h2>How to get here</h2>', '  <p>Take the bus to the last stop, and then walk.</p>', '</section>')}`,
    `**\`aside\`** is something on the side: a tip, a word about the author, links to other posts. If you leave it out, nothing is missing:\n\n${code('<aside>', '  <p>Did you know? Goats can climb trees.</p>', '</aside>')}`,
    'An `article` can have a `header` and a `footer` of its own, for example with the date and the author. So these two aren\'t only for the whole page.',
    'Not sure? If it has no heading, it is probably no `section`. Then a `div` is fine. Nobody gets this right every time, and there is often more than one good answer.',
    'As before, you see no difference until you write some CSS. `main > article` with the sign `>` picks only the articles that stand **directly** in `main`, and not those inside another article.',
  ],
  sandboxCode: page('article {\n  border: 1px solid lightgray;\n  border-radius: 10px;\n  padding: 0 16px;\n  margin-bottom: 16px;\n}\n\naside {\n  background-color: lightyellow;\n  padding: 1px 16px;\n}', `${NEWS}\n<aside>\n  <p>Did you know? Goats can climb trees.</p>\n</aside>`),
  sandboxSnippets: [
    snippet('Header and footer of an article', page('article header, article footer {\n  color: gray;\n}', '<article>\n  <header>\n    <h2>Why I sold my drums</h2>\n    <p>By Tom</p>\n  </header>\n  <p>My neighbor bought them. She wanted some peace.</p>\n  <footer>3 comments</footer>\n</article>')),
    snippet('Chapters', page('section {\n  border-top: 2px solid teal;\n}', '<main>\n  <h1>Camping</h1>\n  <section>\n    <h2>What to pack</h2>\n    <p>Less.</p>\n  </section>\n  <section>\n    <h2>What to do when it rains</h2>\n    <p>Get wet.</p>\n  </section>\n</main>')),
    snippet('Comments are articles, too', page('article {\n  border-left: 3px solid orange;\n  padding-left: 12px;\n  margin: 12px 0;\n}\n\narticle article {\n  border-color: lightgray;\n}', '<article>\n  <h2>My sourdough</h2>\n  <p>It lives.</p>\n  <article>\n    <p>Ann: Mine escaped.</p>\n  </article>\n</article>')),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/article', 'MDN: The article element'),
  challenges: [
    task('easy', 'Two stories', {
      prompt: 'Each story, with its heading and its paragraph, makes sense on its own. Put each into the right element.',
      starter: '<h2>Snow in June</h2>\n<p>It was only the bakery\'s flour.</p>\n<h2>Snail wins race</h2>\n<p>The others are still running.</p>',
      hint: 'You need two `article` elements, each around an `h2` and a `p`.',
      solution: '<article>\n  <h2>Snow in June</h2>\n  <p>It was only the bakery\'s flour.</p>\n</article>\n<article>\n  <h2>Snail wins race</h2>\n  <p>The others are still running.</p>\n</article>',
      tests: [['There are two articles', count('article', 2)], ['The first is about the snow', text('article:first-of-type > h2', 'Snow in June')], ['The second is about the snail', text('article:last-of-type > h2', 'Snail wins race')], ['Each has its paragraph', count('article > h2 + p', 2)]],
    }),
    task('easy', 'On the side', {
      prompt: 'The last paragraph is only a tip. If you left it out, the recipe would still work. Put it into the element for such things.',
      starter: '<h1>Pancakes</h1>\n<p>Mix flour, milk and eggs. Fry.</p>\n<p>The first one always goes wrong. Give it to the dog.</p>',
      hint: 'The element is `aside`.',
      solution: '<h1>Pancakes</h1>\n<p>Mix flour, milk and eggs. Fry.</p>\n<aside>\n  <p>The first one always goes wrong. Give it to the dog.</p>\n</aside>',
      tests: [['The tip is in an `aside`', text('aside', 'The first one always goes wrong. Give it to the dog.')], ['The recipe isn\'t', text('body > p', 'Mix flour, milk and eggs. Fry.')]],
    }),
    task('easy', 'Give them a frame', {
      prompt: 'Make the two articles look like cards: a border of `1px solid silver`, corners of `8px`, a padding of `16px`, and `16px` of space below each.',
      starter: page('', NEWS),
      hint: 'One rule for `article` is enough for both.',
      solution: page('article {\n  border: 1px solid silver;\n  border-radius: 8px;\n  padding: 16px;\n  margin-bottom: 16px;\n}', NEWS),
      tests: [['They have a border', style('article', 'border', '1px solid silver')], ['Their corners are round', style('article', 'border-radius', '8px')], ['Their padding is 16 pixels', style('article', 'padding', '16px')], ['They are 16 pixels apart', gap('article', 16)]],
    }),
    task('medium', 'Three chapters', {
      prompt: 'This page about a hut has three parts, each with its heading. Put each into a `section`, all of them inside of `main`. The `h1` belongs to the whole page, so it stays outside of the sections.',
      starter: '<main>\n  <h1>Fox Hut</h1>\n  <h2>Sleeping</h2>\n  <p>There are eight beds and one hammock.</p>\n  <h2>Eating</h2>\n  <p>Soup, or soup.</p>\n  <h2>Getting there</h2>\n  <p>Three hours, all of them uphill.</p>\n</main>',
      hint: 'Each `section` starts before an `h2` and ends after the paragraph.',
      solution: '<main>\n  <h1>Fox Hut</h1>\n  <section>\n    <h2>Sleeping</h2>\n    <p>There are eight beds and one hammock.</p>\n  </section>\n  <section>\n    <h2>Eating</h2>\n    <p>Soup, or soup.</p>\n  </section>\n  <section>\n    <h2>Getting there</h2>\n    <p>Three hours, all of them uphill.</p>\n  </section>\n</main>',
      tests: [['There are three sections in `main`', count('main > section', 3)], ['Each starts with a heading', count('main > section > h2:first-child', 3)], ['Each has its paragraph', count('section > h2 + p', 3)], ['The `h1` stands before them', exists('main > h1:first-child')]],
    }),
    task('medium', 'Who wrote it?', {
      prompt: 'Give the article a `header` with its heading and the line about the author, and a `footer` with the number of comments. The text in the middle stays as it is.\n\nThe author and the comments are `gray`.',
      starter: page('', '<article>\n  <h2>My week without a phone</h2>\n  <p class="author">By Lena</p>\n  <p>It was only two days.</p>\n  <p class="comments">12 comments</p>\n</article>'),
      hint: 'Both parts stand **inside** the `article`. For the color you can use the classes.',
      solution: page('.author, .comments {\n  color: gray;\n}', '<article>\n  <header>\n    <h2>My week without a phone</h2>\n    <p class="author">By Lena</p>\n  </header>\n  <p>It was only two days.</p>\n  <footer>\n    <p class="comments">12 comments</p>\n  </footer>\n</article>'),
      tests: [['The heading is in the `header`', exists('article > header > h2')], ['The author, too', text('article > header > .author', 'By Lena')], ['The text is in the middle', text('header + p', 'It was only two days.')], ['The comments are in the `footer`', text('article > footer > .comments', '12 comments')], ['Author and comments are gray', style('.author, .comments', 'color', 'gray')], ['The text is still black', style('article > p', 'color', 'black')]],
    }),
    task('medium', 'Only the outer ones', {
      prompt: 'The comments below the post are articles as well, and now they have the same large frame as the post. Change the selector so that only the article **directly** in `main` gets it.',
      starter: page('article {\n  border: 3px solid teal;\n  padding: 16px;\n}', '<main>\n  <article>\n    <h2>How I learned to whistle</h2>\n    <p>Ask my family. They know every day of it.</p>\n    <article>\n      <p>Ben: Please stop.</p>\n    </article>\n    <article>\n      <p>Mom: So proud!</p>\n    </article>\n  </article>\n</main>'),
      hint: 'With a `>` instead of a space, only the direct children are meant.',
      solution: page('main > article {\n  border: 3px solid teal;\n  padding: 16px;\n}', '<main>\n  <article>\n    <h2>How I learned to whistle</h2>\n    <p>Ask my family. They know every day of it.</p>\n    <article>\n      <p>Ben: Please stop.</p>\n    </article>\n    <article>\n      <p>Mom: So proud!</p>\n    </article>\n  </article>\n</main>'),
      tests: [['The post has its frame', style('main > article', 'border', '3px solid teal')], ['The comments have none', style('article article', 'border-top-width', '0px')], ['They have no padding, either', style('article article', 'padding', '0px')], ['There are no classes', count('[class]', 0)]],
    }),
    task('hard', 'Text and tip', {
      prompt: 'Put the text and the tip side by side:\n\n- `main` is a row with a gap of `20px`\n- the `article` takes twice as much space as the tip: `flex: 2` and `flex: 1`\n- the `aside` has the background `honeydew`, a padding of `12px`, and a line on its left of `4px solid seagreen`',
      starter: page('', '<main>\n  <article>\n    <h1>Bees</h1>\n    <p>A bee visits about two thousand flowers a day, and complains about none of them.</p>\n  </article>\n  <aside>\n    <p>Leave some weeds in your garden.</p>\n  </aside>\n</main>'),
      hint: 'Three rules: `main`, `article` and `aside`.',
      solution: page('main {\n  display: flex;\n  gap: 20px;\n}\n\narticle {\n  flex: 2;\n}\n\naside {\n  flex: 1;\n  background-color: honeydew;\n  padding: 12px;\n  border-left: 4px solid seagreen;\n}', '<main>\n  <article>\n    <h1>Bees</h1>\n    <p>A bee visits about two thousand flowers a day, and complains about none of them.</p>\n  </article>\n  <aside>\n    <p>Leave some weeds in your garden.</p>\n  </aside>\n</main>'),
      tests: [['They stand side by side', row('main > *')], ['They are 20 pixels apart', gap('main > *', 20)], ['The text takes two parts', style('article', 'flex-grow', '2')], ['The tip takes one', style('aside', 'flex-grow', '1')], ['The tip has its background', style('aside', 'background-color', 'honeydew')], ['Its padding is 12 pixels', style('aside', 'padding', '12px')], ['It has a line on the left', style('aside', 'border-left', '4px solid seagreen')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'Find the right word', {
      prompt: 'Every part of this page is a `div`. Choose for each what it really is, and remove its class: `header`, `main`, `article`, `aside` or `footer`. Two of them are the same kind of thing.',
      starter: '<div class="top">\n  <p>The Daily Duck</p>\n</div>\n<div class="content">\n  <h1>Today</h1>\n  <div class="story">\n    <h2>Pond is wet</h2>\n    <p>Experts are not surprised.</p>\n  </div>\n  <div class="story">\n    <h2>Bread is bad for ducks</h2>\n    <p>Give them peas.</p>\n  </div>\n  <div class="tip">\n    <p>Read also: Swans, and why they are like that</p>\n  </div>\n</div>\n<div class="bottom">\n  <p>Printed on water</p>\n</div>',
      hint: 'The stories make sense on their own. The tip stands on the side.',
      solution: '<header>\n  <p>The Daily Duck</p>\n</header>\n<main>\n  <h1>Today</h1>\n  <article>\n    <h2>Pond is wet</h2>\n    <p>Experts are not surprised.</p>\n  </article>\n  <article>\n    <h2>Bread is bad for ducks</h2>\n    <p>Give them peas.</p>\n  </article>\n  <aside>\n    <p>Read also: Swans, and why they are like that</p>\n  </aside>\n</main>\n<footer>\n  <p>Printed on water</p>\n</footer>',
      tests: [['The name is in the `header`', text('body > header', 'The Daily Duck')], ['The heading is in `main`', text('body > main > h1', 'Today')], ['There are two articles in `main`', count('main > article', 2)], ['Each has its heading', count('article > h2', 2)], ['The tip is in an `aside`', exists('main > aside > p')], ['The last line is in the `footer`', text('body > footer', 'Printed on water')], ['There is no `div` anymore', count('div', 0)], ['There are no classes', count('[class]', 0)]],
    }),
    task('expert', 'A post with comments', {
      prompt: 'Write the HTML and the CSS for a post in `main`, without classes:\n\n- an `article` with an `h1` that says `I fixed the tap`, and a paragraph with `Now it drips in a different rhythm.`\n- in this article, below the text, a `section` with an `h2` that says `Comments`\n- in the section, two articles with one paragraph each: `Ida: Can you dance to it?` and `Omar: Call a plumber.`\n- the comments have the background `whitesmoke`, corners of `10px`, a padding of `12px`, and `10px` of space above each\n- the outer article has no background',
      hint: 'The comments are `section article`, or `article article`.',
      solution: page('section article {\n  background-color: whitesmoke;\n  border-radius: 10px;\n  padding: 12px;\n  margin-top: 10px;\n}', '<main>\n  <article>\n    <h1>I fixed the tap</h1>\n    <p>Now it drips in a different rhythm.</p>\n    <section>\n      <h2>Comments</h2>\n      <article>\n        <p>Ida: Can you dance to it?</p>\n      </article>\n      <article>\n        <p>Omar: Call a plumber.</p>\n      </article>\n    </section>\n  </article>\n</main>'),
      tests: [['The post is in `main`', text('main > article > h1', 'I fixed the tap')], ['Its text is right', text('main > article > p', 'Now it drips in a different rhythm.')], ['The comments have a `section` with a heading', text('main > article > section > h2', 'Comments')], ['There are two comments in it', count('section > article', 2)], ['The first is by Ida', text('section > article:nth-of-type(1) > p', 'Ida: Can you dance to it?')], ['The second is by Omar', text('section > article:nth-of-type(2) > p', 'Omar: Call a plumber.')], ['The comments have a background', style('section > article', 'background-color', 'whitesmoke')], ['Their corners are round', style('section > article', 'border-radius', '10px')], ['Their padding is 12 pixels', style('section > article', 'padding', '12px')], ['10 pixels above each', style('section > article', 'margin-top', '10px')], ['The post has no background', style('main > article', 'background-color', 'transparent')], ['There are no classes', count('[class]', 0)]],
    }),
    task('expert', 'The front page', {
      prompt: 'Style the front page of a newspaper, without changing the HTML:\n\n- the first article is the big one: background `black`, `white` text, a padding of `20px`, and its `h2` is `32px` big\n- the articles below it only have a line on top, `1px solid gray`, and a padding of `12px 0`\n- in every article, the paragraph in the `footer` is `14px` big\n- the `aside` stands between two lines, `3px solid black` above and below, and has a padding of `12px`',
      starter: page('', '<main>\n  <article>\n    <h2>Moon confirmed</h2>\n    <p>It was there again last night.</p>\n    <footer>\n      <p>By our man on the roof</p>\n    </footer>\n  </article>\n  <article>\n    <h2>Cheese prices stable</h2>\n    <p>The two are not connected.</p>\n    <footer>\n      <p>By our woman at the market</p>\n    </footer>\n  </article>\n  <article>\n    <h2>Sofa found</h2>\n    <p>It was in the living room.</p>\n    <footer>\n      <p>By the sofa\'s owner</p>\n    </footer>\n  </article>\n  <aside>\n    <p>Tomorrow: the sun, an update</p>\n  </aside>\n</main>'),
      hint: '`article:first-of-type` is the big one, and `article:not(:first-of-type)` are the others.',
      solution: page('article:first-of-type {\n  background-color: black;\n  color: white;\n  padding: 20px;\n}\n\narticle:first-of-type h2 {\n  font-size: 32px;\n}\n\narticle:not(:first-of-type) {\n  border-top: 1px solid gray;\n  padding: 12px 0;\n}\n\narticle footer p {\n  font-size: 14px;\n}\n\naside {\n  border-top: 3px solid black;\n  border-bottom: 3px solid black;\n  padding: 12px;\n}', '<main>\n  <article>\n    <h2>Moon confirmed</h2>\n    <p>It was there again last night.</p>\n    <footer>\n      <p>By our man on the roof</p>\n    </footer>\n  </article>\n  <article>\n    <h2>Cheese prices stable</h2>\n    <p>The two are not connected.</p>\n    <footer>\n      <p>By our woman at the market</p>\n    </footer>\n  </article>\n  <article>\n    <h2>Sofa found</h2>\n    <p>It was in the living room.</p>\n    <footer>\n      <p>By the sofa\'s owner</p>\n    </footer>\n  </article>\n  <aside>\n    <p>Tomorrow: the sun, an update</p>\n  </aside>\n</main>'),
      tests: [['The first article is black', style('article:first-of-type', 'background-color', 'black')], ['Its text is white', style('article:first-of-type', 'color', 'white')], ['Its padding is 20 pixels', style('article:first-of-type', 'padding', '20px')], ['Its heading is 32 pixels big', style('article:first-of-type h2', 'font-size', '32px')], ['The others have a line on top', style('article:not(:first-of-type)', 'border-top', '1px solid gray')], ['The first has none', style('article:first-of-type', 'border-top-width', '0px')], ['Their padding is right', style('article:not(:first-of-type)', 'padding', '12px 0')], ['They have no background', style('article:not(:first-of-type)', 'background-color', 'transparent')], ['The last lines are 14 pixels big', style('article footer p', 'font-size', '14px')], ['The text above them isn\'t', style('article > p', 'font-size', '16px')], ['The `aside` has a line above', style('aside', 'border-top', '3px solid black')], ['And one below', style('aside', 'border-bottom', '3px solid black')], ['Its padding is 12 pixels', style('aside', 'padding', '12px')], ['There are no classes', count('[class]', 0)]],
    }),
  ],
  questions: [
    mc('Which element is best for a news story?', ['`article`', '`section`', '`aside`', '`span`'], 0, 'It makes sense on its own.'),
    mc('What does a `section` nearly always have?', ['A heading', 'A picture', 'A border', 'A link'], 0, 'It is like a chapter. Without a heading, a `div` is probably better.'),
    mc('What belongs in an `aside`?', ['A tip that nobody would miss', 'The most important sentence', 'The main menu', 'The title of the page'], 0, 'It stands beside the topic, not in it.'),
    mc('May an `article` have its own `header`?', ['Yes, for example with the title and the author', 'No, there is one per page', 'Only if the page has none', 'Only in the footer'], 0, '`header` and `footer` can belong to an article, too.', shows('<article><header><h2>a</h2></header></article>', exists('article > header'))),
    mc('What does `main > article` pick?', ['Articles that stand directly in `main`', 'All articles on the page', 'Only the first article', 'Everything in `main`'], 0, 'The `>` means: direct children only.', shows('<style>main > article { color: red; }</style><main><article>a</article><div><article>b</article></div></main>', style('div article', 'color', 'black'))),
    mc('What is a comment below a post?', ['An `article` in an `article`', 'A `main` in a `footer`', 'A `title`', 'Always a `nav`'], 0, 'It has its own author, and makes sense on its own.'),
    mc('Is a box that is only there for a background a `section`?', ['No, take a `div`', 'Yes, always', 'Yes, if it is blue', 'No, take a `main`'], 0, 'The elements with a meaning are not for looks.'),
    mc('Where does the word "aside" fit in a theater?', ['An actor says something beside the play', 'The whole play', 'The name of the play', 'The end of the play'], 0, 'That is what the element is, too: something said on the side.'),
    qShort('A product in a shop makes sense on its own. Which element fits best? Write only its name.', 'article', 'Posts, comments and news stories are articles, too.'),
  ],
})
