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
import { Smile } from "lucide-react";
import * as React from "react";

import { STICKER_PACK } from "@/shared/lib/stickers";

export function StickerPicker({ onPick }: { onPick: (emoji: string) => void }) {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Add sticker">
          <Smile />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Stickers</DialogTitle>
          <DialogDescription>Bundled offline pack — no network calls, no attribution needed.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-6 gap-2">
          {STICKER_PACK.map((s) => (
            <button
              key={s.id}
              type="button"
              title={s.label}
              aria-label={`Add sticker: ${s.label}`}
              className="flex aspect-square items-center justify-center rounded-md text-2xl transition-colors hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => {
                onPick(s.emoji);
                setOpen(false);
              }}
            >
              {s.emoji}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
