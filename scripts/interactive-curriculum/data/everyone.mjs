// Pages for everyone: stages in order, then the easy, medium and hard side quests. Each lives in its own file under everyone/.
import names from './everyone/names.mjs'
import element from './everyone/element.mjs'
import focus from './everyone/focus.mjs'
import say from './everyone/say.mjs'
import open from './everyone/open.mjs'
import dialogs from './everyone/dialogs.mjs'
import arrows from './everyone/arrows.mjs'
import errors from './everyone/errors.mjs'
import calm from './everyone/calm.mjs'
import language from './everyone/language.mjs'
import projFaq from './everyone/proj-faq.mjs'
import projSeats from './everyone/proj-seats.mjs'
import projFinder from './everyone/proj-finder.mjs'

export const everyoneTopics = [names, element, focus, say, open, dialogs, arrows, errors, calm, language, projFaq, projSeats, projFinder]
