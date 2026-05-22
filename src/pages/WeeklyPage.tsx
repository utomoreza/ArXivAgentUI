import { useParams, Navigate } from 'react-router-dom'
import { isValid, parseISO, getDay } from 'date-fns'
import { useWeeklyDigest } from '../hooks/useWeeklyDigest'
import SkeletonDigest from '../components/digest/SkeletonDigest'
import EmptyState from '../components/digest/EmptyState'
import WeeklySection from '../components/digest/WeeklySection'
import CoverageNote from '../components/digest/CoverageNote'

export default function WeeklyPage() {
  const { weekStart } = useParams<{ weekStart: string }>()

  const parsed = weekStart ? parseISO(weekStart) : null
  if (!parsed || !isValid(parsed) || getDay(parsed) !== 0) {
    return <Navigate to="/" replace />
  }

  const { data, isLoading, error } = useWeeklyDigest(weekStart ?? '')

  if (isLoading) return <SkeletonDigest />
  if (error) return <EmptyState status="fetch_failure" />
  if (!data) return <SkeletonDigest />
  if (data.status !== 'ok') return <EmptyState status={data.status} />

  return (
    <div
      data-testid="weekly-page"
      style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--color-bg)' }}
    >
      {/* Sticky header bar */}
      <div style={{
        height: 44, padding: '0 32px',
        display: 'flex', alignItems: 'center', gap: 16,
        borderBottom: '1px solid var(--color-border)',
        background: 'var(--color-surface)',
        flexShrink: 0,
      }}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600,
          color: 'var(--color-text3)', letterSpacing: '0.06em', textTransform: 'uppercase',
        }}>
          Weekly synthesis
        </span>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5,
          color: 'var(--color-text2)', fontWeight: 500,
        }}>
          {data.data.week_start} → {data.data.week_end}
        </span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 14, alignItems: 'center' }}>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5,
            color: 'var(--color-text3)',
          }}>
            {data.data.paper_count} papers
          </span>
          {data.data.groundbreaking_count > 0 && (
            <span style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600,
              color: 'var(--color-accent)', letterSpacing: '0.04em',
            }}>
              ✦ {data.data.groundbreaking_count} groundbreaking
            </span>
          )}
        </div>
      </div>

      {/* Scrollable body */}
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '40px 32px 60px' }}>
          <div style={{ marginBottom: 36 }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600,
              color: 'var(--color-accent)', letterSpacing: '0.08em', textTransform: 'uppercase',
              marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--color-accent)', display: 'inline-block' }} />
              Week of {data.data.week_start} → {data.data.week_end}
            </div>
            <h1 style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: 32, lineHeight: 1.1, fontWeight: 400,
              color: 'var(--color-text)', margin: 0, letterSpacing: '-0.02em',
            }}>
              <em style={{ color: 'var(--color-accent-text)' }}>{data.data.paper_count}</em> preprints,{' '}
              <em style={{ color: 'var(--color-accent-text)' }}>{data.data.groundbreaking_count}</em> groundbreaking.
            </h1>
          </div>

          <CoverageNote coverage={data.data.coverage_note} />
          <WeeklySection sections={data.data.sections} />
        </div>
      </div>
    </div>
  )
}
