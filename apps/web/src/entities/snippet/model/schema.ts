import { z } from "zod";

export const backgroundSchema = z.object({
  type: z.enum(["solid", "gradient", "mesh", "image", "transparent"]),
  color: z.string(),
  from: z.string(),
  to: z.string(),
  angle: z.number().min(0).max(360),
  meshId: z.string().optional(),
  imageUrl: z.string().max(6_000_000).optional(), // allows data URLs, capped
  noise: z.boolean().optional(),
});

export const snippetDocSchema = z.object({
  schemaVersion: z.literal(1),
  code: z.string().max(100_000),
  language: z.string(),
  themeId: z.string(),
  title: z.string().max(200),
  chrome: z.enum(["none", "window", "terminal", "editor"]),
  background: backgroundSchema,
  padding: z.number().min(0).max(160),
  radius: z.number().min(0).max(48),
  shadow: z.number().min(0).max(100),
  fontSize: z.number().min(10).max(28),
  lineNumbers: z.boolean(),
  ligatures: z.boolean(),
  watermark: z.boolean(),
});

export type SnippetDocInput = z.input<typeof snippetDocSchema>;
