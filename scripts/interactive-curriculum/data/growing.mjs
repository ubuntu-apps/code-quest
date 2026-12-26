// Lists that grow: stages in order, then the easy, medium and hard side quests. Each lives in its own file under growing/.
import make from './growing/make.mjs'
import where from './growing/where.mjs'
import removing from './growing/removing.mjs'
import moving from './growing/moving.mjs'
import template from './growing/template.mjs'
import counting from './growing/counting.mjs'
import sorting from './growing/sorting.mjs'
import filtering from './growing/filtering.mjs'
import rows from './growing/rows.mjs'
import changing from './growing/changing.mjs'
import shopping from './growing/project-shopping.mjs'
import board from './growing/project-board.mjs'
import playlist from './growing/project-playlist.mjs'

export const growingTopics = [make, where, removing, moving, template, counting, sorting, filtering, rows, changing, shopping, board, playlist]
