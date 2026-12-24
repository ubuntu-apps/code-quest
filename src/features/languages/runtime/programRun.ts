/** Running a compiled program (C, C++, Rust) in a worker of its own, so that Stop and the time limit can end it. */

/** A run that ended before it had a result. */
export class Interrupted extends Error {
  readonly why: 'stopped' | 'tooLong' | 'died' | 'cannotStart'
  readonly output: string
  constructor(why: Interrupted['why'], output = '') {
    super(why)
    this.why = why
    this.output = output
  }
}

export type ProgramMessage<Result> = { type: 'started' } | { type: 'output'; output: string } | { type: 'done'; result: Result }

interface ProgramRun {
  worker: () => Worker
  job: unknown
  /** The time limit, which begins when the worker says that the program has started. */
  seconds: number
  signal?: AbortSignal | undefined
  onOutput?: ((output: string) => void) | undefined
}

export function runInWorker<Result extends { output: string }>({ worker: make, job, seconds, signal, onOutput }: ProgramRun): Promise<Result> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new Interrupted('stopped'))
    let output = ''
    let timer: ReturnType<typeof setTimeout> | undefined
    const worker = make()
    const end = () => {
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
      worker.terminate()
    }
    const interrupt = (why: Interrupted['why']) => {
      end()
      reject(new Interrupted(why, output))
    }
    const onAbort = () => interrupt('stopped')
    signal?.addEventListener('abort', onAbort, { once: true })
    worker.onerror = (event) => {
      event.preventDefault()
      interrupt('died')
    }
    worker.onmessage = ({ data }: MessageEvent<ProgramMessage<Result>>) => {
      if (data.type === 'started') timer = setTimeout(() => interrupt('tooLong'), seconds * 1000)
      else if (data.type === 'output') {
        output = data.output
        onOutput?.(output)
      } else {
        end()
        onOutput?.(data.result.output)
        resolve(data.result)
      }
    }
    worker.postMessage(job)
  })
}
