import { useState, useRef, useEffect } from 'react'
import { useQA } from '../hooks/useQA'
import SuggestedPrompts from '../components/qa/SuggestedPrompts'
import MessageBubble from '../components/qa/MessageBubble'
import SourceList from '../components/qa/SourceList'
import type { QASource } from '../types/api'

interface Message {
  role: 'user' | 'agent'
  text: string
  status?: 'ok' | 'rejected' | 'empty'
  sources?: QASource[]
}

export default function AskPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const { ask, isLoading } = useQA()
  const bottomRef = useRef<HTMLDivElement>(null)
  const empty = messages.length === 0

  useEffect(() => {
    if (bottomRef.current && typeof bottomRef.current.scrollIntoView === 'function') {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  async function handleSubmit(text?: string) {
    const q = (text ?? input).trim()
    if (!q || isLoading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: q }])
    const result = await ask(q)
    if (!result) return
    if (result.status === 'ok') {
      setMessages(prev => [
        ...prev,
        { role: 'agent', text: result.data.answer, status: 'ok', sources: result.data.sources },
      ])
    } else {
      setMessages(prev => [...prev, { role: 'agent', text: '', status: result.status }])
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void handleSubmit()
    }
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--color-bg)' }}>
      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        {empty ? (
          <div style={{ padding: '48px 48px 32px', maxWidth: 680 }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10, fontWeight: 600,
              color: 'var(--color-accent)',
              letterSpacing: '0.08em', textTransform: 'uppercase',
              marginBottom: 16,
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--color-accent)', display: 'inline-block' }} />
              ArXiv Q&A
            </div>
            <h1 style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: 34, lineHeight: 1.15,
              fontWeight: 400, color: 'var(--color-text)',
              margin: '0 0 14px',
              letterSpacing: '-0.02em',
            }}>
              What did{' '}
              <em style={{ color: 'var(--color-accent-text)', fontStyle: 'italic' }}>arXiv</em>
              {' '}publish this week?
            </h1>
            <p style={{
              fontFamily: "'Source Serif 4', serif",
              fontSize: 15, lineHeight: 1.65,
              color: 'var(--color-text2)',
              margin: '0 0 32px',
            }}>
              Ask anything about this week's preprints — results, trends, authors, or comparisons.
            </p>
            <SuggestedPrompts hasConversation={false} onSelect={q => { void handleSubmit(q) }} />
          </div>
        ) : (
          <div style={{ padding: '32px 48px', maxWidth: 680, width: '100%' }}>
            {messages.map((msg, i) => (
              <div key={i}>
                <MessageBubble role={msg.role} text={msg.text} status={msg.status} />
                {msg.sources && msg.sources.length > 0 && <SourceList sources={msg.sources} />}
              </div>
            ))}
            {isLoading && (
              <div style={{ display: 'flex', gap: 5, padding: '12px 0', alignItems: 'center' }}>
                {[0, 1, 2].map(i => (
                  <span key={i} style={{
                    width: 7, height: 7, borderRadius: '50%',
                    background: 'var(--color-text3)',
                    display: 'inline-block',
                    animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }} />
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input bar */}
      <div style={{
        padding: '12px 48px 20px',
        borderTop: '1px solid var(--color-border)',
        background: 'var(--color-surface)',
        flexShrink: 0,
      }}>
        <div style={{
          display: 'flex', alignItems: 'flex-end', gap: 10,
          padding: '8px 12px',
          border: '1px solid var(--color-border-strong)',
          borderRadius: 12,
          background: 'var(--color-surface)',
          maxWidth: 580,
        }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about a paper, topic, or trend…"
            disabled={isLoading}
            rows={1}
            style={{
              flex: 1, border: 0, background: 'transparent', outline: 'none',
              resize: 'none', overflow: 'hidden',
              fontFamily: "'Source Serif 4', serif",
              fontSize: 14, color: 'var(--color-text)', lineHeight: 1.5,
            }}
          />
          <button
            onClick={() => void handleSubmit()}
            disabled={isLoading || !input.trim()}
            aria-label="send"
            style={{
              width: 28, height: 28, borderRadius: 6, border: 0, flexShrink: 0,
              background: input.trim() && !isLoading ? 'var(--color-text)' : 'var(--color-border)',
              color: 'var(--color-surface)',
              cursor: input.trim() && !isLoading ? 'pointer' : 'default',
              display: 'grid', placeItems: 'center',
              transition: 'background 0.15s',
            }}
          >
            {isLoading ? (
              <span style={{
                width: 12, height: 12, borderRadius: '50%',
                border: '1.5px solid rgba(255,255,255,0.3)',
                borderTopColor: 'white', display: 'block',
                animation: 'spin 0.6s linear infinite',
              }} />
            ) : (
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 8 14 2 11 14 8 9 2 8Z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
