import { useEffect, useRef, useState } from 'react'
import { Ic } from './Icons'

interface Msg {
  role: 'user' | 'assistant'
  content: string
}

const SUGGESTIONS = [
  'What are the three riskiest clauses for me?',
  'Can the client really keep my reusable code?',
  'What should I ask for on payment terms?',
]

export function ChatPanel({
  open,
  onClose,
  contractText,
  contractTitle,
}: {
  open: boolean
  onClose: () => void
  contractText: string
  contractTitle: string
}) {
  const [messages, setMessages] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 80)
  }, [open])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const send = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || loading) return
    setError(null)
    const next: Msg[] = [...messages, { role: 'user', content: trimmed }]
    setMessages(next)
    setInput('')
    setLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractText, contractTitle, messages: next }),
      })
      if (!res.ok) {
        const b = await res.json().catch(() => ({ error: res.statusText }))
        throw new Error(b.error || `Server returned ${res.status}`)
      }
      const data = await res.json()
      setMessages((m) => [...m, { role: 'assistant', content: data.reply || '(no answer)' }])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={'chat-overlay' + (open ? ' open' : '')} onClick={onClose} aria-hidden={!open}>
      <aside className="chat-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Contract chat">
        <header className="chat-head">
          <div className="chat-head-title">
            <span className="chat-head-ic">
              <Ic.chat s={17} />
            </span>
            <div>
              <div className="chat-head-t">Ask about this contract</div>
              <div className="chat-head-s">Answers are grounded in your uploaded document</div>
            </div>
          </div>
          <button className="doc-close" onClick={onClose} aria-label="Close chat">
            ✕
          </button>
        </header>

        <div className="chat-body" ref={scrollRef}>
          {messages.length === 0 && !loading && (
            <div className="chat-empty">
              <div className="chat-empty-ic">
                <Ic.scale s={26} />
              </div>
              <p className="chat-empty-t">Ask anything about the terms, risks, or what to negotiate.</p>
              <div className="chat-suggest">
                {SUGGESTIONS.map((s) => (
                  <button key={s} className="chat-suggest-chip" onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={'chat-msg ' + m.role}>
              <div className="chat-bubble">{m.content}</div>
            </div>
          ))}

          {loading && (
            <div className="chat-msg assistant">
              <div className="chat-bubble chat-typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}

          {error && <div className="chat-error">{error}</div>}
        </div>

        <div className="chat-input-row">
          <textarea
            ref={inputRef}
            className="chat-input"
            placeholder="Ask a question about this contract…"
            value={input}
            rows={1}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send(input)
              }
            }}
          />
          <button className="chat-send" onClick={() => send(input)} disabled={loading || !input.trim()} aria-label="Send">
            <Ic.arrow s={18} />
          </button>
        </div>
        <div className="chat-disclaimer">Redline is AI-assisted and not a substitute for legal advice.</div>
      </aside>
    </div>
  )
}
