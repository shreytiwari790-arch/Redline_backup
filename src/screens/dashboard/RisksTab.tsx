import { useEffect, useState } from 'react'
import { Ic, RISK, type RiskKey } from '../../components/Icons'
import { Btn, RiskBadge, RiskMeter } from '../../components/Ui'
import { useAnalysis } from '../../AnalysisContext'
import { ContractDoc } from '../../components/DocumentViewer'

type Filter = 'all' | RiskKey

export function RisksTab({
  selected,
  setSelected,
  onNegotiate,
}: {
  selected: string
  setSelected: (id: string) => void
  onNegotiate: (id: string) => void
}) {
  const { clauses, contract } = useAnalysis()
  const [filter, setFilter] = useState<Filter>('all')
  const [sort, setSort] = useState<'significance' | 'risk'>('significance')
  const [eli5, setEli5] = useState(false)
  // The docked draft view opens with the tab and re-opens on any clause click.
  const [docOpen, setDocOpen] = useState(true)

  const order: Record<RiskKey, number> = { high: 0, medium: 1, low: 2 }
  let list = clauses.filter((c) => filter === 'all' || c.risk === filter)
  list = [...list].sort((a, b) =>
    sort === 'significance'
      ? b.significance - a.significance
      : a.risk === b.risk
        ? b.score - a.score
        : order[a.risk] - order[b.risk],
  )

  const clause = clauses.find((c) => c.id === selected) || list[0] || clauses[0]

  const counts = {
    all: clauses.length,
    high: clauses.filter((c) => c.risk === 'high').length,
    medium: clauses.filter((c) => c.risk === 'medium').length,
    low: clauses.filter((c) => c.risk === 'low').length,
  }

  useEffect(() => {
    setEli5(false)
  }, [selected])

  const segments: [Filter, string][] = [
    ['all', 'All'],
    ['high', 'High'],
    ['medium', 'Med'],
    ['low', 'Low'],
  ]

  if (!clause) return null

  const pickClause = (id: string) => {
    setSelected(id)
    setDocOpen(true)
  }

  return (
    <div className={'pane risks-pane' + (docOpen ? ' with-doc' : '')}>
      {/* LEFT: clause list (synopsis) */}
      <div className="risks-list-col">
        <div className="risks-toolbar">
          <div className="seg">
            {segments.map(([id, lbl]) => (
              <button key={id} className={'seg-btn' + (filter === id ? ' on' : '')} onClick={() => setFilter(id)}>
                {id !== 'all' && <span className="seg-dot" style={{ background: RISK[id].c }} />}
                {lbl} <span className="seg-count">{counts[id]}</span>
              </button>
            ))}
          </div>
          <div className="sort-row">
            <span className="sort-label">Sort by</span>
            <button
              className={'sort-pill' + (sort === 'significance' ? ' on' : '')}
              onClick={() => setSort('significance')}
            >
              Freelancer impact
            </button>
            <button className={'sort-pill' + (sort === 'risk' ? ' on' : '')} onClick={() => setSort('risk')}>
              Risk level
            </button>
          </div>
        </div>

        <div className="clause-list">
          {list.map((c) => (
            <button
              key={c.id}
              className={'clause-card' + (clause.id === c.id ? ' sel' : '')}
              onClick={() => pickClause(c.id)}
              style={clause.id === c.id ? { borderColor: RISK[c.risk].c } : {}}
            >
              <span className="cc-stripe" style={{ background: RISK[c.risk].c }} />
              <div className="cc-top">
                <span className="cc-ref">§{c.n}</span>
                <RiskBadge level={c.risk} small />
              </div>
              <div className="cc-title">{c.title}</div>
              <div className="cc-lens">
                <Ic.alert s={13} /> {c.freelancerLens}
              </div>
              <div className="cc-meter-row">
                <RiskMeter score={c.score} level={c.risk} height={6} />
                <span className="cc-score" style={{ color: RISK[c.risk].c }}>
                  {c.score}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* MIDDLE: analysis detail */}
      <div className="risks-detail-col" key={clause.id}>
        <div className="detail-head">
          <div className="detail-head-top">
            <div>
              <button
                className="detail-ref detail-ref-btn"
                onClick={() => setDocOpen(true)}
                title="Show this clause in the contract"
              >
                Clause §{clause.n} · {clause.category}
                <Ic.arrow s={13} />
              </button>
              <h2 className="detail-title">{clause.title}</h2>
            </div>
            <div className="detail-head-actions">
              {!docOpen && (
                <button className="show-doc-btn" onClick={() => setDocOpen(true)}>
                  <Ic.file s={14} /> Contract
                </button>
              )}
              <RiskBadge level={clause.risk} />
            </div>
          </div>

          <div className="detail-scores">
            <div className="dscore">
              <div className="dscore-head">
                <span>Risk score</span>
                <span style={{ color: RISK[clause.risk].c, fontWeight: 700 }}>{clause.score}/100</span>
              </div>
              <RiskMeter score={clause.score} level={clause.risk} height={8} />
            </div>
            <div className="dscore">
              <div className="dscore-head">
                <span>Impact on you</span>
                <span style={{ color: '#F4F3EF', fontWeight: 700 }}>{clause.significance}/100</span>
              </div>
              <div className="meter" style={{ height: 8, background: 'rgba(255,255,255,.09)' }}>
                <div className="meter-fill" style={{ width: clause.significance + '%', height: 8, background: '#7C5CFF' }} />
              </div>
            </div>
          </div>
        </div>

        <div className="detail-scroll">
          <section className="detail-block">
            <div className="db-head-row">
              <div className="db-label">
                <Ic.file s={15} /> What the contract says
              </div>
              {!docOpen && (
                <button className="doc-link-btn" onClick={() => setDocOpen(true)}>
                  <Ic.file s={13} /> View in contract
                </button>
              )}
            </div>
            <blockquote className="excerpt">
              <button className="excerpt-ref excerpt-ref-btn" onClick={() => setDocOpen(true)}>
                §{clause.n}
              </button>
              {clause.excerpt}
            </blockquote>
          </section>

          <section className="detail-block">
            <div className="db-head-row">
              <div className="db-label" style={{ color: RISK[clause.risk].c }}>
                <Ic.alert s={15} /> Why this is risky for you
              </div>
              <button className={'eli5-toggle' + (eli5 ? ' on' : '')} onClick={() => setEli5((v) => !v)}>
                <Ic.chat s={14} /> {eli5 ? 'Show legal view' : 'Explain simply'}
              </button>
            </div>
            <div className={'why-text' + (eli5 ? ' eli5' : '')}>
              {eli5 ? (
                <div className="eli5-box">
                  <span className="eli5-tag">
                    <Ic.chat s={13} /> In plain words
                  </span>
                  <p>{clause.eli5}</p>
                </div>
              ) : (
                <p>{clause.why}</p>
              )}
            </div>
          </section>

          <section className="detail-block">
            <div className="db-label">
              <Ic.eye s={15} /> What to watch for
            </div>
            <ul className="watch-list">
              {clause.watch.map((w, i) => (
                <li key={i}>
                  <span className="watch-dot" style={{ background: RISK[clause.risk].c }} />
                  {w}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="detail-foot">
          <div className="detail-foot-lens">
            <span className="dfl-dot" style={{ background: RISK[clause.risk].c }} />
            {clause.freelancerLens}
          </div>
          {clause.risk !== 'low' && (
            <Btn size="md" variant="dark" iconRight={<Ic.arrow s={16} />} onClick={() => onNegotiate(clause.id)}>
              Negotiate this clause
            </Btn>
          )}
        </div>
      </div>

      {/* RIGHT: docked contract draft, synced to the selected clause */}
      {docOpen && (
        <aside className="doc-dock" aria-label="Contract draft">
          <header className="doc-dock-head">
            <span className="doc-dock-file">
              <Ic.file s={14} />
              <span className="doc-dock-name">{contract.fileName}</span>
            </span>
            <span className="doc-dock-ref">§{clause.n}</span>
            <button className="doc-close" onClick={() => setDocOpen(false)} aria-label="Hide contract" title="Hide contract">
              ✕
            </button>
          </header>
          <ContractDoc
            fullText={contract.fullText}
            target={{ ref: clause.n, title: clause.title, excerpt: clause.excerpt }}
          />
        </aside>
      )}
    </div>
  )
}
