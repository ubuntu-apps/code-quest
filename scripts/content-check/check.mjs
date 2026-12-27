/**
 * Checks every course's lessons by running them, the same way the app does (see ContentChecker.mjs).
 *
 * Usage: node scripts/content-check/check.mjs [--language r] [--section python/data_and_apis] [--stage grids,sorting] [--part 1/3] [--all-strict] [--verbose] [--require-engines]
 *   (npm run check:content)
 *
 * --section takes one section or several (python/functions,python/projects). GitHub checks each course
 * in jobs of its own, which jobs.mjs makes. --stage checks only some stages. --part 1/3 checks every third stage, so that a slow section can
 * be checked by three commands at the same time.
 *
 * JavaScript and assembly run in Node itself, C and C++ in Clang and Rust in its own compiler, both from npm packages. Python and SQL run on Python 3 (python3 or python on PATH, or set CQ_PYTHON; pandas for the
 * pandas lessons). HTML and CSS and interactive pages run in Chrome or Edge (CQ_BROWSER, or where they are usually installed). R runs in webR: npm install --no-save webr@0.4.2 first. A course whose engine
 * isn't installed gets the shared checks only, unless it is asked for with --language, or every
 * engine is required with --require-engines (CI): then the check stops with an error.
 *
 * Sections listed in scripts/curriculum-check.json ("strictSections") must be clean or the
 * check exits with code 1; other sections are reported only.
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ContentChecker } from './ContentChecker.mjs'
import { FileContentSource } from './ContentSource.mjs'
import { PythonEngine } from './PythonEngine.mjs'
import { PythonChecker } from './PythonChecker.mjs'
import { SqlChecker } from './SqlChecker.mjs'
import { RChecker } from './RChecker.mjs'
import { WebREngine } from './WebREngine.mjs'
import { JavaScriptChecker } from './JavaScriptChecker.mjs'
import { NodeJsEngine } from './NodeJsEngine.mjs'
import { CChecker } from './CChecker.mjs'
import { CppChecker } from './CppChecker.mjs'
import { ClangEngine } from './ClangEngine.mjs'
import { RustChecker } from './RustChecker.mjs'
import { HtmlChecker } from './HtmlChecker.mjs'
import { AssemblyChecker } from './AssemblyChecker.mjs'
import { PageEngine } from './PageEngine.mjs'
import { RustEngine } from './RustEngine.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const args = process.argv.slice(2)
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null)
const language = option('--language')
const stageIds = option('--stage')?.split(',')
const [part, parts] = (option('--part') ?? '1/1').split('/').map(Number)

const python = new PythonEngine(root)
/** Each language's checker. A new language is one more line here. */
const checkers = {
  python: (spec) => new PythonChecker(spec, python),
  sql: (spec) => new SqlChecker(spec, python),
  r: (spec) => new RChecker(spec, new WebREngine(), RCourse),
  javascript: (spec) => new JavaScriptChecker(spec, new NodeJsEngine(), JSCourse),
  c: (spec) => new CChecker(spec, new ClangEngine(), CCourse),
  cpp: (spec) => new CppChecker(spec, new ClangEngine({ language: 'cpp' }), CppCourse),
  rust: (spec) => new RustChecker(spec, new RustEngine(), RustCourse),
  html: (spec) => new HtmlChecker(spec, new PageEngine(), HtmlCourse),
  interactive: (spec) => new HtmlChecker(spec, new PageEngine({ harness: 'interactive/liveHarness.ts' }), InteractiveCourse),
  assembly: (spec) => new AssemblyChecker(spec, AssemblyCourse),
}
// The R stages' data (for `typedOk` and the questions' checks), loaded only when R is checked.
const RCourse = !language || language === 'r' ? (await import('../r-curriculum/data/course.mjs')).COURSE : []
// The JavaScript stages' data (for `typedOk` and the questions' checks). JavaScript runs in Node itself.
const JSCourse = !language || language === 'javascript' ? (await import('../javascript-curriculum/data/course.mjs')).COURSE : []
// The C stages' data. The C compiler comes with the npm packages.
const CCourse = !language || language === 'c' ? (await import('../c-curriculum/data/course.mjs')).COURSE : []
const CppCourse = !language || language === 'cpp' ? (await import('../cpp-curriculum/data/course.mjs')).COURSE : []
const RustCourse = !language || language === 'rust' ? (await import('../rust-curriculum/data/course.mjs')).COURSE : []
const HtmlCourse = !language || language === 'html' ? (await import('../html-curriculum/data/course.mjs')).COURSE : []
const InteractiveCourse = !language || language === 'interactive' ? (await import('../interactive-curriculum/data/course.mjs')).COURSE : []
const AssemblyCourse = !language || language === 'assembly' ? (await import('../assembly-curriculum/data/course.mjs')).COURSE : []

const checker = new ContentChecker({
  source: new FileContentSource(root),
  checkers,
  config: JSON.parse(readFileSync(join(root, 'scripts', 'curriculum-check.json'), 'utf8')),
  language,
  sections: option('--section')?.split(',') ?? null,
  stages: (id, i) => (!stageIds || stageIds.includes(id)) && i % parts === part - 1,
  allStrict: args.includes('--all-strict'),
})
const report = await checker.run()
checker.print({ verbose: args.includes('--verbose') })
if (checker.missed.length) {
  console.error(`Not checked, because it wasn't found: ${checker.missed.join(', ')}.`)
  process.exit(2)
}
if ((language || args.includes('--require-engines')) && checker.skipped.length) process.exit(2)
process.exit(report.problems.length ? 1 : 0)
