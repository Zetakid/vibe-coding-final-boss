/**
 * Pure prompt construction + response parsing for the AI assistant feature.
 * Kept free of any network/DOM code so it's unit-testable in isolation from
 * the actual Anthropic API call (see `./client.ts`).
 */

export function buildGenerateSystemPrompt(): string {
  return "You are a precise code generator for a code-snippet design tool. Return ONLY the requested code in a single fenced code block, with no explanation before or after.";
}

export function buildGeneratePrompt(description: string, language: string): string {
  return `Write ${language} code that does the following:\n\n${description}\n\nReturn only the code, in a single fenced code block.`;
}

export function buildExplainSystemPrompt(): string {
  return "You explain code clearly and concisely for someone reading a caption on a presentation slide.";
}

export function buildExplainPrompt(code: string, language: string): string {
  return `Explain what this ${language} code does, in plain language. Keep it under 120 words and skip the preamble.\n\n\`\`\`${language}\n${code}\n\`\`\``;
}

export function buildImproveSystemPrompt(): string {
  return "You are a precise, conservative code reviewer. Return ONLY the improved code in a single fenced code block, with no explanation before or after — the caller shows the diff separately.";
}

export function buildImprovePrompt(code: string, language: string): string {
  return `Improve this ${language} code — fix bugs, clarify naming, simplify where reasonable. Preserve behavior unless it's clearly buggy.\n\n\`\`\`${language}\n${code}\n\`\`\``;
}

export type CaptionKind = "caption" | "social";

export function buildCaptionSystemPrompt(): string {
  return "You write concise, engaging copy for developer-facing content. No hashtags spam, no emoji overload, no explanation of your answer — just the requested text.";
}

export function buildCaptionPrompt(code: string, language: string, kind: CaptionKind): string {
  if (kind === "caption") {
    return `Write one short, punchy caption (under 12 words, no quotation marks) for a slide showing this ${language} code snippet:\n\n\`\`\`${language}\n${code}\n\`\`\``;
  }
  return `Write one short social media post (under 280 characters, at most 2 hashtags) sharing this ${language} code snippet:\n\n\`\`\`${language}\n${code}\n\`\`\``;
}

export function buildOcrSystemPrompt(): string {
  return "You transcribe code from screenshots exactly as written, preserving indentation and whitespace. Return ONLY the code in a single fenced code block — tag it with the language if you can identify it — with no explanation before or after.";
}

export function buildOcrPrompt(): string {
  return "Transcribe the code shown in this screenshot exactly, preserving indentation. If you can identify the programming language, use it as the fenced code block's language tag.";
}

/**
 * Claude is asked to return only a fenced code block, but models sometimes
 * add a stray sentence before or after anyway. Pull the first fenced block
 * out if present; otherwise fall back to the raw, trimmed response.
 */
export function extractCodeBlock(response: string): { code: string; language: string | null } {
  const match = /```([a-zA-Z0-9_+-]*)\r?\n([\s\S]*?)```/.exec(response);
  if (match) {
    const [, lang, body] = match;
    return { code: (body ?? "").replace(/\n$/, ""), language: lang?.trim() || null };
  }
  return { code: response.trim(), language: null };
}
