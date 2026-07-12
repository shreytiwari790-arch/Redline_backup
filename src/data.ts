// ============================================================
// Redline — sample data for a freelance software dev contract
// All content here is fictional sample data for the prototype.
// ============================================================

export type RiskLevel = 'high' | 'medium' | 'low'
export type Tone = 'good' | 'warn' | 'bad' | 'neutral'

export interface KeyTerm {
  label: string
  value: string
  tone: Tone
}

export interface Contract {
  fileName: string
  fileType: string
  pages: number
  words: number
  title: string
  parties: {
    client: { name: string; role: string; location: string }
    freelancer: { name: string; role: string; location: string }
  }
  effectiveDate: string
  riskScore: number
  verdict: string
  keyTerms: KeyTerm[]
  /** Full extracted contract text, used by the document viewer. */
  fullText: string
}

export type MarketAssessment = 'better' | 'inline' | 'worse'

export interface MarketStandard {
  /** Which clause id this benchmark relates to (for cross-linking), or null. */
  clauseId: string | null
  term: string
  contractPosition: string
  marketPosition: string
  assessment: MarketAssessment
  note: string
}

export interface Clause {
  id: string
  n: string
  title: string
  risk: RiskLevel
  score: number
  significance: number
  category: string
  excerpt: string
  why: string
  watch: string[]
  eli5: string
  freelancerLens: string
}

export interface Suggestion {
  id: string
  title: string
  rationale: string
  language: string
  fixes: string | null
}

export interface NegotiationTier {
  label: string
  stance: string
  leverage: string
  risk: string
  summary: string
  language: string
  script: string
}

export interface NegotiationEntry {
  clauseTitle: string
  tiers: NegotiationTier[]
}

export const CONTRACT: Contract = {
  fileName: 'MSA_DevServices_Northwind_v2.pdf',
  fileType: 'PDF',
  pages: 11,
  words: 4380,
  title: 'Master Services Agreement — Software Development',
  parties: {
    client: { name: 'Northwind Labs, Inc.', role: 'Client', location: 'Delaware, USA' },
    freelancer: { name: 'You (Independent Contractor)', role: 'Developer', location: '—' },
  },
  effectiveDate: 'June 2026',
  riskScore: 74,
  verdict: 'Sign with changes',
  keyTerms: [
    { label: 'Engagement', value: 'Full-stack build + 12-mo support', tone: 'neutral' },
    { label: 'Fee', value: '$48,000 fixed', tone: 'neutral' },
    { label: 'Payment terms', value: 'Net-60, on acceptance', tone: 'bad' },
    { label: 'IP', value: 'Full assignment incl. background IP', tone: 'bad' },
    { label: 'Liability', value: 'Uncapped + indemnity', tone: 'bad' },
    { label: 'Revisions', value: 'Unlimited until satisfied', tone: 'bad' },
    { label: 'Termination', value: 'Client: anytime · You: 30 days', tone: 'warn' },
    { label: 'Non-compete', value: '12 mo, broad sector', tone: 'bad' },
    { label: 'Confidentiality', value: 'Mutual, standard', tone: 'good' },
    { label: 'Governing law', value: 'Delaware · arbitration', tone: 'warn' },
  ],
  fullText: `MASTER SERVICES AGREEMENT

This Master Services Agreement ("Agreement") is entered into as of June 2026 (the "Effective Date") by and between Northwind Labs, Inc., a Delaware corporation ("Client"), and the undersigned independent contractor ("Contractor"). Client and Contractor are each a "Party" and together the "Parties."

RECITALS

Client wishes to engage Contractor to design, develop, and support certain software, and Contractor wishes to provide such services, subject to the terms and conditions set forth below.

1. DEFINITIONS

1.1 "Services" means the software design, development, testing, deployment, and support services described in one or more Statements of Work.

1.2 "Deliverables" means all work product, software, documentation, and materials created by Contractor in the course of performing the Services.

2. ENGAGEMENT AND SERVICES

2.1 Client engages Contractor to perform the Services on a full-stack software development basis, together with twelve (12) months of post-launch support, as further described in the applicable Statement of Work.

2.2 Contractor shall perform the Services in a professional and workmanlike manner consistent with generally accepted industry standards.

3. SCOPE AND REVISIONS

3.1 The scope of Services is fixed as set out in the Statement of Work. The total fee is fixed and not subject to increase except as expressly agreed in writing.

3.2 Client may request revisions to the Deliverables from time to time during the engagement.

3.3 Contractor shall make all revisions necessary until Client is fully satisfied with the deliverables, at no additional cost. Minor enhancements requested by Client shall be deemed within the original scope.

4. FEES AND PAYMENT

4.1 Client shall pay undisputed invoices within sixty (60) days following Client's written acceptance of the relevant deliverable. No late payment interest shall accrue. Client may withhold payment pending acceptance in its sole discretion.

4.2 The total fee for the Services is Forty-Eight Thousand US Dollars ($48,000), payable in accordance with Section 4.1.

5. INDEPENDENT CONTRACTOR STATUS

5.1 Contractor is an independent contractor and not an employee, partner, or agent of Client. Contractor is responsible for all taxes arising from the compensation paid under this Agreement.

6. CONFIDENTIALITY

6.1 Each party shall protect the other's Confidential Information with the same degree of care it uses for its own, and shall not disclose it to third parties, for a period of three (3) years following disclosure.

7. INTELLECTUAL PROPERTY

7.1 Contractor hereby irrevocably assigns to Client all right, title, and interest in and to all work product, deliverables, and any inventions, tools, libraries, frameworks, or know-how, whether created before, during, or after the Term, that relate in any way to the Services.

7.2 Contractor shall execute any documents reasonably necessary to perfect the foregoing assignment.

8. WARRANTY

8.1 Contractor warrants that the deliverables will be free from defects and will conform to all specifications for a period of twelve (12) months, and will remedy any non-conformity at Contractor's sole expense.

9. LIMITATION OF LIABILITY AND INDEMNIFICATION

9.1 EXCEPT AS SET FORTH BELOW, IN NO EVENT SHALL EITHER PARTY BE LIABLE FOR ANY INDIRECT OR CONSEQUENTIAL DAMAGES.

9.2 Contractor shall indemnify, defend, and hold harmless Client from any and all claims, damages, losses, and expenses (including attorneys' fees) arising out of the Services, without limitation. Client's aggregate liability shall not exceed the fees paid in the prior month.

10. TERM AND TERMINATION

10.1 Client may terminate this Agreement at any time for convenience upon written notice, with no obligation to pay for work in progress that has not yet been accepted. Contractor must provide thirty (30) days' notice to terminate.

10.2 Sections 6, 7, 9, and 11 shall survive any termination of this Agreement.

11. RESTRICTIVE COVENANTS

11.1 Contractor shall not solicit Client's employees during the Term.

11.4 During the Term and for twelve (12) months thereafter, Contractor shall not provide development services to any business operating in the financial technology, payments, or adjacent sectors, whether or not in competition with Client.

12. GENERAL PROVISIONS

12.1 This Agreement shall be governed by the laws of the State of Delaware. Any dispute shall be resolved by binding arbitration seated in Wilmington, Delaware.

12.2 This Agreement constitutes the entire agreement between the Parties and supersedes all prior discussions. No amendment is effective unless in writing and signed by both Parties.

IN WITNESS WHEREOF, the Parties have executed this Agreement as of the Effective Date.`,
}

