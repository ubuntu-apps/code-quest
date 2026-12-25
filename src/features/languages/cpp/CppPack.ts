import { CPack } from '../c/CPack'
import type { CRuntime } from '../c/CRuntime'
import language from './language.json'

/** C++: C's pack and runtime, with C++'s compiler settings (cppDialect.ts) and explanations (cppErrors.ts). */
export class CppPack extends CPack {
  constructor() {
    super(language)
  }

  protected override async start(): Promise<CRuntime> {
    const [{ CRuntime }, { CPP }, { explainCppError }] = await Promise.all([import('../c/CRuntime'), import('./cppDialect'), import('./cppErrors')])
    return new CRuntime(CPP, explainCppError)
  }
}
