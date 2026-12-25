/**
 * The system that the Rust compiler runs on: WASI (files, time, arguments) for a WebAssembly
 * program with threads. Every thread is a worker of its own, and they share one memory.
 *
 * Files must be the same for all threads, so one more worker holds them (FileServer). A thread
 * writes its call into its channel, wakes the server, and waits; the server does the work directly
 * in the shared memory. rustThread.ts starts both kinds, RustCompiler.ts puts them together.
 */

/** 64-bit places per thread in the channels: state and call number, result, then up to nine values. */
const CHANNEL = 16
export const THREADS = 8

/** Places in `control`. */
const CALLS = 0
const ENDED = 1
const EXIT_CODE = 2

export interface SharedState {
  memory: WebAssembly.Memory
  control: SharedArrayBuffer
  channels: SharedArrayBuffer
  /** For each thread, the id of the job it should start (0: none), and the job's argument. */
  jobs: SharedArrayBuffer
}

/** Rust's compiler starts with 192 MB, and may grow to 1 GB. */
export function sharedState(): SharedState {
  return {
    memory: new WebAssembly.Memory({ initial: 3072, maximum: 16384, shared: true }),
    control: new SharedArrayBuffer(16),
    channels: new SharedArrayBuffer(THREADS * CHANNEL * 8),
    jobs: new SharedArrayBuffer(THREADS * 8),
  }
}

/** WASI's error numbers. */
const E = { badf: 8, exist: 20, inval: 28, isdir: 31, noent: 44, nosys: 52, notdir: 54, notempty: 55, spipe: 70, again: 6 }

/** The calls that the server answers, in the order of their numbers. */
const SERVED = [
  'fd_close', 'fd_fdstat_get', 'fd_fdstat_set_flags', 'fd_filestat_get', 'fd_filestat_set_size', 'fd_pread', 'fd_prestat_get', 'fd_prestat_dir_name', 'fd_read', 'fd_readdir', 'fd_seek', 'fd_write',
  'path_create_directory', 'path_filestat_get', 'path_link', 'path_open', 'path_readlink', 'path_remove_directory', 'path_rename', 'path_unlink_file', 'thread_spawn',
] as const
type Served = (typeof SERVED)[number]

const encoder = new TextEncoder()
const decoder = new TextDecoder()

/** Thrown to leave the program when it calls exit. */
export class Exit extends Error {}

export function endProgram({ control }: SharedState, code: number): void {
  const state = new Int32Array(control)
  if (Atomics.compareExchange(state, ENDED, 0, 1) === 0) state[EXIT_CODE] = code
  Atomics.add(state, CALLS, 1)
  Atomics.notify(state, CALLS)
}

// ---- A thread's side ----

