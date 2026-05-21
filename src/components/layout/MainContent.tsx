import { Outlet } from 'react-router-dom'
import QAPanel from '../qa/QAPanel'
import ErrorBoundary from './ErrorBoundary'

export default function MainContent() {
  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <div className="flex-1 overflow-auto">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </div>
      <QAPanel />
    </div>
  )
}
