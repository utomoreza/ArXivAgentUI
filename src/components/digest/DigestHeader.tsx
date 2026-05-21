import Badge from '../ui/Badge'

interface DigestHeaderProps {
  date: string
  paperCount: number
  groundbreakingCount: number
}

export default function DigestHeader({ date, paperCount, groundbreakingCount }: DigestHeaderProps) {
  return (
    <div
      className="flex items-start justify-between p-6 border-b"
      style={{ borderColor: 'var(--color-border)' }}
    >
      <div
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: '32px',
          fontStyle: 'italic',
          color: 'var(--color-text)',
        }}
      >
        {date}
      </div>
      <div className="text-right">
        <div
          style={{
            fontFamily: "'Inter Tight', sans-serif",
            fontSize: '13px',
            color: 'var(--color-muted)',
          }}
        >
          {paperCount} papers
        </div>
        {groundbreakingCount > 0 && (
          <div data-testid="groundbreaking-badge" aria-label="groundbreaking papers">
            <Badge count={groundbreakingCount} />
          </div>
        )}
      </div>
    </div>
  )
}
