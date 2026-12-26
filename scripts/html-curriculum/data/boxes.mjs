// Boxes: stages in order, then the easy, medium and hard side quests. Each lives in its own file under boxes/.
import sizes from './boxes/sizes.mjs'
import borders from './boxes/borders.mjs'
import boxMath from './boxes/box-math.mjs'
import margins from './boxes/margins.mjs'
import display from './boxes/display.mjs'
import shadows from './boxes/shadows.mjs'
import overflow from './boxes/overflow.mjs'
import pictureFit from './boxes/picture-fit.mjs'
import position from './boxes/position.mjs'
import layers from './boxes/layers.mjs'
import polaroids from './boxes/project-polaroids.mjs'
import shop from './boxes/project-shop.mjs'
import player from './boxes/project-player.mjs'

export const boxesTopics = [sizes, borders, boxMath, margins, display, shadows, overflow, pictureFit, position, layers, polaroids, shop, player]
