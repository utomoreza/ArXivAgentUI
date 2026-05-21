import { useNavigate } from 'react-router-dom'
import { format, subDays, subWeeks, startOfDay } from 'date-fns'
import { useDailyDigest } from '../../hooks/useDailyDigest'
import { useWeeklyDigest } from '../../hooks/useWeeklyDigest'
import StatusPill from '../ui/StatusPill'
import Badge from '../ui/Badge'

interface DigestListProps {
  mode: 'daily' | 'weekly'
  selectedDate: string
}

// Individual daily row — uses SWR so the cache is shared with DailyPage
function DailyRow({ date, selected }: { date: string; selected: boolean }) {
  const { data } = useDailyDigest(date)
  const navigate = useNavigate()

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/daily/${date}`)}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/daily/${date}`)}
      className="flex items-center justify-between px-3 py-2 cursor-pointer hover:opacity-80"
      style={{
        borderLeft: selected ? '3px solid var(--color-accent)' : '3px solid transparent',
        fontFamily: "'Inter Tight', sans-serif",
        fontSize: '13px',
        color: 'var(--color-text)',
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="truncate">{date}</span>
        {data && <StatusPill status={data.status} />}
      </div>
      {data?.status === 'ok' && data.data && data.data.groundbreaking_count > 0 && (
        <Badge count={data.data.groundbreaking_count} />
      )}
    </div>
  )
}

// Individual weekly row — uses SWR so the cache is shared with WeeklyPage
function WeeklyRow({ weekStart, selected }: { weekStart: string; selected: boolean }) {
  const { data } = useWeeklyDigest(weekStart)
  const navigate = useNavigate()

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/weekly/${weekStart}`)}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/weekly/${weekStart}`)}
      className="flex items-center justify-between px-3 py-2 cursor-pointer hover:opacity-80"
      style={{
        borderLeft: selected ? '3px solid var(--color-accent)' : '3px solid transparent',
        fontFamily: "'Inter Tight', sans-serif",
        fontSize: '13px',
        color: 'var(--color-text)',
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="truncate">{weekStart}</span>
        {data && <StatusPill status={data.status} />}
      </div>
      {data?.status === 'ok' && data.data && data.data.groundbreaking_count > 0 && (
        <Badge count={data.data.groundbreaking_count} />
      )}
    </div>
  )
}

export default function DigestList({ mode, selectedDate }: DigestListProps) {
  const today = startOfDay(new Date())

  // Generate list of dates
  const dates: string[] = mode === 'daily'
    ? Array.from({ length: 14 }, (_, i) => format(subDays(today, i), 'yyyy-MM-dd'))
    : Array.from({ length: 8 }, (_, i) => {
        // Find the most recent Sunday, then go back i weeks
        const d = subWeeks(today, i)
        // Walk back to Sunday
        const dayOfWeek = d.getDay()
        const sun = subDays(d, dayOfWeek)
        return format(sun, 'yyyy-MM-dd')
      })

  return (
    <div className="flex-1 overflow-auto py-1">
      {dates.map((date) =>
        mode === 'daily' ? (
          <DailyRow key={date} date={date} selected={date === selectedDate} />
        ) : (
          <WeeklyRow key={date} weekStart={date} selected={date === selectedDate} />
        )
      )}
    </div>
  )
}
