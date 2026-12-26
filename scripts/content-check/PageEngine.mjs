/**
 * Checks web pages for HtmlChecker in a real browser (Chrome or Edge, without a window), with the
 * same code as the app (src/features/languages/html/pageHarness.ts). Node talks to the browser
 * over its DevTools connection, so no package is needed.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { stripTypeScriptTypes } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const LANGUAGES = new URL('../../src/features/languages/', import.meta.url)
const ACORN = new URL('../../node_modules/acorn/dist/acorn.mjs', import.meta.url)

const BROWSERS = [
  process.env.CQ_BROWSER,
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
]

export class PageEngine {
  /** @param {{ harness?: string, timeoutMs?: number }} [options] `harness`: the file with `runPage` and `checkPage`. */
  constructor({ harness = 'html/pageHarness.ts', timeoutMs = 30_000, ownProcess = false } = {}) {
    this.harness = harness
    /** Give each sealed page a process, as in a learner's browser: slower, but a page that hangs can't stop the others. */
    this.ownProcess = ownProcess
    this.timeoutMs = timeoutMs
    this.calls = new Map()
    this.nextId = 1
  }

  async available() {
    this.browser = BROWSERS.find((path) => path && existsSync(path))
    // On GitHub a missing browser must not mean that the lessons go unchecked.
    if (!this.browser && process.env.CI) throw new Error('No Chrome here to check the HTML lessons with (set CQ_BROWSER)')
    return Boolean(this.browser)
  }

  async start() {
    this.server = createServer((request, response) => {
      const { pathname, search } = new URL(request.url, 'http://localhost')
      const read = () => readFileSync(new URL(`.${pathname}`, LANGUAGES), 'utf8')
      if (/\.(ts|js|mjs)$/.test(pathname)) {
        response.setHeader('content-type', 'text/javascript')
        // As Vite does it: `?raw` imports a file as text.
        response.end(pathname === '/acorn.mjs' ? readFileSync(ACORN) : search === '?raw' ? `export default ${JSON.stringify(read())}` : stripTypeScriptTypes(read()))
      } else {
        response.setHeader('content-type', 'text/html')
        response.end('<!doctype html><title>Pages</title><body><script type="importmap">{"imports":{"acorn":"/acorn.mjs"}}</script>' +
          `<script type="module">window.cq = await import("/${this.harness}")</script>`)
      }
    })
    await new Promise((resolve) => this.server.listen(0, '127.0.0.1', resolve))
    this.profile = mkdtempSync(join(tmpdir(), 'codequest-pages-'))
    this.process = spawn(this.browser, [
      '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${this.profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-extensions',
      // Otherwise Chrome starts a process for each sealed page, and a quest of interactive pages opens thousands.
      ...(this.ownProcess ? [] : ['--disable-features=IsolateSandboxedIframes']),
      // GitHub's computers don't let Chrome make its own sandbox. It only opens our lessons.
      ...(process.env.CI ? ['--no-sandbox'] : []),
      'about:blank',
    ], { stdio: ['ignore', 'ignore', 'pipe'] })
    const address = await new Promise((resolve, reject) => {
      let said = ''
      const timer = setTimeout(() => reject(new Error(`The browser didn't start: ${said}`)), this.timeoutMs)
      this.process.once('exit', (code) => reject(new Error(`The browser ended with ${code}: ${said}`)))
      this.process.stderr.on('data', (data) => {
        said += data
        const found = /DevTools listening on (ws:\S+)/.exec(said)
        if (!found) return
        clearTimeout(timer)
        resolve(found[1])
      })
    })
    this.socket = new WebSocket(address)
    await new Promise((resolve, reject) => {
      this.socket.onopen = resolve
      this.socket.onerror = () => reject(new Error('No connection to the browser'))
    })
    this.socket.onmessage = ({ data }) => {
      const { id, result, error } = JSON.parse(data)
      const call = this.calls.get(id)
      if (!call) return
      this.calls.delete(id)
      if (error) call.reject(new Error(error.message))
      else call.resolve(result)
    }
    const { targetId } = await this.send('Target.createTarget', { url: `http://127.0.0.1:${this.server.address().port}/` })
    this.session = (await this.send('Target.attachToTarget', { targetId, flatten: true })).sessionId
    // The page is still opening: an answer can come from before it, or be lost with it.
    const until = Date.now() + this.timeoutMs
    while (!(await this.evaluate('Boolean(window.cq)').catch(() => false))) {
      if (Date.now() > until) throw new Error('The browser did not open the page')
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
  }

  async stop() {
    this.process.removeAllListeners('exit')
    const ended = new Promise((resolve) => this.process.once('exit', resolve))
    await this.send('Browser.close').catch(() => {})
    await ended
    this.socket.close()
    this.server.closeAllConnections()
    this.server.close()
    rmSync(this.profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  }

  send(method, params = {}) {
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.calls.delete(id)
        reject(new Error(`The browser didn't answer (${method})`))
      }, this.timeoutMs)
      const end = (done) => (value) => {
        clearTimeout(timer)
        done(value)
      }
      this.calls.set(id, { resolve: end(resolve), reject: end(reject) })
      this.socket.send(JSON.stringify({ id, method, params, ...(this.session ? { sessionId: this.session } : {}) }))
    })
  }

  async evaluate(expression) {
    const { result, exceptionDetails } = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    return result.value
  }

  run(code) {
    return this.evaluate(`cq.runPage(${JSON.stringify(code)})`)
  }

  check(code, tests) {
    return this.evaluate(`cq.checkPage(${JSON.stringify(code)}, ${JSON.stringify(tests)})`)
  }
}
