import { useEffect, useState } from 'react'
import { Ic } from './Icons'
import { useAuth } from '../auth/AuthContext'

type Mode = 'signin' | 'signup'

export function AuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth()
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState<'google' | 'email' | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setError(null)
      setBusy(null)
      setPassword('')
    }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const onGoogle = async () => {
    if (busy) return
    setBusy('google')
    setError(null)
    const { error } = await signInWithGoogle()
    setBusy(null)
    if (error) setError(error)
    else onClose()
  }

  const onEmailSubmit = async () => {
    if (busy || !email.trim() || !password) return
    setBusy('email')
    setError(null)
    const fn = mode === 'signin' ? signInWithEmail : signUpWithEmail
    const { error } = await fn(email, password)
    setBusy(null)
    if (error) setError(error)
    else onClose()
  }

  const swapStyle: React.CSSProperties = {
    background: 'none',
    border: 'none',
    color: '#5DA9FF',
    cursor: 'pointer',
    padding: 0,
    font: 'inherit',
    textDecoration: 'underline',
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

        <h2 className="auth-title">
          {mode === 'signin' ? 'Sign in to save your contracts' : 'Create your account'}
        </h2>
        <p className="auth-sub">
          {mode === 'signin'
            ? 'Continue with Google, or use your email and password.'
            : 'Sign up with Google, or create a password-protected account.'}
        </p>

        <button
          className="btn btn-ghost btn-lg"
          onClick={onGoogle}
          disabled={busy !== null}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            width: '100%',
            marginTop: 8,
          }}
        >
          <GoogleIcon />
          {busy === 'google' ? 'Signing in…' : 'Continue with Google'}
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            margin: '18px 0 14px',
            color: 'rgba(255,255,255,.4)',
            fontSize: 11,
            textTransform: 'uppercase',
            letterSpacing: '.08em',
          }}
        >
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,.1)' }} />
          <span>or</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,.1)' }} />
        </div>

        <input
          type="email"
          className="auth-input"
          placeholder="you@example.com"
          value={email}
          autoFocus
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          className="auth-input"
          placeholder={mode === 'signup' ? 'Create a password (min 6 chars)' : 'Password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onEmailSubmit()
          }}
          style={{ marginTop: 10 }}
        />

        {error && <div className="auth-error">{error}</div>}

        <button
          className="btn btn-primary btn-lg auth-submit"
          onClick={onEmailSubmit}
          disabled={busy !== null || !email.trim() || !password}
        >
          {busy === 'email'
            ? mode === 'signin'
              ? 'Signing in…'
              : 'Creating account…'
            : mode === 'signin'
              ? 'Sign in'
              : 'Create account'}
        </button>

        <p className="auth-fine">
          {mode === 'signin' ? (
            <>
              Don't have an account?{' '}
              <button
                onClick={() => {
                  setMode('signup')
                  setError(null)
                }}
                style={swapStyle}
              >
                Create one
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                onClick={() => {
                  setMode('signin')
                  setError(null)
                }}
                style={swapStyle}
              >
                Sign in
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.62Z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.95-2.18l-2.91-2.26c-.8.54-1.83.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M3.97 10.72a5.41 5.41 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33Z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.46 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z" />
    </svg>
  )
}