// Market-standard benchmarks — how each material term compares to what is
// customary in independent software-development engagements.
export const MARKET_STANDARDS: MarketStandard[] = [
  {
    clauseId: 'payment',
    term: 'Payment terms',
    contractPosition: 'Net-60, paid only after discretionary acceptance',
    marketPosition: 'Net-15 to Net-30 from invoice, or on milestones',
    assessment: 'worse',
    note: 'Net-60 is roughly double the customary window, and gating payment behind open-ended "acceptance" is well outside the norm for independent engagements.',
  },
  {
    clauseId: 'ip',
    term: 'IP assignment',
    contractPosition: 'Assigns all IP, including pre-existing tools, on signing',
    marketPosition: 'Assigns project deliverables on full payment; background IP retained',
    assessment: 'worse',
    note: 'Market practice carves out the contractor\'s reusable/background IP and ties transfer to payment. Assigning pre-existing tools is unusually aggressive.',
  },
  {
    clauseId: 'liability',
    term: 'Liability cap',
    contractPosition: 'Uncapped indemnity; client capped at ~1 month of fees',
    marketPosition: 'Both sides capped at fees paid; consequential damages excluded',
    assessment: 'worse',
    note: 'A mutual cap at contract value is the market standard. Uncapped one-way exposure is a significant deviation.',
  },
  {
    clauseId: 'revisions',
    term: 'Revisions',
    contractPosition: 'Unlimited revisions "until fully satisfied"',
    marketPosition: '1–3 defined rounds, then change orders',
    assessment: 'worse',
    note: 'Fixed-fee work customarily bounds revision rounds. Open-ended revisions are a common scope-creep trap, not the norm.',
  },
  {
    clauseId: 'warranty',
    term: 'Warranty period',
    contractPosition: '12 months, "free from defects", sole expense',
    marketPosition: '30–90 days conformity warranty',
    assessment: 'worse',
    note: 'Custom software typically carries a 30–90 day conformity warranty. A 12-month defect-free standard is materially longer and stricter than market.',
  },
  {
    clauseId: 'noncompete',
    term: 'Non-compete',
    contractPosition: '12 months, broad "adjacent sectors"',
    marketPosition: 'None, or a narrow 6-month non-solicit',
    assessment: 'worse',
    note: 'Broad post-engagement non-competes are increasingly unenforceable and rare for contractors. A narrow non-solicit is the market norm.',
  },
  {
    clauseId: 'termination',
    term: 'Termination',
    contractPosition: 'Client exits instantly, owes nothing for unaccepted work',
    marketPosition: 'Mutual notice; pay for work performed to date',
    assessment: 'worse',
    note: 'Standard practice pays the contractor for work actually performed and uses symmetric notice periods.',
  },
  {
    clauseId: 'confidentiality',
    term: 'Confidentiality',
    contractPosition: 'Mutual, 3-year term, reasonable care',
    marketPosition: 'Mutual, 2–5 year term, reasonable care',
    assessment: 'inline',
    note: 'This clause is balanced and squarely within market norms — no action needed.',
  },
]

