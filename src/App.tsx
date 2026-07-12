import { useEffect, useState } from 'react'
import { Landing } from './screens/Landing'
import { Upload } from './screens/Upload'
import { Dashboard } from './screens/Dashboard'
import { AnalysisProvider, SAMPLE_ANALYSIS, type Analysis } from './AnalysisContext'

type Screen = 'landing' | 'upload' | 'dashboard'

export default function App() {
  const [screen, setScreen] = useState<Screen>(() => {
    try {
      return (localStorage.getItem('redline.screen') as Screen) || 'landing'
    } catch {
      return 'landing'
    }
  })
  const [analysis, setAnalysis] = useState<Analysis>(SAMPLE_ANALYSIS)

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

  return (
    <AnalysisProvider value={analysis}>
      {screen === 'landing' && <Landing onStart={() => setScreen('upload')} />}
      {screen === 'upload' && (
        <Upload
          onBack={() => setScreen('landing')}
          onDone={(a) => {
            setAnalysis(a)
            setScreen('dashboard')
          }}
        />
      )}
      {screen === 'dashboard' && <Dashboard onExit={() => setScreen('upload')} />}
    </AnalysisProvider>
  )
}
