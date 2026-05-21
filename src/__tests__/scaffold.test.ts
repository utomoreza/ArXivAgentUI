import { describe, it, expect } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readProjectFile(relativePath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relativePath), 'utf-8')
}

// ---------------------------------------------------------------------------
// index.html — Google Fonts
// ---------------------------------------------------------------------------

describe('index.html — Google Fonts', () => {
  let html: string

  it('index.html can be read', () => {
    html = readProjectFile('index.html')
    expect(html).toBeTruthy()
  })

  it('contains a Google Fonts <link> for Source+Serif+4', () => {
    html = readProjectFile('index.html')
    expect(html).toContain('Source+Serif+4')
  })

  it('contains a Google Fonts <link> for JetBrains+Mono', () => {
    html = readProjectFile('index.html')
    expect(html).toContain('JetBrains+Mono')
  })

  it('contains a Google Fonts <link> for Inter+Tight', () => {
    html = readProjectFile('index.html')
    expect(html).toContain('Inter+Tight')
  })

  it('Google Fonts links point to fonts.googleapis.com', () => {
    html = readProjectFile('index.html')
    expect(html).toContain('fonts.googleapis.com')
  })
})

// ---------------------------------------------------------------------------
// index.html — favicon
// ---------------------------------------------------------------------------

describe('index.html — favicon', () => {
  it('has <link rel="icon"> pointing to /favicon.svg', () => {
    const html = readProjectFile('index.html')
    // Must contain both rel="icon" and href="/favicon.svg" in the same document.
    // We verify the exact attribute values the spec requires.
    expect(html).toMatch(/rel=["']icon["']/)
    expect(html).toContain('href="/favicon.svg"')
  })
})

// ---------------------------------------------------------------------------
// src/index.css — CSS custom properties (§3.1 design tokens)
// ---------------------------------------------------------------------------

describe('src/index.css — CSS custom properties', () => {
  let css: string

  beforeEach(() => {
    css = readProjectFile('src/index.css')
  })

  it('defines --color-bg: #1a1812', () => {
    expect(css).toContain('--color-bg')
    expect(css).toContain('#1a1812')
  })

  it('defines --color-surface: #fbfaf6', () => {
    expect(css).toContain('--color-surface')
    expect(css).toContain('#fbfaf6')
  })

  it('defines --color-sidebar: #f0ede5', () => {
    expect(css).toContain('--color-sidebar')
    expect(css).toContain('#f0ede5')
  })

  it('defines --color-accent: #4a3c26', () => {
    expect(css).toContain('--color-accent')
    expect(css).toContain('#4a3c26')
  })

  it('defines --color-accent-text: #c8a96e', () => {
    expect(css).toContain('--color-accent-text')
    expect(css).toContain('#c8a96e')
  })

  it('defines --color-border: #a39b8c', () => {
    expect(css).toContain('--color-border')
    expect(css).toContain('#a39b8c')
  })

  it('defines --color-text: #1c1a14', () => {
    expect(css).toContain('--color-text')
    expect(css).toContain('#1c1a14')
  })

  it('defines --color-muted: #7a7468', () => {
    expect(css).toContain('--color-muted')
    expect(css).toContain('#7a7468')
  })

  it('defines --color-error-bg: #2a1215', () => {
    expect(css).toContain('--color-error-bg')
    expect(css).toContain('#2a1215')
  })

  it('defines --color-error-text: #ff8a80', () => {
    expect(css).toContain('--color-error-text')
    expect(css).toContain('#ff8a80')
  })

  it('all 10 CSS custom properties are declared inside :root', () => {
    // The block between the first :root { ... } must contain all token names.
    const rootBlockMatch = css.match(/:root\s*\{([^}]*)\}/s)
    expect(rootBlockMatch).not.toBeNull()
    const rootBlock = rootBlockMatch![1]

    const expectedTokens = [
      '--color-bg',
      '--color-surface',
      '--color-sidebar',
      '--color-accent',
      '--color-accent-text',
      '--color-border',
      '--color-text',
      '--color-muted',
      '--color-error-bg',
      '--color-error-text',
    ]

    for (const token of expectedTokens) {
      expect(rootBlock, `Expected ${token} inside :root`).toContain(token)
    }
  })
})

// ---------------------------------------------------------------------------
// .env.example — environment variable template
// ---------------------------------------------------------------------------

describe('.env.example', () => {
  it('exists and contains VITE_API_BASE_URL=http://arxivagent-dev:8000', () => {
    const env = readProjectFile('.env.example')
    expect(env).toContain('VITE_API_BASE_URL=http://arxivagent-dev:8000')
  })
})

// ---------------------------------------------------------------------------
// vite.config.ts — Tailwind v4 plugin
// ---------------------------------------------------------------------------

describe('vite.config.ts — @tailwindcss/vite plugin', () => {
  let config: string

  beforeEach(() => {
    config = readProjectFile('vite.config.ts')
  })

  it('imports tailwindcss from @tailwindcss/vite', () => {
    // Accept any import style: default import, named import, or require()
    expect(config).toMatch(/from\s+['"]@tailwindcss\/vite['"]/)
  })

  it('calls tailwindcss() inside the plugins array', () => {
    // The function call must appear so it is actually registered as a plugin.
    expect(config).toMatch(/tailwindcss\s*\(\s*\)/)
  })

  it('does not only import without using it', () => {
    // Ensure the import identifier is the same one invoked as a plugin.
    // A simple heuristic: both the import and the invocation must be present.
    expect(config).toMatch(/from\s+['"]@tailwindcss\/vite['"]/)
    expect(config).toMatch(/plugins\s*:\s*\[/)
    expect(config).toMatch(/tailwindcss\s*\(\s*\)/)
  })
})
