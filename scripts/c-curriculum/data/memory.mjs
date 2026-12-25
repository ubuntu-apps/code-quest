// Memory: stages in order, then the easy, medium and hard side quests. Each lives in its own file under memory/.
import malloc from './memory/malloc.mjs'
import arrays from './memory/arrays.mjs'
import calloc from './memory/calloc.mjs'
import rules from './memory/rules.mjs'
import functions from './memory/functions.mjs'
import texts from './memory/texts.mjs'
import growing from './memory/growing.mjs'
import owners from './memory/owners.mjs'
import linked from './memory/linked.mjs'
import relinking from './memory/relinking.mjs'
import picture from './memory/project-picture.mjs'
import editor from './memory/project-editor.mjs'
import dictionary from './memory/project-dictionary.mjs'

export const memoryTopics = [malloc, arrays, calloc, rules, functions, texts, growing, owners, linked, relinking, picture, editor, dictionary]
