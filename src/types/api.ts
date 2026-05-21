// Sentinel export so the test suite can verify module resolution
export const API_TYPES_MODULE_EXISTS = true;

// ---------------------------------------------------------------------------
// DailyDigest
// ---------------------------------------------------------------------------

export interface DigestTopic {
  name: string;
  paper_count: number;
  body: string;
}

export interface DailyDigest {
  type: 'daily';
  date: string;
  generated_at: string;
  paper_count: number;
  groundbreaking_count: number;
  topics: DigestTopic[];
}

export type DailyDigestResponse =
  | { status: 'ok'; data: DailyDigest; reason?: string }
  | { status: 'skipped'; data: null; reason?: string }
  | { status: 'fetch_failure'; data: null; reason?: string }
  | { status: 'no_announcement'; data: null; reason?: string }
  | { status: 'not_found'; data: null; reason?: string }
  | { status: 'not_available'; data: null; reason?: string }
  | { status: 'empty'; data: null; reason?: string };

// ---------------------------------------------------------------------------
// WeeklyDigest
// ---------------------------------------------------------------------------

export interface CoverageNote {
  announcement_days: string[];
  days_with_content: string[];
  no_papers_skips: string[];
  fetch_failure_skips: string[];
}

export interface WeeklySections {
  benchmark_comparisons: string;
  trend_synthesis: string;
  cross_paper_analysis: string;
}

export interface WeeklyDigest {
  type: 'weekly';
  week_start: string;
  week_end: string;
  generated_at: string;
  paper_count: number;
  groundbreaking_count: number;
  coverage_note: CoverageNote;
  sections: WeeklySections;
}

export type WeeklyDigestResponse =
  | { status: 'ok'; data: WeeklyDigest; reason?: string }
  | { status: 'pending'; data: null; reason?: string }
  | { status: 'not_found'; data: null; reason?: string };

// ---------------------------------------------------------------------------
// QA
// ---------------------------------------------------------------------------

export interface QASource {
  arxiv_id: string;
  title: string;
  date: string;
  chunk_type: string;
}

export interface QAAnswer {
  answer: string;
  sources: QASource[];
}

export type QAResponse =
  | { status: 'ok'; data: QAAnswer; reason?: string }
  | { status: 'rejected'; data: null; reason?: string }
  | { status: 'empty'; data: null; reason?: string };
