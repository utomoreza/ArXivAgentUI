interface DateNavigatorProps {
  mode?: 'daily' | 'weekly'
  date: string
  onPrev: () => void
  onNext: () => void
}

export default function DateNavigator({ date, onPrev, onNext }: DateNavigatorProps) {
  return (
    <div className="flex items-center justify-between px-3 py-2">
      <button aria-label="previous" onClick={onPrev}>←</button>
      <span style={{ color: 'var(--color-text)', fontFamily: "'Inter Tight', sans-serif", fontSize: '13px' }}>
        {date}
      </span>
      <button aria-label="next" onClick={onNext}>→</button>
    </div>
  )
}
