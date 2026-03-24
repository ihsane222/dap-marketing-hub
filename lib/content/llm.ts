import { generateText } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";
import { SYSTEM_PROMPT } from "@/lib/content/prompts";

function getModel() {
  const provider = process.env.LLM_PROVIDER || "groq";
  const modelId = process.env.LLM_MODEL || "llama-3.3-70b-versatile";

  if (provider === "groq") {
    const groq = createGroq({
      apiKey: process.env.GROQ_API_KEY,
    });
    return groq(modelId);
  }

  if (provider === "google") {
    const google = createGoogleGenerativeAI({
      apiKey: process.env.GOOGLE_AI_API_KEY,
    });
    return google(modelId);
  }

  if (provider === "openai") {
    const openai = createOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    return openai(modelId);
  }

  const anthropic = createAnthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
  return anthropic(modelId);
}

export async function callLLM(userPrompt: string): Promise<string> {
  const model = getModel();

  const { text } = await generateText({
    model,
    system: SYSTEM_PROMPT,
    prompt: userPrompt,
    maxOutputTokens: 8000,
    temperature: 0.7,
  });

  return text;
}

function sanitizeJSON(raw: string): string {
  // Fix control characters inside JSON string values (common with Llama)
  return raw.replace(/"(?:[^"\\]|\\.)*"/g, (match) =>
    match.replace(/[\n\r\t]/g, (c) =>
      c === "\n" ? "\\n" : c === "\r" ? "\\r" : "\\t"
    )
  );
}

export function parseJSONResponse<T>(text: string): T {
  // Extract JSON from markdown code blocks or raw text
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
