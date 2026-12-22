/**
 * Checks C stages by compiling and running them in Node, through the app's own harness
 * (ClangEngine.mjs → src/features/languages/c/cHarness.ts). For every challenge the solution
 * must pass, and neither empty code, the starter nor the solution's output typed in may pass
 * (unless it is marked `typedOk`). Samples and "Try it" blocks must run, or show an error if
 * they say so. `typedOk` and the questions' checks come from c-curriculum/data/course.mjs.
 */
import { LanguageChecker } from './LanguageChecker.mjs'

export class CChecker extends LanguageChecker {
  constructor(spec, engine, course) {
    super(spec, engine)
    this.topics = new Map(course.flatMap((s) => s.topics).map((t) => [t.id, t]))
  }

  async checkRuns(where, ownCode, code, section) {
    const run = await this.engine.run(code, '1\n')
    const demo = this.rules.showsError(ownCode)
    if (run.error && !demo) section.add(where, 'sample-error', run.error.detail)
    else if (!run.error && demo) section.add(where, 'error-demo-runs')
  }

  /** The answer typed in: the starter's `main` (if it has one) printing the solution's output as fixed text. */
  typedInCode(starter, output) {
    const show = `    fputs(${JSON.stringify(output)}, stdout);\n`
    const end = starter.lastIndexOf('    return 0;')
    if (end < 0) return `#include <stdio.h>\n\nint main(void) {\n${show}}`
    return starter.slice(0, end) + show + starter.slice(end)
  }

  /** The stages are checked side by side (ClangEngine has several compilers); findings stay in course order. */
  async checkSection(file, section) {
    const found = await Promise.all(
      file.levels.map(async (level) => {
        const findings = []
        await this.checkLevel(level, { add: (...finding) => findings.push(finding) })
        return findings
      }),
    )
    for (const finding of found.flat()) section.add(...finding)
  }

  async checkLevel(level, section) {
    const source = this.topics.get(level.id)
    for (const [item, code] of this.sandboxCode(level)) await this.checkRuns({ level: level.id, item }, code, code, section)
    for (const [i, block] of this.tryItBlocks(level).entries()) {
      await this.checkRuns({ level: level.id, item: `"Try it" block ${i + 1}` }, block.own, block.code, section)
    }
    for (const c of this.ownChallenges(level)) {
      const { setupCode, tests } = c.validation
      const check = (code) => this.engine.check(code, setupCode, tests)
      const good = await check(c.solution)
      const why = good.error ? good.error.detail : good.tests.filter((t) => !t.passed).map((t) => `${t.label}${t.detail ? `: ${t.detail}` : ''}`).join('; ')
      const typedOk = source?.challenges.find((s) => s.title === c.title)?.typedOk
      const typed = !typedOk && good.passed ? await check(this.typedInCode(c.starterCode ?? '', good.output)) : undefined
      this.reportAnswers(section, { level: level.id, item: c.title, id: c.id }, {
        solution: { passed: good.passed, detail: `${why}. Output: ${good.output}` },
        empty: await check(''),
        starter: await check(c.starterCode ?? ''),
        typed,
      })
    }
    for (const q of source?.questions ?? []) {
      if (!q.check) continue
      const run = await this.engine.run(q.check.code, '')
      const given = run.error ? `error ${run.error.detail}` : run.output.trim()
      const right = q.check.error === undefined ? given === q.check.output : Boolean(run.error?.detail.includes(q.check.error))
      if (!right) section.add({ level: level.id, item: q.prompt }, 'quiz-check-fails', `it gives ${given}`)
    }
  }
}
