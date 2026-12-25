// Memory and smart pointers: stages in order, then the easy, medium and hard side quests. Each lives in its own file under memory/.
import firstPointers from './memory/first-pointers.mjs'
import pointersObjects from './memory/pointers-objects.mjs'
import lifetimes from './memory/lifetimes.mjs'
import uniquePtr from './memory/unique-ptr.mjs'
import moving from './memory/moving.mjs'
import sharedPtr from './memory/shared-ptr.mjs'
import linkedLists from './memory/linked-lists.mjs'
import trees from './memory/trees.mjs'
import ownContainer from './memory/own-container.mjs'
import borrowing from './memory/borrowing.mjs'
import train from './memory/project-train.mjs'
import folders from './memory/project-folders.mjs'
import cache from './memory/project-cache.mjs'

export const memoryTopics = [firstPointers, pointersObjects, lifetimes, uniquePtr, moving, sharedPtr, linkedLists, trees, ownContainer, borrowing, train, folders, cache]
