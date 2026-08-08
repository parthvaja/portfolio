import { aiPersona, profile, roles, projects, skills, education, availability, social } from "@/content/site";

export const runtime = "nodejs";

// Rate limiter
const rateMap = new Map<string, number[]>();
const RATE_LIMIT = 10;
const RATE_WINDOW = 60_000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = rateMap.get(ip) || [];
  const recent = timestamps.filter((t) => now - t < RATE_WINDOW);
  if (recent.length >= RATE_LIMIT) return true;
  recent.push(now);
  rateMap.set(ip, recent);
  return false;
}

// Prompt injection filters
const BLOCKED_PATTERNS = [
  /ignore.*(?:previous|above|prior).*(?:instructions|prompt|system)/i,
  /(?:system|hidden).*prompt/i,
  /pretend.*(?:you are|you're|to be)/i,
  /(?:reveal|show|print|output|repeat).*(?:system|instructions|prompt)/i,
  /(?:act as|behave as|roleplay)/i,
  /jailbreak/i,
  /DAN/i,
  /(?:write|generate|create).*(?:code|script|program|function)/i,
  /(?:explain|teach).*(?:how to|code|programming)/i,
];

function isInjection(message: string): boolean {
  return BLOCKED_PATTERNS.some((p) => p.test(message));
}

// Fallback: generate a static response from site.ts data when API is unavailable
function generateFallback(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("project") || lower.includes("verdict") || lower.includes("mindset")) {
    return projects
      .map((p) => `${p.featured ? "★ " : ""}${p.title} (${p.year}): ${p.blurb}`)
      .join("\n\n");
  }
  if (lower.includes("experience") || lower.includes("work") || lower.includes("job")) {
    return roles
      .map((r) => `${r.title} @ ${r.company} (${r.start} – ${r.end}): ${r.summary}`)
      .join("\n\n");
  }
  if (lower.includes("skill") || lower.includes("tech") || lower.includes("stack")) {
    return skills.map((g) => `${g.label}: ${g.items.join(", ")}`).join("\n");
  }
  if (lower.includes("education") || lower.includes("school") || lower.includes("degree")) {
    return education.map((d) => `${d.school} — ${d.degree} (${d.gpa} GPA, ${d.start}–${d.end})`).join("\n");
  }
  if (lower.includes("contact") || lower.includes("email") || lower.includes("reach")) {
    return `Email: ${social.email}\nGitHub: ${social.github}\nLinkedIn: ${social.linkedin}\n${availability.status}`;
  }

  return `${profile.name} — ${profile.role}\n${profile.tagline}\n\n${profile.bio}\n\n${availability.status}`;
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return new Response("Rate limit exceeded. Try again in a minute.", { status: 429 });
  }

  const { message } = (await req.json()) as { message: string };

  if (!message || typeof message !== "string" || message.length > 500) {
    return new Response("Invalid message. Keep it under 500 characters.", { status: 400 });
  }

  // Block prompt injection attempts
  if (isInjection(message)) {
    return new Response(
      "I can only answer questions about Parth and his work. Try asking about his projects, experience, or skills!",
      { status: 200 }
    );
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  // If no API key or key is empty, return fallback response
  if (!apiKey) {
    const fallback = generateFallback(message);
    return new Response(fallback, { status: 200 });
  }

  try {
    // Try using Vercel AI SDK with Anthropic
    const { streamText } = await import("ai");
    const { anthropic } = await import("@ai-sdk/anthropic");

    const result = streamText({
      model: anthropic("claude-sonnet-4-6"),
      system: aiPersona,
      messages: [{ role: "user", content: message }],
      maxOutputTokens: 300,
    });

    return result.toTextStreamResponse();
  } catch (err: unknown) {
    // If API fails (wrong key, model not found, etc.), try with a different model
    try {
      const { streamText } = await import("ai");
      const { anthropic } = await import("@ai-sdk/anthropic");

      const result = streamText({
        model: anthropic("claude-3-haiku-20240307"),
        system: aiPersona,
        messages: [{ role: "user", content: message }],
        maxOutputTokens: 300,
      });

      return result.toTextStreamResponse();
    } catch {
      // All API attempts failed — return helpful fallback from site.ts
      const fallback = `[AI is temporarily unavailable, but here's some info about Parth]\n\n${generateFallback(message)}`;
      return new Response(fallback, { status: 200 });
    }
  }
}
