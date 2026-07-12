import { useEffect, useState, type CSSProperties } from 'react'
import { Ic, RISK } from '../../components/Icons'
import { CopyBtn } from '../../components/Ui'
import { useAnalysis } from '../../AnalysisContext'

const STANCE_COLORS = ['#E5484D', '#D97706', '#0E7490', '#5B6473']

export function NegotiateTab({
  selected,
  setSelected,
}: {
  selected: string
  setSelected: (id: string) => void
}) {
  const { clauses, negotiation } = useAnalysis()
  const negotiable = clauses.filter((c) => negotiation[c.id])
  const fallback = negotiable[0]?.id ?? ''
  const activeId = negotiation[selected] ? selected : fallback
  const data = activeId ? negotiation[activeId] : null
  const clause = activeId ? clauses.find((c) => c.id === activeId) : null
  const [tierIdx, setTierIdx] = useState(0)

  useEffect(() => {
    setTierIdx(0)
  }, [activeId])

  if (!data || !clause) {
    return (
      <div className="pane nego-pane">
        <div className="card" style={{ padding: 32 }}>
          <h2 className="pane-h">No negotiation playbook available</h2>
          <p className="pane-sub">
            The analyzer didn't produce push-back language for this contract — probably because no
            high- or medium-risk clauses were detected.
          </p>
        </div>
      </div>
    )
  }

  const tier = data.tiers[tierIdx]
  const last = data.tiers.length - 1
  const sc = STANCE_COLORS[tierIdx] || '#5B6473'

  return (
    <div className="pane nego-pane">
      <div className="nego-picker">
        <span className="nego-picker-label">
          <Ic.scale s={15} /> Negotiating
        </span>
        <div className="nego-picker-chips">
          {negotiable.map((c) => (
            <button
              key={c.id}
              className={'nego-chip' + (activeId === c.id ? ' on' : '')}
              onClick={() => setSelected(c.id)}
            >
              <span className="nego-chip-dot" style={{ background: RISK[c.risk].c }} />
              {c.title}
            </button>
          ))}
        </div>
      </div>

      <div className="nego-body">
        <div className="nego-left">
          <div className="card nego-original">
            <div className="card-eyebrow" style={{ color: RISK[clause.risk].c }}>
              <Ic.alert s={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Their language · §{clause.n}
            </div>
            <blockquote className="excerpt sm">{clause.excerpt}</blockquote>
          </div>

          <div className="card nego-slider-card">
            <div className="nego-slider-head">
              <h3>How hard do you want to push?</h3>
              <p>Slide from your strongest opening position down to the bare minimum you should accept.</p>
            </div>

            <div className="nego-slider-wrap">
              <input
                type="range"
                min={0}
                max={last}
                step={1}
                value={tierIdx}
                className="nego-range"
                style={{ ['--pct' as string]: (last === 0 ? 0 : (tierIdx / last) * 100) + '%', ['--sc' as string]: sc } as CSSProperties}
                onChange={(e) => setTierIdx(+e.target.value)}
              />
              <div className="nego-stops">
                {data.tiers.map((t, i) => (
                  <button
                    key={i}
                    className={'nego-stop' + (i === tierIdx ? ' on' : '')}
                    onClick={() => setTierIdx(i)}
                    style={i === tierIdx ? { color: sc } : {}}
                  >
                    <span
                      className="nego-stop-tick"
                      style={i <= tierIdx ? { background: sc, borderColor: sc } : {}}
                    />
                    <span className="nego-stop-lbl">{t.stance}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="nego-axis">
              <span>💪 Strongest ask</span>
              <span>Bare minimum 🛟</span>
            </div>
          </div>
        </div>

        <div className="nego-right" key={tierIdx}>
          <div className="card nego-tier">
            <div className="nego-tier-head" style={{ background: sc }}>
              <div>
                <div className="nego-tier-stance">{tier.stance}</div>
                <div className="nego-tier-label">{tier.label}</div>
              </div>
              <div className="nego-tier-num">
                {tierIdx + 1}
                <span>/{data.tiers.length}</span>
              </div>
            </div>

            <div className="nego-tier-body">
              <div className="nego-meta">
                <span className="nego-meta-chip">
                  <b>Leverage</b> {tier.leverage}
                </span>
                <span className="nego-meta-chip">
                  <b>Likelihood</b> {tier.risk}
                </span>
              </div>

              <p className="nego-summary">{tier.summary}</p>

              <div className="nego-lang">
                <div className="nego-lang-head">
                  <span className="nego-lang-label">
                    <Ic.file s={14} /> Redrafted clause
                  </span>
                  <CopyBtn text={tier.language} label="Copy clause" />
                </div>
                <p className="nego-lang-text">{tier.language}</p>
              </div>

              <div className="nego-script">
                <div className="nego-script-label">
                  <Ic.chat s={14} /> How to say it
                </div>
                <p className="nego-script-text">{tier.script}</p>
                <CopyBtn text={tier.script} label="Copy script" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
