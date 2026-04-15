import { NextResponse } from "next/server";
import { buildColdMessagePrompt, type GenerateInput } from "@/lib/prompt";
import {
  getOpenRouterApiKey,
  openRouterChatCompletion,
  OpenRouterError,
} from "@/lib/openrouter";

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function parseMessagesFromModel(content: string): string[] {
  // Expected: JSON array of strings.
  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed) && parsed.every((x) => typeof x === "string")) {
      return parsed.map((s) => s.trim()).filter(Boolean).slice(0, 10);
    }
  } catch {
    // fall through
  }

  // Fallback: try to extract lines / bullets.
  const lines = content
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.replace(/^(\d+[\).\s-]+|[-*]\s+)/, "").trim())
    .filter(Boolean);

  return lines.slice(0, 10);
}

function mockMessages(input: GenerateInput): string[] {
  const { niche, goal, platform, tone } = input;
  const opener =
    tone === "friendly"
      ? "Quick question"
      : tone === "aggressive"
        ? "Straight question"
        : "Quick note";

  const platformTag =
    platform === "Email"
      ? "Subject: quick question\n\n"
      : "";

  const base = [
    `${platformTag}${opener} — are you currently working on ${goal.toLowerCase()} for your ${niche} work? If so, what’s the #1 thing slowing it down right now?`,
    `${platformTag}Hey {name} — I noticed you’re in ${niche}. Curious: what does “good” look like for ${goal.toLowerCase()} this month?`,
    `${platformTag}This might be off — but are you the person who owns ${goal.toLowerCase()} at {company}? If not, who should I talk to?`,
    `${platformTag}I’m reaching out because I help teams in ${niche} with ${goal.toLowerCase()}. Mind if I ask one question: what have you tried so far?`,
    `${platformTag}Random question — for ${niche} folks, is ${goal.toLowerCase()} more of a priority or a “nice to have” right now?`,
    `${platformTag}Hey {name}, promise I’ll keep it short. If you could improve one thing about ${goal.toLowerCase()}, what would you pick?`,
    `${platformTag}I’m doing quick research on how ${niche} teams handle ${goal.toLowerCase()}. Could I ask what tool/process you use today?`,
    `${platformTag}Not sure if this is relevant — but are you open to a 2-minute idea on ${goal.toLowerCase()} that’s worked well in ${niche}?`,
    `${platformTag}Super direct: is ${goal.toLowerCase()} something you’re actively trying to fix, or is it already dialed in?`,
    `${platformTag}If I sent 2-3 tailored ideas for ${goal.toLowerCase()} in ${niche}, would you want them—or should I not spam your inbox?`,
  ];

  return base.slice(0, 10);
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Partial<GenerateInput> | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { niche, goal, platform, tone } = body;
  if (
    !isNonEmptyString(niche) ||
    !isNonEmptyString(goal) ||
    !isNonEmptyString(platform) ||
    !isNonEmptyString(tone)
  ) {
    return NextResponse.json(
      { error: "Missing required fields: niche, goal, platform, tone." },
      { status: 400 },
    );
  }

  const input: GenerateInput = {
    niche: niche.trim(),
    goal: goal.trim(),
    platform: platform as GenerateInput["platform"],
    tone: tone as GenerateInput["tone"],
  };

  const apiKey = getOpenRouterApiKey();

  // MVP convenience: if user hasn't set a real key yet, still return usable output.
  if (!apiKey || apiKey === "OPENROUTER_API_KEY") {
    return NextResponse.json(mockMessages(input));
  }

  try {
    const { system, user } = buildColdMessagePrompt(input);
    const { content } = await openRouterChatCompletion({
      apiKey,
      model: "openai/gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.8,
      max_tokens: 900,
    });

    const messages = parseMessagesFromModel(content);
    if (messages.length !== 10) {
      // Ensure stable shape for the UI.
      const padded = [...messages];
      while (padded.length < 10) padded.push(padded[padded.length - 1] ?? "");
      return NextResponse.json(padded.slice(0, 10));
    }

    return NextResponse.json(messages);
  } catch (err) {
    const message =
      err instanceof OpenRouterError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Unknown error";
    return NextResponse.json(
      { error: "Failed to generate messages.", detail: message },
      { status: 500 },
    );
  }
}

