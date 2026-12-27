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
  let today = null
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
    const begin = cq.now || real.Date.now()
    today = () => begin + clock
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

  // ---- What the page saves. A sealed page has no storage of its own, so the app keeps it for the next run. ----

  const ROOM = 1_000_000
  const stores = {}
  let saving = false
  function tellSaved() {
    if (cq.steps || saving) return
    saving = true
    real.setTimeout(() => {
      saving = false
      send({ type: 'saved', saved: savedNow() })
    }, 0)
  }
  const savedNow = () => ({ local: Object.fromEntries(stores.local), session: Object.fromEntries(stores.session) })

  function makeStorage(name) {
    const store = (stores[name] = new Map(Object.entries((cq.saved && cq.saved[name]) || {})))
    const set = (key, value) => {
      const [k, v] = [String(key), String(value)]
      let size = k.length + v.length
      store.forEach((other, one) => (size += one === k ? 0 : one.length + other.length))
      if (size > ROOM) throw new DOMException(`Failed to execute 'setItem' on 'Storage': Setting the value of '${k.slice(0, 50)}' exceeded the quota.`, 'QuotaExceededError')
      store.set(k, v)
      tellSaved()
    }
    const remove = (key) => {
      if (store.delete(String(key))) tellSaved()
    }
    const own = {
      getItem: (key) => (store.has(String(key)) ? store.get(String(key)) : null),
      setItem(...args) {
        if (args.length < 2) throw new TypeError(`Failed to execute 'setItem' on 'Storage': 2 arguments required, but only ${args.length} present.`)
        set(args[0], args[1])
      },
      removeItem: remove,
      clear() {
        store.clear()
        tellSaved()
      },
      key: (at) => [...store.keys()][at] ?? null,
    }
    const isOwn = (key) => typeof key === 'symbol' || key === 'length' || Object.hasOwn(own, key)
    const storage = new Proxy(Object.create(Storage.prototype), {
      get: (target, key) => (key === 'length' ? store.size : Object.hasOwn(own, key) ? own[key] : store.has(key) ? store.get(key) : typeof key === 'symbol' ? Reflect.get(Object.prototype, key) : Object.prototype[key]),
      set(target, key, value) {
        if (!isOwn(key)) set(key, value)
        return true
      },
      has: (target, key) => isOwn(key) || store.has(key),
      deleteProperty(target, key) {
        remove(key)
        return true
      },
      ownKeys: () => [...store.keys()],
      getOwnPropertyDescriptor: (target, key) => (store.has(key) ? { value: store.get(key), writable: true, enumerable: true, configurable: true } : undefined),
    })
    Object.defineProperty(window, `${name}Storage`, { configurable: true, enumerable: true, get: () => storage })
  }
  makeStorage('local')
  makeStorage('session')

  // ---- Pictures. The page can't load any, so the app gives it its own (html/pictures.ts). ----

  const KEPT = 'data-cq-src'
  const HERE = 'https://my-page.example/'
  const ownSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')
  const { getAttribute, setAttribute, removeAttribute, hasAttribute } = Element.prototype
  const isPicture = (element, name) => String(name).toLowerCase() === 'src' && element instanceof HTMLImageElement

  function setPicture(image, value) {
    const name = String(value).replace(HERE, '')
    const file = name.replace(/^\.\//, '')
    setAttribute.call(image, KEPT, name)
    setAttribute.call(image, 'src', Object.hasOwn(cq.pictures, file) ? cq.pictures[file] : name)
  }
  /** What the learner wrote, also for a picture that has just come in with `innerHTML`. */
  const written = (image) => (hasAttribute.call(image, KEPT) ? getAttribute.call(image, KEPT) : getAttribute.call(image, 'src'))

  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true,
    enumerable: true,
    get() {
      const name = written(this)
      return name === null ? '' : /^[\w.-]+$/.test(name) ? HERE + name : ownSrc.get.call(this)
    },
    set(value) {
      setPicture(this, value)
    },
  })
  Element.prototype.getAttribute = function (name) {
    return isPicture(this, name) ? written(this) : getAttribute.call(this, name)
  }
  Element.prototype.setAttribute = function (name, value) {
    if (isPicture(this, name)) setPicture(this, value)
    else setAttribute.call(this, name, value)
  }
  Element.prototype.removeAttribute = function (name) {
    if (isPicture(this, name)) removeAttribute.call(this, KEPT)
    removeAttribute.call(this, name)
  }
  new MutationObserver((changes) => {
    for (const { addedNodes } of changes) {
      for (const node of addedNodes) {
        if (!(node instanceof Element)) continue
        for (const image of node.matches('img') ? [node] : node.querySelectorAll('img')) {
          const name = getAttribute.call(image, 'src')
          if (name && !hasAttribute.call(image, KEPT) && Object.hasOwn(cq.pictures, name)) setPicture(image, name)
        }
      }
    }
  }).observe(document, { childList: true, subtree: true })

  // ---- What would leave the page ----

  // The app notices when the page starts twice, or opens without saying so.
  send({ type: 'start' })
  window.addEventListener('load', () => send({ type: 'open' }))
  window.RTCPeerConnection = undefined
  window.webkitRTCPeerConnection = undefined

  let sent = false
  window.addEventListener('submit', (event) => {
    if (event.defaultPrevented) return
    if (event.target.getAttribute('method')?.toLowerCase() === 'dialog') {
      // The browser closes the dialog itself. In a Check, our own `close` has to know.
      if (!cq.steps) return
      event.preventDefault()
      return event.target.closest('dialog')?.close(event.submitter?.value)
    }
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

  // The frame itself doesn't have the focus, so the browser may not say where it is, or tell the page
  // when it moves. So the page's own focus events are replaced by these.
  let focused = null
  const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex]'
  const canFocus = (element) => element.matches(FOCUSABLE) && !element.disabled && element.getClientRects().length > 0 && (!element.checkVisibility || element.checkVisibility()) && !element.closest('[inert]')
  for (const type of ['focus', 'blur', 'focusin', 'focusout']) window.addEventListener(type, (event) => event.isTrusted && event.stopImmediatePropagation(), true)
  function moveFocus(next) {
    const last = focused
    if (next === last) return
    focused = next
    const tell = (element, relatedTarget, ...types) => types.forEach((type) => element.dispatchEvent(new FocusEvent(type, { bubbles: type.length > 5, relatedTarget })))
    if (last) tell(last, next, 'blur', 'focusout')
    if (next && focused === next) tell(next, last, 'focus', 'focusin')
  }
  const { focus, blur } = HTMLElement.prototype
  HTMLElement.prototype.focus = function (...options) {
    focus.apply(this, options)
    if (canFocus(this)) moveFocus(this)
  }
  HTMLElement.prototype.blur = function () {
    blur.call(this)
    if (focused === this) moveFocus(null)
  }
  const nowFocused = () => (focused && focused.isConnected && !focused.disabled ? focused : null)
  Object.defineProperty(document, 'activeElement', { get: () => nowFocused() || document.body })

  // A dialog takes the focus when it opens, and gives it back when it closes.
  const openedFrom = new WeakMap()
  // The browser tells about closing when it draws the page the next time, which can take long for a page
  // that nobody sees. So a Check tells about it itself, and keeps the browser's own event back.
  let closing = null
  const kept = new WeakMap()
  window.addEventListener(
    'close',
    (event) => {
      const left = kept.get(event.target) || 0
      if (!event.isTrusted || left === 0) return
      kept.set(event.target, left - 1)
      event.stopImmediatePropagation()
    },
    true,
  )
  const { showModal, show: showDialog, close: closeDialog } = HTMLDialogElement.prototype
  const opening = (open) =>
    function () {
      const before = nowFocused()
      const isNew = !this.open
      open.call(this)
      if (!isNew) return
      openedFrom.set(this, before)
      moveFocus([...this.querySelectorAll('[autofocus]')].find(canFocus) || [...this.querySelectorAll(FOCUSABLE)].find(canFocus) || null)
    }
  HTMLDialogElement.prototype.showModal = opening(showModal)
  HTMLDialogElement.prototype.show = opening(showDialog)
  HTMLDialogElement.prototype.close = function (...value) {
    const wasOpen = this.open
    if (wasOpen && cq.steps) {
      closing = new Promise((resolve) => {
        real.setTimeout(() => {
          this.dispatchEvent(new Event('close'))
          resolve()
        }, 0)
      })
      kept.set(this, (kept.get(this) || 0) + 1)
    }
    closeDialog.apply(this, value)
    const before = openedFrom.get(this)
    if (wasOpen && before && before.isConnected && canFocus(before)) before.focus()
  }

  // ---- The pointer ----

  let under = null
  const parents = (element) => (element ? [element].concat(parents(element.parentElement)) : [])
  function tellPointer(element, type, place, mouse, listener = element) {
    const box = element.getBoundingClientRect()
    const [x, y] = place || [box.width / 2, box.height / 2]
    const about = { bubbles: !/(enter|leave)$/.test(type), cancelable: true, clientX: box.left + x, clientY: box.top + y, button: 0, buttons: held ? 1 : 0, pointerId: 1, pointerType: 'mouse', isPrimary: true, view: window }
    const goesOn = listener.dispatchEvent(new PointerEvent(`pointer${type}`, about))
    if (mouse) listener.dispatchEvent(new MouseEvent(`mouse${type}`, about))
    return goesOn
  }
  let held = null
  /** The element that wants every move until the pointer lets go, wherever it is. */
  let captured = null
  Element.prototype.setPointerCapture = function () {
    if (held) captured = this
  }
  Element.prototype.releasePointerCapture = function () {
    captured = null
  }
  Element.prototype.hasPointerCapture = function () {
    return captured === this
  }
  function pointAt(element, place) {
    if (captured && element) return tellPointer(element, 'move', place, true, captured)
    if (under !== element) {
      const [before, after] = [parents(under), parents(element)]
      if (under && under.isConnected) tellPointer(under, 'out', null, true)
      before.filter((one) => !after.includes(one)).forEach((one) => tellPointer(one, 'leave', null, true))
      under = element
      if (element) tellPointer(element, 'over', place, true)
      after.filter((one) => !before.includes(one)).reverse().forEach((one) => tellPointer(one, 'enter', place, true))
    }
    if (element) tellPointer(element, 'move', place, true)
  }
  const place = (where) => (Array.isArray(where) ? [where[0], where.slice(1)] : [where, null])

  function pressDown(element, at) {
    pointAt(element, at)
    held = element
    tellPointer(element, 'down', at, true)
    const next = element.closest(FOCUSABLE)
    if (next && canFocus(next)) next.focus()
    else if (focused) focused.blur()
  }
  function letGo(element, at) {
    held = null
    tellPointer(element, 'up', at, true, captured || element)
    captured = null
  }

  /** What the browser itself does with a key, unless the page has said no. */
  function keyDoes(key, element, shift) {
    if (key === 'Tab') {
      const modal = [...document.querySelectorAll(':modal')].pop() || document
      const all = [...modal.querySelectorAll(FOCUSABLE)].filter((one) => canFocus(one) && one.tabIndex >= 0)
      const at = all.indexOf(element)
      const next = shift ? all[at < 0 ? all.length - 1 : at - 1] : all[at + 1]
      if (next) next.focus()
      else if (focused) focused.blur()
      return
    }
    const pressed = element.matches('button, summary, input[type="button"], input[type="submit"], input[type="reset"]')
    if (key === 'Enter' && (pressed || element.matches('a[href]'))) element.click()
    else if (key === ' ' && (pressed || element.matches('input[type="checkbox"], input[type="radio"]'))) element.click()
    else if (key === 'Enter' && element.matches('input') && element.form) {
      const button = element.form.querySelector('button:not([type]), button[type="submit"], input[type="submit"]')
      if (button) button.click()
      else element.form.requestSubmit()
    } else if (key === 'Escape') {
      const dialog = [...document.querySelectorAll('dialog[open]')].pop()
      if (dialog && dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close()
    }
  }

  const steps = {
    click(where) {
      const [selector, at] = place(where)
      const element = find(selector, 'click')
      if (element.disabled) return
      pressDown(element, at)
      letGo(element, at)
      if (!at) return element.click()
      const box = element.getBoundingClientRect()
      element.dispatchEvent(new PointerEvent('click', { bubbles: true, cancelable: true, clientX: box.left + at[0], clientY: box.top + at[1], view: window }))
    },
    doubleClick(selector) {
      steps.click(selector)
      steps.click(selector)
      find(selector, 'click').dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: window }))
    },
    /** A selector, or with a place in the element: `['#field', 10, 20]`. `null` leaves the page. */
    point(where) {
      if (where === null) return pointAt(null)
      const [selector, at] = place(where)
      pointAt(find(selector, 'point at'), at)
    },
    down(where) {
      const [selector, at] = place(where)
      pressDown(find(selector, 'touch'), at)
    },
    up(where) {
      const [selector, at] = place(where)
      letGo(find(selector, 'let go of'), at)
    },
    type([selector, text]) {
      const element = find(selector, 'type into')
      if (element.disabled) return
      element.focus()
      element.value = text
      element.dispatchEvent(new Event('input', { bubbles: true }))
      element.dispatchEvent(new Event('change', { bubbles: true }))
    },
    press(keys) {
      const shift = keys.startsWith('Shift+')
      const ctrlKey = keys.startsWith('Control+')
      const key = shift || ctrlKey ? keys.slice(keys.indexOf('+') + 1) : keys
      const about = { key, shiftKey: shift, ctrlKey, bubbles: true, cancelable: true }
      const element = nowFocused() || document.body
      if (element.dispatchEvent(new KeyboardEvent('keydown', about))) keyDoes(key, element, shift)
      ;(nowFocused() || document.body).dispatchEvent(new KeyboardEvent('keyup', about))
    },
    wait: pass,
    /** As if the page had saved this earlier. `null` takes it away. */
    store([key, value]) {
      if (value === null) stores.local.delete(key)
      else stores.local.set(key, value)
    },
  }

  /** The page as it is now, as HTML: what was typed and ticked becomes part of it. */
  function picture() {
    document.querySelectorAll('input, textarea, option').forEach((element) => {
      if (element.localName === 'option') element.toggleAttribute('selected', element.selected)
      else if (element.localName === 'textarea') element.textContent = element.value
      else if (element.type === 'checkbox' || element.type === 'radio') element.toggleAttribute('checked', element.checked)
      else element.setAttribute('value', element.value)
    })
    if (nowFocused()) focused.setAttribute('data-cq-focus', '')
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
      for (const [i, step] of cq.steps.entries()) {
        if (dead) return
        const [name] = Object.keys(step)
        if (name === 'reload' || name === 'reopen') {
          const { local, session } = savedNow()
          return send({ type: 'again', saved: { local, session: name === 'reload' ? session : {} }, now: today(), steps: cq.steps.slice(i + 1) })
        }
        await steps[name](step[name])
        await closing
        await settle()
        await pass(0)
      }
    } catch (error) {
      if (dead) return
      if (!(error instanceof Cannot)) throw error
      problem = error.message
    }
    if (!dead) send({ type: 'done', html: picture(), lines, sent, problem, saved: savedNow() })
  })
}
