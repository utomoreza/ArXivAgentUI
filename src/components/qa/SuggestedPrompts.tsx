const SUGGESTIONS = [
  "What's the most surprising result this week?",
  'Summarize trends in efficient inference.',
  'Which papers introduced novel architectures?',
  'Compare benchmark improvements across papers.',
]

interface SuggestedPromptsProps {
  onSelect: (text: string) => void
  hasConversation: boolean
}

export default function SuggestedPrompts({ onSelect, hasConversation }: SuggestedPromptsProps) {
  if (hasConversation) return null
  return (
    <div className="flex flex-wrap gap-2 p-3">
      {SUGGESTIONS.map((s) => (
        <button
          key={s}
          onClick={() => onSelect(s)}
          className="px-3 py-1.5 rounded-full text-sm"
          style={{
            fontFamily: "'Inter Tight', sans-serif",
            border: '1px solid var(--color-border)',
            color: 'var(--color-muted)',
            background: 'transparent',
          }}
        >
          {s}
        </button>
      ))}
    </div>
  )
}
