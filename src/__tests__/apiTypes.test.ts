import { describe, it, expect } from 'vitest'
// This value import forces module resolution at runtime so the test suite
// fails with "module not found" when src/types/api.ts does not exist yet.
import { API_TYPES_MODULE_EXISTS } from '../types/api'
import type {
  DailyDigestResponse,
  WeeklyDigestResponse,
  QAResponse,
  DailyDigest,
  WeeklyDigest,
  QAAnswer,
  DigestTopic,
  CoverageNote,
  WeeklySections,
  QASource,
} from '../types/api'

// ---------------------------------------------------------------------------
// Module existence guard
// ---------------------------------------------------------------------------

describe('src/types/api module', () => {
  it('exports API_TYPES_MODULE_EXISTS sentinel so module resolution is verified', () => {
    // If src/types/api.ts does not exist this whole file fails to import.
    // Once the module exists, this export must be truthy.
    expect(API_TYPES_MODULE_EXISTS).toBeTruthy()
  })
})

// ---------------------------------------------------------------------------
// Runtime shape helpers
// ---------------------------------------------------------------------------

function hasKeys<T extends object>(obj: T, keys: (keyof T)[]): void {
  for (const key of keys) {
    expect(obj, `Expected key "${String(key)}" to exist`).toHaveProperty(key as string)
  }
}

// ---------------------------------------------------------------------------
// DailyDigest shape
// ---------------------------------------------------------------------------

describe('DailyDigest — ok variant', () => {
  const topic: DigestTopic = {
    name: 'Large Language Models',
    paper_count: 18,
    body: '## Large Language Models\n\n...',
  }

  const data: DailyDigest = {
    type: 'daily',
    date: '2026-04-21',
    generated_at: '2026-04-21T21:05:00Z',
    paper_count: 47,
    groundbreaking_count: 2,
    topics: [topic],
  }

  const response: DailyDigestResponse = {
    status: 'ok',
    data,
    reason: undefined,
  }

  it('DailyDigestResponse with status ok has correct top-level fields', () => {
    hasKeys(response, ['status', 'data'])
    expect(response.status).toBe('ok')
    expect(response.data).not.toBeNull()
  })

  it('DailyDigest data has correct fields', () => {
    hasKeys(data, ['type', 'date', 'generated_at', 'paper_count', 'groundbreaking_count', 'topics'])
    expect(data.type).toBe('daily')
    expect(typeof data.date).toBe('string')
    expect(typeof data.generated_at).toBe('string')
    expect(typeof data.paper_count).toBe('number')
    expect(typeof data.groundbreaking_count).toBe('number')
    expect(Array.isArray(data.topics)).toBe(true)
  })

  it('DigestTopic has correct fields', () => {
    hasKeys(topic, ['name', 'paper_count', 'body'])
    expect(typeof topic.name).toBe('string')
    expect(typeof topic.paper_count).toBe('number')
    expect(typeof topic.body).toBe('string')
  })
})

// ---------------------------------------------------------------------------
// DailyDigest — non-ok status variants all have data: null
// ---------------------------------------------------------------------------

describe('DailyDigestResponse — non-ok variants have data: null', () => {
  const nonOkStatuses = ['skipped', 'fetch_failure', 'no_announcement', 'not_found', 'not_available'] as const

  for (const status of nonOkStatuses) {
    it(`status "${status}" has data null`, () => {
      const response: DailyDigestResponse = { status, data: null }
      expect(response.status).toBe(status)
      expect(response.data).toBeNull()
    })
  }
})

// ---------------------------------------------------------------------------
// WeeklyDigest shape
// ---------------------------------------------------------------------------

