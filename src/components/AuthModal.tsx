import { useEffect, useState } from 'react'
import { Ic } from './Icons'
import { useAuth } from '../auth/AuthContext'

export function AuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setStatus('idle')
      setError(null)
    }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const submit = async () => {
    if (!email.trim() || status === 'sending') return
    setStatus('sending')
    setError(null)
    const { error } = await signIn(email)
    if (error) {
      setError(error)
      setStatus('error')
    } else {
      setStatus('sent')
    }
  }

  return (
    <div className={'auth-overlay' + (open ? ' open' : '')} onClick={onClose} aria-hidden={!open}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Sign in">
        <button className="doc-close auth-x" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <div className="auth-brand">
          <span className="brand-mark">
            <Ic.logo s={26} />
          </span>
          <span className="brand-name">Redline</span>
        </div>

        {status === 'sent' ? (
          <>
            <div className="auth-sent-ic">
              <Ic.check s={26} />
            </div>
            <h2 className="auth-title">Check your email</h2>
            <p className="auth-sub">
              We sent a sign-in link to <b>{email}</b>. Click it to access your saved contracts — you
              can close this tab.
            </p>
            <button className="btn btn-ghost btn-md auth-resend" onClick={() => setStatus('idle')}>
              Use a different email
            </button>
          </>
        ) : (
          <>
            <h2 className="auth-title">Sign in to save your contracts</h2>
            <p className="auth-sub">
              Enter your email and we'll send you a one-tap sign-in link — no password to remember.
            </p>
            <input
              type="email"
              className="auth-input"
              placeholder="you@example.com"
              value={email}
              autoFocus
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submit()
              }}
            />
            {error && <div className="auth-error">{error}</div>}
            <button
              className="btn btn-primary btn-lg auth-submit"
              onClick={submit}
              disabled={status === 'sending' || !email.trim()}
            >
              {status === 'sending' ? 'Sending…' : 'Email me a sign-in link'}
            </button>
            <p className="auth-fine">
              We only use your email to save and sync your contracts. No spam.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
