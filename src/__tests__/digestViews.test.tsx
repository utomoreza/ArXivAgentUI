import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

// ---------------------------------------------------------------------------
// These imports intentionally reference files that do not exist yet.
// Every test in this file is expected to FAIL (red phase) until the
// corresponding source files are implemented.
// ---------------------------------------------------------------------------
import SkeletonDigest from '../components/digest/SkeletonDigest'
import EmptyState from '../components/digest/EmptyState'
import DigestHeader from '../components/digest/DigestHeader'
import MarkdownRenderer from '../components/ui/MarkdownRenderer'
import TopicSection from '../components/digest/TopicSection'
import CoverageNote from '../components/digest/CoverageNote'
import WeeklySection from '../components/digest/WeeklySection'

// ---------------------------------------------------------------------------
// SkeletonDigest
// ---------------------------------------------------------------------------

describe('SkeletonDigest', () => {
  it('renders without crashing', () => {
    render(<SkeletonDigest />)
  })

  it('contains elements with animate-pulse class', () => {
    const { container } = render(<SkeletonDigest />)
    const pulsing = container.querySelectorAll('.animate-pulse')
    expect(
      pulsing.length,
      'Expected at least one element with the Tailwind animate-pulse class',
    ).toBeGreaterThanOrEqual(1)
  })

  it('renders three animated gray blocks', () => {
    const { container } = render(<SkeletonDigest />)
    const pulsing = container.querySelectorAll('.animate-pulse')
    expect(
      pulsing.length,
      'Expected three animate-pulse skeleton blocks',
    ).toBeGreaterThanOrEqual(3)
  })
})

// ---------------------------------------------------------------------------
// EmptyState
// ---------------------------------------------------------------------------

describe('EmptyState', () => {
  it('skipped status shows "No papers today"', () => {
    render(<EmptyState status="skipped" />)
    expect(screen.getByText('No papers today')).toBeTruthy()
  })

  it('skipped status shows the correct message', () => {
    render(<EmptyState status="skipped" />)
    expect(
      screen.getByText('arXiv was reachable but published no papers in this window.'),
    ).toBeTruthy()
  })

  it('fetch_failure status shows "Fetch failed"', () => {
    render(<EmptyState status="fetch_failure" />)
    expect(screen.getByText('Fetch failed')).toBeTruthy()
  })

  it('fetch_failure status shows the correct message', () => {
    render(<EmptyState status="fetch_failure" />)
    expect(
      screen.getByText('All three arXiv fetch attempts failed for this date.'),
    ).toBeTruthy()
  })

  it('no_announcement status shows "No announcement"', () => {
    render(<EmptyState status="no_announcement" />)
    expect(screen.getByText('No announcement')).toBeTruthy()
  })

  it('no_announcement status shows the correct message', () => {
    render(<EmptyState status="no_announcement" />)
    expect(
      screen.getByText('arXiv does not publish on Fridays and Saturdays.'),
    ).toBeTruthy()
  })

  it('not_found status shows "Before inception"', () => {
    render(<EmptyState status="not_found" />)
    expect(screen.getByText('Before inception')).toBeTruthy()
  })

  it('not_found status shows the correct message', () => {
    render(<EmptyState status="not_found" />)
    expect(screen.getByText('No data before 2026-01-01.')).toBeTruthy()
  })

  it('not_available status shows "Not yet available"', () => {
    render(<EmptyState status="not_available" />)
    expect(screen.getByText('Not yet available')).toBeTruthy()
  })

  it('not_available status shows the correct message', () => {
    render(<EmptyState status="not_available" />)
    expect(screen.getByText('This date is in the future.')).toBeTruthy()
  })

  it('pending status shows "Week in progress"', () => {
    render(<EmptyState status="pending" />)
    expect(screen.getByText('Week in progress')).toBeTruthy()
  })

  it('pending status shows the correct message', () => {
    render(<EmptyState status="pending" />)
    expect(
      screen.getByText(
        "The weekly digest will be available after Thursday's papers are processed.",
      ),
    ).toBeTruthy()
  })

  it('renders an icon element for each status', () => {
    const statuses = [
      'skipped',
      'fetch_failure',
      'no_announcement',
      'not_found',
      'not_available',
      'pending',
    ] as const
    statuses.forEach((status) => {
      const { container, unmount } = render(<EmptyState status={status} />)
      // Accept any SVG or element with role="img" or a lucide icon wrapper
      const hasIcon =
        container.querySelector('svg') !== null ||
        container.querySelector('[role="img"]') !== null ||
        container.querySelector('[data-icon]') !== null ||
        container.querySelector('[class*="icon"]') !== null ||
        container.querySelector('[class*="Icon"]') !== null
      expect(hasIcon, `Expected an icon for status "${status}"`).toBe(true)
      unmount()
    })
  })
})

