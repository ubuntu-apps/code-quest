// Handling errors: stages in order, then the easy, medium and hard side quests. Each lives in its own file under errors/.
import panics from './errors/panics.mjs'
import results from './errors/results.mjs'
import checkingInput from './errors/checking-input.mjs'
import questionMark from './errors/question-mark.mjs'
import optionTools from './errors/option-tools.mjs'
import ownErrors from './errors/own-errors.mjs'
import errorMessages from './errors/error-messages.mjs'
import mixedErrors from './errors/mixed-errors.mjs'
import manyResults from './errors/many-results.mjs'
import robust from './errors/robust.mjs'
import quiz from './errors/project-quiz.mjs'
import settings from './errors/project-settings.mjs'
import calculator from './errors/project-calculator.mjs'

export const errorsTopics = [panics, results, checkingInput, questionMark, optionTools, ownErrors, errorMessages, mixedErrors, manyResults, robust, quiz, settings, calculator]
