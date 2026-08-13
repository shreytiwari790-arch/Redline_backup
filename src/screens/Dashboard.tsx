import { useState, type ReactNode } from 'react'
import { Ic } from '../components/Icons'
import { Btn, ScoreRing } from '../components/Ui'
import { useAnalysis } from '../AnalysisContext'
import { DocumentViewer, type ViewerTarget } from '../components/DocumentViewer'
import { ChatPanel } from '../components/ChatPanel'
import { SummaryTab } from './dashboard/SummaryTab'
import { RisksTab } from './dashboard/RisksTab'
import { SuggestionsTab } from './dashboard/SuggestionsTab'
import { Eli5Tab } from './dashboard/Eli5Tab'
import { NegotiateTab } from './dashboard/NegotiateTab'
import { MarketTab } from './dashboard/MarketTab'
import type { SaveState } from '../App'

interface TabSpec {
  id: string
  label: string
  ic: ReactNode
  badge?: number
}

export function Dashboard({
  onExit,
  onOpenLibrary,
  configured = false,
  saveState,
  onSave,
  onSignIn,
}: {
  onExit: () => void
  onOpenLibrary?: () => void
  configured?: boolean
  saveState: SaveState
  onSave: () => void
  onSignIn: () => void
}) {
  const { contract, clauses, suggestions, marketStandards } = useAnalysis()
  const [tab, setTab] = useState('risks')
  const [selectedClause, setSelectedClause] = useState(clauses[0]?.id ?? '')

  const [viewerOpen, setViewerOpen] = useState(false)
  const [viewerTarget, setViewerTarget] = useState<ViewerTarget | null>(null)
  const [chatOpen, setChatOpen] = useState(false)

  const high = clauses.filter((c) => c.risk === 'high').length
  const sugg = suggestions.mustHave.length + suggestions.goodToHave.length
  const belowMarket = marketStandards.filter((m) => m.assessment === 'worse').length

  const tabs: TabSpec[] = [
    { id: 'summary', label: 'Summary', ic: <Ic.file s={17} /> },
    { id: 'risks', label: 'Clause Risks', ic: <Ic.alert s={17} />, badge: high },
    { id: 'suggestions', label: 'Suggested Clauses', ic: <Ic.spark s={17} />, badge: sugg },
    { id: 'market', label: 'Market Standard', ic: <Ic.scale s={17} />, badge: belowMarket },
    { id: 'eli5', label: 'Explain Simply', ic: <Ic.chat s={17} /> },
    { id: 'negotiate', label: 'Negotiation', ic: <Ic.scale s={17} /> },
  ]

  const goNegotiate = (clauseId: string) => {
    if (clauseId) setSelectedClause(clauseId)
    setTab('negotiate')
  }

  const openDocFor = (clauseId: string) => {
    const c = clauses.find((x) => x.id === clauseId)
    if (!c) return
    setViewerTarget({ ref: c.n, title: c.title, excerpt: c.excerpt })
    setViewerOpen(true)
  }

  // -----------------------------------------------
  // Save state badge / button in the header
  // -----------------------------------------------
  const renderSaveHeaderButton = () => {
    if (!configured) return null
    switch (saveState.status) {
      case 'saving':
        return (
          <span className="saved-pill" style={{ background: 'rgba(93,169,255,.12)', color: '#5DA9FF' }}>
            <span className="proc-spin" style={{ width: 12, height: 12 }} /> Saving…
          </span>
        )
      case 'saved':
        return (
          <span className="saved-pill">
            <Ic.check s={14} /> Saved to library
          </span>
        )
      case 'error':
        return (
          <button
            className="saved-pill"
            title={saveState.message}
            onClick={onSave}
            style={{
              background: 'rgba(255,92,95,.12)',
              color: '#FF5C5F',
              cursor: 'pointer',
              border: 'none',
            }}
          >
            <Ic.alert s={14} /> Save failed — retry
          </button>
        )
      case 'unsaved-signed-out':
        return (
          <button
            className="saved-pill"
            onClick={onSignIn}
            style={{
              background: 'rgba(179,140,255,.15)',
              color: '#B38CFF',
              cursor: 'pointer',
              border: 'none',
            }}
          >
            <Ic.shield s={14} /> Sign in to save
          </button>
        )
      case 'unsaved-sample':
      default:
        return null
    }
  }

  // -----------------------------------------------
  // Full-width banner explaining the save state (only when it's actionable)
  // -----------------------------------------------
  const renderSaveBanner = () => {
    if (!configured) return null
    if (saveState.status === 'unsaved-signed-out') {
      return (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 20px',
            background: 'rgba(179,140,255,.08)',
            borderBottom: '1px solid rgba(179,140,255,.2)',
            color: '#B38CFF',
            fontSize: 13,
          }}
        >
          <Ic.shield s={16} />
          <span style={{ flex: 1 }}>
            <b>Not saved yet.</b> Sign in to keep this analysis in your library — otherwise it's gone when you leave this page.
          </span>
          <button
            onClick={onSignIn}
            style={{
              background: '#B38CFF',
              color: '#0B0B15',
              border: 'none',
              padding: '6px 14px',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            Sign in &amp; save
          </button>
        </div>
      )
    }
    if (saveState.status === 'error') {
      return (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 20px',
            background: 'rgba(255,92,95,.08)',
            borderBottom: '1px solid rgba(255,92,95,.2)',
            color: '#FF5C5F',
            fontSize: 13,
          }}
        >
          <Ic.alert s={16} />
          <span style={{ flex: 1 }}>
            <b>Couldn't save to library:</b> {saveState.message}
          </span>
          <button
            onClick={onSave}
            style={{
              background: '#FF5C5F',
              color: '#fff',
              border: 'none',
              padding: '6px 14px',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            Retry
          </button>
        </div>
      )
    }
    return null
  }

  return (
    <div className="dash">
      <header className="appbar">
        <div className="brand" onClick={onExit} style={{ cursor: 'pointer' }}>
          <span className="brand-mark">
            <Ic.logo s={24} />
          </span>
          <span className="brand-name">Redline</span>
        </div>
        <div className="appbar-file">
          <Ic.file s={16} />
          <span className="appbar-file-name">{contract.fileName}</span>
          <span className="appbar-file-meta">{contract.pages} pages · analyzed just now</span>
        </div>
        <div className="appbar-actions">
          {renderSaveHeaderButton()}
          <button className="icon-btn" onClick={() => setViewerOpen(true)}>
            <Ic.file s={17} /> View contract
          </button>
          <button className="icon-btn" onClick={() => setChatOpen(true)}>
            <Ic.chat s={17} /> Ask a question
          </button>
          {configured && (
            <button className="icon-btn" onClick={onOpenLibrary}>
              <Ic.shield s={17} /> My Contracts
            </button>
          )}
          <Btn size="sm" variant="ghost" icon={<Ic.upload s={16} />} onClick={onExit}>
            New contract
          </Btn>
          <button className="avatar">JD</button>
        </div>
      </header>

      {renderSaveBanner()}

      <div className="vband">
        <div className="vband-left">
          <ScoreRing score={contract.riskScore} size={120} stroke={10} />
          <div className="vband-verdict">
            <span
              className="vband-chip"
              style={{
                background: 'rgba(255,178,36,.1)',
                color: '#FFB224',
                borderColor: 'rgba(255,178,36,.3)',
              }}
            >
              <Ic.alert s={14} /> {contract.verdict}
            </span>
            <h1>{contract.title}</h1>
            <div className="vband-parties">
              <span>
                <b>{contract.parties.client.name}</b> · Client
              </span>
              <span className="vs">vs</span>
              <span>
                <b>You</b> · Independent Consultant / Contractor
              </span>
            </div>
          </div>
        </div>
        <div className="vband-stats">
          <div className="vstat">
            <div className="vstat-num" style={{ color: '#FF5C5F' }}>
              {high}
            </div>
            <div className="vstat-lbl">
              High-risk
              <br />
              clauses
            </div>
          </div>
          <div className="vstat-div" />
          <div className="vstat">
            <div className="vstat-num">{clauses.length}</div>
            <div className="vstat-lbl">
              Clauses
              <br />
              reviewed
            </div>
          </div>
          <div className="vstat-div" />
          <div className="vstat">
            <div className="vstat-num" style={{ color: '#3DD68C' }}>
              {sugg}
            </div>
            <div className="vstat-lbl">
              Protections
              <br />
              to add
            </div>
          </div>
        </div>
      </div>

      <div className="tabbar">
        <div className="tabbar-inner">
          {tabs.map((t) => (
            <button
              key={t.id}
              className={'tab' + (tab === t.id ? ' active' : '')}
              onClick={() => setTab(t.id)}
            >
              <span className="tab-ic">{t.ic}</span>
              {t.label}
              {t.badge ? <span className="tab-badge">{t.badge}</span> : null}
            </button>
          ))}
        </div>
        <button className="export-btn">
          <Ic.file s={15} /> Export report
        </button>
      </div>

      <div className="tabpane">
        {tab === 'summary' && (
          <SummaryTab
            onJump={setTab}
            onPickClause={(id) => {
              setSelectedClause(id)
              setTab('risks')
            }}
            onOpenDoc={openDocFor}
          />
        )}
        {tab === 'risks' && (
          <RisksTab
            selected={selectedClause}
            setSelected={setSelectedClause}
            onNegotiate={goNegotiate}
          />
        )}
        {tab === 'suggestions' && <SuggestionsTab />}
        {tab === 'market' && <MarketTab onOpenClause={openDocFor} />}
        {tab === 'eli5' && <Eli5Tab onOpenDoc={openDocFor} />}
        {tab === 'negotiate' && (
          <NegotiateTab selected={selectedClause} setSelected={setSelectedClause} />
        )}
      </div>

      <DocumentViewer
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        fileName={contract.fileName}
        fullText={contract.fullText}
        target={viewerTarget}
      />
      <ChatPanel
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        contractText={contract.fullText}
        contractTitle={contract.title}
      />
    </div>
  )
}
