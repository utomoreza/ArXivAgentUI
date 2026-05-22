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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {SUGGESTIONS.map(s => (
        <button
          key={s}
          onClick={() => onSelect(s)}
          style={{
            textAlign: 'left',
            padding: '12px 16px',
            borderRadius: 10,
            border: '0.5px solid var(--color-border-strong)',
            background: 'var(--color-surface)',
            color: 'var(--color-text2)',
            fontFamily: "'Source Serif 4', serif",
            fontSize: 14,
            cursor: 'pointer',
            lineHeight: 1.5,
          }}
        >
          {s}
        </button>
      ))}
    </div>
  )
}
