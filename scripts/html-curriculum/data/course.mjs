/** The HTML and CSS course, quest by quest. Hidden (`comingSoon` in public/content/index.json) until it is complete. */
import { firstStepsTopics } from './first-steps.mjs'
import { textColorTopics } from './text-color.mjs'
import { boxesTopics } from './boxes.mjs'

export const COURSE = [
  { sectionId: 'first_steps', title: 'First steps', filename: 'first_steps.json', topics: firstStepsTopics },
  { sectionId: 'text_color', title: 'Text and color', filename: 'text_color.json', topics: textColorTopics },
  { sectionId: 'boxes', title: 'Boxes', filename: 'boxes.json', topics: boxesTopics },
]
