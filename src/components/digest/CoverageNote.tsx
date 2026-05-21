import { useState } from 'react'

interface CoverageData {
  announcement_days: string[]
  days_with_content: string[]
  no_papers_skips: string[]
  fetch_failure_skips: string[]
}

interface CoverageNoteProps {
  coverage: CoverageData
}

export default function CoverageNote({ coverage }: CoverageNoteProps) {
  const [expanded, setExpanded] = useState(false)

  const detailParts: string[] = []
  if (coverage.days_with_content.length > 0) {
    detailParts.push(`Days with content: ${coverage.days_with_content.join(', ')}`)
  } else {
    detailParts.push('Days with content: none')
  }
  if (coverage.no_papers_skips.length > 0) {
    detailParts.push(`No papers: ${coverage.no_papers_skips.join(', ')}`)
  }
  if (coverage.fetch_failure_skips.length > 0) {
    detailParts.push(`Fetch failures: ${coverage.fetch_failure_skips.join(', ')}`)
  }

  return (
    <div
      className="rounded p-3 my-4"
      style={{
        background: 'var(--color-sidebar)',
        border: '1px solid var(--color-border)',
      }}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 w-full text-left"
        style={{
          fontFamily: "'Inter Tight', sans-serif",
          fontSize: '13px',
          color: 'var(--color-text)',
        }}
      >
        <span>
          Coverage: {coverage.days_with_content.length}/{coverage.announcement_days.length} days |{' '}
          {coverage.fetch_failure_skips.length} fetch failures
        </span>
        <span>{expanded ? '▲' : '▼'}</span>
      </button>
      {expanded && (
        <div
          className="mt-2"
          style={{
            fontSize: '12px',
            fontFamily: "'Inter Tight', sans-serif",
            color: 'var(--color-muted)',
          }}
        >
          {detailParts.join(' | ')}
        </div>
      )}
    </div>
  )
}
