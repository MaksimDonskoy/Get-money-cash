export type Platform = "Instagram" | "Email" | "LinkedIn" | "Telegram";
export type Tone = "friendly" | "aggressive" | "professional";

export type GenerateInput = {
  niche: string;
  goal: string;
  platform: Platform;
  tone: Tone;
};

function platformGuidance(platform: Platform) {
  switch (platform) {
    case "Email":
      return [
        "Email format: include a subject line suggestion (NOT a full subject header), then the email body.",
        "Keep it short: 60-120 words max. 1-3 short paragraphs.",
        "End with a low-friction question.",
      ].join("\n");
    case "LinkedIn":
      return [
        "LinkedIn DM format: 2-5 short lines, no email-like greeting/signature.",
        "Avoid links, avoid 'calendar' requests on first message.",
        "End with a simple question that invites a quick reply.",
      ].join("\n");
    case "Instagram":
      return [
        "Instagram DM format: casual, short lines, feels like a real human typed it.",
        "No emojis unless it fits naturally; keep to 0-1 max.",
        "No links. Ask a simple question.",
      ].join("\n");
    case "Telegram":
      return [
        "Telegram message format: conversational, direct, 1-4 short lines.",
        "No links. No heavy formatting.",
        "End with a quick yes/no or either/or question.",
      ].join("\n");
  }
}

function toneGuidance(tone: Tone) {
  switch (tone) {
    case "friendly":
      return [
        "Tone: warm, curious, respectful.",
        "Avoid hype, avoid buzzwords, avoid pressure.",
      ].join("\n");
    case "aggressive":
      return [
        "Tone: confident and direct, but not rude or spammy.",
        "No manipulation, no false urgency, no guilt-tripping.",
      ].join("\n");
    case "professional":
      return [
        "Tone: crisp, courteous, businesslike.",
        "Still conversational; avoid sounding like an AI or a press release.",
      ].join("\n");
  }
}

export function buildColdMessagePrompt(input: GenerateInput) {
  const { niche, goal, platform, tone } = input;

  const system = [
    "You are an expert SDR + copywriter for cold outreach.",
    "You write messages that sound human, short, specific, and non-salesy.",
    "Primary objective: maximize reply rate (not immediate sales).",
    "Never mention AI, prompts, or that you are a model.",
    "Do not use spammy words (e.g., 'guaranteed', 'limited time', 'act now').",
    "Do not overuse exclamation points.",
    "Return ONLY valid JSON: an array of exactly 10 strings.",
  ].join("\n");

  const user = [
    `Context: I'm reaching out to someone in the niche: "${niche}".`,
    `My goal: "${goal}".`,
    `Platform: ${platform}.`,
    `Desired tone: ${tone}.`,
    "",
    "Requirements:",
    "- Generate 10 unique first-touch cold messages.",
    "- Each message must be short, realistic, and conversation-starting.",
    "- Avoid sounding templated; vary openings and angles.",
    "- Use light personalization placeholders sparingly (e.g., {name}, {company}) and not in every message.",
    "- No links. No long pitches. No big claims.",
    "",
    platformGuidance(platform),
    "",
    toneGuidance(tone),
    "",
    "Output format example (must be valid JSON):",
    '["message 1", "message 2", "..."]',
  ].join("\n");

  return { system, user };
}

