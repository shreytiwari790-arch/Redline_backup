import OpenAI from 'openai'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface ChatBody {
  contractText?: string
  contractTitle?: string
  messages?: ChatMessage[]
}

const SYSTEM_PROMPT = `You are Redline's contract assistant. You answer questions about a specific contract on behalf of the reader, who is a freelancer or independent consultant/contractor reviewing it before signing.

Rules:
- Ground every answer in the contract text provided below. If the contract doesn't address something, say so plainly rather than inventing terms.
- Answer from the reader's side of the table — flag what's risky for them and, where useful, what they could ask for instead.
- Be concise and direct. Short paragraphs or tight bullet points. No preamble like "Great question".
- Quote the relevant clause language briefly when it helps, and reference the section number (e.g., §7.1) when you can.
- You are not a lawyer and this is not legal advice; only add that caveat if the user asks for a definitive legal conclusion or whether to sign.`

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'POST required' }, { status: 405 })
  }
  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ error: 'OPENAI_API_KEY not set on server' }, { status: 500 })
  }

  try {
    const body = (await req.json()) as ChatBody
    const messages = body.messages ?? []
    if (messages.length === 0) {
      return Response.json({ error: 'No messages provided' }, { status: 400 })
    }

    const contractText = (body.contractText ?? '').slice(0, 28_000)
    const context = `CONTRACT: ${body.contractTitle ?? 'Untitled'}\n\n--- CONTRACT TEXT ---\n${contractText}\n--- END ---`

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'system', content: context },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
      temperature: 0.3,
      max_tokens: 700,
    })

    const reply = completion.choices[0]?.message.content ?? ''
    return Response.json({ reply }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error('chat error', err)
    const msg = err instanceof Error ? err.message : 'Unknown server error'
    return Response.json({ error: msg }, { status: 500 })
  }
}

export const config = {
  path: '/api/chat',
}
