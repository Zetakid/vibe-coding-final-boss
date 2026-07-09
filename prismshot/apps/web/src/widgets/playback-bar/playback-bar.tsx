"use client";

import { Button, Label, Slider, Switch, Tooltip, TooltipContent, TooltipTrigger } from "@prismshot/ui";
import { Clapperboard, Pause, Play, Presentation, RotateCcw } from "lucide-react";
import * as React from "react";

import { exportGif } from "@/features/export-image/export-gif";
import { sceneTitle } from "@/entities/scene";
import { useAnimationStore } from "@/shared/stores/animation-store";
import { activeSlide, firstCodeElement, useEditorStore } from "@/shared/stores/editor-store";
import { exportFrameRef } from "@/widgets/editor-canvas";

const SPEEDS = [
  { label: "0.5×", cps: 15 },
  { label: "1×", cps: 30 },
  { label: "2×", cps: 60 },
  { label: "4×", cps: 120 },
];

export function PlaybackBar({ onPresent }: { onPresent: () => void }) {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const anim = useAnimationStore();
  const [recording, setRecording] = React.useState<number | null>(null);

  const targetCode = firstCodeElement(activeSlide({ doc, activeSlideId }))?.snippet.code ?? "";

  // rAF driver: advances progress while playing.
  React.useEffect(() => {
    if (!anim.playing) return;
    let raf = 0;
    let last = performance.now();
    const total = Math.max(1, targetCode.length);
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const state = useAnimationStore.getState();
      const next = state.progress + (dt * state.cps) / total;
      if (next >= 1) {
        if (state.loop) state.setProgress(0);
        else {
          state.stop();
          return;
        }
      } else {
        state.setProgress(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [anim.playing, targetCode.length]);

  const record = async () => {
    const node = exportFrameRef.current;
    if (!node || recording !== null || !targetCode) return;
    anim.pause();
    setRecording(0);
    try {
      await exportGif(node, targetCode, sceneTitle(doc), anim.cps, (p) =>
        setRecording(Math.round(p * 100)),
      );
    } catch (err) {
      console.error("GIF export failed", err);
    } finally {
      setRecording(null);
      useAnimationStore.getState().stop();
    }
  };

  return (
    <div className="flex h-12 shrink-0 items-center gap-3 border-t border-border bg-surface px-4">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="secondary"
            size="icon"
            aria-label={anim.playing ? "Pause" : "Play typing animation"}
            onClick={() => (anim.playing ? anim.pause() : anim.play())}
            disabled={recording !== null}
          >
            {anim.playing ? <Pause /> : <Play />}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{anim.playing ? "Pause" : "Play typing animation"}</TooltipContent>
      </Tooltip>

      <Button
        variant="ghost"
        size="icon"
        aria-label="Restart"
        onClick={anim.restart}
        disabled={recording !== null}
      >
        <RotateCcw />
      </Button>

      <Slider
        value={[anim.progress * 100]}
        onValueChange={([v]) => anim.setProgress((v ?? 100) / 100)}
        min={0}
        max={100}
        step={1}
        className="max-w-64"
        aria-label="Animation progress"
      />

      <div className="flex items-center gap-1" role="group" aria-label="Playback speed">
        {SPEEDS.map((s) => (
          <Button
            key={s.label}
            variant={anim.cps === s.cps ? "secondary" : "ghost"}
            size="sm"
            className="px-2 font-mono text-xs"
            onClick={() => anim.setCps(s.cps)}
          >
            {s.label}
          </Button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <Switch id="loop" checked={anim.loop} onCheckedChange={anim.setLoop} />
        <Label htmlFor="loop" className="text-xs text-muted-foreground">
          Loop
        </Label>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={record} disabled={recording !== null}>
          <Clapperboard />
          {recording === null ? "Record GIF" : `Rendering… ${recording}%`}
        </Button>
        <Button variant="outline" size="sm" onClick={onPresent}>
          <Presentation /> Present
        </Button>
      </div>
    </div>
  );
}
