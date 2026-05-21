import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchApi } from '../api/client'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeFetchResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(JSON.stringify(body)),
  } as unknown as Response
}

// ---------------------------------------------------------------------------
// fetchApi — base URL from environment
// ---------------------------------------------------------------------------

describe('fetchApi — uses VITE_API_BASE_URL', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_BASE_URL', 'http://test-server:8000')
  })

  it('prepends the base URL to the given path', async () => {
    const mockFetch = vi.fn().mockResolvedValue(makeFetchResponse(200, { status: 'ok', data: {} }))
    vi.stubGlobal('fetch', mockFetch)

    await fetchApi('/digests/daily/2026-04-21')

    expect(mockFetch).toHaveBeenCalledOnce()
    const calledUrl: string = mockFetch.mock.calls[0][0] as string
    expect(calledUrl).toBe('http://test-server:8000/digests/daily/2026-04-21')
  })

  it('does not double-slash when path already starts with /', async () => {
    const mockFetch = vi.fn().mockResolvedValue(makeFetchResponse(200, { status: 'ok', data: {} }))
    vi.stubGlobal('fetch', mockFetch)

    await fetchApi('/qa')

    const calledUrl: string = mockFetch.mock.calls[0][0] as string
    const urlPath = new URL(calledUrl).pathname
    expect(urlPath).not.toContain('//')
  })
})

// ---------------------------------------------------------------------------
// fetchApi — 2xx responses return parsed JSON
// ---------------------------------------------------------------------------

describe('fetchApi — successful responses', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_BASE_URL', 'http://test-server:8000')
  })

  it('returns the parsed JSON body on a 200 response', async () => {
    const payload = { status: 'ok', data: { type: 'daily', date: '2026-04-21' } }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(makeFetchResponse(200, payload)))

    const result = await fetchApi<typeof payload>('/digests/daily/2026-04-21')

    expect(result).toEqual(payload)
  })

  it('returns the parsed JSON body on a 201 response', async () => {
    const payload = { status: 'ok', data: { answer: 'Three papers...' } }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(makeFetchResponse(201, payload)))

    const result = await fetchApi<typeof payload>('/qa')

    expect(result).toEqual(payload)
  })
})

// ---------------------------------------------------------------------------
// fetchApi — non-2xx responses throw typed errors
// ---------------------------------------------------------------------------

describe('fetchApi — error responses throw', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_BASE_URL', 'http://test-server:8000')
  })

  it('throws an error on a 404 response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(makeFetchResponse(404, { detail: 'Not Found' })))

    await expect(fetchApi('/digests/daily/9999-01-01')).rejects.toThrow()
  })

  it('throws an error on a 500 response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(makeFetchResponse(500, { detail: 'Internal Server Error' })))

    await expect(fetchApi('/digests/daily/2026-04-21')).rejects.toThrow()
  })

  it('thrown error for 404 contains the HTTP status code', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(makeFetchResponse(404, { detail: 'Not Found' })))

    let caughtError: unknown
    try {
      await fetchApi('/digests/daily/9999-01-01')
    } catch (err) {
      caughtError = err
    }

    expect(caughtError).toBeDefined()
    // The error should expose the status code in some way
    const errorMsg = caughtError instanceof Error ? caughtError.message : String(caughtError)
    expect(errorMsg).toContain('404')
  })

  it('thrown error for 500 contains the HTTP status code', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(makeFetchResponse(500, { detail: 'Internal Server Error' })))

    let caughtError: unknown
    try {
      await fetchApi('/digests/daily/2026-04-21')
    } catch (err) {
      caughtError = err
    }

    expect(caughtError).toBeDefined()
    const errorMsg = caughtError instanceof Error ? caughtError.message : String(caughtError)
    expect(errorMsg).toContain('500')
  })
})

// ---------------------------------------------------------------------------
// fetchApi — passes through request init options (e.g. POST method)
// ---------------------------------------------------------------------------

describe('fetchApi — passes RequestInit to fetch', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_BASE_URL', 'http://test-server:8000')
  })

  it('forwards method, headers, and body from the init argument', async () => {
    const mockFetch = vi.fn().mockResolvedValue(makeFetchResponse(200, { status: 'ok', data: {} }))
    vi.stubGlobal('fetch', mockFetch)

    const init: RequestInit = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'What is MMLU?' }),
    }

    await fetchApi('/qa', init)

    expect(mockFetch).toHaveBeenCalledOnce()
    const calledInit: RequestInit = mockFetch.mock.calls[0][1] as RequestInit
    expect(calledInit.method).toBe('POST')
    expect((calledInit.headers as Record<string, string>)['Content-Type']).toBe('application/json')
    expect(calledInit.body).toBe(JSON.stringify({ question: 'What is MMLU?' }))
  })
})
