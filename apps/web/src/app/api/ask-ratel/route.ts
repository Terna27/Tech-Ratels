import { retrieveRatelsKnowledge } from "@/lib/ask-ratel-retrieval";

type Source = ReturnType<typeof retrieveRatelsKnowledge>[number];
const cachedReplies = new Map<string, { expires: number; reply: Promise<string> }>();

async function generateReply(sources: Source[], apiKey: string) {
  const startsWithIntro = sources.some(({ id }) => id === "about-ratels-worldwide");
  const fallback = (startsWithIntro ? "Hi, I’m Terna, the Ratels Worldwide website assistant. " : "")
    + sources.map(({ text }) => text).join(" ");
  if (!apiKey) return fallback;

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
      {
        method: "POST",
        headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: "You are Terna, the Ratels website assistant. Answer in short, casual English. Cover every supplied source. If it includes the site overview, introduce yourself as Terna. Keep any sign-in requirement. Use only the supplied facts and write plain text. The website adds the links." }],
          },
          contents: [{
            role: "user",
            parts: [{ text: sources.map(({ title, text }) => title + "\n" + text).join("\n\n") }],
          }],
          generationConfig: { maxOutputTokens: 256, thinkingConfig: { thinkingLevel: "minimal" } },
        }),
      },
    );
    if (!response.ok) return fallback;
    const result = await response.json() as {
      candidates?: { finishReason?: string; content?: { parts?: { thought?: boolean; text?: string }[] } }[];
    };
    const candidate = result.candidates?.[0];
    if (candidate?.finishReason !== "STOP") return fallback;

    const reply = candidate.content?.parts
      ?.filter((part) => !part.thought && typeof part.text === "string")
      .map((part) => part.text).join("\n").trim();
    // Preserve facts the user must have to use the tracking page.
    if (sources.some(({ id }) => id === "track-community-request") && !/sign[ -]?in|log[ -]?in/i.test(reply ?? "")) {
      return fallback;
    }
    return reply || fallback;
  } catch {
    return fallback;
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!question || question.length > 250) {
    return Response.json({ error: "Enter a question of up to 250 characters." }, { status: 400 });
  }

  const sources = retrieveRatelsKnowledge(question);
  if (!sources.length) return Response.json({ answer: null });
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const cacheKey = sources.map(({ id }) => id).join(",");
  let cached = cachedReplies.get(cacheKey);
  if (!cached || cached.expires <= Date.now()) {
    cached = { expires: Date.now() + (apiKey ? 300_000 : 0), reply: generateReply(sources, apiKey ?? "") };
    cachedReplies.set(cacheKey, cached);
  }

  return Response.json({
    answer: {
      text: await cached.reply,
      sources: sources.map(({ path, title }) => ({ href: path, label: title })),
    },
  }, { headers: { "Cache-Control": "no-store" } });
}
