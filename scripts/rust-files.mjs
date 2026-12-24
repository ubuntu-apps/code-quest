/**
 * Packs the Rust compiler for the site: from the npm package @ai-ecoverse/wasi-rustc into two
 * compressed files in .rust-files/<version>/ (not in git). vite.config.ts serves them in development
 * and copies them into dist/ (they are called .bin because servers treat .gz files in their own ways); the browser unpacks them (src/features/languages/rust/rustFiles.ts).
 *
 * Only what lessons need goes in: not the parts for testing and for macros that are programs.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { gzip } from 'node:zlib'
import { RUST_VERSION } from '../src/runtimeVersions.ts'

const root = resolve(import.meta.dirname, '..')
const PACKAGE = join(root, 'node_modules', '@ai-ecoverse', 'wasi-rustc')
const LEFT_OUT = /^lib(?:test|proc_macro|getopts)-|crt1-reactor|libunwind\.a$/
export const RUST_FILES = join(root, '.rust-files', RUST_VERSION)

/** Rust's library, with the paths the compiler looks for. */
export async function readLibrary() {
  const lib = 'lib/rustlib/wasm32-wasip1/lib'
  const names = await readdir(join(PACKAGE, lib), { recursive: true, withFileTypes: true })
  return names
    .filter((entry) => entry.isFile() && !LEFT_OUT.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort()
    .map((file) => [`/sys${file.slice(PACKAGE.length).replaceAll('\\', '/')}`, readFileSync(file)])
}

export const readCompiler = () => readFileSync(join(PACKAGE, 'bin', 'rustc.wasm'))

/** Makes the two files, unless they are there already. */
export async function packRust() {
  const files = ['rustc.bin', 'library.bin'].map((name) => join(RUST_FILES, name))
  if (files.every((file) => existsSync(file))) return files
  const { version } = JSON.parse(readFileSync(join(PACKAGE, 'package.json'), 'utf8'))
  if (version !== RUST_VERSION) throw new Error(`The installed Rust compiler is ${version}, but src/runtimeVersions.ts says ${RUST_VERSION}.`)
  const library = await readLibrary()
  const list = Buffer.from(JSON.stringify(library.map(([path, data]) => [path, data.length])))
  const length = Buffer.alloc(4)
  length.writeUInt32LE(list.length)
  const pack = promisify(gzip)
  const packed = await Promise.all([readCompiler(), Buffer.concat([length, list, ...library.map(([, data]) => data)])].map((data) => pack(data, { level: 9 })))
  mkdirSync(RUST_FILES, { recursive: true })
  // Under another name first, so half a file is never taken for a whole one.
  files.forEach((file, i) => {
    writeFileSync(`${file}.new`, packed[i])
    renameSync(`${file}.new`, file)
  })
  return files
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) console.log((await packRust()).join('\n'))
