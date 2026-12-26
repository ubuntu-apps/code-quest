// Remembering things: stages in order, then the easy, medium and hard side quests. Each lives in its own file under remembering/.
import saveIt from './remembering/save-it.mjs'
import saveLists from './remembering/save-lists.mjs'
import saveState from './remembering/save-state.mjs'
import broken from './remembering/broken.mjs'
import settings from './remembering/settings.mjs'
import drafts from './remembering/drafts.mjs'
import thisVisit from './remembering/this-visit.mjs'
import savedDates from './remembering/saved-dates.mjs'
import newVersion from './remembering/new-version.mjs'
import yourData from './remembering/your-data.mjs'
import projNotebook from './remembering/proj-notebook.mjs'
import projHabits from './remembering/proj-habits.mjs'
import projCards from './remembering/proj-cards.mjs'

export const rememberingTopics = [saveIt, saveLists, saveState, broken, settings, drafts, thisVisit, savedDates, newVersion, yourData, projNotebook, projHabits, projCards]
