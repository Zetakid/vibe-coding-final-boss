import { nanoid } from "nanoid";
import type { Project } from "./types";

// Photos live in IndexedDB as Blobs. The project only stores a reference: "asset:<id>".
// If IndexedDB is unavailable (some private modes), we fall back to inline data URLs so the editor still works.
const DB = "thumbly";
const STORE = "assets";
const PREFIX = "asset:";

let dbp: Promise<IDBDatabase> | null = null;
const openDb = () =>
  (dbp ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).catch((e) => {
    dbp = null;
    throw e;
  }));

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const isAsset = (src: string) => src.startsWith(PREFIX);
export const isRasterDataUrl = (src: string) => /^data:image\/(png|jpe?g|webp|gif)/.test(src);

const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

// Ids created in this session are never garbage-collected, so an in-flight edit can't lose its photo.
const sessionIds = new Set<string>();
const urls = new Map<string, string>();

export async function putAsset(blob: Blob): Promise<string> {
  try {
    const id = nanoid(12);
    await run("readwrite", (s) => s.put(blob, id));
    sessionIds.add(id);
    void navigator.storage?.persist?.(); // ask the browser not to evict our photos
    return PREFIX + id;
  } catch {
    return blobToDataUrl(blob);
  }
}

// Turns a stored reference into something an <img> or fetch can load.
export async function resolveSrc(src: string): Promise<string> {
  if (!isAsset(src)) return src;
  const id = src.slice(PREFIX.length);
  const hit = urls.get(id);
  if (hit) return hit;
  const blob = await run<Blob | undefined>("readonly", (s) => s.get(id));
  if (!blob) throw new Error("This photo is no longer stored on this device.");
  const url = URL.createObjectURL(blob);
  urls.set(id, url);
  return url;
}

export function assetIds(p: Project): Set<string> {
  const ids = new Set<string>();
  const add = (src: string) => isAsset(src) && ids.add(src.slice(PREFIX.length));
  p.layers.forEach((l) => {
    if (l.type !== "image") return;
    add(l.src);
    if (l.orig) add(l.orig.src);
    if (l.mask) add(l.mask);
  });
  if (p.bg.kind === "image") add(p.bg.src);
  return ids;
}

// Deletes stored photos the project no longer uses. Returns ids that the project needs but are missing.
export async function syncAssets(p: Project): Promise<{ removed: number; missing: number }> {
  try {
    const keep = assetIds(p);
    const keys = (await run<IDBValidKey[]>("readonly", (s) => s.getAllKeys())) as string[];
    let removed = 0;
    for (const k of keys) {
      if (keep.has(k) || sessionIds.has(k)) continue;
      await run("readwrite", (s) => s.delete(k));
      removed++;
    }
    const have = new Set(keys);
    let missing = 0;
    keep.forEach((id) => !have.has(id) && missing++);
    return { removed, missing };
  } catch {
    return { removed: 0, missing: 0 };
  }
}
