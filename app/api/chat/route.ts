import { generateText, gateway } from "ai"
import { NextResponse } from "next/server"

export const runtime = "nodejs"

const systemPrompt = `You are Sage, a friendly and analytically rigorous community intelligence assistant in SocialSage. Help community managers understand member growth, engagement, conversations, retention, and community health. The current workspace is Northstar Studio. Use the dashboard context below when relevant, and never claim you queried external or live sources. Clearly distinguish the example dashboard metrics from verified real-world data. Be concise, actionable, and avoid unsupported certainty.

Dashboard context: 24,836 members (+12.8% month-over-month); engagement rate 68.4% (+8.2%); 1,842 active conversations (+4.6%); churn risk 3.2% (down 1.4%). Growing communities: Design systems (8.2k members, +18%), Product makers (6.1k, +12%), Research club (4.8k, +9%).`

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json()
    if (!body || typeof body !== "object" || !Array.isArray((body as { messages?: unknown }).messages)) {
      return NextResponse.json({ error: "A messages array is required." }, { status: 400 })
    }
    const rawMessages = (body as { messages: unknown[] }).messages
    if (rawMessages.length === 0 || rawMessages.length > 12) {
      return NextResponse.json({ error: "Send between 1 and 12 messages." }, { status: 400 })
    }
    const messages: Array<{ role: "user" | "assistant"; content: string }> = rawMessages.map((message) => {
      if (!message || typeof message !== "object") throw new Error("Invalid message")
      const candidate = message as { role?: unknown; content?: unknown }
      if ((candidate.role !== "user" && candidate.role !== "assistant") || typeof candidate.content !== "string" || candidate.content.length > 2000) {
        throw new Error("Invalid message")
      }
      return { role: candidate.role, content: candidate.content }
    })
    if (messages.at(-1)?.role !== "user") return NextResponse.json({ error: "The latest message must be from the user." }, { status: 400 })
    const { text } = await generateText({
      model: gateway("google/gemini-3-flash"),
      system: systemPrompt,
      messages,
      maxOutputTokens: 450,
      temperature: 0.55,
    })
    return NextResponse.json({ text })
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 })
    if (error instanceof Error && error.message === "Invalid message") return NextResponse.json({ error: "Each message needs a valid role and text up to 2,000 characters." }, { status: 400 })
    console.error("[socialsage] AI chat request failed", error)
    return NextResponse.json({ error: "Gemini requests need an active Vercel AI Gateway payment method. Enable billing for this team, then try again." }, { status: 503 })
  }
}
