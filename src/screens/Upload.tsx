import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Ic } from '../components/Icons'
import { fromApi, SAMPLE_ANALYSIS, type Analysis, type AnalysisApiResponse } from '../AnalysisContext'
import { CONTRACT as SAMPLE_CONTRACT } from '../data'

type Stage = 'idle' | 'dragging' | 'processing' | 'error'

interface Step {
  t: string
  ic: ReactNode
}

const STEPS: Step[] = [
  { t: 'Extracting text from document', ic: <Ic.file s={16} /> },
  { t: 'Identifying clauses & structure', ic: <Ic.eye s={16} /> },
  { t: "Scoring risk from a freelancer's view", ic: <Ic.alert s={16} /> },
  { t: 'Finding missing protections', ic: <Ic.shield s={16} /> },
  { t: 'Drafting negotiation language', ic: <Ic.scale s={16} /> },
]

export function Upload({
  onBack,
  onDone,
}: {
  onBack: () => void
  onDone: (analysis: Analysis, source: 'upload' | 'sample') => void
}) {
  const [stage, setStage] = useState<Stage>('idle')
  const [step, setStep] = useState(0)
  const [fileName, setFileName] = useState(SAMPLE_CONTRACT.fileName)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  // Animate the step progress while the request is in flight, but don't auto-finish.
  useEffect(() => {
    if (stage !== 'processing') return
    if (step >= STEPS.length - 1) return // hold on the last step until the fetch completes
    const t = setTimeout(() => setStep((s) => s + 1), step === 0 ? 700 : 1400)
    return () => clearTimeout(t)
  }, [stage, step])

  const runAnalysis = async (file: File | null) => {
    setErrorMsg(null)
    setStep(0)
    setStage('processing')

    try {
      if (!file) {
        // "Try a sample" path — short pause for the animation, then deliver sample data
        setFileName(SAMPLE_CONTRACT.fileName)
        await new Promise((r) => setTimeout(r, 2400))
        onDone(SAMPLE_ANALYSIS, 'sample')
        return
      }

      setFileName(file.name)
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/analyze', { method: 'POST', body: formData })
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: res.statusText }))
        throw new Error(body.error || `Server returned ${res.status}`)
      }
      const payload: AnalysisApiResponse = await res.json()
      onDone(fromApi(payload), 'upload')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong'
      console.error('analyze failed', err)
      setErrorMsg(msg)
      setStage('error')
    }
  }

  const onFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) runAnalysis(f)
  }

  return (
    <div className="upwrap">
      <header className="lnav lnav-solid">
        <div className="brand" onClick={onBack} style={{ cursor: 'pointer' }}>
          <span className="brand-mark">
            <Ic.logo s={24} />
          </span>
          <span className="brand-name">Redline</span>
        </div>
        <button className="link-muted" onClick={onBack}>
          ← Back
        </button>
      </header>

      <div className="upstage">
        {stage === 'idle' || stage === 'dragging' ? (
          <div className="upcard-wrap">
            <div className="eyebrow center">
              <span className="eyebrow-dot" />
              Step 1 of 1
            </div>
            <h1 className="up-title">Upload your contract</h1>
            <p className="up-sub">
              We'll read it clause by clause and have your report ready in about 30 seconds.
            </p>

            <div
              className={'dropzone' + (stage === 'dragging' ? ' drag' : '')}
              onDragOver={(e) => {
                e.preventDefault()
                setStage('dragging')
              }}
              onDragLeave={() => setStage('idle')}
              onDrop={(e) => {
                e.preventDefault()
                const f = e.dataTransfer.files?.[0]
                if (f) runAnalysis(f)
                else setStage('idle')
              }}
              onClick={() => fileRef.current?.click()}
            >
              <input
                ref={fileRef}
                type="file"
                hidden
                accept=".pdf,.doc,.docx,.txt"
                onChange={onFilePicked}
              />
              <span className="dz-ic">
                <Ic.upload s={30} />
              </span>
              <div className="dz-title">
                Drag &amp; drop, or <span className="dz-link">browse files</span>
              </div>
              <div className="dz-sub">PDF, DOC, DOCX or TXT · up to 30 pages</div>
              <div className="dz-formats">
                <span>
                  <Ic.file s={14} /> PDF
                </span>
                <span>
                  <Ic.file s={14} /> DOCX
                </span>
                <span>
                  <Ic.file s={14} /> DOC
                </span>
                <span>
                  <Ic.file s={14} /> TXT
                </span>
              </div>
            </div>

            <button className="sample-row" onClick={() => runAnalysis(null)}>
              <span className="sample-ic">
                <Ic.bolt s={16} />
              </span>
              <div className="sample-txt">
                <div className="sample-t">No contract handy? Try a sample</div>
                <div className="sample-d">
                  {SAMPLE_CONTRACT.fileName} · {SAMPLE_CONTRACT.pages} pages
                </div>
              </div>
              <Ic.arrow s={18} />
            </button>

            <div className="up-trust">
              <Ic.lock s={14} /> Encrypted in transit &amp; at rest · never used to train AI
            </div>
          </div>
        ) : stage === 'error' ? (
          <div className="upcard-wrap">
            <div className="eyebrow center" style={{ background: 'rgba(255,92,95,.12)', color: '#FF5C5F' }}>
              <span className="eyebrow-dot" style={{ background: '#FF5C5F' }} />
              Analysis failed
            </div>
            <h1 className="up-title">We couldn't analyze that contract</h1>
            <p className="up-sub">{errorMsg}</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 8 }}>
              <button className="btn btn-primary btn-md" onClick={() => setStage('idle')}>
                Try again
              </button>
              <button className="btn btn-ghost btn-md" onClick={() => runAnalysis(null)}>
                Use sample data
              </button>
            </div>
          </div>
        ) : (
          <div className="proc">
            <div className="proc-doc">
              <div className="proc-doc-glow" />
              <Ic.file s={40} />
              <div className="proc-scan" />
            </div>
            <div className="proc-file">{fileName}</div>
            <div className="proc-head">Analyzing your contract…</div>
            <div className="proc-steps">
              {STEPS.map((s, i) => {
                const state = i < step ? 'done' : i === step ? 'active' : 'todo'
                return (
                  <div className={'proc-step ' + state} key={i}>
                    <span className="proc-step-ic">
                      {state === 'done' ? (
                        <Ic.check s={15} />
                      ) : state === 'active' ? (
                        <span className="proc-spin" />
                      ) : (
                        s.ic
                      )}
                    </span>
                    <span className="proc-step-t">{s.t}</span>
                  </div>
                )
              })}
            </div>
            <div className="proc-bar">
              <div className="proc-bar-fill" style={{ width: ((step + 1) / STEPS.length) * 100 + '%' }} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
