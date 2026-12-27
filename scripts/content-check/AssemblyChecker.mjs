/**
 * Checks assembly stages with the app's own simulated computer (src/features/languages/assembly/).
 * Samples and "Try it" blocks must run, unless they show a mistake on purpose. Every solution must
 * pass, and neither empty code, the starter nor the solution's results typed in may pass, unless the
 * challenge is marked `typedOk`. Every question with a `check` must give the output or error it states.
 */
import { checkAssembly, runAssembly } from '../../src/features/languages/assembly/asmHarness.ts'
import { assemble, REGISTERS } from '../../src/features/languages/assembly/assembler.ts'
import { prepare } from '../../src/features/languages/assembly/asmHarness.ts'
import { usedRegisters } from '../../src/features/languages/assembly/machine.ts'
import { LanguageChecker } from './LanguageChecker.mjs'

export class AssemblyChecker extends LanguageChecker {
  constructor(spec, course) {
    super(spec)
    this.topics = new Map(course.flatMap((s) => s.topics).map((t) => [t.id, t]))
  }

  /** The results as fixed numbers: every register set with `li`, and the output printed letter by letter. */
  typedInCode({ solution, validation }) {
    const { machine } = prepare(solution, validation.setupCode)
    machine.run()
    const letters = [...machine.output].flatMap((letter) => [`li a0, ${letter.codePointAt(0)}`, 'li a7, 11', 'ecall'])
    const registers = usedRegisters(assemble(solution)).map((i) => `li ${REGISTERS[i]}, ${machine.registers[i]}`)
    return [...letters, ...registers].join('\n')
  }

  checkRuns(where, code, section) {
    const { error } = runAssembly(code)
    const demo = this.rules.showsError(code)
    if (error && !demo) section.add(where, 'sample-error', `line ${error.line}: ${error.detail}`)
    else if (!error && demo) section.add(where, 'error-demo-runs')
  }

  async checkSection(file, section) {
    for (const level of file.levels) {
      const source = this.topics.get(level.id)
      for (const [item, code] of this.sandboxCode(level)) this.checkRuns({ level: level.id, item }, code, section)
      for (const [i, block] of this.tryItBlocks(level).entries()) this.checkRuns({ level: level.id, item: `"Try it" block ${i + 1}` }, block.code, section)
      for (const c of this.ownChallenges(level)) {
        const { setupCode, tests } = c.validation
        const check = (code) => checkAssembly(code, setupCode, tests)
        const solution = check(c.solution)
        const why = solution.error ? `line ${solution.error.line}: ${solution.error.detail}` : solution.tests.filter((t) => !t.passed).map((t) => `${t.label}: ${t.detail}`).join('; ')
        const typedOk = source?.challenges.find((s) => s.title === c.title)?.typedOk
        this.reportAnswers(section, { level: level.id, item: c.title, id: c.id }, {
          solution: { passed: solution.passed, detail: why },
          empty: check(''),
          starter: check(c.starterCode ?? ''),
          typed: solution.passed && !typedOk ? check(this.typedInCode(c)) : undefined,
        })
      }
      for (const q of source?.questions ?? []) {
        if (!q.check) continue
        const { output, error } = runAssembly(q.check.code)
        const right = q.check.error === undefined ? !error && output.trim() === q.check.output : (error?.title ?? '').includes(q.check.error)
        if (!right) section.add({ level: level.id, item: q.prompt }, 'quiz-check-fails', error ? `${error.title}: ${error.detail}` : `it gives "${output}"`)
      }
    }
  }
}
