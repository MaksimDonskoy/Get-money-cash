type OpenRouterChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type OpenRouterChatCompletionRequest = {
  model: string;
  messages: OpenRouterChatMessage[];
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  response_format?: { type: "json_object" };
};

type OpenRouterChatCompletionResponse = {
  choices?: Array<{
    message?: { role?: string; content?: string };
  }>;
};

export class OpenRouterError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "OpenRouterError";
    this.status = status;
  }
}

export function getOpenRouterApiKey() {
  // Works out-of-the-box for the MVP even without .env:
  // - If the key is missing or left as placeholder, the API route can fall back to mock output.
  return process.env.OPENROUTER_API_KEY ?? "OPENROUTER_API_KEY";
}

export async function openRouterChatCompletion(params: {
  apiKey: string;
  model: string;
  messages: OpenRouterChatMessage[];
  temperature?: number;
  max_tokens?: number;
}) {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      "Content-Type": "application/json",
      // Optional, but recommended by OpenRouter for attribution/analytics:
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Cold Message Generator",
    },
    body: JSON.stringify({
      model: params.model,
      messages: params.messages,
      temperature: params.temperature ?? 0.7,
      max_tokens: params.max_tokens ?? 800,
    } satisfies OpenRouterChatCompletionRequest),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new OpenRouterError(
      `OpenRouter request failed (${res.status}): ${text || res.statusText}`,
      res.status,
    );
  }

  const data = (await res.json()) as OpenRouterChatCompletionResponse;
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new OpenRouterError("OpenRouter returned empty content.");

  return { content };
}

