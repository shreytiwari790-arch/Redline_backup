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

function AppInner() {
  const { user, configured } = useAuth()
  const [screen, setScreen] = useState<Screen>(() => {
    try {
      const s = localStorage.getItem('redline.screen') as Screen | null
      // Never restore straight into the library (it needs an auth check).
      return s && s !== 'library' ? s : 'landing'
    } catch {
      return 'landing'
    }
  })
  const [analysis, setAnalysis] = useState<Analysis>(SAMPLE_ANALYSIS)
  const [authOpen, setAuthOpen] = useState(false)
  const [justSaved, setJustSaved] = useState(false)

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

  // Account button (nav): go to library if signed in, else prompt sign-in.
  const openAccount = () => {
    if (user) setScreen('library')
    else setAuthOpen(true)
  }

  const onAnalysisDone = (result: Analysis, source: 'upload' | 'sample') => {
    setAnalysis(result)
    setScreen('dashboard')
    // Auto-save real uploads for signed-in users.
    if (source === 'upload' && user && configured) {
      saveContract(user.id, result).then((id) => {
        if (id) {
          setJustSaved(true)
          setTimeout(() => setJustSaved(false), 3200)
        }
      })
    }
  }

  const openContract = async (id: string) => {
    const a = await getContractAnalysis(id)
    if (a) {
      setAnalysis(a)
      setScreen('dashboard')
    }
  }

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
          justSaved={justSaved}
        />
      )}
      {screen === 'library' &&
        (user ? (
          <Library onOpen={openContract} onNewContract={() => setScreen('upload')} />
        ) : (
          // Guard: never render the library signed-out.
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
