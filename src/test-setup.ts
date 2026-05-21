import '@testing-library/jest-dom'
import Module from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { transformSync } from 'rolldown/utils'
import { beforeEach, afterEach } from 'vitest'

// ---------------------------------------------------------------------------
// Enable require() to resolve and compile .tsx / .ts source files.
//
// Vitest's module runner handles static ESM imports natively (via Vite) but
// dynamic require() calls inside test bodies fall back to Node's CJS resolver,
// which only tries .js / .json / .node extensions by default.
//
// This setup patches both:
//   1. Module._resolveFilename — so bare paths try .tsx / .ts suffixes
//   2. Module._extensions['.tsx|.ts'] — so the loaded source is transpiled
//      from TypeScript+JSX down to CommonJS-compatible JS before _compile()
//      runs it (Node 22 will otherwise try to evaluate ESM import statements
//      via the ESM loader which doesn't try .tsx extensions either).
// ---------------------------------------------------------------------------

type CjsModule = { _compile: (code: string, filename: string) => void }
type ModuleInternals = {
  _extensions: Record<string, (m: CjsModule, filename: string) => void>
  _resolveFilename: (
    request: string,
    parent: NodeModule | null,
    isMain: boolean,
    options?: Record<string, unknown>,
  ) => string
}

const _Module = Module as unknown as ModuleInternals

/**
 * Minimal ESM-to-CJS converter for the subset of ESM syntax produced by
 * rolldown/utils transformSync (TypeScript + JSX → JS with ESM imports).
 *
 * Handles:
 *   import X from 'Y'
 *   import * as X from 'Y'
 *   import { a, b as c } from 'Y'
 *   import X, { a, b } from 'Y'
 *   export const/let/var/function/class X ...
 *   export { X, Y as Z }
 *   export default X
 */
function esmToCjs(code: string): string {
  let result = code
  const exportedNames: string[] = []

  // export { X, Y as Z }
  result = result.replace(/^export\s+\{([^}]+)\};?\s*$/gm, (_match, names: string) => {
    return names
      .split(',')
      .map((n) => {
        const [local, exported = local] = n.split(/\s+as\s+/).map((s) => s.trim())
        return `exports['${exported}'] = ${local};`
      })
      .join('\n')
  })

  // export default <expr>
  result = result.replace(/^export\s+default\s+/gm, 'exports.default = module.exports.default = ')

  // export const|let|var X  /  export function X  /  export class X
  result = result.replace(
    /^export\s+(const|let|var|function|class)\s+(\w+)/gm,
    (_match, kind: string, name: string) => {
      exportedNames.push(name)
      return `${kind} ${name}`
    },
  )

  // Append exports.<name> = <name> for all collected names
  if (exportedNames.length > 0) {
    result += '\n' + exportedNames.map((n) => `exports['${n}'] = ${n};`).join('\n')
  }

  // import X from 'Y'  (default import, possibly combined with named)
  result = result.replace(
    /^import\s+(\w+)\s*,\s*\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?\s*$/gm,
    (_match, defName: string, names: string, mod: string) =>
      `const { default: ${defName}, ${names} } = require('${mod}');`,
  )
  result = result.replace(
    /^import\s+(\w+)\s+from\s+['"]([^'"]+)['"];?\s*$/gm,
    (_match, name: string, mod: string) =>
      `const ${name} = (require('${mod}').default ?? require('${mod}'));`,
  )

  // import * as X from 'Y'
  result = result.replace(
    /^import\s+\*\s+as\s+(\w+)\s+from\s+['"]([^'"]+)['"];?\s*$/gm,
    (_match, name: string, mod: string) => `const ${name} = require('${mod}');`,
  )

  // import { a, b as c } from 'Y'  — convert "as" to ":" for CJS destructuring
  result = result.replace(
    /^import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?\s*$/gm,
    (_match, names: string, mod: string) => {
      // "jsx as _jsx" → "jsx: _jsx"
      const cjsNames = names.replace(/(\w+)\s+as\s+(\w+)/g, '$1: $2')
      return `const {${cjsNames}} = require('${mod}');`
    },
  )

  // Drop remaining bare `import 'side-effect'` lines
  result = result.replace(/^import\s+['"][^'"]+['"];?\s*$/gm, '')

  return result
}

