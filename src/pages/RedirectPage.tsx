import { Navigate } from 'react-router-dom'
import { format } from 'date-fns'

export default function RedirectPage() {
  const today = format(new Date(), 'yyyy-MM-dd')
  return <Navigate to={`/daily/${today}`} replace />
}
