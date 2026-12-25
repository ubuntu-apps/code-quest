// Part of the service worker (see `importScripts` in vite.config.ts).
//
// The Rust compiler works with several threads that share memory. Browsers allow that only on a page
// that is "isolated" from other sites, by two headers. With them, though, "Read more" couldn't show
// other sites' articles in every browser. So only a page that is opened at the Rust course gets the
// headers, from here; src/lib/isolation.ts opens it again when it doesn't have them yet.

const isRustPage = (url) => /\/learn\/rust(?:\/|$)/.test(url.pathname)

/** Safari knows only the strict kind. The other also lets in files of sites that don't say anything about it. */
const isSafari = /^((?!Chrome|Chromium|Android|Firefox).)*Safari/.test(self.navigator.userAgent)

function isolated(response) {
  const headers = new Headers(response.headers)
  headers.set('Cross-Origin-Opener-Policy', 'same-origin')
  headers.set('Cross-Origin-Embedder-Policy', isSafari ? 'require-corp' : 'credentialless')
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}

/** The page of the installed version, as the rest of the service worker would give it; or the network's. */
async function page(request) {
  const saved = await caches.match(new URL('index.html', self.registration.scope).href, { ignoreSearch: true })
  return saved ?? fetch(request)
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  let answer
  if (request.mode === 'navigate' && isRustPage(url)) answer = page(request)
  // An isolated page may only start workers that have the header too. It does no harm on other pages.
  else if (request.destination === 'worker') answer = caches.match(request).then((saved) => saved ?? fetch(request))
  if (!answer) return
  event.respondWith(answer.then(isolated))
  // The rest of the service worker must not answer as well.
  event.stopImmediatePropagation()
})
