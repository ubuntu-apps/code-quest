import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CompilerRequest } from './cCompilerWorker'
import { CRuntime } from './CRuntime'

/** Stands in for the compiler's worker: keeps what it was asked, and never compiles anything. */
class FakeCompiler {
  static readonly asked: CompilerRequest[] = []
  onmessage: ((event: { data: unknown }) => void) | null = null
  onerror: unknown = null

  postMessage(request: CompilerRequest) {
    FakeCompiler.asked.push(request)
    const compiled = { program: null, messages: ['main.c:1:1: error: nothing compiles here'] }
    const reply = request.program ? { type: 'compiled', compiled } : { type: 'ready' }
    queueMicrotask(() => this.onmessage?.({ data: { id: request.id, ...reply } }))
  }

  terminate() {}
}

describe('CRuntime', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('asks its compiler for the memory checks', async () => {
    vi.stubGlobal('Worker', FakeCompiler)
    const wording = { label: 'C', runSeconds: 10, tooLong: { title: '', tip: '' } }
    await new CRuntime().run('int main(void) { return 0; }', '', { wording })
    const options = FakeCompiler.asked.find((request) => request.program)?.program?.options
    expect(options?.checked).toBe(true)
    expect(options?.args).toContain('-fsanitize=address')
  })
})