// 1. Register compilers for .tsx and .ts
function transformAndCompile(m: CjsModule, filename: string) {
  const source = fs.readFileSync(filename, 'utf-8')
  const { code: jsCode } = transformSync(filename, source, { jsx: { runtime: 'automatic' } })
  const cjsCode = esmToCjs(jsCode)
  m._compile(cjsCode, filename)
}

if (!_Module._extensions['.tsx']) _Module._extensions['.tsx'] = transformAndCompile
if (!_Module._extensions['.ts']) _Module._extensions['.ts'] = transformAndCompile

// ---------------------------------------------------------------------------
// Vitest mock bridge: make require() honour vi.mock() factories.
//
// When a test file calls require() to obtain a mocked module, Vitest's ESM
// mock interceptor is bypassed entirely — require() goes through Node's CJS
// loader which knows nothing about vi.mock() registrations.
//
// Strategy:
//   1. Intercept BareModuleMocker.prototype.queueMock (which vi.mock() calls
//      after hoisting) to store each factory in a persistent global map keyed
//      by the ABSOLUTE path of the mocked module.  This map is never cleared,
//      so it remains available when test body require() calls happen later.
//
//   2. Intercept Module._load.  When a .ts/.tsx file is requested, check the
//      persistent map.  If a factory matches, call it synchronously and cache
//      the result in Node's module cache so every subsequent require() of that
//      path returns the same vi.fn() instance.
// ---------------------------------------------------------------------------

// Persistent store: absolute-path → factory function
const _vitestMockFactoryMap = new Map<string, () => Record<string, unknown>>()

// Install the queueMock interceptor as soon as the mocker is available.
// test-setup.ts runs after Vitest sets up globalThis.__vitest_mocker__, so the
// mocker (and its prototype chain) is accessible here.
;(function patchQueueMock() {
  const g = globalThis as Record<string, unknown>
  const mocker = g.__vitest_mocker__ as { constructor: unknown } | undefined
  if (!mocker) return
  // Walk up to BareModuleMocker prototype (two levels up from instance)
  const vitestMockerProto = Object.getPrototypeOf(mocker) as Record<string, unknown>
  const bareMockerProto = Object.getPrototypeOf(vitestMockerProto) as Record<
    string,
    unknown
  >
  if (typeof bareMockerProto?.queueMock !== 'function') return
  const origQueueMock = bareMockerProto.queueMock as (
    id: string,
    importer: string,
    factoryOrOptions: unknown,
  ) => void
  bareMockerProto.queueMock = function patchedQueueMock(
    id: string,
    importer: string,
    factoryOrOptions: unknown,
  ): void {
    // Store the factory before delegating to the real queueMock
    if (typeof factoryOrOptions === 'function' && importer) {
      const absPath = path.resolve(path.dirname(importer), id)
      const factory = factoryOrOptions as () => Record<string, unknown>
      // Store with and without extension variants
      for (const variant of [absPath, absPath + '.ts', absPath + '.tsx']) {
        _vitestMockFactoryMap.set(variant, factory)
      }
    }
    return origQueueMock.call(this, id, importer, factoryOrOptions)
  }
})()

type ModuleWithLoad = {
  _load: (request: string, parent: NodeModule | null, isMain: boolean) => unknown
}

const _ModuleWithLoad = Module as unknown as ModuleWithLoad
const _origLoad = _ModuleWithLoad._load

