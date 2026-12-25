/**
 * Generates the HTML and CSS course's JSON files (public/content/html) from data/.
 * Run: node scripts/html-curriculum/generate.mjs
 * Then check every answer: npm run check:content -- --language html
 */
import language from '../../src/features/languages/html/language.json' with { type: 'json' }
import { CourseGenerator } from '../course-kit/CourseGenerator.mjs'
import { COURSE } from './data/course.mjs'

await new CourseGenerator({ language, course: COURSE }).run()
