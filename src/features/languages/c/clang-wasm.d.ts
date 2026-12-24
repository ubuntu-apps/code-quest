/** The part of @live-codes/clang-wasm that CodeQuest uses (the package has no types of its own). */
declare module '@live-codes/clang-wasm/toolchain' {
  export interface ClangToolchain {
    runtime: {
      compile(options: { input: string; code: string; obj: string; language: 'C' | 'CPP'; compileArgs: string[] }): Promise<unknown>
      run(module: unknown, log: unknown, ...command: string[]): Promise<unknown>
      link(objects: string[], program: string, debug: 'none', language: 'C' | 'CPP'): Promise<unknown>
      memfs: { getFileContents(path: string): Uint8Array }
    }
    addFile(path: string, contents: string): void
    captureCompilerOutput<T>(work: () => Promise<T>): Promise<{ result?: T; raw: string; error: unknown }>
    lock<T>(work: () => Promise<T>): Promise<T>
  }
  export function createToolchain(options?: { baseUrl?: string; onProgress?: (share: number) => void }): Promise<ClangToolchain>
  export function compilerDiagnostics(raw: string): string[]
  export const CLANG_DRIVER_DEFAULT_ARGS: readonly string[]
}
