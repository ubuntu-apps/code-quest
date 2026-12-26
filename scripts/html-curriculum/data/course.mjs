/** The HTML and CSS course, quest by quest. Hidden (`comingSoon` in public/content/index.json) until it is complete. */
import { firstStepsTopics } from './first-steps.mjs'
import { textColorTopics } from './text-color.mjs'
import { boxesTopics } from './boxes.mjs'
import { pagePartsTopics } from './page-parts.mjs'
import { flexboxTopics } from './flexbox.mjs'
import { gridTopics } from './grid.mjs'
import { screensTopics } from './screens.mjs'
import { formsTopics } from './forms.mjs'
import { movementTopics } from './movement.mjs'
import { projectsTopics } from './projects.mjs'

export const COURSE = [
  { sectionId: 'first_steps', title: 'First steps', filename: 'first_steps.json', topics: firstStepsTopics },
  { sectionId: 'text_color', title: 'Text and color', filename: 'text_color.json', topics: textColorTopics },
  { sectionId: 'boxes', title: 'Boxes', filename: 'boxes.json', topics: boxesTopics },
  { sectionId: 'page_parts', title: 'Parts of a page', filename: 'page_parts.json', topics: pagePartsTopics },
  { sectionId: 'flexbox', title: 'Flexbox', filename: 'flexbox.json', topics: flexboxTopics },
  { sectionId: 'grid', title: 'Grid', filename: 'grid.json', topics: gridTopics },
  { sectionId: 'screens', title: 'Every screen size', filename: 'screens.json', topics: screensTopics },
  { sectionId: 'forms', title: 'Forms and tables', filename: 'forms.json', topics: formsTopics },
  { sectionId: 'movement', title: 'Movement and effects', filename: 'movement.json', topics: movementTopics },
  { sectionId: 'projects', title: 'Capstone projects', filename: 'projects.json', topics: projectsTopics },
]
