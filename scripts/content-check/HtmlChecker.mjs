/**
 * Checks HTML and CSS stages, and interactive pages, by opening the pages in a real browser (PageEngine.mjs), with the
 * app's own checks. Samples and "Try it" blocks must have no mistakes, unless they say so. Every
 * solution must pass, look right on a phone, and neither empty code nor the starter may pass.
 * The questions' checks come from the course's data/course.mjs.
 */
import { LanguageChecker } from './LanguageChecker.mjs'

const FITS_PHONE = { id: 'phone', label: 'Fits a phone', assertion: JSON.stringify({ fits: true, at: 360 }) }

export class HtmlChecker extends LanguageChecker {
  constructor(spec, engine, course) {
    super(spec, engine)
    this.topics = new Map(course.flatMap((s) => s.topics).map((t) => [t.id, t]))
  }

  async checkRuns(where, code, section) {
    const { error } = await this.engine.run(code)
    const demo = this.rules.showsError(code)
    if (error && !demo) section.add(where, 'sample-error', `line ${error.line}: ${error.detail}`)
    else if (!error && demo) section.add(where, 'error-demo-runs')
  }

  why(result) {
    if (result.error) return `line ${result.error.line}: ${result.error.detail}`
    return result.tests.filter((t) => !t.passed).map((t) => `${t.label}: ${t.detail ?? ''}`).join('; ')
  }

  async checkSection(file, section) {
    for (const level of file.levels) {
      for (const [item, code] of this.sandboxCode(level)) await this.checkRuns({ level: level.id, item }, code, section)
      for (const [i, block] of this.tryItBlocks(level).entries()) {
        await this.checkRuns({ level: level.id, item: `"Try it" block ${i + 1}` }, block.code, section)
      }
      for (const c of this.ownChallenges(level)) {
        const { tests } = c.validation
        const solution = await this.engine.check(c.solution, [...tests, FITS_PHONE])
        this.reportAnswers(section, { level: level.id, item: c.title, id: c.id }, {
          solution: { passed: solution.passed, detail: this.why(solution) },
          empty: await this.engine.check('', tests),
          starter: await this.engine.check(c.starterCode ?? '', tests),
        })
      }
      for (const q of this.topics.get(level.id)?.questions ?? []) {
        if (!q.check) continue
        const where = { level: level.id, item: q.prompt }
        const result = await this.engine.check(q.check.code, [{ id: 'q', label: 'Answer', assertion: q.check.test ?? '{"exists":"*"}' }])
        const right = q.check.error === undefined ? result.passed : result.error?.title.includes(q.check.error)
        if (!right) section.add(where, 'quiz-check-fails', this.why(result) || 'no mistake was found')
      }
    }
  }
}
