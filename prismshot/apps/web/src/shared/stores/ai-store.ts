"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Bring-your-own-key AI settings. The key is stored only in this browser's
 * localStorage and is sent nowhere except directly to Anthropic's API
 * (`https://api.anthropic.com`) from the client — there's no Prismshot
 * server in the loop, local or otherwise.
 */
export const CLAUDE_MODELS = [
  { id: "claude-sonnet-5", label: "Claude Sonnet 5 — balanced (recommended)" },
  { id: "claude-opus-4-8", label: "Claude Opus 4.8 — most capable, slower" },
  { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5 — fastest" },
] as const;

export type ClaudeModelId = (typeof CLAUDE_MODELS)[number]["id"];

export interface AiState {
  apiKey: string;
  model: ClaudeModelId;
  setApiKey: (key: string) => void;
  clearApiKey: () => void;
  setModel: (model: ClaudeModelId) => void;
}

export const useAiStore = create<AiState>()(
  persist(
    (set) => ({
      apiKey: "",
      model: "claude-sonnet-5",
      setApiKey: (apiKey) => set({ apiKey: apiKey.trim() }),
      clearApiKey: () => set({ apiKey: "" }),
      setModel: (model) => set({ model }),
    }),
    {
      name: "prismshot:ai:v1",
      version: 1,
    },
  ),
);

export function hasApiKey(s: Pick<AiState, "apiKey">): boolean {
  return s.apiKey.trim().length > 0;
}
