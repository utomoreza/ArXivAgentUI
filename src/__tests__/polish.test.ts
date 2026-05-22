import { describe, it, expect } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readProjectFile(relativePath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relativePath), 'utf-8')
}

function findTsxFiles(dir: string): string[] {
  const abs = path.resolve(process.cwd(), dir)
  if (!fs.existsSync(abs)) return []
  const results: string[] = []
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    const full = path.join(abs, entry.name)
    if (entry.isDirectory()) {
      results.push(...findTsxFiles(path.relative(process.cwd(), full)))
    } else if (entry.isFile() && entry.name.endsWith('.tsx')) {
      results.push(full)
    }
  }
  return results
}

// ---------------------------------------------------------------------------
// DEVELOPMENT.md — existence
// ---------------------------------------------------------------------------

describe('DEVELOPMENT.md — existence', () => {
  it('DEVELOPMENT.md exists at the project root', () => {
    const devMdPath = path.resolve(process.cwd(), 'DEVELOPMENT.md')
    expect(fs.existsSync(devMdPath)).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// DEVELOPMENT.md — required sections
// ---------------------------------------------------------------------------

describe('DEVELOPMENT.md — required sections', () => {
  let content: string

  it('can be read', () => {
    content = readProjectFile('DEVELOPMENT.md')
    expect(content).toBeTruthy()
  })

  it('documents VITE_API_BASE_URL env var', () => {
    content = readProjectFile('DEVELOPMENT.md')
    expect(content).toContain('VITE_API_BASE_URL')
  })

  it('includes npm install instructions', () => {
    content = readProjectFile('DEVELOPMENT.md')
    expect(content).toContain('npm install')
  })

  it('includes npm run dev instructions', () => {
    content = readProjectFile('DEVELOPMENT.md')
    expect(content).toContain('npm run dev')
  })

  it('includes npm test instructions', () => {
    content = readProjectFile('DEVELOPMENT.md')
    expect(content).toContain('npm test')
  })
})

// ---------------------------------------------------------------------------
// No hardcoded hex colors in component/page TSX files
// ---------------------------------------------------------------------------

describe('No hardcoded hex colors in TSX component/page files', () => {
  // Matches #RGB, #RRGGBB (and guards against longer sequences like #RRGGBBAA
  // by using a word-boundary equivalent: the 4th/7th char must not be hex).
  const hexColorRegex = /#[0-9a-fA-F]{3,6}(?![0-9a-fA-F])/

  const tsxFiles = [
    ...findTsxFiles('src/components'),
    ...findTsxFiles('src/pages'),
  ]

  it('finds at least one TSX file to check', () => {
    expect(tsxFiles.length).toBeGreaterThan(0)
  })

  for (const filePath of tsxFiles) {
    it(`${path.relative(process.cwd(), filePath)} contains no hardcoded hex color`, () => {
      const content = fs.readFileSync(filePath, 'utf-8')
      const match = content.match(hexColorRegex)
      expect(
        match,
        `Found hardcoded hex color "${match?.[0]}" in ${path.relative(process.cwd(), filePath)}`,
      ).toBeNull()
    })
  }
})

// ---------------------------------------------------------------------------
// QAPanel — loading spinner on send button
// ---------------------------------------------------------------------------

describe('QAPanel — loading spinner', () => {
  it('send button contains animate-spin class for in-flight state', () => {
    const content = readProjectFile('src/components/qa/QAPanel.tsx')
    expect(content).toContain('animate-spin')
  })
})

// ---------------------------------------------------------------------------
// Sidebar — assembled with real sub-components
// ---------------------------------------------------------------------------

describe('Sidebar — assembled with real sub-components', () => {
  let content: string

  it('can be read', () => {
    content = readProjectFile('src/components/layout/Sidebar.tsx')
    expect(content).toBeTruthy()
  })

  it('imports Logo', () => {
    content = readProjectFile('src/components/layout/Sidebar.tsx')
    expect(content).toContain('Logo')
  })

  it('renders Daily and Weekly navigation', () => {
    content = readProjectFile('src/components/layout/Sidebar.tsx')
    expect(content).toContain('daily')
    expect(content).toContain('weekly')
  })

  it('renders prev/next date navigation', () => {
    content = readProjectFile('src/components/layout/Sidebar.tsx')
    expect(content).toContain('handlePrev')
    expect(content).toContain('handleNext')
  })

  it('imports DigestList', () => {
    content = readProjectFile('src/components/layout/Sidebar.tsx')
    expect(content).toContain('DigestList')
  })
})
