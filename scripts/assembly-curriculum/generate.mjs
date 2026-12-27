/**
 * Generates the assembly course's JSON files (public/content/assembly) from data/.
 * Run: node scripts/assembly-curriculum/generate.mjs
 * Then check every answer: npm run check:content -- --language assembly
 */
import language from '../../src/features/languages/assembly/language.json' with { type: 'json' }
import { CourseGenerator } from '../course-kit/CourseGenerator.mjs'
import { COURSE } from './data/course.mjs'

await new CourseGenerator({ language, course: COURSE }).run()
