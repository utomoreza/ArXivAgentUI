import { useNavigate, useLocation } from 'react-router-dom'
import { format, subDays, addDays, subWeeks, addWeeks, startOfDay, isSunday, previousSunday } from 'date-fns'
import { useDailyDigest } from '../../hooks/useDailyDigest'
import Logo from '../sidebar/Logo'
import DigestList from '../sidebar/DigestList'

function statusDotColor(status: string | undefined): string {
  switch (status) {
    case 'ok':            return 'var(--color-success)'
    case 'fetch_failure': return 'var(--color-danger)'
    case 'pending':
    case 'empty':         return 'var(--color-warn)'
    case undefined:       return 'var(--color-border)'
    default:              return 'var(--color-text4)'
  }
}

function DateCell({
  date,
  activeDate,
  onPick,
}: {
  date: string
  activeDate: string
  onPick: (d: string) => void
}) {
  const { data } = useDailyDigest(date)
  const active = date === activeDate
  const dow = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][new Date(date + 'T00:00:00').getDay()]

  return (
    <button
      onClick={() => onPick(date)}
      title={date}
      style={{
        padding: '4px 0 5px',
        border: 0,
        background: active ? 'var(--color-accent-soft)' : 'transparent',
        borderRadius: 4,
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
      }}
    >
      <span style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 8,
        fontWeight: active ? 700 : 400,
        color: active ? 'var(--color-accent-text)' : 'var(--color-text4)',
        lineHeight: 1,
      }}>
        {dow}
      </span>
      <span style={{
        width: 7,
        height: 7,
        borderRadius: '50%',
        background: active ? 'var(--color-accent)' : statusDotColor(data?.status),
        display: 'block',
      }} />
    </button>
  )
}

function getSunday(d: Date): string {
  const sun = isSunday(d) ? d : previousSunday(d)
  return format(sun, 'yyyy-MM-dd')
}

export default function Sidebar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  let activeTab: 'ask' | 'daily' | 'weekly' = 'ask'
  if (pathname.startsWith('/daily')) activeTab = 'daily'
  else if (pathname.startsWith('/weekly')) activeTab = 'weekly'

  const today = format(startOfDay(new Date()), 'yyyy-MM-dd')
  const dailyMatch = pathname.match(/\/daily\/(\d{4}-\d{2}-\d{2})/)
  const weeklyMatch = pathname.match(/\/weekly\/(\d{4}-\d{2}-\d{2})/)
  const currentDate = dailyMatch?.[1] ?? weeklyMatch?.[1] ?? today

  const stripDates = Array.from({ length: 14 }, (_, i) =>
    format(subDays(new Date(), 13 - i), 'yyyy-MM-dd'),
  )

  function goToTab(tab: 'ask' | 'daily' | 'weekly') {
    if (tab === 'ask') navigate('/ask')
    else if (tab === 'daily') navigate(`/daily/${today}`)
    else navigate(`/weekly/${getSunday(startOfDay(new Date()))}`)
  }

  function handlePrev() {
    const base = new Date(currentDate + 'T00:00:00')
    if (activeTab === 'weekly') navigate(`/weekly/${format(subWeeks(base, 1), 'yyyy-MM-dd')}`)
    else navigate(`/daily/${format(subDays(base, 1), 'yyyy-MM-dd')}`)
  }

  function handleNext() {
    const base = new Date(currentDate + 'T00:00:00')
    if (activeTab === 'weekly') navigate(`/weekly/${format(addWeeks(base, 1), 'yyyy-MM-dd')}`)
    else navigate(`/daily/${format(addDays(base, 1), 'yyyy-MM-dd')}`)
  }

  const fmtDisplay = (iso: string) =>
    new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })

  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--color-surface)',
      borderRight: '1px solid var(--color-border)',
    }}>
      {/* Header */}
      <div style={{ padding: '12px 14px 10px' }}>
        {/* Logo row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <Logo />
          <div style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '3px 8px', borderRadius: 999,
            background: 'var(--color-accent-soft)', color: 'var(--color-accent-text)',
            fontFamily: "'JetBrains Mono', monospace", fontSize: 9.5, fontWeight: 500,
            flexShrink: 0,
          }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--color-accent)', display: 'block' }} />
            LIVE
          </div>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex', gap: 2, padding: 2,
          background: 'var(--color-sidebar)', borderRadius: 7,
          marginBottom: 8,
        }}>
          {(['ask', 'daily', 'weekly'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => goToTab(tab)}
              aria-pressed={activeTab === tab}
              style={{
                flex: 1, padding: '5px 0', border: 0,
                background: activeTab === tab ? 'var(--color-surface)' : 'transparent',
                borderRadius: 5,
                color: activeTab === tab ? 'var(--color-text)' : 'var(--color-text3)',
                fontWeight: 500, fontSize: 11.5, cursor: 'pointer',
                fontFamily: "'Inter Tight', sans-serif",
                boxShadow: activeTab === tab ? '0 1px 2px rgba(40,32,20,0.08), 0 0 0 0.5px rgba(40,32,20,0.06)' : 'none',
                transition: 'background 0.1s',
              }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Search (visual) */}
        <div style={{
          height: 28, padding: '0 9px',
          display: 'flex', alignItems: 'center', gap: 7,
          background: 'var(--color-sidebar)', borderRadius: 6,
        }}>
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="var(--color-text3)"
            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" />
          </svg>
          <span style={{ fontFamily: "'Inter Tight', sans-serif", fontSize: 12, color: 'var(--color-text4)' }}>
            Title, author, institution…
          </span>
        </div>
      </div>

      {/* Date strip */}
      <div style={{ padding: '8px 12px 10px', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 600,
          color: 'var(--color-text3)', letterSpacing: '0.06em', textTransform: 'uppercase',
          marginBottom: 5,
        }}>
          Last 14 days
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(14, 1fr)', gap: 2 }}>
          {stripDates.map(d => (
            <DateCell key={d} date={d} activeDate={currentDate} onPick={d => navigate(`/daily/${d}`)} />
          ))}
        </div>
      </div>

      {/* Active date nav */}
      {activeTab !== 'ask' && (
        <div style={{
          padding: '6px 14px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <button
            onClick={handlePrev}
            aria-label="previous"
            style={{
              border: 0, background: 'transparent', color: 'var(--color-text3)',
              cursor: 'pointer', padding: '2px 6px', borderRadius: 4, fontSize: 15, lineHeight: 1,
            }}
          >←</button>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: 9.5,
              color: 'var(--color-text2)', letterSpacing: '0.02em',
            }}>
              {fmtDisplay(currentDate)}
            </div>
          </div>
          <button
            onClick={handleNext}
            aria-label="next"
            style={{
              border: 0, background: 'transparent', color: 'var(--color-text3)',
              cursor: 'pointer', padding: '2px 6px', borderRadius: 4, fontSize: 15, lineHeight: 1,
            }}
          >→</button>
        </div>
      )}

      {/* Digest list */}
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        <DigestList
          mode={activeTab === 'weekly' ? 'weekly' : 'daily'}
          selectedDate={currentDate}
        />
      </div>

      {/* Footer */}
      <div style={{
        padding: '7px 14px',
        borderTop: '1px solid var(--color-border)',
        background: 'var(--color-sidebar)',
        fontFamily: "'JetBrains Mono', monospace", fontSize: 9.5,
        color: 'var(--color-text3)',
        display: 'flex', justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <span>today</span>
        <span style={{ color: 'var(--color-text2)' }}>{today}</span>
      </div>
    </div>
  )
}
