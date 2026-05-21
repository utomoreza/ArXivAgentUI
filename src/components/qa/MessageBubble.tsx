interface MessageBubbleProps {
  role: 'user' | 'agent'
  text: string
  status?: 'ok' | 'rejected' | 'empty'
}

export default function MessageBubble({ role, text, status }: MessageBubbleProps) {
  const isUser = role === 'user'

  if (role === 'agent' && status === 'rejected') {
    return (
      <div className="flex justify-start mb-2">
        <div
          className="max-w-[80%] px-4 py-2 rounded-lg"
          style={{ background: 'var(--color-surface)', color: 'var(--color-muted)', fontFamily: "'Source Serif 4', serif", fontSize: '14px' }}
        >
          <em>This question is outside the scope of the research digests.</em>
        </div>
      </div>
    )
  }

  if (role === 'agent' && status === 'empty') {
    return (
      <div className="flex justify-start mb-2">
        <div
          className="max-w-[80%] px-4 py-2 rounded-lg"
          style={{ background: 'var(--color-surface)', color: 'var(--color-muted)', fontFamily: "'Source Serif 4', serif", fontSize: '14px' }}
        >
          <em>The knowledge base is empty — no digests available yet.</em>
        </div>
      </div>
    )
  }

  return (
    <div className={`flex mb-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] px-4 py-2 rounded-lg ${isUser ? 'text-right' : ''}`}
        style={{
          background: isUser ? 'var(--color-accent)' : 'var(--color-surface)',
          color: isUser ? 'white' : 'var(--color-text)',
          fontFamily: "'Source Serif 4', serif",
          fontSize: '14px',
        }}
      >
        {text}
      </div>
    </div>
  )
}