_ModuleWithLoad._load = function vitestMockBridgeLoad(
  request: string,
  parent: NodeModule | null,
  isMain: boolean,
): unknown {
  if (parent && _vitestMockFactoryMap.size > 0) {
    // Resolve the requested module to an absolute path
    const requestAbsBase = path.resolve(path.dirname(parent.filename), request)
    // Look up factory (try base path and .ts/.tsx variants)
    const factory =
      _vitestMockFactoryMap.get(requestAbsBase) ??
      _vitestMockFactoryMap.get(requestAbsBase + '.ts') ??
      _vitestMockFactoryMap.get(requestAbsBase + '.tsx')
    if (factory) {
      // Resolve the actual filename for the module cache
      let resolvedFilename: string | undefined
      for (const attempt of [request, request + '.ts', request + '.tsx']) {
        try {
          resolvedFilename = _Module._resolveFilename(attempt, parent, isMain)
          break
        } catch {
          /* try next */
        }
      }
      if (resolvedFilename) {
        // Return cached mock if already built
        const cached = require.cache?.[resolvedFilename]
        if (cached) return cached.exports
        // Call factory and cache result
        try {
          const mockExports = factory()
          const syntheticMod = new (Module as unknown as new (
            id: string,
            parent: NodeModule | null,
          ) => NodeModule)(resolvedFilename, parent)
          ;(syntheticMod as unknown as { loaded: boolean }).loaded = true
          syntheticMod.exports = mockExports
          if (require.cache) require.cache[resolvedFilename] = syntheticMod
          return mockExports
        } catch {
          // Factory threw — fall through to normal loading
        }
      }
    }
  }
  return _origLoad.call(this, request, parent, isMain)
}

// 2. Patch Module._resolveFilename to also try .tsx / .ts extensions
const _origResolveFilename = _Module._resolveFilename
_Module._resolveFilename = function (
  request: string,
  parent: NodeModule | null,
  isMain: boolean,
  options?: Record<string, unknown>,
): string {
  try {
    return _origResolveFilename(request, parent, isMain, options)
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code
    if (code !== 'MODULE_NOT_FOUND' && code !== 'ERR_MODULE_NOT_FOUND') throw err
    for (const ext of ['.tsx', '.ts', '.jsx']) {
      try {
        return _origResolveFilename(request + ext, parent, isMain, options)
      } catch {
        /* try next */
      }
      try {
        return _origResolveFilename(path.join(request, `index${ext}`), parent, isMain, options)
      } catch {
        /* try next */
      }
    }
    throw err
  }
}

// ---------------------------------------------------------------------------
// Before each test, ensure that any mocked TS/TSX modules registered via
// vi.mock() are available through require() with the SAME mock instance that
// the ESM module runner uses.  This is necessary because:
//
//   - vi.mock() operates on Vitest's ESM module runner (async).
//   - require() inside test bodies uses Node's CJS loader (sync).
//   - The two systems have separate module caches, so require() would
//     otherwise return a different (un-mocked) function instance.
//
// The fix: before each test, call runner.import(absPath) for every mocked
// module path we tracked via the queueMock interceptor.  runner.import()
// goes through Vitest's ESM cache and returns the SAME mock object that the
// component under test receives when it calls useXxx() at render time.
// We then store that object in require.cache so that require() returns it.
// ---------------------------------------------------------------------------

beforeEach(async () => {
  const g = globalThis as Record<string, unknown>
  const mocker = g.__vitest_mocker__ as {
    moduleRunner: { import: (path: string) => Promise<Record<string, unknown>> }
  } | undefined
  if (!mocker) return
  const runner = mocker.moduleRunner
  // Process only canonical .ts/.tsx paths (skip the extension variants we also stored)
  for (const [absPath, _factory] of _vitestMockFactoryMap) {
    if (!absPath.endsWith('.ts') && !absPath.endsWith('.tsx')) continue
    if (!fs.existsSync(absPath)) continue
    try {
      const mockExports = await runner.import(absPath)
      // Populate require.cache so that require() returns this same object
      if (require.cache) {
        const existing = require.cache[absPath]
        if (existing) {
          // Update the cached module's exports in-place so any held references
          // to the old exports object remain valid after mockReturnValue calls
          existing.exports = mockExports
        } else {
          const syntheticMod = new (Module as unknown as new (
            id: string,
            parent: NodeModule | null,
          ) => NodeModule)(absPath, null)
          ;(syntheticMod as unknown as { loaded: boolean }).loaded = true
          syntheticMod.exports = mockExports
          require.cache[absPath] = syntheticMod
        }
      }
    } catch {
      /* ignore — module might not be a mock target in this test file */
    }
  }
})

afterEach(() => {
  // Remove mocked modules from require.cache so that between tests the correct
  // (potentially re-mocked) version is used on the next beforeEach population.
  for (const [absPath] of _vitestMockFactoryMap) {
    if (require.cache?.[absPath]) {
      delete require.cache[absPath]
    }
  }
})
