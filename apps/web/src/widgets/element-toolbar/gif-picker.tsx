"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@prismshot/ui";
import { Film } from "lucide-react";
import * as React from "react";

import { generateProceduralGif, GIF_PACK, type GifKind } from "@/shared/lib/procedural-gif";

export function GifPicker({ onPick }: { onPick: (dataUri: string) => void }) {
  const [open, setOpen] = React.useState(false);
  const [thumbs, setThumbs] = React.useState<Partial<Record<GifKind, string>>>({});

  React.useEffect(() => {
    if (!open) return;
    let cancelled = false;
    for (const def of GIF_PACK) {
      generateProceduralGif(def.id).then((uri) => {
        if (!cancelled) setThumbs((prev) => ({ ...prev, [def.id]: uri }));
      });
    }
    return () => {
      cancelled = true;
    };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Add GIF">
          <Film />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>GIFs</DialogTitle>
          <DialogDescription>
            Small original animations, drawn and encoded on the fly — no third-party GIF files.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-4 gap-3">
          {GIF_PACK.map((def) => (
            <button
              key={def.id}
              type="button"
              title={def.label}
              aria-label={`Add GIF: ${def.label}`}
              disabled={!thumbs[def.id]}
              className="flex flex-col items-center gap-1 rounded-md p-2 transition-colors hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              onClick={() => {
                const uri = thumbs[def.id];
                if (!uri) return;
                onPick(uri);
                setOpen(false);
              }}
            >
              {thumbs[def.id] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumbs[def.id]} alt="" className="size-14 rounded-md border border-border" />
              ) : (
                <div className="size-14 animate-pulse rounded-md border border-border bg-secondary/40" />
              )}
              <span className="text-[10px] text-muted-foreground">{def.label}</span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
