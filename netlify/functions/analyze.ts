import OpenAI from 'openai'
import { zodResponseFormat } from 'openai/helpers/zod'
import { z } from 'zod'
import { extractText, getDocumentProxy } from 'unpdf'
import mammoth from 'mammoth'

// ------------------------------------------------------------------
// Output schema — must match the TS types in src/data.ts
// (negotiation is an array here; we re-key into a Record on the client)
// ------------------------------------------------------------------
const KeyTerm = z.object({
  label: z.string(),
  value: z.string(),
  tone: z.enum(['good', 'warn', 'bad', 'neutral']),
})

const Party = z.object({
  name: z.string(),
  role: z.string(),
  location: z.string(),
})

const ContractMeta = z.object({
  fileName: z.string(),
  fileType: z.string(),
  pages: z.number(),
  words: z.number(),
  title: z.string(),
  parties: z.object({ client: Party, freelancer: Party }),
  effectiveDate: z.string(),
  riskScore: z.number(),
  verdict: z.string(),
  keyTerms: z.array(KeyTerm),
})

const Clause = z.object({
  id: z.string(),
  n: z.string(),
  title: z.string(),
  risk: z.enum(['high', 'medium', 'low']),
  score: z.number(),
  significance: z.number(),
  category: z.string(),
  excerpt: z.string(),
  why: z.string(),
  watch: z.array(z.string()),
  eli5: z.string(),
  freelancerLens: z.string(),
})

const Suggestion = z.object({
  id: z.string(),
  title: z.string(),
  rationale: z.string(),
  language: z.string(),
  fixes: z.string().nullable(),
})

const NegotiationTier = z.object({
  label: z.string(),
  stance: z.string(),
  leverage: z.string(),
  risk: z.string(),
  summary: z.string(),
  language: z.string(),
  script: z.string(),
})

const NegotiationEntry = z.object({
  clauseId: z.string(),
  clauseTitle: z.string(),
  tiers: z.array(NegotiationTier),
})

const MarketStandard = z.object({
  clauseId: z.string().nullable(),
  term: z.string(),
  contractPosition: z.string(),
  marketPosition: z.string(),
  assessment: z.enum(['better', 'inline', 'worse']),
  note: z.string(),
})

const Analysis = z.object({
  contract: ContractMeta,
  clauses: z.array(Clause),
  suggestions: z.object({
    mustHave: z.array(Suggestion),
    goodToHave: z.array(Suggestion),
  }),
  negotiation: z.array(NegotiationEntry),
  marketStandards: z.array(MarketStandard),
})

// ------------------------------------------------------------------
// Text extraction
// ------------------------------------------------------------------
async function extractContractText(file: File): Promise<{ text: string; pages: number }> {
  const buf = new Uint8Array(await file.arrayBuffer())
  const name = file.name.toLowerCase()

  if (name.endsWith('.pdf')) {
    const pdf = await getDocumentProxy(buf)
    const { text } = await extractText(pdf, { mergePages: true })
    return { text: Array.isArray(text) ? text.join('\n') : text, pages: pdf.numPages }
  }
  if (name.endsWith('.docx') || name.endsWith('.doc')) {
    const r = await mammoth.extractRawText({ buffer: Buffer.from(buf) })
    // mammoth doesn't expose page count for DOCX; estimate from words
    const words = r.value.split(/\s+/).length
    return { text: r.value, pages: Math.max(1, Math.round(words / 400)) }
  }
  const text = new TextDecoder().decode(buf)
  return { text, pages: 1 }
}

