/** Turn a snippet title into a safe export filename. */
export function exportFilename(title: string, ext: string): string {
  const base = title
    .trim()
    .replace(/\.[a-z0-9]+$/i, "") // drop existing extension
    .replace(/[^a-z0-9-_ ]/gi, "")
    .replace(/\s+/g, "-")
    .toLowerCase();
  return `${base || "snippet"}.${ext}`;
}
