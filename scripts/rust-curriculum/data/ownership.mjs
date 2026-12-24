// Ownership and borrowing: stages in order, then the easy, medium and hard side quests. Each lives in its own file under ownership/.
import ownership from './ownership/ownership.mjs'
import copyClone from './ownership/copy-clone.mjs'
import borrowing from './ownership/borrowing.mjs'
import mutBorrowing from './ownership/mut-borrowing.mjs'
import borrowRules from './ownership/borrow-rules.mjs'
import textSlices from './ownership/text-slices.mjs'
import listSlices from './ownership/list-slices.mjs'
import lifetimes from './ownership/lifetimes.mjs'
import choosing from './ownership/choosing.mjs'
import memory from './ownership/memory.mjs'
import guests from './ownership/project-guests.mjs'
import editor from './ownership/project-editor.mjs'
import log from './ownership/project-log.mjs'

export const ownershipTopics = [ownership, copyClone, borrowing, mutBorrowing, borrowRules, textSlices, listSlices, lifetimes, choosing, memory, guests, editor, log]
