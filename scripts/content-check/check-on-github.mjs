/**
 * Runs check.mjs for GitHub (.github/workflows/check-lessons.yml), and starts it again when Node itself
 * crashed. Every other result counts the first time, so a wrong lesson still fails the check.
 *
 * Node 24 sometimes stops while it runs WebAssembly, which the compilers are made of, with "Check failed:
 * jit_page.has_value()": https://github.com/nodejs/node/issues/67556. When that is fixed in the Node
 * version in .nvmrc, the workflow can run check.mjs itself again.
 *
 * Usage: node scripts/content-check/check-on-github.mjs [the options of check.mjs]
 */
import { spawn } from 'node:child_process'
import { join, resolve } from 'node:path'

const CRASH = 'Check failed: jit_page.has_value()'
const TRIES = 3

/**
 * @param {string[]} args what Node runs: a script and its options.
 * @param {number} [tries]
 * @returns {Promise<number>} the exit code of the last try.
 */
export async function runAgainAfterCrash(args, tries = TRIES) {
  for (let i = 1; ; i++) {
    const { code, crashed } = await run(args)
    if (!crashed || i >= tries) return code
    // "::warning::" shows the line on the run's page, so that the crashes aren't hidden.
    console.log(`::warning::Node crashed (${CRASH}), which is not a lesson's fault. Checking again, try ${i + 1} of ${tries}.`)
  }
}

function run(args) {
  return new Promise((done, failed) => {
    const child = spawn(process.execPath, args, { stdio: ['ignore', 'inherit', 'pipe'] })
    let errors = ''
    child.stderr.on('data', (data) => {
      process.stderr.write(data)
      errors += data
    })
    child.once('error', failed)
    // After a crash there is a signal and no exit code. A check that finished has 0, 1 or 2.
    child.once('close', (code, signal) => done({ code: code ?? 1, crashed: (signal !== null || code > 2) && errors.includes(CRASH) }))
  })
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  process.exitCode = await runAgainAfterCrash([join(import.meta.dirname, 'check.mjs'), ...process.argv.slice(2)])
}
