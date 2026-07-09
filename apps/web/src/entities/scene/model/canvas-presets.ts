export interface CanvasPreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

/**
 * Common export targets, alongside the default canvas and free-form
 * width/height inputs. Dimensions follow each platform's current
 * single-image recommendation (checked 2026-07-06):
 * - X (Twitter): business.x.com media best practices — 1200×675 (16:9)
 * - LinkedIn: LinkedIn Help image specs — 1200×627 (1.91:1)
 * - Instagram: Meta/Instagram Help Center — 1080×1080 (1:1)
 * - YouTube thumbnail: support.google.com/youtube/answer/72431 — 1280×720 (16:9)
 */
export const CANVAS_PRESETS: CanvasPreset[] = [
  { id: "default", label: "Prismshot default", width: 960, height: 600 },
  { id: "x-post", label: "X post", width: 1200, height: 675 },
  { id: "linkedin-post", label: "LinkedIn post", width: 1200, height: 627 },
  { id: "instagram-post", label: "Instagram post", width: 1080, height: 1080 },
  { id: "youtube-thumbnail", label: "YouTube thumbnail", width: 1280, height: 720 },
];
