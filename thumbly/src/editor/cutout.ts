import { resolveSrc } from "./assets";

// In-browser portrait background removal: Transformers.js (Apache-2.0) + MODNet (Apache-2.0).
// The model (~26 MB) downloads once, is cached by the browser, and the photo never leaves the device.
const MODEL = "Xenova/modnet";

export type CutoutProgress = (pct: number, label: string) => void;
type Loaded = {
  model: Awaited<ReturnType<typeof import("@huggingface/transformers").AutoModel.from_pretrained>>;
  processor: Awaited<ReturnType<typeof import("@huggingface/transformers").AutoProcessor.from_pretrained>>;
  RawImage: typeof import("@huggingface/transformers").RawImage;
};

let ready: Promise<Loaded> | null = null;
let sink: CutoutProgress | null = null;

function load(): Promise<Loaded> {
  if (!ready) {
    ready = (async () => {
      const tf = await import("@huggingface/transformers");
      tf.env.allowLocalModels = false;
      const files = new Map<string, { loaded: number; total: number }>();
      const model = await tf.AutoModel.from_pretrained(MODEL, {
        dtype: "fp32",
        progress_callback: (e: { status: string; file?: string; loaded?: number; total?: number }) => {
          if (e.status !== "progress" || !e.file || !e.total) return;
          files.set(e.file, { loaded: e.loaded ?? 0, total: e.total });
          let l = 0;
          let t = 0;
          files.forEach((f) => {
            l += f.loaded;
            t += f.total;
          });
          sink?.(Math.round((l / t) * 90), "Downloading the cutout model (first time only)…");
        },
      });
      const processor = await tf.AutoProcessor.from_pretrained(MODEL);
      return { model, processor, RawImage: tf.RawImage };
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

export type MaskResult = { data: Uint8Array; w: number; h: number };

// Runs the portrait model and returns a keep-amount (0..255) for every pixel of the photo.
export async function predictMask(src: string, onProgress: CutoutProgress): Promise<MaskResult> {
  sink = onProgress;
  try {
    onProgress(2, "Getting ready…");
    const { model, processor, RawImage } = await load();
    onProgress(92, "Finding the person…");

    const image = await RawImage.fromURL(await resolveSrc(src));
    const { pixel_values } = await processor(image);
    const { output } = await model({ input: pixel_values });
    const mask = await RawImage.fromTensor(output[0].mul(255).to("uint8")).resize(image.width, image.height);

    // Snap near-0 and near-1 so no faint halo remains, but keep the soft edge in between.
    const m = mask.data as Uint8Array;
    const data = new Uint8Array(image.width * image.height);
    for (let i = 0; i < data.length; i++) data[i] = m[i] < 12 ? 0 : m[i] > 243 ? 255 : m[i];
    return { data, w: image.width, h: image.height };
  } finally {
    sink = null;
  }
}
