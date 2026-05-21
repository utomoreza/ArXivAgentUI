import { useNavigate, useLocation, useParams } from 'react-router-dom'
import { format, addDays, subDays, addWeeks, subWeeks, isSunday, previousSunday, startOfDay } from 'date-fns'
import Logo from '../sidebar/Logo'
import ViewToggle from '../sidebar/ViewToggle'
import DateNavigator from '../sidebar/DateNavigator'
import DigestList from '../sidebar/DigestList'

function getThisSunday(): string {
  const today = startOfDay(new Date())
  const sun = isSunday(today) ? today : previousSunday(today)
  return format(sun, 'yyyy-MM-dd')
}

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { date, weekStart } = useParams<{ date?: string; weekStart?: string }>()

  const isWeekly = location.pathname.startsWith('/weekly')
  const mode: 'daily' | 'weekly' = isWeekly ? 'weekly' : 'daily'

  const currentDate = isWeekly
    ? (weekStart ?? getThisSunday())
    : (date ?? format(new Date(), 'yyyy-MM-dd'))

  function handlePrev() {
    if (mode === 'daily') {
      navigate(`/daily/${format(subDays(new Date(currentDate + 'T00:00:00'), 1), 'yyyy-MM-dd')}`)
    } else {
      const prev = subWeeks(new Date(currentDate + 'T00:00:00'), 1)
      navigate(`/weekly/${format(prev, 'yyyy-MM-dd')}`)
    }
  }

  function handleNext() {
    if (mode === 'daily') {
      navigate(`/daily/${format(addDays(new Date(currentDate + 'T00:00:00'), 1), 'yyyy-MM-dd')}`)
    } else {
      const next = addWeeks(new Date(currentDate + 'T00:00:00'), 1)
      navigate(`/weekly/${format(next, 'yyyy-MM-dd')}`)
    }
  }

  function handleDaily() {
    navigate(`/daily/${format(new Date(), 'yyyy-MM-dd')}`)
  }

  function handleWeekly() {
    navigate(`/weekly/${getThisSunday()}`)
  }

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--color-sidebar)' }}>
      <Logo />
      <div className="px-3 py-2">
        <ViewToggle mode={mode} onDaily={handleDaily} onWeekly={handleWeekly} />
      </div>
      <DateNavigator mode={mode} date={currentDate} onPrev={handlePrev} onNext={handleNext} />
      <DigestList mode={mode} selectedDate={currentDate} />
    </div>
  )
}
