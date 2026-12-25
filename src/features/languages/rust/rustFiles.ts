/**
 * The two files that the compiler needs, as scripts/rust-files.mjs packs them from the npm package:
 * `rustc.bin`, and `library.bin` with all of Rust's library in one file, both gzipped. Unpacked, that one begins
 * with the length of a list (4 bytes), and the list: JSON with each file's path and size.
 */
import { RUST_PATH } from '../../../runtimeVersions'
import type { RustFiles } from './RustCompiler'
import type { LibraryFile } from './rustThread'

const url = (name: string) => `${import.meta.env.BASE_URL}${RUST_PATH}${name}`

async function get(name: string, signal?: AbortSignal): Promise<Response> {
  const response = await fetch(url(name), signal ? { signal } : {})
  // Where the file is missing, the site answers with its page.
  if (!response.ok || !response.body || /html/.test(response.headers.get('Content-Type') ?? '')) throw new Error(`Could not load ${name}.`)
  return response
}

const unpacked = (response: Response) => response.body!.pipeThrough(new DecompressionStream('gzip'))

export async function loadRustFiles(signal?: AbortSignal): Promise<RustFiles> {
  const [module, library] = await Promise.all([
    get('rustc.bin', signal).then((response) => WebAssembly.compileStreaming(new Response(unpacked(response), { headers: { 'Content-Type': 'application/wasm' } }))),
    get('library.bin', signal).then(async (response) => unpackLibrary(await new Response(unpacked(response)).arrayBuffer())),
  ])
  return { module, library }
}

/** Only downloads them, so that the service worker keeps them for later. */
export async function downloadRustFiles(signal?: AbortSignal): Promise<void> {
  await Promise.all(['rustc.bin', 'library.bin'].map(async (name) => (await get(name, signal)).arrayBuffer()))
}

export function unpackLibrary(packed: ArrayBuffer): LibraryFile[] {
  const listed = new DataView(packed).getUint32(0, true)
  const list = JSON.parse(new TextDecoder().decode(new Uint8Array(packed, 4, listed))) as [path: string, size: number][]
  // One shared copy for all the compiler's workers.
  const all = new Uint8Array(new SharedArrayBuffer(packed.byteLength - 4 - listed))
  all.set(new Uint8Array(packed, 4 + listed))
  let at = 0
  return list.map(([path, size]) => {
    at += size
    return [path, all.subarray(at - size, at)]
  })
}
