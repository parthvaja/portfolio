import { streamText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { aiPersona } from "@/content/site";

export const runtime = "nodejs";

// Simple in-memory rate limiter
const rateMap = new Map<string, number[]>();
const RATE_LIMIT = 10; // requests per minute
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

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return new Response("Rate limit exceeded. Try again in a minute.", {
      status: 429,
    });
  }

  const { message } = (await req.json()) as { message: string };

  if (!message || typeof message !== "string" || message.length > 500) {
    return new Response("Invalid message.", { status: 400 });
  }

  const result = streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    system: aiPersona,
    messages: [{ role: "user", content: message }],
    maxOutputTokens: 300,
  });

  return result.toTextStreamResponse();
}
