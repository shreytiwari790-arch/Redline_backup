import { Ic, RISK, toneColor } from '../../components/Icons'
import { Btn, RiskMeter } from '../../components/Ui'
import { useAnalysis } from '../../AnalysisContext'

export function SummaryTab({
  onJump,
  onPickClause,
  onOpenDoc,
}: {
  onJump: (tab: string) => void
  onPickClause: (id: string) => void
  onOpenDoc: (id: string) => void
}) {
  const { contract, clauses } = useAnalysis()
  const topRisks = [...clauses].sort((a, b) => b.significance - a.significance).slice(0, 4)
  const feeTerm = contract.keyTerms.find((k) => /fee|price|amount/i.test(k.label))

  return (
    <div className="pane summary-pane">
      <div className="summary-main">
        <section className="card">
          <div className="card-eyebrow">Executive summary</div>
          <h2 className="summary-h">What you're being asked to sign</h2>
          <p className="summary-lead">
            This is <b>{contract.title}</b>
            {feeTerm ? <> ({feeTerm.value})</> : null}. The commercial terms are
            workable, but the legal terms lean heavily in <b>{contract.parties.client.name}</b>'s
            favor. {topRisks.length} clauses carry serious risk for you as a freelancer or independent
            consultant/contractor — most importantly, around{' '}
            {topRisks.slice(0, 3).map((c) => c.title.toLowerCase()).join(', ')}.
          </p>
          <p className="summary-lead">
            Our read: <b>{contract.verdict.toLowerCase()}</b> — address the high-risk clauses below
            and add the standard protections in the next tab before signing.
          </p>

          <div className="summary-verdict-note">
            <span className="svn-ic">
              <Ic.shield s={18} />
            </span>
            <div>
              <b>Bottom line —</b> the work and the money are fine; the risk allocation isn't.
              Negotiate the items below before signing.
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-eyebrow" style={{ color: '#FF5C5F' }}>
            Fix before you sign
          </div>
          <h2 className="summary-h">Your top priorities</h2>
          <div className="prio-list">
            {topRisks.map((c, i) => (
              <button className="prio-item" key={c.id} onClick={() => onPickClause(c.id)}>
                <span className="prio-n">{i + 1}</span>
                <span className="prio-dot" style={{ background: RISK[c.risk].c }} />
                <div className="prio-body">
                  <div className="prio-title">
                    {c.title}{' '}
                    <span
                      className="prio-ref prio-ref-btn"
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
                  </div>
                  <div className="prio-lens">{c.freelancerLens}</div>
                </div>
                <div className="prio-meter">
                  <RiskMeter score={c.score} level={c.risk} />
                </div>
                <Ic.arrow s={16} />
              </button>
            ))}
          </div>
        </section>
      </div>

      <aside className="summary-side">
        <section className="card key-terms">
          <div className="card-eyebrow">Key terms at a glance</div>
          <div className="kt-list">
            {contract.keyTerms.map((k) => (
              <div className="kt-row" key={k.label}>
                <span className="kt-label">{k.label}</span>
                <span className="kt-value" style={{ color: toneColor(k.tone) }}>
                  {k.tone === 'bad' && <span className="kt-flag" style={{ background: '#FF5C5F' }} />}
                  {k.tone === 'warn' && <span className="kt-flag" style={{ background: '#FFB224' }} />}
                  {k.tone === 'good' && <span className="kt-flag" style={{ background: '#3DD68C' }} />}
                  {k.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="card cta-side">
          <div className="cta-side-ic">
            <Ic.scale s={20} />
          </div>
          <h3>Ready to push back?</h3>
          <p>
            We've drafted negotiation language for every risky clause — from your strongest ask to
            the bare minimum.
          </p>
          <Btn
            size="sm"
            variant="dark"
            iconRight={<Ic.arrow s={16} />}
            onClick={() => onJump('negotiate')}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            Open negotiation playbook
          </Btn>
        </section>
      </aside>
    </div>
  )
}
