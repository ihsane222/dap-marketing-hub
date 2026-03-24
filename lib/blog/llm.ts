import { generateText } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";

export function getModel() {
  const provider = process.env.LLM_PROVIDER || "groq";
  const modelId = process.env.LLM_MODEL || "llama-3.3-70b-versatile";

  if (provider === "groq") {
    return createGroq({ apiKey: process.env.GROQ_API_KEY })(modelId);
  }
  if (provider === "google") {
    return createGoogleGenerativeAI({ apiKey: process.env.GOOGLE_AI_API_KEY })(modelId);
  }
  if (provider === "openai") {
    return createOpenAI({ apiKey: process.env.OPENAI_API_KEY })(modelId);
  }
  return createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY })(modelId);
}

export async function callLLM(systemPrompt: string, userPrompt: string): Promise<string> {
  const model = getModel();
  const { text } = await generateText({
    model,
    system: systemPrompt,
    prompt: userPrompt,
    maxOutputTokens: 4096,
    temperature: 0.7,
  });
  return text;
}

export async function callLLMLong(systemPrompt: string, userPrompt: string): Promise<string> {
  const model = getModel();
  const { text } = await generateText({
    model,
    system: systemPrompt,
    prompt: userPrompt,
    maxOutputTokens: 8192,
    temperature: 0.7,
  });
  return text;
}

function sanitizeJSON(raw: string): string {
  return raw.replace(/"(?:[^"\\]|\\.)*"/g, (match) =>
    match.replace(/[\n\r\t]/g, (c) =>
      c === "\n" ? "\\n" : c === "\r" ? "\\r" : "\\t"
    )
  );
}

export function parseJSONResponse<T>(text: string): T {
  const codeBlockMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  let raw = codeBlockMatch ? codeBlockMatch[1].trim() : text.trim();

  if (!raw.startsWith("{") && !raw.startsWith("[")) {
    const jsonMatch = raw.match(/[\[{][\s\S]*[\]}]/);
    if (jsonMatch) raw = jsonMatch[0];
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return JSON.parse(sanitizeJSON(raw)) as T;
  }
}
