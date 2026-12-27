// Forms: stages in order, then the easy, medium and hard side quests. Each lives in its own file under forms/.
import formData from './forms/form-data.mjs'
import browserChecks from './forms/browser-checks.mjs'
import ownWords from './forms/own-words.mjs'
import whileTyping from './forms/while-typing.mjs'
import choices from './forms/choices.mjs'
import depends from './forms/depends.mjs'
import reckoning from './forms/reckoning.mjs'
import dates from './forms/dates.mjs'
import steps from './forms/steps.mjs'
import sending from './forms/sending.mjs'
import tip from './forms/project-tip.mjs'
import booking from './forms/project-booking.mjs'
import builder from './forms/project-builder.mjs'

export const formsTopics = [formData, browserChecks, ownWords, whileTyping, choices, depends, reckoning, dates, steps, sending, tip, booking, builder]