export const CLAUSES: Clause[] = [
  {
    id: 'ip',
    n: '7.1',
    title: 'Intellectual Property Assignment',
    risk: 'high',
    score: 92,
    significance: 98,
    category: 'Ownership',
    excerpt:
      'Contractor hereby irrevocably assigns to Client all right, title, and interest in and to all work product, deliverables, and any inventions, tools, libraries, frameworks, or know-how, whether created before, during, or after the Term, that relate in any way to the Services.',
    why:
      "This is a “work-made-for-hire on steroids” clause. It doesn't just give the client the code they paid for — it sweeps in your pre-existing tools, reusable libraries, and even things you build later. As a freelancer your reusable toolkit is your livelihood; signing this could mean you legally can't reuse your own boilerplate on the next client.",
    watch: [
      'Assigns IP created “before … the Term” — i.e. your existing code',
      'No carve-out for background / reusable components',
      'Assignment is not conditioned on you actually being paid',
    ],
    eli5:
      "Imagine you're a carpenter hired to build a bookshelf. This clause says the client owns the bookshelf AND your hammer, your saw, and any furniture you make for other people later. You want them to own the bookshelf — not your tools.",
    freelancerLens: 'Critical — protect your reusable code & get paid first',
  },
  {
    id: 'liability',
    n: '9.2',
    title: 'Limitation of Liability & Indemnification',
    risk: 'high',
    score: 88,
    significance: 95,
    category: 'Liability',
    excerpt:
      "Contractor shall indemnify, defend, and hold harmless Client from any and all claims, damages, losses, and expenses (including attorneys' fees) arising out of the Services, without limitation. Client's aggregate liability shall not exceed the fees paid in the prior month.",
    why:
      "The risk here is wildly one-sided. Your liability is unlimited and includes the client's legal fees, while the client caps their own exposure to one month of fees. A single dispute could cost you many multiples of the entire contract value — a catastrophic risk for an individual.",
    watch: [
      'Your indemnity is uncapped (“without limitation”)',
      "You cover the client's attorneys' fees",
      'Client caps their own liability at ~1 month of fees',
    ],
    eli5:
      "If something goes wrong, you might have to pay for everything — even the client's lawyers — with no ceiling. But if THEY mess up, they only owe you a tiny amount. It's like agreeing to a bet where you can lose your house but they can only lose $20.",
    freelancerLens: 'Critical — cap your liability at the fees you earn',
  },
  {
    id: 'noncompete',
    n: '11.4',
    title: 'Non-Compete & Exclusivity',
    risk: 'high',
    score: 79,
    significance: 88,
    category: 'Restrictions',
    excerpt:
      'During the Term and for twelve (12) months thereafter, Contractor shall not provide development services to any business operating in the financial technology, payments, or adjacent sectors, whether or not in competition with Client.',
    why:
      "This blocks you from a huge slice of the market for a year after the job ends — including clients that don't actually compete with Northwind. For a freelancer who specializes in fintech, this could shut down your pipeline. Broad non-competes are also often unenforceable, but you don't want to fight that in court.",
    watch: [
      'Covers “adjacent sectors” — vague and very broad',
      'Applies “whether or not in competition with Client”',
      '12 months is long for an independent contractor',
    ],
    eli5:
      "After you finish this job, this rule says you can't work for any company even slightly related to this one — for a whole year. If you're a specialist, that's most of your potential customers told 'no'.",
    freelancerLens: 'High — narrow it to true competitors, shorten the term',
  },
  {
    id: 'payment',
    n: '4.1',
    title: 'Payment Terms',
    risk: 'high',
    score: 72,
    significance: 90,
    category: 'Payment',
    excerpt:
      "Client shall pay undisputed invoices within sixty (60) days following Client's written acceptance of the relevant deliverable. No late payment interest shall accrue. Client may withhold payment pending acceptance in its sole discretion.",
    why:
      "Payment is gated behind the client's “acceptance,” which is at their sole discretion and has no deadline — so they can delay acceptance and therefore delay paying you indefinitely. Net-60 on top of that is rough cash flow for a freelancer, and there's no late fee to incentivize them to pay on time.",
    watch: [
      'Payment only after “acceptance” — no deadline to accept',
      'Acceptance is at Client\'s “sole discretion”',
      'Net-60 with no late-payment interest',
    ],
    eli5:
      "You only get paid after the client says 'yep, looks good' — but there's no rule forcing them to ever say that, and even then they get 60 more days. There's no penalty if they pay late, so there's little reason for them to hurry.",
    freelancerLens: 'High — add deemed-acceptance, shorten terms, add late fees',
  },
  {
    id: 'revisions',
    n: '3.3',
    title: 'Scope & Revisions',
    risk: 'medium',
    score: 61,
    significance: 76,
    category: 'Scope',
    excerpt:
      'Contractor shall make all revisions necessary until Client is fully satisfied with the deliverables, at no additional cost. Minor enhancements requested by Client shall be deemed within the original scope.',
    why:
      "“Until fully satisfied” has no limit — it's the classic scope-creep trap. Combined with “minor enhancements … deemed within scope,” the client can keep expanding the work for free. On a fixed fee, every unpaid revision lowers your effective hourly rate.",
    watch: [
      '“Until Client is fully satisfied” — unbounded',
      '“Minor enhancements” silently folded into scope',
      'Fixed fee + unlimited revisions = open-ended labor',
    ],
    eli5:
      "You agreed to a fixed price, but this says you have to keep changing the work — for free — until the client is happy, with no limit. They could ask for changes forever and you'd never get paid extra.",
    freelancerLens: 'Medium — cap revision rounds, define a change-order process',
  },
  {
    id: 'termination',
    n: '10.1',
    title: 'Termination',
    risk: 'medium',
    score: 58,
    significance: 70,
    category: 'Term',
    excerpt:
      "Client may terminate this Agreement at any time for convenience upon written notice, with no obligation to pay for work in progress that has not yet been accepted. Contractor must provide thirty (30) days' notice to terminate.",
    why:
      "The exit is asymmetric. The client can walk away instantly and owes you nothing for work they haven't 'accepted' yet — even if you've built it. You, meanwhile, must give a month's notice. If they terminate the day before acceptance, you could do weeks of work for free.",
    watch: [
      'Client terminates instantly; you owe 30 days',
      'No pay for in-progress, unaccepted work',
      'Pairs badly with the discretionary acceptance clause',
    ],
    eli5:
      "The client can quit at any moment and not pay you for work they haven't formally approved yet. But if YOU want to leave, you have to give a month's warning. The exits aren't fair to both sides.",
    freelancerLens: 'Medium — get paid for work done, add a kill fee',
  },
  {
    id: 'warranty',
    n: '8.1',
    title: 'Warranty',
    risk: 'medium',
    score: 52,
    significance: 60,
    category: 'Quality',
    excerpt:
      "Contractor warrants that the deliverables will be free from defects and will conform to all specifications for a period of twelve (12) months, and will remedy any non-conformity at Contractor's sole expense.",
    why:
      "A 12-month, defect-free warranty at your sole expense is a long tail of unpaid work. Software always has bugs; “free from defects” is an almost impossible standard. This can quietly turn into a year of free maintenance after the project ends.",
    watch: [
      '“Free from defects” — near-impossible standard',
      '12-month window at your sole expense',
      'No distinction between bugs and new feature requests',
    ],
    eli5:
      "You're promising the software will have zero bugs for a whole year, and you'll fix anything for free. But all software has bugs — so this could mean a year of unpaid repair work.",
    freelancerLens: 'Medium — shorten to 30–90 days, limit to conformity',
  },
  {
    id: 'confidentiality',
    n: '6.1',
    title: 'Confidentiality',
    risk: 'low',
    score: 22,
    significance: 30,
    category: 'Privacy',
    excerpt:
      "Each party shall protect the other's Confidential Information with the same degree of care it uses for its own, and shall not disclose it to third parties, for a period of three (3) years following disclosure.",
    why:
      "This one is fair and mutual — both sides have the same obligations, the duration is reasonable, and the standard of care is normal. Nothing here is unusual or risky for you. It's included so you can see the analyzer recognizes balanced clauses too.",
    watch: ['Mutual and reciprocal', 'Reasonable 3-year duration', 'Standard care obligation'],
    eli5:
      "Both you and the client promise to keep each other's secrets private for three years. This is normal and fair — it protects you just as much as them.",
    freelancerLens: 'Low — standard and balanced, no action needed',
  },
]

