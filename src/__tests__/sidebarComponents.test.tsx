import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

// ---------------------------------------------------------------------------
// These imports intentionally reference files that do not exist yet.
// Every test in this file is expected to FAIL (red phase) until the
// corresponding source files are implemented.
// ---------------------------------------------------------------------------
import Logo from '../components/sidebar/Logo'
import ViewToggle from '../components/sidebar/ViewToggle'
import DateNavigator from '../components/sidebar/DateNavigator'
import DigestList from '../components/sidebar/DigestList'
import StatusPill from '../components/ui/StatusPill'
import Badge from '../components/ui/Badge'

// ---------------------------------------------------------------------------
// Logo
// ---------------------------------------------------------------------------

describe('Logo', () => {
  it('renders without crashing', () => {
    render(
      <MemoryRouter>
        <Logo />
      </MemoryRouter>,
    )
  })

  it('contains the Greek monogram "χν"', () => {
    render(
      <MemoryRouter>
        <Logo />
      </MemoryRouter>,
    )
    expect(screen.getByText('χν')).toBeTruthy()
  })

  it('contains the text "ArXivAgent"', () => {
    render(
      <MemoryRouter>
        <Logo />
      </MemoryRouter>,
    )
    expect(screen.getByText('ArXivAgent')).toBeTruthy()
  })

  it('contains the subtitle text "ML Research Digest"', () => {
    render(
      <MemoryRouter>
        <Logo />
      </MemoryRouter>,
    )
    expect(screen.getByText('ML Research Digest')).toBeTruthy()
  })
})

// ---------------------------------------------------------------------------
// ViewToggle
// ---------------------------------------------------------------------------

describe('ViewToggle', () => {
  it('renders a "Daily" button', () => {
    render(
      <MemoryRouter>
        <ViewToggle mode="daily" onDaily={vi.fn()} onWeekly={vi.fn()} />
      </MemoryRouter>,
    )
    expect(screen.getByText('Daily')).toBeTruthy()
  })

  it('renders a "Weekly" button', () => {
    render(
      <MemoryRouter>
        <ViewToggle mode="daily" onDaily={vi.fn()} onWeekly={vi.fn()} />
      </MemoryRouter>,
    )
    expect(screen.getByText('Weekly')).toBeTruthy()
  })

  it('"Daily" button is highlighted (active) when mode="daily"', () => {
    render(
      <MemoryRouter>
        <ViewToggle mode="daily" onDaily={vi.fn()} onWeekly={vi.fn()} />
      </MemoryRouter>,
    )
    const dailyBtn = screen.getByText('Daily')
    // Active state uses dark background / aria-pressed / data-active or a
    // distinctive class. We accept any of the common conventions.
    const isActive =
      dailyBtn.getAttribute('aria-pressed') === 'true' ||
      dailyBtn.getAttribute('data-active') === 'true' ||
      dailyBtn.getAttribute('data-state') === 'active' ||
      dailyBtn.classList.contains('active') ||
      (dailyBtn.parentElement?.getAttribute('aria-pressed') === 'true') ||
      (dailyBtn.parentElement?.getAttribute('data-active') === 'true')

    expect(
      isActive,
      'Expected "Daily" button to carry an active indicator when mode="daily"',
    ).toBe(true)
  })

  it('"Weekly" button is highlighted (active) when mode="weekly"', () => {
    render(
      <MemoryRouter>
        <ViewToggle mode="weekly" onDaily={vi.fn()} onWeekly={vi.fn()} />
      </MemoryRouter>,
    )
    const weeklyBtn = screen.getByText('Weekly')
    const isActive =
      weeklyBtn.getAttribute('aria-pressed') === 'true' ||
      weeklyBtn.getAttribute('data-active') === 'true' ||
      weeklyBtn.getAttribute('data-state') === 'active' ||
      weeklyBtn.classList.contains('active') ||
      (weeklyBtn.parentElement?.getAttribute('aria-pressed') === 'true') ||
      (weeklyBtn.parentElement?.getAttribute('data-active') === 'true')

    expect(
      isActive,
      'Expected "Weekly" button to carry an active indicator when mode="weekly"',
    ).toBe(true)
  })

  it('clicking "Weekly" calls the onWeekly callback', () => {
    const onWeekly = vi.fn()
    render(
      <MemoryRouter>
        <ViewToggle mode="daily" onDaily={vi.fn()} onWeekly={onWeekly} />
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByText('Weekly'))
    expect(onWeekly).toHaveBeenCalledTimes(1)
  })

  it('clicking "Daily" calls the onDaily callback', () => {
    const onDaily = vi.fn()
    render(
      <MemoryRouter>
        <ViewToggle mode="weekly" onDaily={onDaily} onWeekly={vi.fn()} />
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByText('Daily'))
    expect(onDaily).toHaveBeenCalledTimes(1)
  })
})

// ---------------------------------------------------------------------------
// DateNavigator
// ---------------------------------------------------------------------------