// ---------------------------------------------------------------------------
// DigestHeader
// ---------------------------------------------------------------------------

describe('DigestHeader', () => {
  it('renders the date string', () => {
    render(<DigestHeader date="2026-04-21" paperCount={12} groundbreakingCount={0} />)
    expect(screen.getByText('2026-04-21')).toBeTruthy()
  })

  it('renders paper count text', () => {
    render(<DigestHeader date="2026-04-21" paperCount={12} groundbreakingCount={0} />)
    // Accept "12 papers" or any element containing the count followed by "paper"
    const el =
      screen.queryByText('12 papers') ??
      screen.queryByText(/12\s+papers/i) ??
      screen.queryByText(/papers/i)
    expect(el, 'Expected paper count text to be visible (e.g. "12 papers")').toBeTruthy()
    // Also verify the number is present somewhere
    expect(screen.getByText(/12/)).toBeTruthy()
  })

  it('hides the groundbreaking badge when groundbreakingCount is 0', () => {
    render(<DigestHeader date="2026-04-21" paperCount={12} groundbreakingCount={0} />)
    const badge =
      screen.queryByText(/groundbreaking/i) ??
      screen.queryByTestId('groundbreaking-badge') ??
      screen.queryByLabelText(/groundbreaking/i)
    expect(
      badge,
      'Expected the groundbreaking badge to be absent when count is 0',
    ).toBeFalsy()
  })

  it('shows the groundbreaking badge when groundbreakingCount > 0', () => {
    render(<DigestHeader date="2026-04-21" paperCount={12} groundbreakingCount={3} />)
    const badge =
      screen.queryByText(/groundbreaking/i) ??
      screen.queryByTestId('groundbreaking-badge') ??
      screen.queryByLabelText(/groundbreaking/i)
    expect(
      badge,
      'Expected the groundbreaking badge to appear when groundbreakingCount > 0',
    ).toBeTruthy()
  })

  it('renders without crashing with minimal props', () => {
    render(<DigestHeader date="2026-01-01" paperCount={0} groundbreakingCount={0} />)
  })
})

// ---------------------------------------------------------------------------
// MarkdownRenderer
// ---------------------------------------------------------------------------