/** What the compiler imports, for the thread with this number. */
export function threadImports(shared: SharedState, thread: number, args: string[], env: Record<string, string>): WebAssembly.Imports {
  const { memory } = shared
  const control = new Int32Array(shared.control)
  const values = new BigInt64Array(shared.channels)
  const state = new Int32Array(shared.channels)
  const at = thread * CHANNEL
  const view = () => new DataView(memory.buffer)
  const ask = (call: number, given: (number | bigint)[]): number => {
    state[at * 2 + 1] = call
    given.forEach((value, i) => (values[at + 2 + i] = BigInt(value)))
    Atomics.store(state, at * 2, 1)
    Atomics.add(control, CALLS, 1)
    Atomics.notify(control, CALLS)
    while (Atomics.load(state, at * 2) === 1) Atomics.wait(state, at * 2, 1)
    return state[at * 2 + 2]!
  }
  const texts = (items: string[]) => {
    const bytes = items.map((item) => encoder.encode(`${item}\0`))
    return {
      sizes: (count: number, size: number) => {
        view().setUint32(count, bytes.length, true)
        view().setUint32(size, bytes.reduce((sum, { length }) => sum + length, 0), true)
        return 0
      },
      get: (pointers: number, buffer: number) => {
        for (const [i, text] of bytes.entries()) {
          view().setUint32(pointers + i * 4, buffer, true)
          new Uint8Array(memory.buffer).set(text, buffer)
          buffer += text.length
        }
        return 0
      },
    }
  }
  const arg = texts(args)
  const environ = texts(Object.entries(env).map(([name, value]) => `${name}=${value}`))
  const served = Object.fromEntries(SERVED.map((name, i) => [name, (...given: (number | bigint)[]) => ask(i, given)])) as Record<Served, (...given: (number | bigint)[]) => number>
  return {
    env: { memory },
    wasi: { 'thread-spawn': (argument: number) => served.thread_spawn(argument) },
    // For macros that run as programs of their own, which lessons don't have.
    wasix_32v1: { fd_pipe: () => E.nosys, proc_spawn3: () => E.nosys },
    wasi_snapshot_preview1: {
      ...served,
      args_sizes_get: arg.sizes,
      args_get: arg.get,
      environ_sizes_get: environ.sizes,
      environ_get: environ.get,
      random_get: (pointer: number, length: number) => {
        // Browsers don't fill shared memory directly, and at most 64 KB at a time.
        for (let done = 0; done < length; done += 65536) {
          new Uint8Array(memory.buffer).set(crypto.getRandomValues(new Uint8Array(Math.min(65536, length - done))), pointer + done)
        }
        return 0
      },
      clock_time_get: (clock: number, _precision: bigint, result: number) => {
        const ms = clock === 0 ? Date.now() : performance.timeOrigin + performance.now()
        view().setBigUint64(result, BigInt(Math.round(ms * 1e6)), true)
        return 0
      },
      sched_yield: () => 0,
      // The compiler uses it only to sleep for a moment.
      poll_oneoff: (wanted: number, events: number, _count: number, result: number) => {
        const v = view()
        const ms = v.getUint8(wanted + 8) === 0 ? Number(v.getBigUint64(wanted + 24, true)) / 1e6 : 1
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Math.min(ms, 50))
        v.setBigUint64(events, v.getBigUint64(wanted, true), true)
        v.setUint16(events + 8, 0, true)
        v.setUint8(events + 10, 0)
        v.setUint32(result, 1, true)
        return 0
      },
      proc_exit: (code: number) => {
        endProgram(shared, code)
        throw new Exit()
      },
    },
  }
}

/** Waits for jobs and runs them, until the worker is ended from outside. */
export function runJobs({ jobs }: SharedState, thread: number, start: (id: number, argument: number) => void): never {
  const places = new Int32Array(jobs)
  for (;;) {
    Atomics.wait(places, thread * 2, 0)
    const id = Atomics.load(places, thread * 2)
    if (id === 0) continue
    start(id, places[thread * 2 + 1]!)
    Atomics.store(places, thread * 2, 0)
  }
}

// ---- The server's side ----

interface Folder {
  id: number
  entries: Map<string, Entry>
}
interface File {
  id: number
  /** May have room for more than `size`. */
  data: Uint8Array
  size: number
}
type Entry = Folder | File
interface Opened {
  entry: Entry
  position: number
  append: boolean
}
interface Found {
  entry?: Entry | undefined
  parent?: Folder
  name?: string
}

const isFolder = (entry: Entry): entry is Folder => 'entries' in entry

export class FileServer {
  private lastId = 0
  private readonly root = this.folder()
  /** 0 to 2 are the program's input and output, and 3 is the folder `/`. */
  private readonly opened = new Map<number, Opened>([[3, { entry: this.root, position: 0, append: false }]])
  private nextNumber = 4
  private readonly printed: Uint8Array[] = []
  private threads = 0
  private readonly shared: SharedState

  constructor(shared: SharedState) {
    this.shared = shared
  }

  private folder(): Folder {
    return { id: ++this.lastId, entries: new Map() }
  }

