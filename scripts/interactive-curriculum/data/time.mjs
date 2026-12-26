// Time and movement: stages in order, then the easy, medium and hard side quests. Each lives in its own file under time/.
import later from './time/later.mjs'
import again from './time/again.mjs'
import countdown from './time/countdown.mjs'
import now from './time/now.mjs'
import measure from './time/measure.mjs'
import smooth from './time/smooth.mjs'
import frames from './time/frames.mjs'
import speed from './time/speed.mjs'
import touch from './time/touch.mjs'
import order from './time/order.mjs'
import kitchen from './time/project-kitchen.mjs'
import mole from './time/project-mole.mjs'
import paddle from './time/project-paddle.mjs'

export const timeTopics = [later, again, countdown, now, measure, smooth, frames, speed, touch, order, kitchen, mole, paddle]
