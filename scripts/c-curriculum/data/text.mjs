// Text: stages in order, then the easy, medium and hard side quests. Each lives in its own file under text/.
import textArrays from './text/text-arrays.mjs'
import readingText from './text/reading-text.mjs'
import textLoops from './text/text-loops.mjs'
import characters from './text/characters.mjs'
import copyJoin from './text/copy-join.mjs'
import comparing from './text/comparing.mjs'
import changingText from './text/changing-text.mjs'
import textNumbers from './text/text-numbers.mjs'
import wordLists from './text/word-lists.mjs'
import sentences from './text/sentences.mjs'
import textFacts from './text/project-text-facts.mjs'
import secretMessages from './text/project-secret-messages.mjs'
import guessTheWord from './text/project-guess-the-word.mjs'

export const textTopics = [textArrays, readingText, textLoops, characters, copyJoin, comparing, changingText, textNumbers, wordLists, sentences, textFacts, secretMessages, guessTheWord]
