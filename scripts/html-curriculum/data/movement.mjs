// Movement and effects: stages in order, then the easy, medium and hard side quests. Each lives in its own file under movement/.
import turning from './movement/turning.mjs'
import soft from './movement/soft.mjs'
import rhythm from './movement/rhythm.mjs'
import keyframes from './movement/keyframes.mjs'
import details from './movement/details.mjs'
import filters from './movement/filters.mjs'
import shapes from './movement/shapes.mjs'
import depth from './movement/depth.mjs'
import calm from './movement/calm.mjs'
import enough from './movement/enough.mjs'
import aquarium from './movement/project-aquarium.mjs'
import planets from './movement/project-planets.mjs'
import puppets from './movement/project-puppets.mjs'

export const movementTopics = [turning, soft, rhythm, keyframes, details, filters, shapes, depth, calm, enough, aquarium, planets, puppets]