describe('WeeklyDigest — ok variant', () => {
  const coverageNote: CoverageNote = {
    announcement_days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
    days_with_content: ['2026-04-19', '2026-04-20', '2026-04-21'],
    no_papers_skips: [],
    fetch_failure_skips: ['2026-04-22', '2026-04-23'],
  }

  const sections: WeeklySections = {
    benchmark_comparisons: '## Benchmark Comparisons\n\n...',
    trend_synthesis: '## Trend Synthesis\n\n...',
    cross_paper_analysis: '## Cross-Paper Analysis\n\n...',
  }

  const data: WeeklyDigest = {
    type: 'weekly',
    week_start: '2026-04-19',
    week_end: '2026-04-23',
    generated_at: '2026-04-24T01:05:00Z',
    paper_count: 210,
    groundbreaking_count: 8,
    coverage_note: coverageNote,
    sections,
  }

  const response: WeeklyDigestResponse = {
    status: 'ok',
    data,
    reason: undefined,
  }

  it('WeeklyDigestResponse with status ok has correct top-level fields', () => {
    hasKeys(response, ['status', 'data'])
    expect(response.status).toBe('ok')
    expect(response.data).not.toBeNull()
  })

  it('WeeklyDigest data has correct fields', () => {
    hasKeys(data, [
      'type',
      'week_start',
      'week_end',
      'generated_at',
      'paper_count',
      'groundbreaking_count',
      'coverage_note',
      'sections',
    ])
    expect(data.type).toBe('weekly')
  })

  it('CoverageNote has correct fields', () => {
    hasKeys(coverageNote, ['announcement_days', 'days_with_content', 'no_papers_skips', 'fetch_failure_skips'])
    expect(Array.isArray(coverageNote.announcement_days)).toBe(true)
    expect(Array.isArray(coverageNote.days_with_content)).toBe(true)
    expect(Array.isArray(coverageNote.no_papers_skips)).toBe(true)
    expect(Array.isArray(coverageNote.fetch_failure_skips)).toBe(true)
  })

  it('WeeklySections has correct fields', () => {
    hasKeys(sections, ['benchmark_comparisons', 'trend_synthesis', 'cross_paper_analysis'])
    expect(typeof sections.benchmark_comparisons).toBe('string')
    expect(typeof sections.trend_synthesis).toBe('string')
    expect(typeof sections.cross_paper_analysis).toBe('string')
  })
})

// ---------------------------------------------------------------------------
// WeeklyDigest — non-ok status variants all have data: null
// ---------------------------------------------------------------------------

describe('WeeklyDigestResponse — non-ok variants have data: null', () => {
  const nonOkStatuses = ['pending', 'not_found'] as const

  for (const status of nonOkStatuses) {
    it(`status "${status}" has data null`, () => {
      const response: WeeklyDigestResponse = { status, data: null }
      expect(response.status).toBe(status)
      expect(response.data).toBeNull()
    })
  }
})

// ---------------------------------------------------------------------------
// QAResponse shape
// ---------------------------------------------------------------------------

describe('QAResponse — ok variant', () => {
  const source: QASource = {
    arxiv_id: '2604.11023',
    title: 'AdvancedLLM: Pushing MMLU to New Heights',
    date: '2026-04-21',
    chunk_type: 'content',
  }

  const answer: QAAnswer = {
    answer: 'Three papers this week improved MMLU: ...',
    sources: [source],
  }

  const response: QAResponse = {
    status: 'ok',
    data: answer,
    reason: undefined,
  }

  it('QAResponse with status ok has correct top-level fields', () => {
    hasKeys(response, ['status', 'data'])
    expect(response.status).toBe('ok')
    expect(response.data).not.toBeNull()
  })

  it('QAAnswer has correct fields', () => {
    hasKeys(answer, ['answer', 'sources'])
    expect(typeof answer.answer).toBe('string')
    expect(Array.isArray(answer.sources)).toBe(true)
  })

  it('QASource has correct fields', () => {
    hasKeys(source, ['arxiv_id', 'title', 'date', 'chunk_type'])
    expect(typeof source.arxiv_id).toBe('string')
    expect(typeof source.title).toBe('string')
    expect(typeof source.date).toBe('string')
    expect(typeof source.chunk_type).toBe('string')
  })
})

// ---------------------------------------------------------------------------
// QAResponse — non-ok status variants all have data: null
// ---------------------------------------------------------------------------

describe('QAResponse — non-ok variants have data: null', () => {
  const nonOkStatuses = ['rejected', 'empty'] as const

  for (const status of nonOkStatuses) {
    it(`status "${status}" has data null`, () => {
      const response: QAResponse = { status, data: null }
      expect(response.status).toBe(status)
      expect(response.data).toBeNull()
    })
  }
})
