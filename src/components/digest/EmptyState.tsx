import { FileX, WifiOff, CalendarOff, Search, Clock, Hourglass } from 'lucide-react'

type EmptyStatus = 'skipped' | 'fetch_failure' | 'no_announcement' | 'not_found' | 'not_available' | 'pending' | 'empty'

interface EmptyStateProps {
  status: EmptyStatus
}

const STATUS_MAP: Record<EmptyStatus, { heading: string; message: string; Icon: React.ComponentType<{ size?: number; className?: string }> }> = {
  skipped: {
    heading: 'No papers today',
    message: 'arXiv was reachable but published no papers in this window.',
    Icon: FileX,
  },
  fetch_failure: {
    heading: 'Fetch failed',
    message: 'All three arXiv fetch attempts failed for this date.',
    Icon: WifiOff,
  },
  no_announcement: {
    heading: 'No announcement',
    message: 'arXiv does not publish on Fridays and Saturdays.',
    Icon: CalendarOff,
  },
  not_found: {
    heading: 'Before inception',
    message: 'No data before 2026-01-01.',
    Icon: Search,
  },
  not_available: {
    heading: 'Not yet available',
    message: 'This date is in the future.',
    Icon: Clock,
  },
  pending: {
    heading: 'Week in progress',
    message: "The weekly digest will be available after Thursday's papers are processed.",
    Icon: Hourglass,
  },
  empty: {
    heading: 'Data not yet available',
    message: "This date's digest data is still being processed or has not been collected yet.",
    Icon: Clock,
  },
}

export default function EmptyState({ status }: EmptyStateProps) {
  const entry = STATUS_MAP[status]
  if (!entry) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-12 text-center">
        <p style={{ color: 'var(--color-muted)', fontFamily: "'Inter Tight', sans-serif", fontSize: '13px' }}>
          Unknown status: {status}
        </p>
      </div>
    )
  }
  const { heading, message, Icon } = entry

  return (
    <div
      className="flex flex-col items-center justify-center p-12 text-center"
      style={{ color: 'var(--color-text)' }}
    >
      <Icon size={48} className="mb-4 opacity-50" />
      <h2
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: '20px',
          color: 'var(--color-text)',
          marginBottom: '8px',
        }}
      >
        {heading}
      </h2>
      <p
        style={{
          fontFamily: "'Inter Tight', sans-serif",
          fontSize: '14px',
          color: 'var(--color-muted)',
        }}
      >
        {message}
      </p>
    </div>
  )
}
