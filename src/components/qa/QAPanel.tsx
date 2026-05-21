import { useState, useRef, useEffect } from 'react'
import { Send } from 'lucide-react'
import { useQA } from '../../hooks/useQA'
import SuggestedPrompts from './SuggestedPrompts'
import MessageBubble from './MessageBubble'
import SourceList from './SourceList'
import type { QASource } from '../../types/api'

interface Message {
  role: 'user' | 'agent'
  text: string
  status?: 'ok' | 'rejected' | 'empty'
  sources?: QASource[]
}

export default function QAPanel() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const { ask, isLoading } = useQA()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (bottomRef.current && typeof bottomRef.current.scrollIntoView === 'function') {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  async function handleSubmit() {
    const text = input.trim()
    if (!text || isLoading) return
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', text }])

    const result = await ask(text)
    if (!result) return

    if (result.status === 'ok') {
      setMessages((prev) => [
        ...prev,
        { role: 'agent', text: result.data.answer, status: 'ok', sources: result.data.sources },
      ])
    } else {
      setMessages((prev) => [...prev, { role: 'agent', text: '', status: result.status }])
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void handleSubmit()
    }
  }

  return (
    <div
      className="flex flex-col border-t"
      style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)' }}
    >
      <SuggestedPrompts hasConversation={messages.length > 0} onSelect={setInput} />
      {messages.length > 0 && (
        <div className="flex-1 overflow-auto px-4 py-2 max-h-64">
          {messages.map((msg, i) => (
            <div key={i}>
              <MessageBubble role={msg.role} text={msg.text} status={msg.status} />
              {msg.sources && msg.sources.length > 0 && <SourceList sources={msg.sources} />}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      )}
      <div className="flex items-end gap-2 p-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about a paper, topic, or trend…"
          disabled={isLoading}
          rows={1}
          className="flex-1 resize-none rounded px-3 py-2 text-sm"
          style={{
            fontFamily: "'Inter Tight', sans-serif",
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            color: 'var(--color-text)',
            outline: 'none',
          }}
        />
        <button
          onClick={() => void handleSubmit()}
          disabled={isLoading}
          className="p-2 rounded"
          style={{ background: 'var(--color-bg)', color: 'white' }}
          aria-label="send"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Send size={16} />
          )}
        </button>
      </div>
    </div>
  )
}
