// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { runAgainAfterCrash } from './check-on-github.mjs'

const MESSAGE = `console.error('# Check failed: jit_page.has_value().');`
/** What a crash looks like from outside, without the slow part: Linux saves the memory of a program that crashes. */
const CRASH = `${MESSAGE} process.exit(133)`

describe('the lesson check on GitHub', () => {
  let folder: string
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'cq-crash-'))
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(process.stderr, 'write').mockReturnValue(true)
  })
  afterEach(() => {
    vi.restoreAllMocks()
    rmSync(folder, { recursive: true, force: true })
  })

  /** Runs a check whose first, second... try does what is given, and says how often it was started. */
  async function check(...tries: string[]) {
    const [script, count] = [join(folder, 'check.cjs'), join(folder, 'count')]
    writeFileSync(count, '')
    writeFileSync(
      script,
      `const fs = require('node:fs'); fs.appendFileSync(${JSON.stringify(count)}, 'x')
      const n = fs.readFileSync(${JSON.stringify(count)}).length
      ${tries.map((code, i) => `if (n === ${i + 1}) { ${code} }`).join('\n')}`,
    )
    const code = await runAgainAfterCrash([script])
    return { code, started: readFileSync(count).length }
  }

  it('starts again when Node itself crashed', async () => {
    expect(await check(CRASH, 'process.exit(0)')).toEqual({ code: 0, started: 2 })
  })

  it('knows a real crash', async () => {
    expect(await check(`${MESSAGE} process.abort()`, 'process.exit(0)')).toEqual({ code: 0, started: 2 })
  }, 30_000)

  it('still fails when a lesson is wrong after a crash', async () => {
    expect(await check(CRASH, 'process.exit(1)')).toEqual({ code: 1, started: 2 })
  })

  it('gives up after three crashes', async () => {
    const { code, started } = await check(CRASH, CRASH, CRASH, 'process.exit(0)')
    expect(started).toBe(3)
    expect(code).not.toBe(0)
  })

  it('takes every other result the first time', async () => {
    expect(await check('process.exit(0)')).toEqual({ code: 0, started: 1 })
    expect(await check('process.exit(1)', 'process.exit(0)')).toEqual({ code: 1, started: 1 })
    expect(await check('process.exit(2)', 'process.exit(0)')).toEqual({ code: 2, started: 1 })
    // A lesson that only mentions the crash, and a crash of another kind.
    expect(await check(`console.error('jit_page.has_value()'); process.exit(1)`, 'process.exit(0)')).toEqual({ code: 1, started: 1 })
    expect((await check('process.exit(133)', 'process.exit(0)')).started).toBe(1)
  })
})
