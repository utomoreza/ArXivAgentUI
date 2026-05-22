import { useParams } from 'react-router-dom'
import { useDailyDigest } from '../hooks/useDailyDigest'
import SkeletonDigest from '../components/digest/SkeletonDigest'
import EmptyState from '../components/digest/EmptyState'
import TopicSection from '../components/digest/TopicSection'

export default function DailyPage() {
  const { date } = useParams<{ date: string }>()
  const { data, isLoading, error } = useDailyDigest(date ?? '')

  if (isLoading) return <SkeletonDigest />
  if (error) return <EmptyState status="fetch_failure" />
  if (!data) return <SkeletonDigest />
  if (data.status !== 'ok') return <EmptyState status={data.status} />

  const longDate = new Date(data.data.date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div
      data-testid="daily-page"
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
          Daily digest
        </span>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5,
          color: 'var(--color-text2)', fontWeight: 500,
        }}>
          {date}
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
          {/* Section label + hero heading */}
          <div style={{ marginBottom: 36 }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600,
              color: 'var(--color-accent)', letterSpacing: '0.08em', textTransform: 'uppercase',
              marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--color-accent)', display: 'inline-block' }} />
              {longDate}
            </div>
            <h1 style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: 32, lineHeight: 1.1, fontWeight: 400,
              color: 'var(--color-text)', margin: 0, letterSpacing: '-0.02em',
            }}>
              {data.data.paper_count} papers,{' '}
              <em style={{ color: 'var(--color-accent-text)' }}>
                {data.data.groundbreaking_count} groundbreaking
              </em>.
            </h1>
          </div>

          {data.data.topics.map((topic, index) => (
            <div key={topic.name}>
              <TopicSection topic={topic} />
              {index < data.data.topics.length - 1 && (
                <hr style={{ border: 0, borderTop: '1px solid var(--color-border)', margin: '32px 0' }} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
