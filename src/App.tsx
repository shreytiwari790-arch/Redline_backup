import { useEffect, useState } from 'react'
import { Landing } from './screens/Landing'
import { Upload } from './screens/Upload'
import { Dashboard } from './screens/Dashboard'
import { Library } from './screens/Library'
import { AuthModal } from './components/AuthModal'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { getContractAnalysis, saveContract } from './lib/contracts'
import { AnalysisProvider, SAMPLE_ANALYSIS, type Analysis } from './AnalysisContext'

type Screen = 'landing' | 'upload' | 'dashboard' | 'library'

/** Explicit state of the current dashboard's Firestore save. */
export type SaveState =
  | { status: 'unsaved-signed-out' }
  | { status: 'unsaved-sample' }
  | { status: 'saving' }
  | { status: 'saved'; id: string }
  | { status: 'error'; message: string }

function AppInner() {
  const { user, configured } = useAuth()
  const [screen, setScreen] = useState<Screen>(() => {
    try {
      const s = localStorage.getItem('redline.screen') as Screen | null
      return s && s !== 'library' ? s : 'landing'
    } catch {
      return 'landing'
    }
  })
  const [analysis, setAnalysis] = useState<Analysis>(SAMPLE_ANALYSIS)
  const [authOpen, setAuthOpen] = useState(false)
  const [saveState, setSaveState] = useState<SaveState>({ status: 'unsaved-sample' })

  useEffect(() => {
    try {
      localStorage.setItem('redline.screen', screen)
    } catch {
      /* ignore */
    }
  }, [screen])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  // When the user signs in AFTER an upload, auto-save the analysis they were
  // just looking at (if we haven't already).
  useEffect(() => {
    if (user && configured && saveState.status === 'unsaved-signed-out') {
      console.log('[Redline] user signed in with an unsaved analysis — auto-saving now')
      void runSave()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, configured])

  const openAccount = () => {
    if (user) setScreen('library')
    else setAuthOpen(true)
  }

  const runSave = async () => {
    if (!user || !configured) {
      setSaveState({ status: 'unsaved-signed-out' })
      return
    }
    setSaveState({ status: 'saving' })
    console.log('[Redline] saving contract to Firestore…')
    try {
      const id = await saveContract(user.uid, analysis)
      if (id) {
        console.log('[Redline] saved as document', id)
        setSaveState({ status: 'saved', id })
      } else {
        console.error('[Redline] saveContract returned null — check Firestore rules')
        setSaveState({
          status: 'error',
          message: 'Save failed. Check Firestore rules in the Firebase console (userId must match auth.uid).',
        })
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      console.error('[Redline] save error:', err)
      setSaveState({ status: 'error', message: msg })
    }
  }

  const onAnalysisDone = (result: Analysis, source: 'upload' | 'sample') => {
    setAnalysis(result)
    setScreen('dashboard')
    if (source === 'sample') {
      setSaveState({ status: 'unsaved-sample' })
      return
    }
    if (!configured) {
      setSaveState({ status: 'unsaved-sample' })
      return
    }
    if (!user) {
      setSaveState({ status: 'unsaved-signed-out' })
      return
    }
    // Signed in + configured — save immediately. Use fresh state below so the
    // effect above doesn't also fire.
    setSaveState({ status: 'saving' })
    console.log('[Redline] auto-saving after analysis…')
    saveContract(user.uid, result)
      .then((id) => {
        if (id) {
          console.log('[Redline] auto-saved as document', id)
          setSaveState({ status: 'saved', id })
        } else {
          console.error('[Redline] auto-save returned null')
          setSaveState({
            status: 'error',
            message: 'Save failed. Check Firestore rules in the Firebase console.',
          })
        }
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : String(err)
        console.error('[Redline] auto-save error:', err)
        setSaveState({ status: 'error', message: msg })
      })
  }

  const openContract = async (id: string) => {
    const a = await getContractAnalysis(id)
    if (a) {
      setAnalysis(a)
      setSaveState({ status: 'saved', id })
      setScreen('dashboard')
    }
  }

  const promptSignIn = () => setAuthOpen(true)

  return (
    <AnalysisProvider value={analysis}>
      {screen === 'landing' && (
        <Landing onStart={() => setScreen('upload')} onAccount={openAccount} authed={!!user} configured={configured} />
      )}
      {screen === 'upload' && <Upload onBack={() => setScreen('landing')} onDone={onAnalysisDone} />}
      {screen === 'dashboard' && (
        <Dashboard
          onExit={() => setScreen('upload')}
          onOpenLibrary={openAccount}
          configured={configured}
          saveState={saveState}
          onSave={runSave}
          onSignIn={promptSignIn}
        />
      )}
      {screen === 'library' &&
        (user ? (
          <Library onOpen={openContract} onNewContract={() => setScreen('upload')} />
        ) : (
          <Landing onStart={() => setScreen('upload')} onAccount={openAccount} authed={false} configured={configured} />
        ))}

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </AnalysisProvider>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  )
}