  /** Puts a file there, with the folders it needs. Its data is only copied when it is written to. */
  add(path: string, data: Uint8Array): void {
    this.folderAt(path.slice(0, path.lastIndexOf('/'))).entries.set(path.slice(path.lastIndexOf('/') + 1), { id: ++this.lastId, data, size: data.length })
  }

  folderAt(path: string): Folder {
    let at = this.root
    for (const name of path.split('/').filter(Boolean)) {
      let next = at.entries.get(name)
      if (!next) at.entries.set(name, (next = this.folder()))
      if (!isFolder(next)) throw new Error(`${path} is a file`)
      at = next
    }
    return at
  }

  read(path: string): Uint8Array<ArrayBuffer> | null {
    const { entry } = this.find(path, this.root)
    return entry && !isFolder(entry) ? new Uint8Array(entry.data.subarray(0, entry.size)) : null
  }

  /** Everything the program printed. */
  output(): string {
    const all = new Uint8Array(this.printed.reduce((sum, { length }) => sum + length, 0))
    let at = 0
    for (const part of this.printed) {
      all.set(part, at)
      at += part.length
    }
    return decoder.decode(all)
  }

  private find(path: string, from: Folder): Found {
    const names = path.split('/').filter((name) => name && name !== '.')
    const way: Folder[] = [from]
    for (const [i, name] of names.entries()) {
      if (name === '..') {
        if (way.length > 1) way.pop()
        continue
      }
      const parent = way[way.length - 1]!
      const entry = parent.entries.get(name)
      if (i === names.length - 1) return { entry, parent, name }
      if (!entry || !isFolder(entry)) return {}
      way.push(entry)
    }
    return { entry: way[way.length - 1]! }
  }

  /** Answers calls until the program ends, and returns its exit code. */
  serve(): number {
    const control = new Int32Array(this.shared.control)
    const values = new BigInt64Array(this.shared.channels)
    const state = new Int32Array(this.shared.channels)
    for (;;) {
      const seen = Atomics.load(control, CALLS)
      if (Atomics.load(control, ENDED) === 1) return Atomics.load(control, EXIT_CODE)
      let any = false
      for (let thread = 0; thread < THREADS; thread++) {
        const at = thread * CHANNEL
        if (Atomics.load(state, at * 2) !== 1) continue
        any = true
        const given = Array.from({ length: 9 }, (_, i) => Number(values[at + 2 + i]))
        state[at * 2 + 2] = this.calls[SERVED[state[at * 2 + 1]!]!](...given)
        Atomics.store(state, at * 2, 0)
        Atomics.notify(state, at * 2)
      }
      if (!any) Atomics.wait(control, CALLS, seen)
    }
  }

  private view = () => new DataView(this.shared.memory.buffer)
  private bytes = () => new Uint8Array(this.shared.memory.buffer)

  private at(folder: number, path: number, length: number): Found {
    const entry = this.opened.get(folder)?.entry
    return entry && isFolder(entry) ? this.find(decoder.decode(this.bytes().slice(path, path + length)), entry) : {}
  }

  private describe(entry: Entry, result: number): number {
    const v = this.view()
    v.setBigUint64(result, BigInt(1), true)
    v.setBigUint64(result + 8, BigInt(entry.id), true)
    v.setUint8(result + 16, isFolder(entry) ? 3 : 4)
    v.setBigUint64(result + 24, BigInt(1), true)
    v.setBigUint64(result + 32, BigInt(isFolder(entry) ? 0 : entry.size), true)
    for (const time of [40, 48, 56]) v.setBigUint64(result + time, BigInt(0), true)
    return 0
  }

  private resize(file: File, size: number): void {
    if (size > file.data.length) {
      const data = new Uint8Array(Math.max(size, file.data.length * 2, 4096))
      data.set(file.data.subarray(0, file.size))
      file.data = data
    } else if (size < file.size) {
      file.data = file.data.slice(0, size)
    }
    file.size = size
  }

  private *parts(list: number, count: number): Generator<[pointer: number, length: number]> {
    for (let i = 0; i < count; i++) yield [this.view().getUint32(list + i * 8, true), this.view().getUint32(list + i * 8 + 4, true)]
  }

