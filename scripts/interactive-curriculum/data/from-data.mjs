// Pages from data: stages in order, then the easy, medium and hard side quests. Each lives in its own file under fromdata/.
import fromList from './fromdata/from-list.mjs'
import oneTruth from './fromdata/one-truth.mjs'
import blocks from './fromdata/blocks.mjs'
import edit from './fromdata/edit.mjs'
import view from './fromdata/view.mjs'
import groups from './fromdata/groups.mjs'
import tables from './fromdata/tables.mjs'
import charts from './fromdata/charts.mjs'
import states from './fromdata/states.mjs'
import changed from './fromdata/changed.mjs'
import projRecipes from './fromdata/proj-recipes.mjs'
import projContacts from './fromdata/proj-contacts.mjs'
import projGrades from './fromdata/proj-grades.mjs'

export const fromDataTopics = [fromList, oneTruth, blocks, edit, view, groups, tables, charts, states, changed, projRecipes, projContacts, projGrades]
