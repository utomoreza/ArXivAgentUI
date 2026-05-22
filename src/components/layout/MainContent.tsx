import { Outlet } from 'react-router-dom'
import ErrorBoundary from './ErrorBoundary'

export default function MainContent() {
  return (
    <div
      data-testid="main-content"
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <ErrorBoundary>
        <Outlet />
      </ErrorBoundary>
    </div>
  )
}
