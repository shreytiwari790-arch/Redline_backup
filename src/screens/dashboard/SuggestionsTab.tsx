import { useState } from 'react'
import { Ic, RISK } from '../../components/Icons'
import { CopyBtn } from '../../components/Ui'
import { useAnalysis } from '../../AnalysisContext'
import type { Suggestion } from '../../data'

type Kind = 'must' | 'good'

function Card({
  s,
  kind,
  added,
  toggle,
  fixesClause,
}: {
  s: Suggestion
  kind: Kind
  added: boolean
  toggle: (id: string) => void
  fixesClause: ReturnType<typeof useAnalysis>['clauses'][number] | null
}) {
  return (
    <div className={'sugg-card' + (added ? ' added' : '')}>
      <div className="sugg-top">
        <span className={'sugg-kind ' + kind}>
          {kind === 'must' ? <Ic.shield s={13} /> : <Ic.spark s={13} />}
          {kind === 'must' ? 'Must have' : 'Good to have'}
        </span>
        {fixesClause && (
          <span
            className="sugg-fixes"
            style={{ color: RISK[fixesClause.risk].c, background: RISK[fixesClause.risk].soft }}
          >
            Fixes §{fixesClause.n}
          </span>
        )}
      </div>
      <h3 className="sugg-title">{s.title}</h3>
      <p className="sugg-rationale">{s.rationale}</p>
      <div className="sugg-lang">
        <div className="sugg-lang-head">
          <span className="sugg-lang-label">
            <Ic.file s={13} /> Suggested language
          </span>
          <CopyBtn text={s.language} />
        </div>
        <p className="sugg-lang-text">{s.language}</p>
      </div>
      <button className={'add-btn' + (added ? ' on' : '')} onClick={() => toggle(s.id)}>
        {added ? (
          <>
            <Ic.check s={16} /> Added to redline
          </>
        ) : (
          <>
            <Ic.plus s={16} /> Add to my redline
          </>
        )}
      </button>
    </div>
  )
}

export function SuggestionsTab() {
  const { clauses, suggestions } = useAnalysis()
  const [added, setAdded] = useState<Record<string, boolean>>({})
  const toggle = (id: string) => setAdded((a) => ({ ...a, [id]: !a[id] }))
  const addedCount = Object.values(added).filter(Boolean).length

  const findFixed = (s: Suggestion) => (s.fixes ? clauses.find((c) => c.id === s.fixes) ?? null : null)

  return (
    <div className="pane sugg-pane">
      <div className="sugg-intro">
        <div>
          <h2 className="pane-h">Protections your contract is missing</h2>
          <p className="pane-sub">
            These clauses aren't in the agreement — but they should be. <b>Must-haves</b> close
            serious gaps; <b>good-to-haves</b> tilt the deal further your way.
          </p>
        </div>
        <div className="sugg-counter">
          <div className="sugg-counter-num">{addedCount}</div>
          <div className="sugg-counter-lbl">
            in your
            <br />
            redline
          </div>
        </div>
      </div>

      <div className="sugg-cols">
        <section className="sugg-col">
          <div className="sugg-col-head must">
            <span className="sugg-col-ic">
              <Ic.shield s={18} />
            </span>
            <div>
              <h3>Must have</h3>
              <span>Don't sign without these</span>
            </div>
            <span className="sugg-col-count">{suggestions.mustHave.length}</span>
          </div>
          <div className="sugg-grid">
            {suggestions.mustHave.map((s) => (
              <Card key={s.id} s={s} kind="must" added={!!added[s.id]} toggle={toggle} fixesClause={findFixed(s)} />
            ))}
          </div>
        </section>

        <section className="sugg-col">
          <div className="sugg-col-head good">
            <span className="sugg-col-ic">
              <Ic.spark s={18} />
            </span>
            <div>
              <h3>Good to have</h3>
              <span>Worth asking for</span>
            </div>
            <span className="sugg-col-count">{suggestions.goodToHave.length}</span>
          </div>
          <div className="sugg-grid">
            {suggestions.goodToHave.map((s) => (
              <Card key={s.id} s={s} kind="good" added={!!added[s.id]} toggle={toggle} fixesClause={findFixed(s)} />
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
