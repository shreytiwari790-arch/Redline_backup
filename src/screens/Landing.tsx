import { useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import { Ic } from '../components/Icons'

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.rv:not(.in)')
    if (!('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in')
            io.unobserve(en.target)
          }
        }),
      { threshold: 0.12 },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [])
}

function Spot({
  className,
  children,
  ...rest
}: { className?: string; children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={ref}
      className={'spot ' + (className || '')}
      onMouseMove={(e) => {
        if (!ref.current) return
        const r = ref.current.getBoundingClientRect()
        ref.current.style.setProperty('--mx', e.clientX - r.left + 'px')
        ref.current.style.setProperty('--my', e.clientY - r.top + 'px')
      }}
      {...rest}
    >
      {children}
    </div>
  )
}

function L2Ring({ score = 74, size = 92, stroke = 9 }: { score?: number; size?: number; stroke?: number }) {
  const radius = (size - stroke) / 2
  const circ = 2 * Math.PI * radius
  return (
    <div className="l2-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,.09)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#FF5C5F"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - score / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="l2-ring-arc"
        />
      </svg>
      <div className="l2-ring-label">
        <span className="l2-ring-num">{score}</span>
        <span className="l2-ring-cap">risk</span>
      </div>
    </div>
  )
}

const L2_CLAUSES = [
  { t: 'IP Assignment', ref: '§7.1', s: 92, c: '#FF5C5F' },
  { t: 'Unlimited Liability', ref: '§9.2', s: 88, c: '#FF5C5F' },
  { t: 'Non-Compete', ref: '§11.4', s: 79, c: '#FF5C5F' },
  { t: 'Payment Terms', ref: '§4.1', s: 72, c: '#FFB224' },
]

const L2_TRAPS = [
  'unlimited free revisions',
  'uncapped liability',
  'Net-60, no late fees',
  'IP grab on your own tools',
  '12-month free warranty',
  'broad non-compete',
  'termination without pay',
  'sole-discretion acceptance',
]

const L2_NEGO = [
  { stance: 'Aggressive', quote: 'I keep ownership and license it to you — standard for independent work.', c: '#FF5C5F' },
  { stance: 'Strong', quote: 'You get full ownership the moment the final invoice is paid.', c: '#FFB224' },
  { stance: 'Balanced', quote: 'All yours on payment — I just keep portfolio rights.', c: '#5BC8F5' },
  { stance: 'Minimum', quote: "Fine — but it can't include code I wrote before we met.", c: '#9AA0AC' },
]