  private readInto(file: File, position: number, list: number, count: number): number {
    let got = 0
    for (const [pointer, length] of this.parts(list, count)) {
      const piece = file.data.subarray(position + got, Math.min(file.size, position + got + length))
      this.bytes().set(piece, pointer)
      got += piece.length
      if (piece.length < length) break
    }
    return got
  }

  private readonly calls: Record<Served, (...given: number[]) => number> = {
    fd_close: (n) => (n! < 3 || this.opened.delete(n!) ? 0 : E.badf),
    fd_fdstat_get: (n, result) => {
      const open = this.opened.get(n!)
      if (n! > 2 && !open) return E.badf
      const v = this.view()
      v.setUint8(result!, open ? (isFolder(open.entry) ? 3 : 4) : 2)
      v.setUint16(result! + 2, open?.append ? 1 : 0, true)
      v.setBigUint64(result! + 8, BigInt(0x1fffffff), true)
      v.setBigUint64(result! + 16, BigInt(0x1fffffff), true)
      return 0
    },
    fd_fdstat_set_flags: () => 0,
    fd_filestat_get: (n, result) => {
      const open = this.opened.get(n!)
      if (open) return this.describe(open.entry, result!)
      if (n! > 2) return E.badf
      this.describe({ id: 0, data: new Uint8Array(0), size: 0 }, result!)
      this.view().setUint8(result! + 16, 2)
      return 0
    },
    fd_filestat_set_size: (n, size) => {
      const entry = this.opened.get(n!)?.entry
      if (!entry || isFolder(entry)) return E.badf
      this.resize(entry, size!)
      return 0
    },
    fd_pread: (n, list, count, position, result) => {
      const entry = this.opened.get(n!)?.entry
      if (!entry || isFolder(entry)) return E.badf
      this.view().setUint32(result!, this.readInto(entry, position!, list!, count!), true)
      return 0
    },
    fd_prestat_get: (n, result) => {
      if (n !== 3) return E.badf
      this.view().setUint32(result!, 0, true)
      this.view().setUint32(result! + 4, 1, true)
      return 0
    },
    fd_prestat_dir_name: (_n, pointer) => {
      this.bytes()[pointer!] = 47
      return 0
    },
    fd_read: (n, list, count, result) => {
      let got = 0
      if (n! > 2) {
        const open = this.opened.get(n!)
        if (!open) return E.badf
        if (isFolder(open.entry)) return E.isdir
        got = this.readInto(open.entry, open.position, list!, count!)
        open.position += got
      }
      this.view().setUint32(result!, got, true)
      return 0
    },
    fd_readdir: (n, buffer, room, from, result) => {
      const folder = this.opened.get(n!)?.entry
      if (!folder || !isFolder(folder)) return E.notdir
      let used = 0
      for (const [i, [name, entry]] of ([['.', folder], ['..', folder], ...folder.entries] as [string, Entry][]).entries()) {
        if (i < from!) continue
        const text = encoder.encode(name)
        const line = new Uint8Array(24 + text.length)
        const v = new DataView(line.buffer)
        v.setBigUint64(0, BigInt(i + 1), true)
        v.setBigUint64(8, BigInt(entry.id), true)
        v.setUint32(16, text.length, true)
        v.setUint8(20, isFolder(entry) ? 3 : 4)
        line.set(text, 24)
        const piece = line.subarray(0, room! - used)
        this.bytes().set(piece, buffer! + used)
        used += piece.length
        if (used === room) break
      }
      this.view().setUint32(result!, used, true)
      return 0
    },
    fd_seek: (n, by, from, result) => {
      const open = this.opened.get(n!)
      if (!open) return n! < 3 ? E.spipe : E.badf
      open.position = by! + (from === 1 ? open.position : from === 2 && !isFolder(open.entry) ? open.entry.size : 0)
      this.view().setBigUint64(result!, BigInt(open.position), true)
      return 0
    },
    fd_write: (n, list, count, result) => {
      const open = this.opened.get(n!)
      if (n! > 2 && (!open || isFolder(open.entry))) return E.badf
      let written = 0
      for (const [pointer, length] of this.parts(list!, count!)) {
        const piece = this.bytes().slice(pointer, pointer + length)
        if (open && !isFolder(open.entry)) {
          if (open.append) open.position = open.entry.size
          if (open.position + length > open.entry.size) this.resize(open.entry, open.position + length)
          open.entry.data.set(piece, open.position)
          open.position += length
        } else this.printed.push(piece)
        written += length
      }
      this.view().setUint32(result!, written, true)
      return 0
    },
    path_create_directory: (folder, path, length) => {
      const { entry, parent, name } = this.at(folder!, path!, length!)
      if (entry) return E.exist
      if (!parent) return E.noent
      parent.entries.set(name!, this.folder())
      return 0
    },
    path_filestat_get: (folder, _follow, path, length, result) => {
      const { entry } = this.at(folder!, path!, length!)
      return entry ? this.describe(entry, result!) : E.noent
    },
    path_link: (folder, _follow, path, length, toFolder, toPath, toLength) => {
      const { entry } = this.at(folder!, path!, length!)
      const to = this.at(toFolder!, toPath!, toLength!)
      if (!entry || !to.parent) return E.noent
      if (to.entry) return E.exist
      to.parent.entries.set(to.name!, entry)
      return 0
    },
    path_open: (folder, _follow, path, length, how, _rights, _more, flags, result) => {
      const found = this.at(folder!, path!, length!)
      let { entry } = found
      const [create, onlyFolder, onlyNew, empty] = [1, 2, 4, 8].map((bit) => (how! & bit) !== 0)
      if (entry && create && onlyNew) return E.exist
      if (!entry) {
        if (!create || !found.parent) return E.noent
        entry = { id: ++this.lastId, data: new Uint8Array(0), size: 0 }
        found.parent.entries.set(found.name!, entry)
      }
      if (onlyFolder && !isFolder(entry)) return E.notdir
      if (empty && !isFolder(entry)) this.resize(entry, 0)
      this.opened.set(this.nextNumber, { entry, position: 0, append: (flags! & 1) !== 0 })
      this.view().setUint32(result!, this.nextNumber++, true)
      return 0
    },
    path_readlink: (folder, path, length) => (this.at(folder!, path!, length!).entry ? E.inval : E.noent),
    path_remove_directory: (folder, path, length) => {
      const { entry, parent, name } = this.at(folder!, path!, length!)
      if (!entry || !parent) return E.noent
      if (!isFolder(entry)) return E.notdir
      if (entry.entries.size > 0) return E.notempty
      parent.entries.delete(name!)
      return 0
    },
    path_rename: (folder, path, length, toFolder, toPath, toLength) => {
      const from = this.at(folder!, path!, length!)
      const to = this.at(toFolder!, toPath!, toLength!)
      if (!from.entry || !from.parent || !to.parent) return E.noent
      from.parent.entries.delete(from.name!)
      to.parent.entries.set(to.name!, from.entry)
      return 0
    },
    path_unlink_file: (folder, path, length) => {
      const { entry, parent, name } = this.at(folder!, path!, length!)
      if (!entry || !parent) return E.noent
      if (isFolder(entry)) return E.isdir
      parent.entries.delete(name!)
      return 0
    },
    /** Gives the job to a thread that has nothing to do. Thread 0 is the main one. */
    thread_spawn: (argument) => {
      const places = new Int32Array(this.shared.jobs)
      for (let thread = 1; thread < THREADS; thread++) {
        if (Atomics.load(places, thread * 2) !== 0) continue
        places[thread * 2 + 1] = argument!
        Atomics.store(places, thread * 2, ++this.threads)
        Atomics.notify(places, thread * 2)
        return this.threads
      }
      return -E.again
    },
  }
}
