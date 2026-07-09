"use client";

import { Check } from "lucide-react";
import * as React from "react";

import { useEditorStore } from "@/shared/stores/editor-store";

/** Autosave status. The document persists to localStorage on every change. */
export function SavedIndicator() {
  const [state, setState] = React.useState<"idle" | "saving" | "saved">("idle");

  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const unsubscribe = useEditorStore.subscribe(() => {
      setState("saving");
      clearTimeout(timer);
      timer = setTimeout(() => setState("saved"), 600);
    });
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  if (state === "idle") return null;
  return (
    <span className="flex items-center gap-1 text-xs text-muted-foreground" aria-live="polite">
      {state === "saving" ? "Saving…" : (
        <>
          <Check className="size-3 text-success" /> Saved
        </>
      )}
    </span>
  );
}
