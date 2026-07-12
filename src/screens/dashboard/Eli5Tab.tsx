import { useState } from 'react'
import { Ic, RISK } from '../../components/Icons'
import { useAnalysis } from '../../AnalysisContext'

export function Eli5Tab({ onOpenDoc }: { onOpenDoc: (id: string) => void }) {
  const { contract, clauses } = useAnalysis()
  const [open, setOpen] = useState<string | null>(clauses[0]?.id ?? null)

  const feeTerm = contract.keyTerms.find((k) => /fee|price|amount/i.test(k.label))
  const supportTerm = contract.keyTerms.find((k) => /engagement|term|duration/i.test(k.label))

  return (
    <div className="pane eli5-pane">
      <div className="eli5-hero">
        <span className="eli5-hero-ic">
          <Ic.chat s={26} />
        </span>
        <div>
          <h2 className="pane-h">The whole thing, in plain words</h2>
          <p className="pane-sub">
            No legalese. Here's what this contract actually means, explained like you've never read
            a contract before.
          </p>
        </div>
      </div>

      <div className="eli5-big">
        <span className="eli5-tag">
          <Ic.chat s={13} /> The contract in one breath
        </span>
        <p>
          <b>{contract.parties.client.name}</b> wants you to do{' '}
          {supportTerm ? supportTerm.value.toLowerCase() : 'work for them'}
          {feeTerm ? <> for {feeTerm.value.toLowerCase()}</> : null}. The deal sets out what you'll
          build, how you'll get paid, and who owns what. Read clause by clause below to see exactly
          where this contract treats you fairly — and where it doesn't.
        </p>
      </div>

      <div className="eli5-list">
        {clauses.map((c) => {
          const isOpen = open === c.id
          return (
            <div className={'eli5-item' + (isOpen ? ' open' : '')} key={c.id}>
              <button className="eli5-item-head" onClick={() => setOpen(isOpen ? null : c.id)}>
                <span className="eli5-item-dot" style={{ background: RISK[c.risk].c }} />
                <span className="eli5-item-title">{c.title}</span>
                <span
                  className="eli5-item-ref eli5-item-ref-btn"
                  role="button"
                  tabIndex={0}
                  title="Open this clause in the contract"
                  onClick={(e) => {
                    e.stopPropagation()
                    onOpenDoc(c.id)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.stopPropagation()
                      onOpenDoc(c.id)
                    }
                  }}
                >
                  §{c.n}
                </span>
                <span className={'eli5-chev' + (isOpen ? ' up' : '')}>
                  <Ic.arrow s={16} />
                </span>
              </button>
              {isOpen && (
                <div className="eli5-item-body">
                  <p>{c.eli5}</p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
