export class AiUnavailable extends Error {
  constructor(message = "AI is not configured.") {
    super(message);
    this.name = "AiUnavailable";
  }
}

export interface AiClient {
  complete(system: string, user: string): Promise<string>;
}

type Provider = "openai" | "anthropic" | "gemini";

function provider(): Provider {
  const value = (process.env.AI_PROVIDER || "openai").toLowerCase();
  if (value === "anthropic" || value === "gemini") return value;
  return "openai";
}

function defaultModel(kind: Provider): string {
  if (process.env.AI_MODEL) return process.env.AI_MODEL;
  if (kind === "anthropic") return "claude-3-5-haiku-latest";
  if (kind === "gemini") return "gemini-2.0-flash";
  return "gpt-4o-mini";
}

function endpoint(base: string, suffix: string): string {
  const root = base.replace(/\/$/, "");
  if (/\/v1$/i.test(root) && suffix.startsWith("/v1/")) return `${root}${suffix.slice(3)}`;
  return `${root}${suffix}`;
}

async function postJson(url: string, headers: Record<string, string>, body: unknown): Promise<unknown> {
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  const text = await response.text();
  if (!response.ok) throw new AiUnavailable(`The AI provider returned ${response.status}.`);
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new AiUnavailable("The AI provider returned an unreadable response.");
  }
}

function textOf(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  const row = value as Record<string, unknown>;
  const choices = row.choices;
  if (Array.isArray(choices) && choices[0] && typeof choices[0] === "object") {
    const message = (choices[0] as { message?: { content?: unknown } }).message;
    if (typeof message?.content === "string") return message.content;
  }
  const content = row.content;
  if (Array.isArray(content)) {
    return content.map((part) => (part && typeof part === "object" && typeof (part as { text?: unknown }).text === "string" ? (part as { text: string }).text : "")).join("\n");
  }
  const candidates = row.candidates;
  if (Array.isArray(candidates) && candidates[0] && typeof candidates[0] === "object") {
    const parts = (candidates[0] as { content?: { parts?: { text?: string }[] } }).content?.parts ?? [];
    return parts.map((part) => part.text ?? "").join("\n");
  }
  return "";
}

export function createAiClient(): AiClient {
  const kind = provider();
  const model = defaultModel(kind);
  return {
    async complete(system: string, user: string): Promise<string> {
      if (kind === "anthropic") {
        const key = process.env.AI_API_KEY || process.env.ANTHROPIC_API_KEY;
        const base = process.env.AI_BASE_URL || process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com";
        if (!key) throw new AiUnavailable("No Anthropic credentials are available.");
        const payload = await postJson(endpoint(base, "/v1/messages"), {
          "content-type": "application/json",
          "x-api-key": key,
          "anthropic-version": "2023-06-01",
        }, {
          model,
          max_tokens: 1200,
          temperature: 0.8,
          system,
          messages: [{ role: "user", content: user }],
        });
        const text = textOf(payload);
        if (!text) throw new AiUnavailable("The model returned an empty response.");
        return text;
      }
      if (kind === "gemini") {
        const key = process.env.AI_API_KEY || process.env.GEMINI_API_KEY;
        const base = process.env.AI_BASE_URL || process.env.GOOGLE_GEMINI_BASE_URL || "https://generativelanguage.googleapis.com";
        if (!key) throw new AiUnavailable("No Gemini credentials are available.");
        const url = `${base.replace(/\/$/, "")}/v1beta/models/${encodeURIComponent(model)}:generateContent`;
        const payload = await postJson(url, {
          "content-type": "application/json",
          "x-goog-api-key": key,
        }, {
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: { temperature: 0.8 },
        });
        const text = textOf(payload);
        if (!text) throw new AiUnavailable("The model returned an empty response.");
        return text;
      }
      const key = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
      const base = process.env.AI_BASE_URL || process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
      if (!key) throw new AiUnavailable("No OpenAI credentials are available.");
      const payload = await postJson(endpoint(base, "/v1/chat/completions"), {
        "content-type": "application/json",
        authorization: `Bearer ${key}`,
      }, {
        model,
        temperature: 0.8,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      });
      const text = textOf(payload);
      if (!text) throw new AiUnavailable("The model returned an empty response.");
      return text;
    },
  };
}

export function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const source = fenced?.[1] ?? text;
  const start = source.indexOf("{");
  const end = source.lastIndexOf("}");
  if (start < 0 || end <= start) {
    const arrayStart = source.indexOf("[");
    const arrayEnd = source.lastIndexOf("]");
    if (arrayStart >= 0 && arrayEnd > arrayStart) return JSON.parse(source.slice(arrayStart, arrayEnd + 1));
    throw new Error("no json");
  }
  return JSON.parse(source.slice(start, end + 1));
}
