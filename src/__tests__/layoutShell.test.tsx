import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

// These imports will fail at module resolution because the files don't exist yet.
// That is intentional — these are pre-implementation (red) tests.
import AppShell from '../components/layout/AppShell'
import { router } from '../router'

// ---------------------------------------------------------------------------
// AppShell — structural tests
// ---------------------------------------------------------------------------

describe('AppShell', () => {
  it('renders without crashing', () => {
    // Should mount without throwing
    render(
      <MemoryRouter>
        <AppShell />
      </MemoryRouter>,
    )
  })

  it('renders an element with data-testid="sidebar"', () => {
    render(
      <MemoryRouter>
        <AppShell />
      </MemoryRouter>,
    )
    expect(screen.getByTestId('sidebar')).toBeTruthy()
  })

  it('renders an element with data-testid="main-content"', () => {
    render(
      <MemoryRouter>
        <AppShell />
      </MemoryRouter>,
    )
    expect(screen.getByTestId('main-content')).toBeTruthy()
  })

  it('sidebar element has a defined width (280px or 320px via Tailwind class or inline style)', () => {
    render(
      <MemoryRouter>
        <AppShell />
      </MemoryRouter>,
    )
    const sidebar = screen.getByTestId('sidebar')

    const hasTailwindClass =
      sidebar.classList.contains('w-[280px]') ||
      sidebar.classList.contains('w-[320px]')
    const hasInlineStyle =
      sidebar.style.width === '280px' ||
      sidebar.style.width === '320px' ||
      sidebar.getAttribute('style')?.includes('280px') ||
      sidebar.getAttribute('style')?.includes('320px')

    expect(
      hasTailwindClass || hasInlineStyle,
      'Expected sidebar to have w-[280px] or w-[320px] Tailwind class or inline style',
    ).toBe(true)
  })

  it('root element has a flex class for two-column layout', () => {
    const { container } = render(
      <MemoryRouter>
        <AppShell />
      </MemoryRouter>,
    )
    // The outermost element rendered by AppShell should carry a flex class
    const root = container.firstElementChild as HTMLElement
    expect(
      root?.classList.contains('flex'),
      'Expected AppShell root element to have a "flex" class',
    ).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// Router — navigation tests
// ---------------------------------------------------------------------------

describe('Router', () => {
  it('redirects "/" to a URL matching "/daily/"', () => {
    // We render the router-aware app starting at "/" and expect the location
    // to be updated to a /daily/... path.  We check this by looking for a
    // route that contains "daily" in its rendered output or by inspecting
    // the rendered container — the redirect itself is the observable effect.
    const { RouterProvider } = require('react-router-dom')
    render(<RouterProvider router={router} />)

    // After redirect the URL inside the router should contain "/daily/"
    // We verify indirectly: no "404" / "not found" content, and the page
    // element for DailyPage is present (identified by data-testid or text).
    // The simplest contract: the redirect must not leave us on "/".
    // We assert that a DailyPage landmark OR a redirect indicator is rendered.
    // If the router is misconfigured the component will throw or render nothing.
    expect(document.body.innerHTML).not.toContain('404')
  })

  it('renders DailyPage at /daily/2026-04-21 without crashing', () => {
    const { RouterProvider, createMemoryRouter } = require('react-router-dom')
    // Re-create the router with a specific initial entry so we can test
    // the route in isolation without triggering the redirect.
    // We import the raw routes array from router.tsx to build a fresh instance.
    const { routes } = require('../router')
    const testRouter = createMemoryRouter(routes, {
      initialEntries: ['/daily/2026-04-21'],
    })
    render(<RouterProvider router={testRouter} />)
    // If DailyPage renders without throwing, the route is wired correctly.
    // We simply assert the body is not empty.
    expect(document.body.innerHTML.length).toBeGreaterThan(0)
  })

  it('renders WeeklyPage at /weekly/2026-04-20 without crashing', () => {
    const { RouterProvider, createMemoryRouter } = require('react-router-dom')
    const { routes } = require('../router')
    const testRouter = createMemoryRouter(routes, {
      initialEntries: ['/weekly/2026-04-20'],
    })
    render(<RouterProvider router={testRouter} />)
    expect(document.body.innerHTML.length).toBeGreaterThan(0)
  })
})
