// Events: stages in order, then the easy, medium and hard side quests. Each lives in its own file under events/.
import eventObject from './events/event-object.mjs'
import bubbling from './events/bubbling.mjs'
import delegation from './events/delegation.mjs'
import mouse from './events/mouse.mjs'
import place from './events/place.mjs'
import dragging from './events/dragging.mjs'
import keyboard from './events/keyboard.mjs'
import prevent from './events/prevent.mjs'
import comingGoing from './events/coming-going.mjs'
import once from './events/once.mjs'
import drums from './events/project-drums.mjs'
import maze from './events/project-maze.mjs'
import paint from './events/project-paint.mjs'

export const eventsTopics = [eventObject, bubbling, delegation, mouse, place, dragging, keyboard, prevent, comingGoing, once, drums, maze, paint]
