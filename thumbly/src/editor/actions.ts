import { isRasterDataUrl, putAsset, resolveSrc, syncAssets } from "./assets";
import { composeCutout, maskCanvasFromAlpha, type Composed } from "./compose";
import { predictMask } from "./cutout";
import { readImage, averageColor, loadImage } from "./image";
import { imageLayer } from "./layers";
import { useEditor } from "./store";
import type { ImageBg, ImageLayer } from "./types";

const st = () => useEditor.getState();
const msg = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

export async function addPhotoFile(file: File, opts?: { offerBackground?: boolean }) {
  try {
    const { blob, w, h } = await readImage(file);
    const layer = imageLayer(await putAsset(blob), w, h);
    st().dispatch([{ op: "addLayer", layer, index: 0 }]);
    if (opts?.offerBackground) {
      st().showToast("Photo added", true, { label: "Use as background", run: () => bgFromLayer(layer.id) });
    }
  } catch (e) {
    st().showToast(msg(e, "Could not add that photo."));
  }
}

const imageBg = (src: string, nw: number, nh: number, avg: string): ImageBg => ({
  kind: "image", src, nw, nh, fit: "cover", blur: 0, dim: 0, avg,
});

export async function bgFromFile(file: File) {
  try {
    const { blob, w, h, avg } = await readImage(file);
    st().dispatch([{ op: "setBackground", bg: imageBg(await putAsset(blob), w, h, avg) }]);
    st().showToast("Background image set", true);
  } catch (e) {
    st().showToast(msg(e, "Could not use that image."));
  }
}

// Turns a photo layer into the cover background (and removes the layer).
export async function bgFromLayer(id: string) {
  const l = st().project.layers.find((x) => x.id === id);
  if (!l || l.type !== "image") return;
  try {
    const img = await loadImage(await resolveSrc(l.src));
    st().dispatch([
      { op: "setBackground", bg: imageBg(l.src, l.naturalWidth, l.naturalHeight, averageColor(img)) },
      { op: "removeLayer", id },
    ]);
    st().showToast("Now the background", true);
  } catch (e) {
    st().showToast(msg(e, "Could not use that photo."));
  }
}

export async function imageFromClipboard(): Promise<File | null> {
  try {
    const items = await navigator.clipboard.read();
    for (const it of items) {
      const type = it.types.find((t) => t.startsWith("image/"));
      if (type) return new File([await it.getType(type)], "pasted", { type });
    }
    st().showToast("No image on the clipboard. Copy a screenshot first.");
  } catch {
    st().showToast("Can't read the clipboard here. Click the cover and press ⌘/Ctrl+V instead.");
  }
  return null;
}

type Original = { src: string; w: number; h: number };

// Writes a composed cutout back to the layer, keeping its on-canvas scale and position, and remembers the
// original photo and mask so it can be refined again later.
export async function commitCutout(layerId: string, out: Composed, orig: Original): Promise<boolean> {
  const cur = st().project.layers.find((l) => l.id === layerId);
  if (!cur || cur.type !== "image") return false;
  const shown = cur.crop ?? { x: 0, y: 0, w: cur.naturalWidth, h: cur.naturalHeight }; // part of the original on screen now
  const fx = cur.width / shown.w;
  const fy = cur.height / shown.h;
  const [src, mask] = await Promise.all([putAsset(out.cutout), putAsset(out.maskPng)]);
  st().dispatch([
    {
      op: "updateLayer",
      id: cur.id,
      patch: {
        src,
        naturalWidth: out.cw,
        naturalHeight: out.ch,
        width: Math.round(out.cw * fx),
        height: Math.round(out.ch * fy),
        x: Math.round(cur.x + (out.cropX - shown.x) * fx),
        y: Math.round(cur.y + (out.cropY - shown.y) * fy),
        cutout: true,
        orig,
        mask,
        crop: { x: out.cropX, y: out.cropY, w: out.cw, h: out.ch },
        outline: cur.outline ?? { color: "#FFFFFF", width: 28 },
      },
    },
  ]);
  return true;
}

// The original photo behind a layer: the saved original if it was cut out before, otherwise the layer's own image.
export const originalOf = (l: ImageLayer): Original => l.orig ?? { src: l.src, w: l.naturalWidth, h: l.naturalHeight };

export async function runCutout(id?: string) {
  const s = st();
  const layer = s.project.layers.find((l) => l.id === (id ?? s.selectedId));
  if (!layer || layer.type !== "image") return s.showToast("Select a photo first.");
  if (s.processing) return;

  s.setProcessing({ id: layer.id, label: "Getting ready…", pct: 0 });
  try {
    const orig = originalOf(layer);
    const el = await loadImage(await resolveSrc(orig.src));
    const { data, w, h } = await predictMask(orig.src, (pct, label) => st().setProcessing({ id: layer.id, label, pct }));
    st().setProcessing({ id: layer.id, label: "Finishing…", pct: 97 });
    const out = await composeCutout(el, w, h, maskCanvasFromAlpha(data, w, h));
    if (!out) throw new Error("No person found in this photo. Use the manual tool to select what to keep.");
    if (await commitCutout(layer.id, out, { ...orig, w, h })) st().showToast("Background removed. Sticker outline added.", true);
  } catch (e) {
    st().showToast(`Couldn't remove the background. ${msg(e, "")}`.trim());
  } finally {
    st().setProcessing(null);
  }
}

// Runs once when the editor opens: moves photos that older versions saved inline into IndexedDB,
// deletes stored photos the project no longer uses, and tells the user if any are missing.
let preparing: Promise<void> | null = null;
export const prepareAssets = () => (preparing ??= migrateAndClean());

async function migrateAndClean() {
  const p = st().project;
  const inline = new Set<string>();
  p.layers.forEach((l) => l.type === "image" && isRasterDataUrl(l.src) && inline.add(l.src));
  if (p.bg.kind === "image" && isRasterDataUrl(p.bg.src)) inline.add(p.bg.src);

  if (inline.size) {
    const moved = new Map<string, string>();
    for (const src of inline) {
      try {
        moved.set(src, await putAsset(await (await fetch(src)).blob()));
      } catch {
        /* keep the inline copy if it can't be moved */
      }
    }
    useEditor.setState((s) => ({
      project: {
        ...s.project,
        layers: s.project.layers.map((l) => (l.type === "image" && moved.has(l.src) ? { ...l, src: moved.get(l.src)! } : l)),
        bg: s.project.bg.kind === "image" && moved.has(s.project.bg.src) ? { ...s.project.bg, src: moved.get(s.project.bg.src)! } : s.project.bg,
      },
    }));
  }

  const { missing } = await syncAssets(st().project);
  if (missing) st().showToast(`${missing} photo${missing > 1 ? "s" : ""} couldn't be found on this device.`);
}
