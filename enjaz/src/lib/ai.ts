const OPENROUTER_BASE = "https://openrouter.ai/api/v1";

interface AIChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface AICompletionParams {
  model?: string;
  messages: AIChatMessage[];
  temperature?: number;
  max_tokens?: number;
}

interface AICompletionResult {
  content: string;
  totalTokens: number;
  model: string;
}

const DEFAULT_MODEL = "deepseek/deepseek-chat-v3-0324";

export async function aiComplete(params: AICompletionParams): Promise<AICompletionResult> {
  const model = params.model || DEFAULT_MODEL;
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const res = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": process.env.NEXTAUTH_URL || "http://localhost:3000",
      "X-Title": "ENJAZ",
    },
    body: JSON.stringify({
      model,
      messages: params.messages,
      temperature: params.temperature ?? 0.7,
      max_tokens: params.max_tokens ?? 1000,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`OpenRouter API error (${res.status}): ${errBody}`);
  }

  const data = await res.json();
  const choice = data.choices?.[0];

  return {
    content: choice?.message?.content || "",
    totalTokens: data.usage?.total_tokens || 0,
    model: data.model || model,
  };
}
