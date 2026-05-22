import Sidebar from './Sidebar'
import MainContent from './MainContent'

export default function AppShell() {
  return (
    <div
      className="flex"
      style={{ width: '100%', height: '100%', background: 'var(--color-bg)' }}
    >
      <div
        data-testid="sidebar"
        className="w-[320px]"
        style={{ flexShrink: 0, height: '100%' }}
      >
        <Sidebar />
      </div>
      <MainContent />
    </div>
  )
}
