"use client";

import { z } from "zod";

/**
 * Thin wrapper around Anthropic's Messages API, called directly from the
 * browser with the user's own key — no Prismshot server sits in between.
 * Anthropic supports this via the `anthropic-dangerous-direct-browser-access`
 * header (the key never leaves the user's machine except to Anthropic).
 */
const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";

export class AiError extends Error {}

const ContentBlockSchema = z.object({
  type: z.string(),
  text: z.string().optional(),
});

const MessagesResponseSchema = z.object({
  content: z.array(ContentBlockSchema),
});

const ErrorResponseSchema = z.object({
  error: z.object({ message: z.string() }).optional(),
});

async function postMessages(apiKey: string, body: Record<string, unknown>): Promise<string> {
  if (!apiKey.trim()) {
    throw new AiError("Add your Anthropic API key in AI settings first.");
  }

  let res: Response;
  try {
    res = await fetch(ANTHROPIC_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": ANTHROPIC_VERSION,
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AiError("Couldn't reach Anthropic's API — check your network connection.");
  }

  const json: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const parsedError = ErrorResponseSchema.safeParse(json);
    const message =
      parsedError.success && parsedError.data.error
        ? parsedError.data.error.message
        : `Anthropic API request failed (${res.status}).`;
    throw new AiError(message);
  }

  const parsed = MessagesResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new AiError("Anthropic returned an unexpected response shape.");
  }
  return parsed.data.content
    .filter((b) => b.type === "text" && b.text)
    .map((b) => b.text)
    .join("\n")
    .trim();
}

interface CallClaudeOptions {
  apiKey: string;
  model: string;
  system?: string;
  maxTokens?: number;
}

export async function callClaudeText(opts: CallClaudeOptions & { prompt: string }): Promise<string> {
  return postMessages(opts.apiKey, {
    model: opts.model,
    max_tokens: opts.maxTokens ?? 1024,
    ...(opts.system ? { system: opts.system } : {}),
    messages: [{ role: "user", content: opts.prompt }],
  });
}

export async function callClaudeVision(
  opts: CallClaudeOptions & { prompt: string; imageDataUrl: string },
): Promise<string> {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(opts.imageDataUrl);
  if (!match) throw new AiError("Couldn't read that image — please try a different file.");
  const [, mediaType, base64] = match;

  return postMessages(opts.apiKey, {
    model: opts.model,
    max_tokens: opts.maxTokens ?? 1536,
    ...(opts.system ? { system: opts.system } : {}),
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
          { type: "text", text: opts.prompt },
        ],
      },
    ],
  });
}
