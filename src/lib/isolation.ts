/**
 * The Rust compiler needs a page that is isolated from other sites, so that its threads may share
 * memory. The service worker (public/isolate-rust.js) isolates pages that are opened at the Rust
 * course. When the learner came there from another page, this one has to be loaded again, once.
 */
const TRIED = 'codequest:isolating'
/** When this page has just been loaded again and still isn't isolated, it won't help to try again. */
const TRIED_MS = 15_000

/** Resolves when the page is isolated. Loads it again if needed; rejects when this browser can't do it. */
export async function isolatePage(): Promise<void> {
  if (window.crossOriginIsolated) return
  const tried = Number(sessionStorage.getItem(TRIED) ?? 0)
  if (!navigator.serviceWorker || Date.now() - tried < TRIED_MS) throw new Error('This page can\'t be isolated.')
  await controlled(10_000)
  sessionStorage.setItem(TRIED, String(Date.now()))
  window.location.reload()
  // The page goes away now.
  await new Promise(() => undefined)
}

/** Waits until the service worker is in charge of this page. On a first visit that takes a moment. */
async function controlled(ms: number): Promise<void> {
  if (navigator.serviceWorker.controller) return
  await new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('There is no service worker.')), ms)
    navigator.serviceWorker.addEventListener(
      'controllerchange',
      () => {
        window.clearTimeout(timer)
        resolve()
      },
      { once: true },
    )
  })
}