describe('DateNavigator', () => {
  it('renders the provided date prop as visible text', () => {
    render(
      <MemoryRouter>
        <DateNavigator date="2026-04-21" onPrev={vi.fn()} onNext={vi.fn()} />
      </MemoryRouter>,
    )
    expect(screen.getByText('2026-04-21')).toBeTruthy()
  })

  it('renders a previous arrow button', () => {
    render(
      <MemoryRouter>
        <DateNavigator date="2026-04-21" onPrev={vi.fn()} onNext={vi.fn()} />
      </MemoryRouter>,
    )
    // Accept aria-label="previous", ←, or ‹
    const prevBtn =
      screen.queryByLabelText('previous') ??
      screen.queryByLabelText('Previous') ??
      screen.queryByText('←') ??
      screen.queryByText('‹')
    expect(prevBtn, 'Expected a previous navigation button (aria-label="previous", "←", or "‹")').toBeTruthy()
  })

  it('renders a next arrow button', () => {
    render(
      <MemoryRouter>
        <DateNavigator date="2026-04-21" onPrev={vi.fn()} onNext={vi.fn()} />
      </MemoryRouter>,
    )
    const nextBtn =
      screen.queryByLabelText('next') ??
      screen.queryByLabelText('Next') ??
      screen.queryByText('→') ??
      screen.queryByText('›')
    expect(nextBtn, 'Expected a next navigation button (aria-label="next", "→", or "›")').toBeTruthy()
  })

  it('clicking previous calls the onPrev callback', () => {
    const onPrev = vi.fn()
    render(
      <MemoryRouter>
        <DateNavigator date="2026-04-21" onPrev={onPrev} onNext={vi.fn()} />
      </MemoryRouter>,
    )
    const prevBtn =
      screen.queryByLabelText('previous') ??
      screen.queryByLabelText('Previous') ??
      screen.queryByText('←') ??
      screen.queryByText('‹')
    fireEvent.click(prevBtn!)
    expect(onPrev).toHaveBeenCalledTimes(1)
  })

  it('clicking next calls the onNext callback', () => {
    const onNext = vi.fn()
    render(
      <MemoryRouter>
        <DateNavigator date="2026-04-21" onPrev={vi.fn()} onNext={onNext} />
      </MemoryRouter>,
    )
    const nextBtn =
      screen.queryByLabelText('next') ??
      screen.queryByLabelText('Next') ??
      screen.queryByText('→') ??
      screen.queryByText('›')
    fireEvent.click(nextBtn!)
    expect(onNext).toHaveBeenCalledTimes(1)
  })
})

// ---------------------------------------------------------------------------
// StatusPill
// ---------------------------------------------------------------------------

describe('StatusPill', () => {
  it('"ok" status renders a green indicator', () => {
    const { container } = render(<StatusPill status="ok" />)
    // Accept any element whose class or style suggests green
    const hasGreen =
      container.innerHTML.includes('green') ||
      container.innerHTML.includes('#22c55e') ||
      container.innerHTML.includes('#16a34a') ||
      container.innerHTML.includes('#4ade80') ||
      container.querySelector('[class*="green"]') !== null ||
      container.querySelector('[data-status="ok"]') !== null
    expect(hasGreen, 'Expected a green indicator for status "ok"').toBe(true)
  })

  it('"fetch_failure" status renders a red indicator', () => {
    const { container } = render(<StatusPill status="fetch_failure" />)
    const hasRed =
      container.innerHTML.includes('red') ||
      container.innerHTML.includes('#ef4444') ||
      container.innerHTML.includes('#dc2626') ||
      container.innerHTML.includes('#f87171') ||
      container.querySelector('[class*="red"]') !== null ||
      container.querySelector('[data-status="fetch_failure"]') !== null
    expect(hasRed, 'Expected a red indicator for status "fetch_failure"').toBe(true)
  })

  it('"skipped" status renders a gray indicator', () => {
    const { container } = render(<StatusPill status="skipped" />)
    const hasGray =
      container.innerHTML.includes('gray') ||
      container.innerHTML.includes('grey') ||
      container.innerHTML.includes('#6b7280') ||
      container.innerHTML.includes('#9ca3af') ||
      container.querySelector('[class*="gray"]') !== null ||
      container.querySelector('[class*="grey"]') !== null ||
      container.querySelector('[data-status="skipped"]') !== null
    expect(hasGray, 'Expected a gray indicator for status "skipped"').toBe(true)
  })

  it('"pending" status renders a yellow indicator', () => {
    const { container } = render(<StatusPill status="pending" />)
    const hasYellow =
      container.innerHTML.includes('yellow') ||
      container.innerHTML.includes('#eab308') ||
      container.innerHTML.includes('#facc15') ||
      container.innerHTML.includes('#fbbf24') ||
      container.querySelector('[class*="yellow"]') !== null ||
      container.querySelector('[data-status="pending"]') !== null
    expect(hasYellow, 'Expected a yellow indicator for status "pending"').toBe(true)
  })

  it('"not_found" status renders text without a colored dot', () => {
    const { container } = render(<StatusPill status="not_found" />)
    // Should render some text but no colored dot (no green/red/yellow classes)
    expect(container.innerHTML.length).toBeGreaterThan(0)
    const hasColoredDot =
      container.querySelector('[class*="green"]') !== null ||
      container.querySelector('[class*="red"]') !== null ||
      container.querySelector('[class*="yellow"]') !== null
    expect(
      hasColoredDot,
      'Expected "not_found" status to render without a colored dot',
    ).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// Badge
// ---------------------------------------------------------------------------

describe('Badge', () => {
  it('renders the provided count number as text', () => {
    render(<Badge count={7} />)
    expect(screen.getByText('7')).toBeTruthy()
  })

  it('applies a JetBrains Mono font class', () => {
    const { container } = render(<Badge count={3} />)
    // Accept font-mono (Tailwind), font-jetbrains, or any class referencing mono
    const hasFontMono =
      container.querySelector('[class*="font-mono"]') !== null ||
      container.querySelector('[class*="mono"]') !== null ||
      container.querySelector('[class*="jetbrains"]') !== null ||
      container.querySelector('[class*="JetBrains"]') !== null
    expect(
      hasFontMono,
      'Expected Badge to apply a JetBrains Mono font class (e.g. font-mono)',
    ).toBe(true)
  })
})
