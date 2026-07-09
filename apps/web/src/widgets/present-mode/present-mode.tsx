"use client";

import { Kbd } from "@prismshot/ui";
import * as React from "react";

import { useAnimationStore } from "@/shared/stores/animation-store";
import { useEditorStore } from "@/shared/stores/editor-store";
import { SlideCanvas } from "@/widgets/editor-canvas";

/**
 * Fullscreen presentation. ←/→ navigate slides, Space plays/replays the
 * typing animation on the current slide, Esc exits.
 */
export function PresentMode({ onExit }: { onExit: () => void }) {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const setActiveSlide = useEditorStore((s) => s.setActiveSlide);
  const startIndex = Math.max(0, doc.slides.findIndex((s) => s.id === activeSlideId));
  const [index, setIndex] = React.useState(startIndex);

  const slide = doc.slides[Math.min(index, doc.slides.length - 1)]!;

  React.useEffect(() => {
    useAnimationStore.getState().restart();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        useAnimationStore.getState().stop();
        onExit();
      } else if (e.key === "ArrowRight") {
        setIndex((i) => Math.min(i + 1, doc.slides.length - 1));
        useAnimationStore.getState().restart();
      } else if (e.key === "ArrowLeft") {
        setIndex((i) => Math.max(i - 1, 0));
        useAnimationStore.getState().restart();
      } else if (e.key === " ") {
        e.preventDefault();
        const s = useAnimationStore.getState();
        if (s.playing) s.pause();
        else if (s.progress >= 1) s.restart();
        else s.play();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      useAnimationStore.getState().stop();
    };
  }, [doc.slides.length, onExit]);

  // Keep the editor on the slide we presented last.
  React.useEffect(() => {
    const id = doc.slides[index]?.id;
    if (id) setActiveSlide(id);
  }, [index, doc.slides, setActiveSlide]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background">
      <SlideCanvas slide={slide} interactive={false} />
      <div className="absolute bottom-6 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="font-mono">
          {index + 1} / {doc.slides.length}
        </span>
        <span>
          <Kbd>←</Kbd> <Kbd>→</Kbd> slides
        </span>
        <span>
          <Kbd>Space</Kbd> play
        </span>
        <span>
          <Kbd>Esc</Kbd> exit
        </span>
      </div>
    </div>
  );
}