export const SUGGESTIONS: { mustHave: Suggestion[]; goodToHave: Suggestion[] } = {
  mustHave: [
    {
      id: 'liability-cap',
      title: 'Limitation of Liability Cap',
      rationale:
        "Caps your total financial exposure so one dispute can't exceed what you earned. This is the single most important protection for an individual freelancer.",
      language:
        "In no event shall Contractor's aggregate liability under this Agreement exceed the total fees actually paid to Contractor in the twelve (12) months preceding the claim. Neither party shall be liable for indirect, incidental, or consequential damages.",
      fixes: 'liability',
    },
    {
      id: 'ip-on-payment',
      title: 'IP Transfers Only on Full Payment',
      rationale:
        'Ties ownership of the deliverables to actually being paid. Until the final invoice clears, you keep the rights — your strongest leverage if a client tries to disappear without paying.',
      language:
        "All right, title, and interest in the deliverables shall transfer to Client only upon Contractor's receipt of payment in full. Until then, Contractor retains all ownership and grants Client no license to use the deliverables.",
      fixes: 'ip',
    },
    {
      id: 'late-fee',
      title: 'Late Payment Interest',
      rationale:
        "Gives the client a real reason to pay on time and compensates you for the float when they don't. Standard and widely accepted.",
      language:
        'Undisputed invoices unpaid after their due date shall accrue interest at 1.5% per month (or the maximum rate permitted by law, if lower) until paid in full.',
      fixes: 'payment',
    },
    {
      id: 'deemed-acceptance',
      title: 'Deemed-Acceptance Window',
      rationale:
        "Stops the client from delaying payment forever by never 'accepting.' If they don't object within a set window, the work is accepted and the clock starts.",
      language:
        'Deliverables shall be deemed accepted if Client does not provide written notice of specific, material non-conformities within ten (10) business days of delivery.',
      fixes: 'payment',
    },
    {
      id: 'revision-cap',
      title: 'Revision Limit & Change Orders',
      rationale:
        'Bounds the free-revision obligation and routes anything beyond it through a paid change order. Protects your effective hourly rate on a fixed fee.',
      language:
        "The fee includes up to two (2) rounds of revisions per deliverable. Additional revisions or changes to scope shall be handled via a written change order billed at Contractor's standard rate of $___/hour.",
      fixes: 'revisions',
    },
  ],
  goodToHave: [
    {
      id: 'kill-fee',
      title: 'Kill Fee on Termination',
      rationale:
        "Guarantees you're paid for work completed if the client walks away for convenience — not just the work they've formally 'accepted.'",
      language:
        'Upon termination for convenience, Client shall pay Contractor for all work performed through the termination date, plus a kill fee equal to 25% of the remaining unpaid fees.',
      fixes: 'termination',
    },
    {
      id: 'portfolio',
      title: 'Portfolio & Attribution Rights',
      rationale:
        'Lets you show the work in your portfolio and be credited — valuable marketing that costs the client nothing.',
      language:
        "Contractor may display the deliverables in its portfolio and reference Client as a client for marketing purposes, subject to Client's confidentiality obligations.",
      fixes: null,
    },
    {
      id: 'background-ip',
      title: 'Background IP Carve-Out',
      rationale:
        'Explicitly keeps your pre-existing tools and reusable libraries yours, while granting the client a license to use them within the deliverable.',
      language:
        'Contractor retains ownership of all pre-existing materials, tools, and libraries (“Background IP”). Contractor grants Client a perpetual, non-exclusive license to use Background IP solely as incorporated into the deliverables.',
      fixes: 'ip',
    },
    {
      id: 'expenses',
      title: 'Expense Reimbursement',
      rationale:
        'Ensures third-party costs (hosting, licenses, APIs) incurred for the project are reimbursed rather than eaten out of your fee.',
      language:
        'Client shall reimburse Contractor for pre-approved out-of-pocket expenses (including third-party services, licenses, and hosting) incurred in performing the Services.',
      fixes: null,
    },
  ],
}

