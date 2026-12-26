// Grid: stages in order, then the easy, medium and hard side quests. Each lives in its own file under grid/.
import columns from './grid/columns.mjs'
import rows from './grid/rows.mjs'
import repeat from './grid/repeat.mjs'
import spanning from './grid/spanning.mjs'
import placing from './grid/placing.mjs'
import areas from './grid/areas.mjs'
import automatic from './grid/automatic.mjs'
import alignment from './grid/alignment.mjs'
import layers from './grid/layers.mjs'
import together from './grid/together.mjs'
import garden from './grid/project-garden.mjs'
import lighthouse from './grid/project-lighthouse.mjs'
import magazine from './grid/project-magazine.mjs'

export const gridTopics = [columns, rows, repeat, spanning, placing, areas, automatic, alignment, layers, together, garden, lighthouse, magazine]