export function Landing({
  onStart,
  onAccount,
  authed = false,
  configured = false,
}: {
  onStart: () => void
  onAccount?: () => void
  authed?: boolean
  configured?: boolean
}) {
  useReveal()
  const [scrolled, setScrolled] = useState(false)
  const [eli5, setEli5] = useState(false)
  const [tier, setTier] = useState(1)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <div className="l2">
      <div className="l2-bg" aria-hidden="true">
        <div className="l2-glow l2-glow-a"></div>
        <div className="l2-glow l2-glow-b"></div>
        <div className="l2-grid"></div>
      </div>

      <header className={'l2-nav' + (scrolled ? ' scrolled' : '')}>
        <div className="l2-nav-inner">
          <div className="l2-brand">
            <span className="l2-brand-mark">
              <Ic.logo s={24} />
            </span>
            <span className="l2-brand-name">Redline</span>
          </div>
          <nav className="l2-nav-links">
            <a>Product</a>
            <a>How it works</a>
            <a>Pricing</a>
          </nav>
          <div className="l2-nav-cta">
            {configured && (
              <button className="l2-link nav-signin" onClick={onAccount}>
                {authed ? 'My contracts' : 'Sign in'}
              </button>
            )}
            <button className="l2-btn l2-btn-sm" onClick={onStart}>
              Review a contract
            </button>
          </div>
        </div>
      </header>

      <section className="l2-hero">
        <div className="l2-badge rv">
          <span className="l2-badge-dot"></span>
          Built for freelancers &amp; independent consultants — not their clients
        </div>
        <h1 className="l2-h1 rv">
          Don't just sign it.
          <br />
          <span className="l2-h1-accent">Redline it.</span>
        </h1>
        <p className="l2-sub rv">
          Upload any contract — PDF or Word. Redline scores every clause from
          <em> your </em>side of the deal — for freelancers and independent
          consultants/contractors — explains it in plain English, and drafts your push-back
          language.
        </p>
        <div className="l2-hero-cta rv">
          <button className="l2-btn l2-btn-lg" onClick={onStart}>
            <Ic.upload s={18} /> Review your contract
          </button>
          <button className="l2-btn-ghost" onClick={onStart}>
            See a sample report <Ic.arrow s={16} />
          </button>
        </div>
        <div className="l2-trust rv">
          <span>
            <Ic.lock s={13} /> Encrypted &amp; private
          </span>
          <i></i>
          <span>PDF · DOC · DOCX</span>
          <i></i>
          <span>~30s analysis</span>
        </div>
      </section>

      <section className="l2-shot-wrap rv">
        <div className="l2-shot-glow" aria-hidden="true"></div>
        <div className="l2-shot">
          <div className="l2-shot-bar">
            <span className="l2-dot"></span>
            <span className="l2-dot"></span>
            <span className="l2-dot"></span>
            <span className="l2-shot-file">
              <Ic.file s={13} /> MSA_DevServices_Northwind_v2.pdf
            </span>
            <span className="l2-shot-tag">Analyzed in 28s</span>
          </div>
          <div className="l2-shot-body">
            <div className="l2-shot-left">
              <div className="l2-shot-verdict">
                <L2Ring score={74} />
                <div>
                  <div className="l2-shot-v-chip">
                    <Ic.alert s={12} /> Sign with changes
                  </div>
                  <div className="l2-shot-v-sub">4 high-risk clauses · 9 missing protections</div>
                </div>
              </div>
              <div className="l2-shot-clauses">
                {L2_CLAUSES.map((c) => (
                  <div className="l2-shot-clause" key={c.ref}>
                    <span className="l2-sc-dot" style={{ background: c.c }}></span>
                    <span className="l2-sc-title">{c.t}</span>
                    <span className="l2-sc-ref">{c.ref}</span>
                    <span className="l2-sc-meter">
                      <span style={{ width: c.s + '%', background: c.c }}></span>
                    </span>
                    <span className="l2-sc-score" style={{ color: c.c }}>
                      {c.s}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="l2-shot-right">
              <div className="l2-sr-label">§7.1 · Why this is risky for you</div>
              <p className="l2-sr-excerpt">
                “…assigns all right, title, and interest in any inventions, tools, or know-how,
                <mark> whether created before, during, or after the Term</mark>…”
              </p>
              <p className="l2-sr-why">
                This doesn't just transfer the work they paid for — it sweeps in your pre-existing
                tools and reusable code. Your toolkit is your livelihood.
              </p>
              <div className="l2-sr-actions">
                <span className="l2-sr-btn primary">Negotiate this clause</span>
                <span className="l2-sr-btn">Explain simply</span>
              </div>
            </div>
          </div>
        </div>
        <div className="l2-float l2-float-a">
          <span className="l2-float-ic">
            <Ic.scale s={16} />
          </span>
          <div>
            <b>Negotiation ready</b>
            <p>“You get full ownership — once the final invoice is paid.”</p>
          </div>
        </div>
      </section>

      <section className="l2-marq" aria-hidden="true">
        <div className="l2-marq-track">
          {[0, 1].map((k) => (
            <div className="l2-marq-set" key={k}>
              {L2_TRAPS.map((t) => (
                <span className="l2-trap" key={t}>
                  <s>{t}</s>
                  <i>§</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="l2-sec">
        <div className="l2-sec-head rv">
          <span className="l2-eyebrow">The report</span>
          <h2 className="l2-h2">Five features. One upper hand.</h2>
        </div>
        <div className="l2-bento">
          <Spot className="l2-card rv">
            <div className="l2-card-demo l2-demo-ring">
              <L2Ring score={74} size={108} stroke={10} />
              <div className="l2-sev">
                <span style={{ color: '#FF5C5F' }}>
                  <i style={{ background: '#FF5C5F' }}></i>4 high
                </span>
                <span style={{ color: '#FFB224' }}>
                  <i style={{ background: '#FFB224' }}></i>3 medium
                </span>
                <span style={{ color: '#3DD68C' }}>
                  <i style={{ background: '#3DD68C' }}></i>1 low
                </span>
              </div>
            </div>
            <h3>Risk, scored</h3>
            <p>One number for the whole contract, red-amber-green for every clause.</p>
          </Spot>

          <Spot className="l2-card l2-card-wide rv">
            <div className="l2-card-demo l2-demo-meters">
              {L2_CLAUSES.slice(0, 3).map((c) => (
                <div className="l2-dm-row" key={c.ref}>
                  <span className="l2-dm-t">{c.t}</span>
                  <span className="l2-dm-lens">freelancer impact</span>
                  <span className="l2-dm-meter">
                    <span style={{ width: c.s + '%', background: c.c }}></span>
                  </span>
                  <b style={{ color: c.c }}>{c.s}</b>
                </div>
              ))}
            </div>
            <h3>The freelancer lens</h3>
            <p>
              Every clause weighed by what it costs <em>you</em> — your IP, your cash flow, your
              liability — not the client.
            </p>
          </Spot>

          <Spot className="l2-card l2-card-wide rv">
            <div className="l2-card-demo l2-demo-nego">
              <div className="l2-dn-quote" key={tier}>
                <span className="l2-dn-stance" style={{ color: L2_NEGO[tier].c }}>
                  {L2_NEGO[tier].stance}
                </span>
                <p>“{L2_NEGO[tier].quote}”</p>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                step={1}
                value={tier}
                className="l2-dn-range"
                style={{ ['--pct' as string]: (tier / 3) * 100 + '%', ['--sc' as string]: L2_NEGO[tier].c } as CSSProperties}
                onChange={(e) => setTier(+e.target.value)}
                aria-label="Negotiation stance"
              />
              <div className="l2-dn-axis">
                <span>Strongest ask</span>
                <span>Bare minimum</span>
              </div>
            </div>
            <h3>The negotiation playbook</h3>
            <p>
              Four tiers of redrafted language per clause — drag the slider from your opening move
              to your walk-away line.
            </p>
          </Spot>

          <Spot className="l2-card rv">
            <div className="l2-card-demo l2-demo-eli5">
              <p className={'l2-de-text' + (eli5 ? ' plain' : '')}>
                {eli5
                  ? 'If anything goes wrong, you pay for everything — with no ceiling. Like a bet where you can lose your house and they can lose $20.'
                  : 'Contractor shall indemnify, defend, and hold harmless Client from any and all claims, without limitation…'}
              </p>
              <button className={'l2-de-toggle' + (eli5 ? ' on' : '')} onClick={() => setEli5((v) => !v)}>
                <Ic.chat s={13} /> {eli5 ? 'Show legalese' : 'Explain simply'}
              </button>
            </div>
            <h3>Explain like I'm 5</h3>
            <p>Any clause, translated into words humans actually use.</p>
          </Spot>

          <Spot className="l2-card l2-card-wide rv">
            <div className="l2-card-demo l2-demo-check">
              {(
                [
                  ['Liability cap', 'must'],
                  ['IP transfers on payment', 'must'],
                  ['Late-payment interest', 'must'],
                  ['Kill fee', 'good'],
                  ['Portfolio rights', 'good'],
                ] as const
              ).map(([t, k]) => (
                <div className="l2-dc-row" key={t}>
                  <span className={'l2-dc-check ' + k}>
                    <Ic.check s={11} />
                  </span>
                  <span>{t}</span>
                  <i className={'l2-dc-kind ' + k}>{k === 'must' ? 'must have' : 'good to have'}</i>
                </div>
              ))}
            </div>
            <h3>What's missing</h3>
            <p>
              The protections that should be in your contract — but aren't. Drafted, ready to paste.
            </p>
          </Spot>

          <Spot className="l2-card rv">
            <div className="l2-card-demo l2-demo-priv">
              <span className="l2-dp-lock">
                <Ic.lock s={22} />
              </span>
              <div className="l2-dp-rows">
                <span>
                  <Ic.check s={13} /> Encrypted in transit &amp; at rest
                </span>
                <span>
                  <Ic.check s={13} /> Never used to train AI
                </span>
                <span>
                  <Ic.check s={13} /> Deleted on request
                </span>
              </div>
            </div>
            <h3>Private by default</h3>
            <p>Your contracts are yours. Full stop.</p>
          </Spot>
        </div>
      </section>

      <section className="l2-sec">
        <div className="l2-sec-head rv">
          <span className="l2-eyebrow">How it works</span>
          <h2 className="l2-h2">From upload to upper hand</h2>
        </div>
        <div className="l2-steps">
          {(
            [
              ['1', 'Upload your contract', 'Drag in the PDF or Word file your client sent. Encrypted on arrival.'],
              [
                '2',
                'We read it like your lawyer would',
                "Clause-by-clause analysis through an independent professional's lens — risks scored, gaps flagged.",
              ],
              [
                '3',
                'Push back with confidence',
                'Plain-English explanations and redrafted clauses, strongest ask to bare minimum.',
              ],
            ] as const
          ).map(([n, t, d]) => (
            <Spot className="l2-step rv" key={n}>
              <span className="l2-step-n">{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </Spot>
          ))}
        </div>
      </section>

      <section className="l2-manifesto rv">
        <p>
          Your client has a lawyer.
          <br />
          <span>Now you have Redline.</span>
        </p>
      </section>

      <section className="l2-cta-wrap rv">
        <div className="l2-cta">
          <div className="l2-cta-glow" aria-hidden="true"></div>
          <h2>Don't sign on a hunch.</h2>
          <p>
            Run your next contract through Redline and walk into the negotiation knowing exactly
            where you stand.
          </p>
          <button className="l2-btn l2-btn-lg" onClick={onStart}>
            <Ic.upload s={18} /> Review your contract — free
          </button>
          <span className="l2-cta-fine">No credit card · 3 free reviews a month</span>
        </div>
      </section>

      <footer className="l2-foot">
        <div className="l2-foot-row">
          <div className="l2-brand">
            <span className="l2-brand-mark">
              <Ic.logo s={22} />
            </span>
            <span className="l2-brand-name">Redline</span>
          </div>
          <nav className="l2-foot-links">
            <a>Product</a>
            <a>Pricing</a>
            <a>Privacy</a>
            <a>Terms</a>
          </nav>
        </div>
        <p className="l2-foot-fine">
          Redline provides AI-assisted analysis for informational purposes only and is not legal
          advice. For high-stakes matters, consult a licensed attorney.
        </p>
      </footer>
    </div>
  )
}
