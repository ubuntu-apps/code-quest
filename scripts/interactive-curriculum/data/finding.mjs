// Finding and changing things: stages in order, then the easy, medium and hard side quests. Each lives in its own file under finding/.
import many from './finding/many.mjs'
import neighbors from './finding/neighbors.mjs'
import readingText from './finding/reading-text.mjs'
import attributes from './finding/attributes.mjs'
import dataNotes from './finding/data-notes.mjs'
import switches from './finding/switches.mjs'
import onlyOne from './finding/only-one.mjs'
import cssNumbers from './finding/css-numbers.mjs'
import safeText from './finding/safe-text.mjs'
import nothingFound from './finding/nothing-found.mjs'
import album from './finding/project-album.mjs'
import cafe from './finding/project-cafe.mjs'
import inspector from './finding/project-inspector.mjs'

export const findingTopics = [many, neighbors, readingText, attributes, dataNotes, switches, onlyOne, cssNumbers, safeText, nothingFound, album, cafe, inspector]
