type Status = 'ok' | 'skipped' | 'fetch_failure' | 'no_announcement' | 'not_found' | 'not_available' | 'pending' | 'empty'

interface StatusPillProps {
  status: Status
}

const DOT_CLASS: Record<Status, string> = {
  ok: 'bg-green-500',
  fetch_failure: 'bg-red-500',
  pending: 'bg-yellow-400',
  skipped: 'bg-gray-400',
  no_announcement: 'bg-gray-400',
  not_found: '',
  not_available: '',
  empty: 'bg-yellow-400',
}

export default function StatusPill({ status }: StatusPillProps) {
  const dotClass = DOT_CLASS[status]
  return (
    <span
      className="inline-flex items-center gap-1"
      style={{ fontSize: '12px', color: 'var(--color-muted)', fontFamily: "'Inter Tight', sans-serif" }}
    >
      {dotClass && <span className={`w-2 h-2 rounded-full ${dotClass}`} />}
      {status.replace(/_/g, ' ')}
    </span>
  )
}