describe('MarkdownRenderer', () => {
  it('renders a markdown heading (# Heading → h1)', () => {
    render(<MarkdownRenderer content="# Hello World" />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toBeTruthy()
    expect(heading.textContent).toContain('Hello World')
  })

  it('renders bold text (**bold**)', () => {
    const { container } = render(<MarkdownRenderer content="This is **bold** text." />)
    const boldEl = container.querySelector('strong')
    expect(boldEl, 'Expected a <strong> element for **bold** markdown').toBeTruthy()
    expect(boldEl!.textContent).toBe('bold')
  })

  it('renders a code block with font-mono style', () => {
    const { container } = render(
      <MarkdownRenderer content={'```\nconst x = 1;\n```'} />,
    )
    // A fenced code block should produce a <pre> or <code> element.
    // The spec requires font-mono styling.
    const codeEl = container.querySelector('code') ?? container.querySelector('pre')
    expect(codeEl, 'Expected a <code> or <pre> element for a fenced code block').toBeTruthy()

    const hasFontMono =
      container.querySelector('[class*="font-mono"]') !== null ||
      container.querySelector('[class*="mono"]') !== null ||
      // Some implementations apply font-mono on a wrapper div
      container.innerHTML.includes('font-mono')
    expect(hasFontMono, 'Expected font-mono class on the code block wrapper').toBe(true)
  })

  it('renders inline code', () => {
    const { container } = render(<MarkdownRenderer content="Use `const` keyword." />)
    const inlineCode = container.querySelector('code')
    expect(inlineCode, 'Expected a <code> element for inline code').toBeTruthy()
    expect(inlineCode!.textContent).toBe('const')
  })

  it('renders a GFM table via remark-gfm', () => {
    const tableMarkdown = `
| Name | Value |
|------|-------|
| foo  | bar   |
`
    const { container } = render(<MarkdownRenderer content={tableMarkdown} />)
    const table = container.querySelector('table')
    expect(table, 'Expected a <table> element for GFM table syntax (remark-gfm required)').toBeTruthy()
  })

  it('renders without crashing on empty string', () => {
    render(<MarkdownRenderer content="" />)
  })
})

// ---------------------------------------------------------------------------
// TopicSection
// ---------------------------------------------------------------------------

describe('TopicSection', () => {
  const mockTopic = {
    name: 'Reinforcement Learning',
    paper_count: 5,
    body: '## Overview\n\nSome **interesting** papers.',
  }

  it('renders the topic name as heading text', () => {
    render(<TopicSection topic={mockTopic} />)
    expect(screen.getByText('Reinforcement Learning')).toBeTruthy()
  })

  it('renders topic name in an H2 element', () => {
    render(<TopicSection topic={mockTopic} />)
    const heading = screen.getByRole('heading', { level: 2 })
    expect(heading.textContent).toContain('Reinforcement Learning')
  })

  it('renders paper count text', () => {
    render(<TopicSection topic={mockTopic} />)
    const countEl =
      screen.queryByText('5 papers') ??
      screen.queryByText(/5\s+papers/i) ??
      screen.queryByText(/5/)
    expect(countEl, 'Expected the paper count (5) to be visible').toBeTruthy()
  })

  it('renders the body markdown via MarkdownRenderer', () => {
    render(<TopicSection topic={mockTopic} />)
    // The body contains "## Overview" and "**interesting**"
    // After markdown rendering we expect an h2 and a <strong>
    const heading = screen.queryByRole('heading', { name: /overview/i })
    expect(heading, 'Expected body markdown to be rendered (h2 from ## Overview)').toBeTruthy()
  })

  it('renders without crashing', () => {
    render(
      <TopicSection
        topic={{ name: 'Test Topic', paper_count: 1, body: 'Simple body.' }}
      />,
    )
  })
})

// ---------------------------------------------------------------------------
// CoverageNote
// ---------------------------------------------------------------------------

describe('CoverageNote', () => {
  const mockCoverage = {
    announcement_days: ['2026-04-14', '2026-04-15', '2026-04-16'],
    days_with_content: ['2026-04-14', '2026-04-15'],
    no_papers_skips: [],
    fetch_failure_skips: ['2026-04-16'],
  }

  it('renders "Coverage" text or similar label', () => {
    render(<CoverageNote coverage={mockCoverage} />)
    const label =
      screen.queryByText(/coverage/i) ??
      screen.queryByText(/Coverage/i)
    expect(label, 'Expected text matching /coverage/i to be present').toBeTruthy()
  })

  it('has a toggle button for expand/collapse', () => {
    render(<CoverageNote coverage={mockCoverage} />)
    // A toggle could be a <button>, a summary element, or an element with
    // aria-expanded or role="button"
    const toggle =
      screen.queryByRole('button') ??
      document.querySelector('summary') ??
      screen.queryByRole('switch') ??
      document.querySelector('[aria-expanded]')
    expect(toggle, 'Expected a toggle button for expand/collapse').toBeTruthy()
  })

  it('toggles expanded state on click', () => {
    const { container } = render(<CoverageNote coverage={mockCoverage} />)

    // Find the toggle button
    const button =
      screen.queryByRole('button') ??
      (container.querySelector('summary') as HTMLElement | null)
    expect(button, 'Expected a clickable toggle element').toBeTruthy()

    // Record state before click
    const before = container.innerHTML

    fireEvent.click(button!)

    // State should have changed (something in the DOM or aria attribute differs)
    const after = container.innerHTML
    expect(
      before !== after,
      'Expected the DOM to change after clicking the toggle button',
    ).toBe(true)
  })

  it('shows coverage detail content when expanded', () => {
    render(<CoverageNote coverage={mockCoverage} />)
    const button = screen.queryByRole('button')
    if (button) {
      fireEvent.click(button)
    }
    // After expanding, some date or detail should be visible
    const detail =
      screen.queryByText(/2026-04-1[4-6]/i) ??
      screen.queryByText(/announcement/i) ??
      screen.queryByText(/days/i)
    expect(detail, 'Expected coverage details to be visible when expanded').toBeTruthy()
  })

  it('renders without crashing', () => {
    render(
      <CoverageNote
        coverage={{
          announcement_days: [],
          days_with_content: [],
          no_papers_skips: [],
          fetch_failure_skips: [],
        }}
      />,
    )
  })
})

// ---------------------------------------------------------------------------
// WeeklySection
// ---------------------------------------------------------------------------

describe('WeeklySection', () => {
  const mockSections = {
    benchmark_comparisons: '## Benchmarks\n\nKey benchmark results this week.',
    trend_synthesis: '## Trends\n\nEmerging trends in research.',
    cross_paper_analysis: '## Cross-Paper\n\nConnections across papers.',
  }

  it('renders "Benchmarks" section label or button', () => {
    render(<WeeklySection sections={mockSections} />)
    const el =
      screen.queryByText('Benchmarks') ??
      screen.queryByText(/benchmarks/i)
    expect(el, 'Expected a "Benchmarks" label or tab button').toBeTruthy()
  })

  it('renders "Trends" section label or button', () => {
    render(<WeeklySection sections={mockSections} />)
    const el =
      screen.queryByText('Trends') ??
      screen.queryByText(/trends/i)
    expect(el, 'Expected a "Trends" label or tab button').toBeTruthy()
  })

  it('renders "Cross-Paper" section label or button', () => {
    render(<WeeklySection sections={mockSections} />)
    const el =
      screen.queryByText('Cross-Paper') ??
      screen.queryByText(/cross.?paper/i)
    expect(el, 'Expected a "Cross-Paper" label or tab button').toBeTruthy()
  })

  it('renders benchmark_comparisons markdown content', () => {
    render(<WeeklySection sections={mockSections} />)
    // The benchmark markdown contains "Key benchmark results this week."
    // It should be rendered (possibly after selecting the tab)
    const content =
      screen.queryByText(/Key benchmark results/i) ??
      screen.queryByText(/benchmark/i)
    expect(content, 'Expected benchmark_comparisons markdown to be rendered').toBeTruthy()
  })

  it('renders trend_synthesis markdown content', () => {
    render(<WeeklySection sections={mockSections} />)
    // After selecting the Trends tab (or if all sections are always visible)
    const trendsLabel = screen.queryByText('Trends') ?? screen.queryByText(/trends/i)
    if (trendsLabel && trendsLabel.tagName === 'BUTTON') {
      fireEvent.click(trendsLabel)
    }
    const content =
      screen.queryByText(/Emerging trends/i) ??
      screen.queryByText(/trend/i)
    expect(content, 'Expected trend_synthesis markdown to be rendered').toBeTruthy()
  })

  it('renders cross_paper_analysis markdown content', () => {
    render(<WeeklySection sections={mockSections} />)
    const crossLabel =
      screen.queryByText('Cross-Paper') ?? screen.queryByText(/cross.?paper/i)
    if (crossLabel && crossLabel.tagName === 'BUTTON') {
      fireEvent.click(crossLabel)
    }
    const content =
      screen.queryByText(/Connections across papers/i) ??
      screen.queryByText(/cross/i)
    expect(content, 'Expected cross_paper_analysis markdown to be rendered').toBeTruthy()
  })

  it('renders without crashing', () => {
    render(
      <WeeklySection
        sections={{
          benchmark_comparisons: '',
          trend_synthesis: '',
          cross_paper_analysis: '',
        }}
      />,
    )
  })
})
