import { createGoogleGenerativeAI } from "@ai-sdk/google";

/**
 * Gemini via the AI SDK.
 * Reads GEMINI_API_KEY (or the SDK-standard GOOGLE_GENERATIVE_AI_API_KEY).
 * Model IDs are overridable via env; defaults to the current stable flash.
 */

export function geminiApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY ?? process.env.GOOGLE_GENERATIVE_AI_API_KEY;
}

export function hasAiKey(): boolean {
  return Boolean(geminiApiKey());
}

function provider() {
  return createGoogleGenerativeAI({ apiKey: geminiApiKey() ?? "missing-key" });
}

/** Fast model: chat + categorization */
export function geminiFlash() {
  return provider()(process.env.GEMINI_MODEL ?? "gemini-3.5-flash");
}

/** Heavier model for the credit memo / reports (same default; override via env) */
export function geminiReport() {
  return provider()(
    process.env.GEMINI_REPORT_MODEL ?? process.env.GEMINI_MODEL ?? "gemini-3.5-flash"
  );
}
