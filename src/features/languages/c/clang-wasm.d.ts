/** The part of @live-codes/clang-wasm that CodeQuest uses (the package has no types of its own). */
declare module '@live-codes/clang-wasm/toolchain' {
  export interface ClangToolchain {
    runtime: {
      compileArtifact(code: string, options: { language: 'C' | 'CPP'; fileName: string; compileArgs: string[] }): Promise<{ bytes: Uint8Array }>
    }
    captureCompilerOutput<T>(work: () => Promise<T>): Promise<{ result?: T; raw: string; error: unknown }>
    lock<T>(work: () => Promise<T>): Promise<T>
  }
  export function createToolchain(options?: { baseUrl?: string; onProgress?: (share: number) => void }): Promise<ClangToolchain>
  export function compilerDiagnostics(raw: string): string[]
  export const CLANG_DRIVER_DEFAULT_ARGS: readonly string[]
}
