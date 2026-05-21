interface ViewToggleProps {
  mode: 'daily' | 'weekly'
  onDaily: () => void
  onWeekly: () => void
}

export default function ViewToggle({ mode, onDaily, onWeekly }: ViewToggleProps) {
  return (
    <div className="flex gap-1 p-3">
      <button
        aria-pressed={mode === 'daily'}
        onClick={onDaily}
        className="flex-1 py-1.5 text-sm rounded"
        style={{
          fontFamily: "'Inter Tight', sans-serif",
          background: mode === 'daily' ? 'var(--color-bg)' : 'transparent',
          color: mode === 'daily' ? 'white' : 'var(--color-muted)',
        }}
      >
        Daily
      </button>
      <button
        aria-pressed={mode === 'weekly'}
        onClick={onWeekly}
        className="flex-1 py-1.5 text-sm rounded"
        style={{
          fontFamily: "'Inter Tight', sans-serif",
          background: mode === 'weekly' ? 'var(--color-bg)' : 'transparent',
          color: mode === 'weekly' ? 'white' : 'var(--color-muted)',
        }}
      >
        Weekly
      </button>
    </div>
  )
}
