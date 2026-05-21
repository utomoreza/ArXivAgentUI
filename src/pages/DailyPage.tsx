import { useParams } from 'react-router-dom'
import { useDailyDigest } from '../hooks/useDailyDigest'
import SkeletonDigest from '../components/digest/SkeletonDigest'
import EmptyState from '../components/digest/EmptyState'
import DigestHeader from '../components/digest/DigestHeader'
import TopicSection from '../components/digest/TopicSection'

export default function DailyPage() {
  const { date } = useParams<{ date: string }>()
  const { data, isLoading, error } = useDailyDigest(date ?? '')

  if (isLoading) return <SkeletonDigest />
  if (error) return <EmptyState status="fetch_failure" />
  if (!data) return <SkeletonDigest />
  if (data.status !== 'ok') return <EmptyState status={data.status} />

  return (
    <div data-testid="daily-page">
      <DigestHeader
        date={data.data.date}
        paperCount={data.data.paper_count}
        groundbreakingCount={data.data.groundbreaking_count}
      />
      <div className="p-6 space-y-8">
        {data.data.topics.map((topic, index) => (
          <div key={topic.name}>
            <TopicSection topic={topic} />
            {index < data.data.topics.length - 1 && (
              <hr style={{ borderColor: 'var(--color-border)' }} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