// ------------------------------------------------------------------
// Prompt
// ------------------------------------------------------------------
const SYSTEM_PROMPT = `You are Redline, a contract review assistant for freelancers and independent consultants/contractors.

You analyze contracts from the independent professional's standpoint — what costs them money, restricts their work, or shifts risk onto them. You are NOT neutral; you advocate for the freelancer or independent consultant/contractor. When you refer to the reader in prose, prefer "you" or "freelancers and independent consultants/contractors" over "freelancer" alone.

For the contract text provided, generate a complete analysis. Follow these rules carefully:

CONTRACT
- title: concise human-readable title (e.g., "Master Services Agreement — Software Development")
- riskScore: 0-100, where 0 is safe and 100 is dangerous (overall contract risk to freelancer)
- verdict: one of "Safe to sign", "Sign with changes", "Don't sign as-is", "Negotiate heavily"
- keyTerms: 8-12 short summary rows (Engagement, Fee, Payment terms, IP, Liability, Revisions, Termination, Non-compete, Confidentiality, Governing law, etc.). Tone = 'good' if favorable to freelancer, 'warn' if borderline, 'bad' if hurts freelancer, 'neutral' otherwise.
- pages and words should reflect the document (use provided values when given).

CLAUSES (5-8 of the most important clauses for a freelancer)
- id: short kebab-case identifier (e.g., "ip", "liability", "payment", "noncompete", "revisions", "termination", "warranty", "confidentiality"). Reuse these standard IDs when applicable.
- n: clause number from the document (e.g., "7.1") or your best estimate ("§3")
- risk: 'high' / 'medium' / 'low' from the freelancer's perspective
- score: 0-100 risk score for this clause
- significance: 0-100 — how much this clause matters for an independent contractor's livelihood
- excerpt: a short verbatim or near-verbatim quote from the contract (1-3 sentences)
- why: 2-3 sentences explaining the risk to the freelancer plainly, in confident tone
- watch: 3 concrete bullet points of things to look out for
- eli5: 2-3 sentences explaining in plain English with everyday analogies (no legalese)
- freelancerLens: one short action-oriented line (e.g., "Critical — cap your liability at the fees you earn")

SUGGESTIONS — protections that should be ADDED to the contract
- mustHave: 3-5 critical missing protections (liability cap, IP on payment, late fees, deemed-acceptance, revision cap, etc.)
- goodToHave: 3-5 nice-to-have additions (kill fee, portfolio rights, expense reimbursement, etc.)
- Each: id (kebab-case), title, rationale (why), language (the actual drafted clause text, 1-3 sentences), fixes (the clause id from above this protection fixes, or null)

NEGOTIATION — push-back playbook for the top 3-4 RISKY clauses (high or medium risk only)
- For each negotiable clause, produce exactly 4 tiers in order:
  1. stance: 'Aggressive', leverage: 'Strong ask', risk: 'May get pushback'
  2. stance: 'Strong', leverage: 'Reasonable', risk: 'Usually accepted'
  3. stance: 'Balanced', leverage: 'Easy yes', risk: 'Low friction'
  4. stance: 'Minimum acceptable', leverage: 'Bare minimum', risk: "Don't go lower"
- Each tier: label (short summary like "Mutual cap at fees paid"), summary (1 sentence), language (1-3 sentences of redrafted clause text), script (a 1-2 sentence quote the freelancer can literally say to the client, including curly quotes)
- clauseId must match one of the clause IDs in the clauses array above.

MARKET STANDARDS — how the contract's material terms compare to what is customary for independent software / consulting engagements
- Produce 6-9 entries covering the key commercial and legal terms (payment terms, IP assignment, liability cap, revisions, warranty, non-compete, termination, confidentiality, expenses, etc.).
- clauseId: the matching clause id from the clauses array if there is one, otherwise null.
- term: short label (e.g., "Payment terms")
- contractPosition: what THIS contract says, in a short phrase (e.g., "Net-60, on discretionary acceptance")
- marketPosition: the customary market position (e.g., "Net-15 to Net-30 from invoice")
- assessment: 'better' (contract is more favorable to the reader than market), 'inline' (roughly market standard), or 'worse' (contract is less favorable than market)
- note: one sentence explaining the comparison in plain language.

TONE
- Confident, direct, protective of freelancers and independent consultants/contractors. No hedging. No legal disclaimers in the analysis text itself.
- Use the reader's voice ("you"). Curly quotes "" — not straight quotes.
`

// ------------------------------------------------------------------
// Handler
// ------------------------------------------------------------------
export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'POST required' }, { status: 405 })
  }
  if (!process.env.OPENAI_API_KEY) {
    return Response.json(
      { error: 'OPENAI_API_KEY not set on server' },
      { status: 500 },
    )
  }

  try {
    const formData = await req.formData()
    const file = formData.get('file')
    if (!(file instanceof File)) {
      return Response.json({ error: 'No file uploaded (form field: file)' }, { status: 400 })
    }

    const { text, pages } = await extractContractText(file)
    if (!text || text.trim().length < 50) {
      return Response.json(
        { error: 'Could not extract enough text from the document.' },
        { status: 400 },
      )
    }

    // Cap input to ~30k chars to keep gpt-4o within limits and reasonably fast
    const MAX = 30_000
    const contractText = text.length > MAX ? text.slice(0, MAX) + '\n\n[…truncated]' : text
    const words = text.split(/\s+/).filter(Boolean).length

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const completion = await openai.chat.completions.parse({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `File: ${file.name}\nPages: ${pages}\nWords: ${words}\n\n--- CONTRACT TEXT ---\n${contractText}\n--- END ---\n\nReturn the full analysis as structured JSON.`,
        },
      ],
      response_format: zodResponseFormat(Analysis, 'analysis'),
      temperature: 0.4,
    })

    const parsed = completion.choices[0]?.message.parsed
    if (!parsed) {
      return Response.json({ error: 'OpenAI returned no parsed output' }, { status: 502 })
    }

    // Build the response: force file-level metadata to match the upload, and
    // attach the actual extracted text (never regenerated by the model) so the
    // document viewer shows the real contract.
    const result = {
      contract: {
        ...parsed.contract,
        fileName: file.name,
        fileType: file.name.split('.').pop()?.toUpperCase() ?? 'TXT',
        pages,
        words,
        fullText: contractText,
      },
      clauses: parsed.clauses,
      suggestions: parsed.suggestions,
      negotiation: parsed.negotiation,
      marketStandards: parsed.marketStandards,
    }

    return Response.json(result, {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch (err) {
    console.error('analyze error', err)
    const msg = err instanceof Error ? err.message : 'Unknown server error'
    return Response.json({ error: msg }, { status: 500 })
  }
}

export const config = {
  path: '/api/analyze',
}
