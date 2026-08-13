import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../lib/firebase'

interface AuthResult {
  error: string | null
}

interface AuthContextValue {
  user: User | null
  loading: boolean
  configured: boolean
  signInWithGoogle: () => Promise<AuthResult>
  signInWithEmail: (email: string, password: string) => Promise<AuthResult>
  signUpWithEmail: (email: string, password: string) => Promise<AuthResult>
  signOut: () => Promise<void>
}

const notConfigured: AuthResult = { error: 'Storage is not configured.' }

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  configured: isFirebaseConfigured,
  signInWithGoogle: async () => notConfigured,
  signInWithEmail: async () => notConfigured,
  signUpWithEmail: async () => notConfigured,
  signOut: async () => {},
})

// Translate Firebase auth error codes into short, human-readable strings.
function friendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err)
  const m = msg.match(/\(auth\/([\w-]+)\)/)
  if (!m) return msg
  const code = m[1]
  const map: Record<string, string> = {
    'invalid-credential': 'Wrong email or password.',
    'invalid-email': "That email doesn't look right.",
    'user-not-found': 'No account with that email — try creating one.',
    'wrong-password': 'Wrong password.',
    'email-already-in-use': 'An account with that email already exists — try signing in.',
    'weak-password': 'Password must be at least 6 characters.',
    'popup-closed-by-user': 'Sign-in was cancelled.',
    'popup-blocked': 'Your browser blocked the sign-in popup. Allow popups and try again.',
    'network-request-failed': 'Network error — check your connection.',
    'too-many-requests': 'Too many attempts — try again in a few minutes.',
  }
  return map[code] ?? `Sign-in failed (${code}).`
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!auth) {
      setLoading(false)
      return
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
    return unsub
  }, [])

  const signInWithGoogle = async (): Promise<AuthResult> => {
    if (!auth) return notConfigured
    try {
      await signInWithPopup(auth, new GoogleAuthProvider())
      return { error: null }
    } catch (err) {
      return { error: friendlyError(err) }
    }
  }

  const signInWithEmail = async (email: string, password: string): Promise<AuthResult> => {
    if (!auth) return notConfigured
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
      return { error: null }
    } catch (err) {
      return { error: friendlyError(err) }
    }
  }

  const signUpWithEmail = async (email: string, password: string): Promise<AuthResult> => {
    if (!auth) return notConfigured
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password)
      return { error: null }
    } catch (err) {
      return { error: friendlyError(err) }
    }
  }

  const signOut = async () => {
    if (auth) await fbSignOut(auth)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        configured: isFirebaseConfigured,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
