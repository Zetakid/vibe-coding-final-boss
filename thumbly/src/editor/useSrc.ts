"use client";

import { useEffect, useState } from "react";
import { resolveSrc } from "./assets";

// Resolves a stored image reference ("asset:<id>", a data URL, ...) into a loadable URL.
export function useSrc(src: string | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!src) return;
    let alive = true;
    resolveSrc(src)
      .then((u) => alive && setUrl(u))
      .catch(() => alive && setUrl(null));
    return () => {
      alive = false;
    };
  }, [src]);
  return src ? url : null;
}
