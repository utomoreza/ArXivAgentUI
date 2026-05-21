import Sidebar from './Sidebar'
import MainContent from './MainContent'

export default function AppShell() {
  return (
    <div className="flex h-screen" style={{ background: 'var(--color-bg)' }}>
      <div
        data-testid="sidebar"
        className="w-[280px] flex-shrink-0 h-full"
        style={{ background: 'var(--color-sidebar)' }}
      >
        <Sidebar />
      </div>
      <div
        data-testid="main-content"
        className="flex-1 flex flex-col h-full overflow-hidden"
        style={{ background: 'var(--color-surface)', borderRadius: '14px 0 0 14px', borderLeft: '1px solid var(--color-border)' }}
      >
        <MainContent />
      </div>
    </div>
  )
}
