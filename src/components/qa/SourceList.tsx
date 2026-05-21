import type { QASource } from '../../types/api'

interface SourceListProps {
  sources: QASource[]
}

export default function SourceList({ sources }: SourceListProps) {
  if (sources.length === 0) return null
  return (
    <div className="mt-2 space-y-1">
      {sources.map((source) => (
        <div
          key={source.arxiv_id}
          className="flex flex-wrap items-center gap-2 font-mono"
          style={{ fontSize: '11px', color: 'var(--color-muted)' }}
        >
          <span
            className="px-1.5 py-0.5 rounded"
            style={{ background: 'var(--color-sidebar)', border: '1px solid var(--color-border)' }}
          >
            {source.arxiv_id}
          </span>
          <span>{source.title}</span>
          <span>{source.date}</span>
          <span>{source.chunk_type}</span>
        </div>
      ))}
    </div>
  )
}
