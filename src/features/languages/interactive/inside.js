function inside(cq) {
  // Runs inside the learner's page, before their scripts (livePage.ts puts it there as text, so it
  // can't import anything). It stops endless loops, tells the app what the page logs and which
  // errors it has, and for a Check it clicks and types like a visitor, then sends the page back.
  'use strict'
  const app = window.parent
  const send = (message) => app.postMessage(Object.assign({ cq: cq.token }, message), '*')
  const real = {
    setTimeout: window.setTimeout.bind(window),
    setInterval: window.setInterval.bind(window),
    clearTimeout: window.clearTimeout.bind(window),
    clearInterval: window.clearInterval.bind(window),
    frame: window.requestAnimationFrame.bind(window),
    now: performance.now.bind(performance),
    Date: window.Date,
  }

  // ---- Endless loops ----

  const LONGEST_MS = 1000
  const MOST_TIMERS = 1000
  let dead = false
  let since = 0
  let calls = 0

  function die() {
    if (!dead) {
      dead = true
      timers.forEach((_, id) => real.clearTimeout(id))
      // A page with a million new elements would take long to draw.
      document.documentElement.style.display = 'none'
      send({ type: 'stopped' })
    }
    throw new Error('Stopped')
  }

  Object.defineProperty(window, '_cqGo', {
    value: () => {
      if (dead) die()
      calls += 1
      if (calls % 20) return
      if (!since) {
        since = real.now()
        // Runs once the browser gets a break, and that is the end of this stretch.
        real.setTimeout(() => (since = 0), 0)
      } else if (real.now() - since > LONGEST_MS) die()
    },
  })

  // ---- Timers. In a Check, time stands still until a step lets it pass. ----

  const timers = new Map()
  let clock = 0
  let nextTimer = 1
  const delay = (ms) => Math.max(0, Number(ms) || 0)
  const call = (fn, args) => {
    if (dead || typeof fn !== 'function') return
    try {
      fn.apply(window, args)
    } catch (error) {
      failed(error)
    }
  }

  function start(fn, ms, args, again) {
    if (dead || timers.size >= MOST_TIMERS) die()
    if (cq.steps) {
      const id = nextTimer++
      timers.set(id, { fn, args, at: clock + delay(ms), every: again ? Math.max(4, delay(ms)) : 0 })
      return id
    }
    const id = again
      ? real.setInterval(() => !dead && fn.apply(window, args), delay(ms))
      : real.setTimeout(() => {
          timers.delete(id)
          if (!dead) fn.apply(window, args)
        }, delay(ms))
    timers.set(id, true)
    return id
  }
  function stop(id) {
    if (!timers.delete(id) || cq.steps) return
    real.clearTimeout(id)
  }
  window.setTimeout = (fn, ms, ...args) => start(fn, ms, args, false)
  window.setInterval = (fn, ms, ...args) => start(fn, ms, args, true)
  window.clearTimeout = stop
  window.clearInterval = stop

  if (cq.steps) {
    // A browser draws nothing outside the screen, so it wouldn't call these.
    window.requestAnimationFrame = (fn) => start(() => fn(clock), 16, [], false)
    window.cancelAnimationFrame = stop
    const begin = real.Date.now()
    window.Date = class Date extends real.Date {
      constructor(...parts) {
        if (parts.length) super(...parts)
        else super(begin + clock)
      }
      static now() {
        return begin + clock
      }
    }
    performance.now = () => clock
  }

  /** Lets promises and other callbacks run. */
  const settle = () =>
    new Promise((resolve) => {
      const channel = new MessageChannel()
      channel.port1.onmessage = () => {
        channel.port1.close()
        resolve()
      }
      channel.port2.postMessage(0)
    })

  async function pass(ms) {
    const end = clock + ms
    for (let fired = 0; fired < 5000 && !dead; fired += 1) {
      let due = null
      timers.forEach((timer, id) => {
        if (timer.at <= end && (!due || timer.at < due.timer.at)) due = { id, timer }
      })
      if (!due) break
      clock = Math.max(clock, due.timer.at)
      if (due.timer.every) due.timer.at += due.timer.every
      else timers.delete(due.id)
      call(due.timer.fn, due.timer.args)
      await settle()
    }
    clock = end
  }

  // ---- What the page logs, and its errors ----

  const MOST_LINES = 100
  let lines = []
  let telling = 0

  function show(value, inner, seen) {
    if (typeof value === 'string') return inner ? `'${value}'` : value
    if (typeof value === 'function') return `[Function${value.name ? `: ${value.name}` : ''}]`
    if (typeof value !== 'object' || value === null) return typeof value === 'bigint' ? `${value}n` : String(value)
    if (value instanceof Element) return value.cloneNode(false).outerHTML.replace(/<\/[\w-]+>$/, '')
    if (value instanceof Error) return `${value.name}: ${value.message}`
    if (value instanceof real.Date) return String(value)
    if (value instanceof Event) return `[Event: ${value.type}]`
    if (value === window || value instanceof Node) return Object.prototype.toString.call(value)
    if (seen.includes(value)) return '[Circular]'
    if (seen.length > 2) return Array.isArray(value) ? '[Array]' : '[Object]'
    const deeper = seen.concat([value])
    const some = (list, one) => list.slice(0, 50).map(one).join(', ') + (list.length > 50 ? ', …' : '')
    if (Array.isArray(value) || value instanceof NodeList || value instanceof HTMLCollection) {
      return value.length ? `[ ${some(Array.from(value), (item) => show(item, true, deeper))} ]` : '[]'
    }
    const keys = Object.keys(value)
    return keys.length ? `{ ${some(keys, (key) => `${key}: ${show(value[key], true, deeper)}`)} }` : '{}'
  }

  function log(...values) {
    if (lines.length > MOST_LINES) return
    const text = values.map((value) => show(value, false, [])).join(' ')
    if (lines.length === MOST_LINES) lines.push('…')
    else lines.push(text.length > 1000 ? `${text.slice(0, 1000)}…` : text)
    if (cq.steps || telling) return
    telling = real.setTimeout(() => {
      telling = 0
      send({ type: 'log', lines })
    }, 50)
  }
  for (const name of ['log', 'info', 'debug', 'warn', 'error', 'table']) console[name] = log
  console.clear = () => {
    lines = []
    if (!cq.steps) send({ type: 'log', lines })
  }
  // The sealed frame has no dialogs.
  window.alert = (text) => log(`[alert] ${text === undefined ? '' : text}`)

  let told = 0
  function failed(error, line) {
    if (dead || told >= 20) return
    told += 1
    const known = error instanceof Error || (error && typeof error === 'object' && typeof error.message === 'string')
    let at = line
    if (!at && known) {
      const place = /(?:about:srcdoc|srcdoc):(\d+)/.exec(String(error.stack))
      if (place) at = Number(place[1])
    }
    at = at ? at - cq.linesBefore : 0
    send({ type: 'error', name: known ? String(error.name) : 'Error', message: known ? error.message : show(error, false, []), line: at >= 1 ? at : undefined })
  }
  window.addEventListener('error', (event) => {
    if (event.target === window) failed(event.error || { name: /^(?:Uncaught )?(\w+Error)/.exec(event.message)?.[1] || 'Error', message: event.message }, event.lineno)
  })
  window.addEventListener('unhandledrejection', (event) => failed(event.reason))

  // ---- What would leave the page ----

  // The app notices when the page starts twice, or opens without saying so.
  send({ type: 'start' })
  window.addEventListener('load', () => send({ type: 'open' }))
  window.RTCPeerConnection = undefined
  window.webkitRTCPeerConnection = undefined

  let sent = false
  window.addEventListener('submit', (event) => {
    if (event.defaultPrevented) return
    event.preventDefault()
    sent = true
    send({ type: 'sent' })
  })
  window.addEventListener('click', (event) => {
    const link = event.target instanceof Element && event.target.closest('a, area')
    if (!link || event.defaultPrevented) return
    event.preventDefault()
    const href = link.getAttribute('href') || ''
    if (!href.startsWith('#')) return
    const place = document.getElementById(decodeURIComponent(href.slice(1)))
    document.querySelectorAll('[data-cq-target]').forEach((element) => element.removeAttribute('data-cq-target'))
    if (place) place.setAttribute('data-cq-target', '')
    if (place || href === '#' || href === '#top') window.scrollTo(0, place ? place.getBoundingClientRect().top + window.scrollY : 0)
  })

  // ---- The app's view of the page ----

  if (!cq.steps) {
    document.addEventListener('DOMContentLoaded', () => {
      if (dead) return
      const tell = () => send({ type: 'height', height: document.documentElement.scrollHeight })
      tell()
      if (window.ResizeObserver) new ResizeObserver(tell).observe(document.body)
    })
    return
  }

  // ---- A Check: do the steps, then send the page back ----

  class Cannot extends Error {}

  function find(selector, what) {
    const element = document.querySelector(selector)
    if (!element) throw new Cannot(`There is no ${selector} to ${what}.`)
    if (!element.getClientRects().length) throw new Cannot(`${selector} can't be seen, so nobody can ${what} it.`)
    return element
  }

  // The frame itself doesn't have the focus, so the browser may not say where it is.
  let focused = null
  const focus = HTMLElement.prototype.focus
  HTMLElement.prototype.focus = function (...options) {
    if (this.matches('a[href], button, input, select, textarea, [tabindex]') && !this.disabled && this.getClientRects().length) focused = this
    focus.apply(this, options)
  }

  const steps = {
    click(selector) {
      const element = find(selector, 'click')
      if (element.disabled) return
      for (const type of ['mousedown', 'mouseup']) element.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }))
      element.focus()
      element.click()
    },
    type([selector, text]) {
      const element = find(selector, 'type into')
      if (element.disabled) return
      element.focus()
      element.value = text
      element.dispatchEvent(new Event('input', { bubbles: true }))
      element.dispatchEvent(new Event('change', { bubbles: true }))
    },
    press(key) {
      const element = focused || document.body
      for (const type of ['keydown', 'keyup']) element.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true }))
    },
    wait: pass,
  }

  /** The page as it is now, as HTML: what was typed and ticked becomes part of it. */
  function picture() {
    document.querySelectorAll('input, textarea, option').forEach((element) => {
      if (element.localName === 'option') element.toggleAttribute('selected', element.selected)
      else if (element.localName === 'textarea') element.textContent = element.value
      else if (element.type === 'checkbox' || element.type === 'radio') element.toggleAttribute('checked', element.checked)
      else element.setAttribute('value', element.value)
    })
    if (focused) focused.setAttribute('data-cq-focus', '')
    document.querySelectorAll('script, [data-cq]').forEach((element) => element.remove())
    return document.documentElement.outerHTML
  }

  window.addEventListener('load', async () => {
    let problem = null
    // The browser may tell the page only now that it has room, and until then nothing can be seen.
    for (let i = 0; i < 200 && !document.documentElement.getClientRects().length; i += 1) await new Promise((resolve) => real.setTimeout(resolve, 10))
    try {
      await settle()
      await pass(0)
      for (const step of cq.steps) {
        if (dead) return
        const [name] = Object.keys(step)
        await steps[name](step[name])
        await settle()
        await pass(0)
      }
    } catch (error) {
      if (dead) return
      if (!(error instanceof Cannot)) throw error
      problem = error.message
    }
    if (!dead) send({ type: 'done', html: picture(), lines, sent, problem })
  })
}
