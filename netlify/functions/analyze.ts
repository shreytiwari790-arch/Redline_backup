import OpenAI from 'openai'
import { zodResponseFormat } from 'openai/helpers/zod'
import { z } from 'zod'
import mammoth from 'mammoth'
import WordExtractor from 'word-extractor'

// ------------------------------------------------------------------
// Output schema — must match the TS types in src/data.ts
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
// Text extraction (Word / TXT only — PDFs go straight to vision mode
// because pdfjs-dist can't run in Netlify's Lambda Node runtime).
// ------------------------------------------------------------------
interface Extracted {
  text: string
  pages: number
  method: string
}

async function extractContractText(file: File): Promise<Extracted | null> {
  const name = file.name.toLowerCase()
  if (name.endsWith('.pdf')) return null // handled via vision below

  const arrayBuffer = await file.arrayBuffer()
  const uint8 = new Uint8Array(arrayBuffer)
  const buffer = Buffer.from(arrayBuffer)

  if (name.endsWith('.docx')) {
    try {
      const r = await mammoth.extractRawText({ arrayBuffer })
      const words = r.value.split(/\s+/).filter(Boolean).length
      console.log(`[analyze] mammoth extracted ${r.value.length} chars`)
      if (r.value.trim().length >= 100) {
        return { text: r.value, pages: Math.max(1, Math.round(words / 280)), method: 'mammoth' }
      }
    } catch (err) {
      console.warn('[analyze] mammoth failed:', err instanceof Error ? err.message : err)
    }
    // Fallback: word-extractor handles some .docx files mammoth chokes on.
    const extractor = new WordExtractor()
    const doc = await extractor.extract(buffer)
    const text = doc.getBody() ?? ''
    const words = text.split(/\s+/).filter(Boolean).length
    console.log(`[analyze] word-extractor extracted ${text.length} chars`)
    return { text, pages: Math.max(1, Math.round(words / 280)), method: 'word-extractor' }
  }

  if (name.endsWith('.doc')) {
    const extractor = new WordExtractor()
    const doc = await extractor.extract(buffer)
    const text = doc.getBody() ?? ''
    const words = text.split(/\s+/).filter(Boolean).length
    console.log(`[analyze] word-extractor extracted ${text.length} chars from .doc`)
    return { text, pages: Math.max(1, Math.round(words / 280)), method: 'word-extractor' }
  }

  // .txt or unknown — decode as UTF-8
  const text = new TextDecoder('utf-8', { fatal: false }).decode(uint8)
  const words = text.split(/\s+/).filter(Boolean).length
  return { text, pages: Math.max(1, Math.round(words / 400)), method: 'text-decoder' }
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
- keyTerms: exactly 6-8 short summary rows (Engagement, Fee, Payment terms, IP, Liability, Revisions, Termination, Non-compete — pick the most material ones). Tone = 'good' if favorable to freelancer, 'warn' if borderline, 'bad' if hurts freelancer, 'neutral' otherwise.
- pages and words should reflect the document (use provided values when given).
- parties: extract client and freelancer/contractor names, roles, and locations from the contract text. If a party's location is not stated, use "Not specified".
- effectiveDate: the contract's effective date if stated, otherwise "Not specified".

CLAUSES (exactly 4-5 of the MOST important clauses for a freelancer — do not exceed 5)
- id: short kebab-case identifier (e.g., "ip", "liability", "payment", "noncompete", "revisions", "termination", "warranty", "confidentiality"). Reuse these standard IDs when applicable.
- n: clause number from the document (e.g., "7.1") or your best estimate ("§3")
- risk: 'high' / 'medium' / 'low' from the freelancer's perspective
- score: 0-100 risk score for this clause
- significance: 0-100 — how much this clause matters for an independent contractor's livelihood
- excerpt: a short verbatim or near-verbatim quote from the contract (1-3 sentences). This MUST be text that actually appears in the contract — do not paraphrase.
- why: 2-3 sentences explaining the risk to the freelancer plainly, in confident tone
- watch: 3 concrete bullet points of things to look out for
- eli5: 2-3 sentences explaining in plain English with everyday analogies (no legalese)
- freelancerLens: one short action-oriented line (e.g., "Critical — cap your liability at the fees you earn")

SUGGESTIONS — protections that should be ADDED to the contract
- mustHave: exactly 3 critical missing protections (liability cap, IP on payment, late fees, deemed-acceptance, revision cap, etc.)
- goodToHave: exactly 2 nice-to-have additions (kill fee, portfolio rights, expense reimbursement, etc.)
- Each: id (kebab-case), title, rationale (why), language (the actual drafted clause text, 1-3 sentences), fixes (the clause id from above this protection fixes, or null)

NEGOTIATION — push-back playbook for the top 2-3 RISKY clauses (high or medium risk only — do not exceed 3)
- For each negotiable clause, produce exactly 4 tiers in order:
  1. stance: 'Aggressive', leverage: 'Strong ask', risk: 'May get pushback'
  2. stance: 'Strong', leverage: 'Reasonable', risk: 'Usually accepted'
  3. stance: 'Balanced', leverage: 'Easy yes', risk: 'Low friction'
  4. stance: 'Minimum acceptable', leverage: 'Bare minimum', risk: "Don't go lower"
- Each tier: label (short summary like "Mutual cap at fees paid"), summary (1 sentence), language (1-3 sentences of redrafted clause text), script (a 1-2 sentence quote the freelancer can literally say to the client, including curly quotes)
- clauseId must match one of the clause IDs in the clauses array above.

MARKET STANDARDS — how the contract's material terms compare to what is customary for independent software / consulting engagements
- Produce exactly 5-6 entries covering the most important commercial and legal terms (payment terms, IP assignment, liability cap, revisions, warranty, non-compete, termination — pick the most relevant to this contract).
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
    return Response.json({ error: 'OPENAI_API_KEY not set on server' }, { status: 500 })
  }

  const started = Date.now()
  try {
    const formData = await req.formData()
    const file = formData.get('file')
    if (!(file instanceof File)) {
      return Response.json({ error: 'No file uploaded (form field: file)' }, { status: 400 })
    }
    console.log(`\n[analyze] === new request === file="${file.name}" size=${file.size} type="${file.type}"`)

    const isPdf = file.name.toLowerCase().endsWith('.pdf')

    // Prefer text extracted by the browser (fast path — client did pdfjs work).
    // The client only sends this if extraction succeeded with meaningful text.
    const clientTextRaw = formData.get('clientText')
    const clientText = typeof clientTextRaw === 'string' ? clientTextRaw.trim() : ''

    let extracted: Extracted | null = null
    if (clientText.length >= 100) {
      const words = clientText.split(/\s+/).filter(Boolean).length
      extracted = {
        text: clientText,
        pages: Math.max(1, Math.round(words / 400)),
        method: 'client-pdfjs',
      }
      console.log(`[analyze] using client-extracted text: ${clientText.length} chars, ${words} words`)
    } else if (!isPdf) {
      try {
        extracted = await extractContractText(file)
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        console.error('[analyze] extraction failed:', msg, err)
        return Response.json(
          { error: `Couldn't read the file — ${msg}. Try re-exporting as PDF.` },
          { status: 400 },
        )
      }
    }
    // If PDF and client sent no text: extracted stays null → vision fallback below.

    const cleanText = (extracted?.text ?? '').replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim()
    console.log(
      `[analyze] method=${extracted?.method ?? 'vision(pdf)'}, chars=${cleanText.length}, pages=${extracted?.pages ?? '?'}`,
    )

    // For non-PDFs, extraction must have yielded meaningful text.
    if (!isPdf && cleanText.length < 100) {
      return Response.json(
        {
          error: 'The document appears to be empty or unreadable. Try re-exporting from Word as .docx or PDF.',
          extractedChars: cleanText.length,
          method: extracted?.method,
        },
        { status: 400 },
      )
    }

    const MAX = 60_000
    const contractText = cleanText.length > MAX ? cleanText.slice(0, MAX) + '\n\n[…truncated for length…]' : cleanText
    const truncated = cleanText.length > MAX
    const words = cleanText.split(/\s+/).filter(Boolean).length

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 60_000 })

    // Build the user message: text mode if we have extracted text (from
    // browser OR server), vision mode only when we don't (scanned PDFs).
    const useVision = isPdf && (extracted === null || extracted.text.trim().length < 100)
    let userContent: OpenAI.Chat.Completions.ChatCompletionUserMessageParam['content']
    if (useVision) {
      console.log('[analyze] using VISION mode (PDF sent directly to gpt-4o-mini)')
      const arrayBuffer = await file.arrayBuffer()
      const base64 = Buffer.from(arrayBuffer).toString('base64')
      userContent = [
        {
          type: 'file',
          file: {
            filename: file.name,
            file_data: `data:application/pdf;base64,${base64}`,
          },
        },
        {
          type: 'text',
          text: `File: ${file.name}\n\nRead the PDF above (perform OCR if it contains scanned images) and return the full contract analysis as structured JSON.`,
        },
      ]
    } else {
      userContent = `File: ${file.name}\nPages: ${extracted?.pages ?? 1}\nWords: ${words}\n\n--- CONTRACT TEXT ---\n${contractText}\n--- END ---\n\nReturn the full analysis as structured JSON.`
    }

    console.log('[analyze] calling OpenAI (gpt-4o-mini-2024-07-18)…')
    let completion
    try {
      completion = await openai.chat.completions.parse({
        model: 'gpt-4o-mini-2024-07-18',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userContent },
        ],
        response_format: zodResponseFormat(Analysis, 'analysis'),
        temperature: 0.3,
        max_tokens: 5000,
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      console.error('[analyze] OpenAI call failed:', msg)
      return Response.json({ error: `AI request failed — ${msg}` }, { status: 502 })
    }

    const choice = completion.choices[0]
    if (choice?.message.refusal) {
      console.warn('[analyze] model refused:', choice.message.refusal)
      return Response.json(
        { error: `The model declined to analyze this document: ${choice.message.refusal}` },
        { status: 502 },
      )
    }

    const parsed = choice?.message.parsed
    if (!parsed) {
      const rawContent = choice?.message.content ?? '(no content)'
      console.error(
        `[analyze] parsed is null. finish_reason=${choice?.finish_reason ?? 'unknown'}. raw first 500: ${rawContent.slice(0, 500)}`,
      )
      const hint =
        choice?.finish_reason === 'length'
          ? 'Response was cut off — the contract may be too complex. Try a shorter excerpt.'
          : 'The AI returned an unparseable response. Try again in a moment.'
      return Response.json({ error: hint }, { status: 502 })
    }

    const elapsed = Date.now() - started
    console.log(
      `[analyze] done in ${elapsed}ms — ${parsed.clauses.length} clauses, ${parsed.suggestions.mustHave.length + parsed.suggestions.goodToHave.length} suggestions, ${parsed.marketStandards.length} market rows`,
    )

    const result = {
      contract: {
        ...parsed.contract,
        fileName: file.name,
        fileType: file.name.split('.').pop()?.toUpperCase() ?? 'TXT',
        pages: extracted?.pages ?? parsed.contract.pages,
        words: useVision ? parsed.contract.words : words,
        fullText: useVision
          ? '[This PDF was analyzed in vision mode — the AI read the images directly. Extracted text is not available.]'
          : contractText,
        truncated,
        visionMode: useVision,
      },
      clauses: parsed.clauses,
      suggestions: parsed.suggestions,
      negotiation: parsed.negotiation,
      marketStandards: parsed.marketStandards,
    }

    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown server error'
    console.error('[analyze] unexpected error:', msg, err)
    return Response.json({ error: msg }, { status: 500 })
  }
}

export const config = {
  path: '/api/analyze',
}
