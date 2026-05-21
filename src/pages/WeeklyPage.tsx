import { useParams, Navigate } from 'react-router-dom'
import { isValid, parseISO, getDay } from 'date-fns'
import { useWeeklyDigest } from '../hooks/useWeeklyDigest'
import SkeletonDigest from '../components/digest/SkeletonDigest'
import EmptyState from '../components/digest/EmptyState'
import DigestHeader from '../components/digest/DigestHeader'
import WeeklySection from '../components/digest/WeeklySection'
import CoverageNote from '../components/digest/CoverageNote'

export default function WeeklyPage() {
  const { weekStart } = useParams<{ weekStart: string }>()

  // Validate Sunday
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
    <div data-testid="weekly-page">
      <DigestHeader
        date={`${data.data.week_start} – ${data.data.week_end}`}
        paperCount={data.data.paper_count}
        groundbreakingCount={data.data.groundbreaking_count}
      />
      <div className="p-6">
        <CoverageNote coverage={data.data.coverage_note} />
        <WeeklySection sections={data.data.sections} />
      </div>
    </div>
  )
}