export const NEGOTIATION: Record<string, NegotiationEntry> = {
  liability: {
    clauseTitle: 'Limitation of Liability & Indemnification',
    tiers: [
      {
        label: 'Mutual cap at fees paid',
        stance: 'Aggressive',
        leverage: 'Strong ask',
        risk: 'May get pushback',
        summary:
          "Both sides' liability is capped at the fees under the contract, and nobody owes indirect or consequential damages.",
        language:
          "Each party's aggregate liability shall not exceed the total fees paid under this Agreement. Neither party shall be liable for indirect, incidental, special, or consequential damages.",
        script:
          "“Let's make liability mutual and capped at the contract value on both sides. That's the market-standard way to share risk fairly between us.”",
      },
      {
        label: 'Cap at fees + carve out my indemnity',
        stance: 'Strong',
        leverage: 'Reasonable',
        risk: 'Usually accepted',
        summary:
          "Cap your liability at the total fees and limit your indemnity to claims that your work actually infringes someone's IP.",
        language:
          "Contractor's aggregate liability shall not exceed the total fees paid. Contractor's indemnity is limited to third-party claims that the deliverables infringe intellectual property rights, excluding Client's misuse or modifications.",
        script:
          "“I'm fine indemnifying you if my code infringes someone's IP — but not for how the software is used after I hand it over, and capped at what you pay me.”",
      },
      {
        label: 'Cap at 2× fees, keep narrow indemnity',
        stance: 'Balanced',
        leverage: 'Easy yes',
        risk: 'Low friction',
        summary:
          'Give a little room on the cap (2× fees) while still excluding consequential damages and keeping indemnity narrow.',
        language:
          "Contractor's aggregate liability shall not exceed two times (2×) the total fees paid. In no event shall Contractor be liable for indirect or consequential damages, including lost profits.",
        script:
          "“I can stretch the cap to twice the contract value to give you comfort, but consequential damages like lost profits have to stay off the table.”",
      },
      {
        label: 'Any cap + no client legal fees',
        stance: 'Minimum acceptable',
        leverage: 'Bare minimum',
        risk: "Don't go lower",
        summary:
          "At the very least, get a number on your liability and strike the clause making you pay the client's attorneys' fees.",
        language:
          "Contractor's aggregate liability shall not exceed [a defined cap]. Each party shall bear its own legal fees. Contractor shall not be liable for the other party's attorneys' fees.",
        script:
          "“I need two things at minimum: an actual ceiling on my liability, and we each pay our own lawyers. Open-ended exposure isn't something I can sign.”",
      },
    ],
  },
  noncompete: {
    clauseTitle: 'Non-Compete & Exclusivity',
    tiers: [
      {
        label: 'Replace with non-solicit only',
        stance: 'Aggressive',
        leverage: 'Strong ask',
        risk: 'May get pushback',
        summary:
          "Drop the non-compete entirely and replace it with a simple promise not to poach the client's staff or customers.",
        language:
          "Contractor shall not, during the Term and for six (6) months thereafter, directly solicit Client's employees or customers. Contractor is otherwise free to work with any other party.",
        script:
          "“A non-compete doesn't fit independent work — but I'm happy to promise I won't poach your people or clients. That protects what you actually care about.”",
      },
      {
        label: 'True competitors only, 6 months',
        stance: 'Strong',
        leverage: 'Reasonable',
        risk: 'Usually accepted',
        summary:
          'Narrow the restriction to companies that directly compete with Northwind, for six months instead of twelve.',
        language:
          'For six (6) months after the Term, Contractor shall not provide services to a business that is a direct competitor of Client in the consumer payments market. “Adjacent sectors” is struck.',
        script:
          "“I'll agree not to work for your direct competitors for six months — but it has to be actual competitors, not the entire fintech industry, which is most of my market.”",
      },
      {
        label: 'Named competitors list',
        stance: 'Balanced',
        leverage: 'Easy yes',
        risk: 'Low friction',
        summary:
          'Limit the restriction to a short, named list of specific competitors you both agree on.',
        language:
          'For twelve (12) months after the Term, Contractor shall not provide services to the companies listed in Exhibit A (a defined list of named competitors), and to no other business.',
        script:
          "“Let's just name the handful of companies you're actually worried about and I'll steer clear of those. Everything outside that list stays open for me.”",
      },
      {
        label: 'Keep 12 months, narrow the scope',
        stance: 'Minimum acceptable',
        leverage: 'Bare minimum',
        risk: "Don't go lower",
        summary:
          'If the term stays, at least delete “adjacent sectors” and “whether or not in competition” so it only bites on real competitors.',
        language:
          'For twelve (12) months, Contractor shall not provide services to a direct competitor of Client. The phrases “adjacent sectors” and “whether or not in competition with Client” are deleted.',
        script:
          "“I can live with twelve months, but only if it's limited to genuine competitors. The vague ‘adjacent sectors’ language has to come out — that part's a dealbreaker.”",
      },
    ],
  },
  payment: {
    clauseTitle: 'Payment Terms',
    tiers: [
      {
        label: '50% upfront, Net-15, late fees',
        stance: 'Aggressive',
        leverage: 'Strong ask',
        risk: 'May get pushback',
        summary:
          "Get half the fee before you start, the rest on Net-15, with interest if they're late and deemed-acceptance built in.",
        language:
          'Client shall pay 50% of fees on signing and the balance within fifteen (15) days of delivery. Deliverables are deemed accepted if not rejected in writing within 5 business days. Late amounts accrue 1.5%/month interest.',
        script:
          "“My standard is 50% upfront and the balance Net-15 on delivery, with a short acceptance window. The deposit lets me block out the time for your project.”",
      },
      {
        label: 'Milestones, Net-30, deemed-acceptance',
        stance: 'Strong',
        leverage: 'Reasonable',
        risk: 'Usually accepted',
        summary:
          'Tie payment to milestones on Net-30 and add a deadline by which the client must accept or be deemed to have accepted.',
        language:
          'Client shall pay each milestone within thirty (30) days of the relevant deliverable. Deliverables shall be deemed accepted if Client does not give written notice of specific non-conformities within ten (10) business days.',
        script:
          "“Let's break this into milestones paid Net-30, and add a ten-day window to flag issues. That keeps cash flowing and stops payment from stalling on open-ended sign-off.”",
      },
      {
        label: 'Net-45 + deemed-acceptance + late fee',
        stance: 'Balanced',
        leverage: 'Easy yes',
        risk: 'Low friction',
        summary:
          'Concede toward their Net-60 (meet at Net-45) but insist on a deemed-acceptance trigger and a late-payment fee.',
        language:
          'Undisputed invoices are payable within forty-five (45) days of delivery. Deliverables are deemed accepted after ten (10) business days absent written objection. Overdue amounts accrue interest at 1.5% per month.',
        script:
          "“I'll move toward your timeline and accept Net-45 — as long as acceptance is automatic after ten days and there's a late fee so payment doesn't drift.”",
      },
      {
        label: 'Keep Net-60, fix the acceptance trap',
        stance: 'Minimum acceptable',
        leverage: 'Bare minimum',
        risk: "Don't go lower",
        summary:
          "If Net-60 stays, the discretionary, deadline-free 'acceptance' has to be replaced with an automatic deemed-acceptance.",
        language:
          'Net-60 stands, but the clock starts on delivery. Deliverables are deemed accepted if Client does not provide written notice of specific, material defects within ten (10) business days of delivery.',
        script:
          "“I can accept Net-60 if — and only if — acceptance is automatic after ten days. I can't sign something where you can delay accepting, and therefore paying, indefinitely.”",
      },
    ],
  },
  revisions: {
    clauseTitle: 'Scope & Revisions',
    tiers: [
      {
        label: '1 revision round, rest billed hourly',
        stance: 'Aggressive',
        leverage: 'Strong ask',
        risk: 'May get pushback',
        summary:
          'Include a single round of revisions; everything beyond it goes through a paid change order.',
        language:
          'The fee includes one (1) round of consolidated revisions per deliverable. Further revisions or scope changes are billed via written change order at $___/hour.',
        script:
          "“The fixed fee covers one round of revisions per deliverable. Anything beyond that I'm glad to do — as a quick change order at my hourly rate.”",
      },
      {
        label: '2 rounds + change-order process',
        stance: 'Strong',
        leverage: 'Reasonable',
        risk: 'Usually accepted',
        summary:
          'Two revision rounds included, with a clear written change-order process for anything outside the agreed scope.',
        language:
          "The fee includes up to two (2) rounds of revisions per deliverable. “Minor enhancements” are removed from deemed scope; any new functionality is handled via change order at Contractor's standard rate.",
        script:
          "“Two rounds of revisions are baked in. Let's also delete the line that folds ‘minor enhancements’ into scope — new features should run through a simple change order.”",
      },
      {
        label: "3 rounds, define 'minor'",
        stance: 'Balanced',
        leverage: 'Easy yes',
        risk: 'Low friction',
        summary:
          "Be generous with three rounds, but pin down what counts as a 'minor enhancement' so it can't balloon.",
        language:
          'The fee includes three (3) rounds of revisions. “Minor enhancement” is defined as a change requiring under two (2) hours; anything larger is a change order.',
        script:
          "“I'll include three rounds to keep things easy — I just want ‘minor’ defined so we both know where free revisions end and paid work begins.”",
      },
      {
        label: 'Cap the rounds, keep the rest',
        stance: 'Minimum acceptable',
        leverage: 'Bare minimum',
        risk: "Don't go lower",
        summary:
          'At minimum, replace “until fully satisfied” with a finite number of rounds so the obligation isn\'t open-ended.',
        language:
          '“Until Client is fully satisfied” is replaced with “up to three (3) rounds of revisions.” All other terms unchanged.',
        script:
          "“The one change I really need is a number instead of ‘until fully satisfied.’ Even three rounds is fine — I just can't sign up for unlimited free work.”",
      },
    ],
  },
  termination: {
    clauseTitle: 'Termination',
    tiers: [
      {
        label: 'Pay for work done + 25% kill fee',
        stance: 'Aggressive',
        leverage: 'Strong ask',
        risk: 'May get pushback',
        summary:
          "On termination for convenience, you're paid for all work performed plus a kill fee on the remaining balance.",
        language:
          'On termination for convenience, Client shall pay for all work performed through termination (accepted or not) plus a kill fee of 25% of the unpaid balance. Notice obligations are mutual at fifteen (15) days.',
        script:
          "“If you end the project early, I should be paid for the work I've done plus a small kill fee for the time I'd reserved. And let's make the notice period the same for both of us.”",
      },
      {
        label: 'Pay for all work performed',
        stance: 'Strong',
        leverage: 'Reasonable',
        risk: 'Usually accepted',
        summary:
          "Drop the kill fee but guarantee payment for everything you've built, whether or not it was formally 'accepted.'",
        language:
          'On termination for convenience, Client shall pay Contractor for all work performed through the termination date, regardless of acceptance status, on a pro-rata basis. Notice is mutual at fifteen (15) days.',
        script:
          "“I'll skip the kill fee, but I do need to be paid for work I've actually completed — not just the pieces you've signed off on. And equal notice both ways.”",
      },
      {
        label: 'Pro-rata to last milestone',
        stance: 'Balanced',
        leverage: 'Easy yes',
        risk: 'Low friction',
        summary:
          'Settle on payment up to the most recent completed milestone, with matched notice periods.',
        language:
          'On termination, Client shall pay all fees through the last completed milestone plus work in progress toward the next. Both parties provide fifteen (15) days\' notice.',
        script:
          "“Simplest version: on exit you pay through the last milestone plus whatever's in progress, and we use the same notice period. Clean for both of us.”",
      },
      {
        label: 'Just fix the asymmetry',
        stance: 'Minimum acceptable',
        leverage: 'Bare minimum',
        risk: "Don't go lower",
        summary:
          'At minimum, match the notice periods and get paid for completed, unaccepted work.',
        language:
          'Notice periods are equalized at thirty (30) days for both parties. Client shall pay for completed work regardless of acceptance status as of the termination date.',
        script:
          "“Two small fixes: same notice period for both sides, and I get paid for work that's done even if it hasn't been formally accepted yet.”",
      },
    ],
  },
  warranty: {
    clauseTitle: 'Warranty',
    tiers: [
      {
        label: '30-day conformity warranty',
        stance: 'Aggressive',
        leverage: 'Strong ask',
        risk: 'May get pushback',
        summary:
          'Warrant only that deliverables conform to spec for 30 days — the realistic standard for custom software.',
        language:
          "Contractor warrants the deliverables will materially conform to the agreed specifications for thirty (30) days after acceptance. This is Contractor's sole warranty; all others are disclaimed.",
        script:
          "“I'll stand behind the work conforming to spec for 30 days. ‘Defect-free for a year’ isn't a standard any real software can meet — let's make it conformity, not perfection.”",
      },
      {
        label: '90 days, conformity not perfection',
        stance: 'Strong',
        leverage: 'Reasonable',
        risk: 'Usually accepted',
        summary:
          'Extend to 90 days but change the standard from “free from defects” to “conforms to specification.”',
        language:
          'Contractor warrants the deliverables will materially conform to specifications for ninety (90) days after acceptance, and will remedy non-conformities reported in that window. Bugs not affecting conformity and new requests are excluded.',
        script:
          "“Let's do 90 days, with the test being whether it matches the spec — not whether it's flawless. New feature requests would be separate paid work.”",
      },
      {
        label: '6 months conformity',
        stance: 'Balanced',
        leverage: 'Easy yes',
        risk: 'Low friction',
        summary:
          'Meet halfway on duration (six months) as long as the standard is conformity and excludes misuse.',
        language:
          'Contractor warrants conformity to specifications for six (6) months after acceptance, excluding issues caused by Client modifications, misuse, or third-party systems.',
        script:
          "“I can go to six months if we keep the standard at ‘conforms to spec' and carve out anything caused by changes made on your end after handover.”",
      },
      {
        label: 'Keep 12 months, fix the standard',
        stance: 'Minimum acceptable',
        leverage: 'Bare minimum',
        risk: "Don't go lower",
        summary:
          'If twelve months stays, the “free from defects” standard must become “materially conforms to specification.”',
        language:
          '“Free from defects” is replaced with “materially conforms to the specifications.” The twelve (12) month period and remedy obligation otherwise stand, excluding Client-caused issues.',
        script:
          "“I can keep the twelve-month window if we change ‘free from defects’ to ‘conforms to spec.’ No software is defect-free — that wording alone could trap me into endless free work.”",
      },
    ],
  },
  ip: {
    clauseTitle: 'Intellectual Property Assignment',
    tiers: [
      {
        label: "License, don't assign",
        stance: 'Aggressive',
        leverage: 'Strong ask',
        risk: 'May get pushback',
        summary:
          "Don't transfer ownership at all — grant a license instead. You keep the IP; the client gets the right to use it.",
        language:
          'Contractor retains all ownership of the work product and grants Client a perpetual, worldwide, non-exclusive license to use the deliverables for its internal business purposes. No assignment of title shall occur.',
        script:
          "“I keep ownership of my code and license it to you to use however you need. This is standard for independent work and keeps my reusable tooling intact — happy to make the license broad.”",
      },
      {
        label: 'Assign on full payment + keep background IP',
        stance: 'Strong',
        leverage: 'Reasonable',
        risk: 'Usually accepted',
        summary:
          "Full ownership transfers to the client — but only once you're paid in full, and your pre-existing tools stay yours.",
        language:
          'Upon receipt of payment in full, Contractor assigns to Client all right, title, and interest in the deliverables created specifically for Client. Contractor retains ownership of all pre-existing Background IP, licensed to Client as incorporated into the deliverables.',
        script:
          "“You get full ownership of everything I build for you — the moment the final invoice is paid. My general-purpose libraries stay mine, but you get a license to whatever's baked into your deliverable.”",
      },
      {
        label: 'Assign on payment + portfolio rights',
        stance: 'Balanced',
        leverage: 'Easy yes',
        risk: 'Low friction',
        summary:
          'Client gets full ownership on payment; you retain only the right to show the work in your portfolio.',
        language:
          'Upon payment in full, Contractor assigns all right, title, and interest in the deliverables to Client. Contractor retains the right to display the deliverables in its portfolio and to reuse general know-how and techniques.',
        script:
          "“You'll own all of it once it's paid for. All I ask is to keep my general know-how and the right to show the work in my portfolio down the line.”",
      },
      {
        label: 'Accept assignment, carve out background IP',
        stance: 'Minimum acceptable',
        leverage: 'Bare minimum',
        risk: "Don't go lower",
        summary:
          "You accept the broad assignment, but draw a hard line: it can't include your pre-existing IP or things you build after the project.",
        language:
          "Contractor assigns to Client all right, title, and interest in deliverables created during the Term. This assignment excludes Contractor's pre-existing materials and any work created outside the scope of the Services.",
        script:
          "“I can work with your assignment language, but it has to be limited to what I build for this project — not code I wrote before we met or anything after. That part isn't negotiable for me.”",
      },
    ],
  },
}
