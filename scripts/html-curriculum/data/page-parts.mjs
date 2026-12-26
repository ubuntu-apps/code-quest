// Parts of a page: stages in order, then the easy, medium and hard side quests. Each lives in its own file under page-parts/.
import bigParts from './page-parts/big-parts.mjs'
import menus from './page-parts/menus.mjs'
import pieces from './page-parts/pieces.mjs'
import headings from './page-parts/headings.mjs'
import openClose from './page-parts/open-close.mjs'
import meaning from './page-parts/meaning.mjs'
import jumping from './page-parts/jumping.mjs'
import everyone from './page-parts/everyone.mjs'
import families from './page-parts/families.mjs'
import extras from './page-parts/extras.mjs'
import news from './page-parts/project-news.mjs'
import guide from './page-parts/project-guide.mjs'
import cinema from './page-parts/project-cinema.mjs'

export const pagePartsTopics = [bigParts, menus, pieces, headings, openClose, meaning, jumping, everyone, families, extras, news, guide, cinema]
