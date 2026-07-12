import { Ic } from '../../components/Icons'
import { useAnalysis } from '../../AnalysisContext'
import type { MarketAssessment } from '../../data'

const META: Record<MarketAssessment, { label: string; c: string; bg: string; ring: string }> = {
  better: { label: 'Better than market', c: '#3DD68C', bg: 'rgba(61,214,140,.10)', ring: 'rgba(61,214,140,.30)' },
  inline: { label: 'In line with market', c: '#9AA0AC', bg: 'rgba(154,160,172,.10)', ring: 'rgba(154,160,172,.28)' },
  worse: { label: 'Worse than market', c: '#FF5C5F', bg: 'rgba(255,92,95,.10)', ring: 'rgba(255,92,95,.30)' },
}

export function MarketTab({ onOpenClause }: { onOpenClause: (clauseId: string) => void }) {
  const { marketStandards } = useAnalysis()

  const counts = {
    worse: marketStandards.filter((m) => m.assessment === 'worse').length,
    inline: marketStandards.filter((m) => m.assessment === 'inline').length,
    better: marketStandards.filter((m) => m.assessment === 'better').length,
  }

  if (marketStandards.length === 0) {
    return (
      <div className="pane">
        <div className="card" style={{ padding: 32 }}>
          <h2 className="pane-h">No market benchmarks available</h2>
          <p className="pane-sub">The analyzer didn't return market-standard comparisons for this contract.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="pane market-pane">
      <div className="market-intro">
        <div>
          <h2 className="pane-h">How this contract compares to the market</h2>
          <p className="pane-sub">
            Each material term measured against what's customary for freelancers and independent
            consultants/contractors. Terms that fall short of the market norm are where you have the
            clearest case to push back.
          </p>
        </div>
        <div className="market-tally">
          <div className="market-tally-item" style={{ color: META.worse.c }}>
            <span className="market-tally-num">{counts.worse}</span>
            <span className="market-tally-lbl">below market</span>
          </div>
          <div className="market-tally-item" style={{ color: META.inline.c }}>
            <span className="market-tally-num">{counts.inline}</span>
            <span className="market-tally-lbl">in line</span>
          </div>
          <div className="market-tally-item" style={{ color: META.better.c }}>
            <span className="market-tally-num">{counts.better}</span>
            <span className="market-tally-lbl">above market</span>
          </div>
        </div>
      </div>

      <div className="market-list">
        {marketStandards.map((m, i) => {
          const meta = META[m.assessment]
          return (
            <div className="market-row" key={i} style={{ borderLeftColor: meta.c }}>
              <div className="market-row-head">
                <span className="market-term">{m.term}</span>
                <span
                  className="market-badge"
                  style={{ color: meta.c, background: meta.bg, borderColor: meta.ring }}
                >
                  <span className="dot" style={{ background: meta.c }} />
                  {meta.label}
                </span>
              </div>
              <div className="market-compare">
                <div className="market-col">
                  <div className="market-col-lbl">This contract</div>
                  <div className="market-col-val contract">{m.contractPosition}</div>
                </div>
                <div className="market-vs">
                  <Ic.scale s={16} />
                </div>
                <div className="market-col">
                  <div className="market-col-lbl">Market standard</div>
                  <div className="market-col-val market">{m.marketPosition}</div>
                </div>
              </div>
              <p className="market-note">{m.note}</p>
              {m.clauseId && (
                <button className="market-jump" onClick={() => onOpenClause(m.clauseId!)}>
                  <Ic.file s={13} /> View clause in contract
                  <Ic.arrow s={14} />
                </button>
              )}
            </div>
          )
        })}
      </div>

      <p className="market-fine">
        Market positions are general benchmarks for informational purposes and vary by industry,
        geography, and deal size — not legal advice.
      </p>
    </div>
  )
}
