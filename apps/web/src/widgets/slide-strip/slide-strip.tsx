"use client";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  cn,
} from "@prismshot/ui";
import { ChevronLeft, ChevronRight, MoreHorizontal, Plus, Trash2 } from "lucide-react";
import * as React from "react";

import { backgroundStyle } from "@/shared/lib/background";
import { computeVirtualWindow, scrollOffsetToReveal } from "@/shared/lib/virtual-window";
import { useEditorStore } from "@/shared/stores/editor-store";

// Thumbnail width (w-24 = 96px) plus the container's gap-3 (12px) between
// flex children — used to translate scroll position into an index range.
const ITEM_WIDTH = 96 + 12;
const OVERSCAN = 6;

function SlideThumb({
  slide,
  index,
  isActive,
  isFirst,
  isLast,
  canDelete,
  onSelect,
  onMove,
  onDelete,
  canvasSize,
}: {
  slide: ReturnType<typeof useEditorStore.getState>["doc"]["slides"][number];
  index: number;
  isActive: boolean;
  isFirst: boolean;
  isLast: boolean;
  canDelete: boolean;
  onSelect: () => void;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
  canvasSize: { width: number; height: number };
}) {
  return (
    <div className="group relative shrink-0">
      <button
        type="button"
        aria-label={`Slide ${index + 1}`}
        aria-current={isActive}
        onClick={onSelect}
        className={cn(
          "relative h-14 w-24 overflow-hidden rounded-md border transition-all",
          isActive ? "border-ring ring-2 ring-ring/50" : "border-border hover:border-ring/50",
        )}
        style={backgroundStyle(slide.background)}
      >
        <span className="absolute bottom-1 left-1.5 rounded bg-black/50 px-1 font-mono text-[10px] text-white/80">
          {index + 1}
        </span>
        {/* miniature element footprint */}
        {slide.elements.slice(0, 4).map((el) => (
          <span
            key={el.id}
            className="absolute rounded-sm bg-black/50"
            style={{
              left: `${(el.x / canvasSize.width) * 100}%`,
              top: `${(el.y / canvasSize.height) * 100}%`,
              width: el.type === "code" ? "45%" : "18%",
              height: el.type === "code" ? "40%" : "12%",
            }}
          />
        ))}
      </button>
      <div className="absolute -right-1 -top-1 opacity-0 transition-opacity group-hover:opacity-100">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="size-5" aria-label={`Slide ${index + 1} actions`}>
              <MoreHorizontal className="size-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem disabled={isFirst} onClick={() => onMove(-1)}>
              <ChevronLeft /> Move left
            </DropdownMenuItem>
            <DropdownMenuItem disabled={isLast} onClick={() => onMove(1)}>
              <ChevronRight /> Move right
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={!canDelete}
              className="text-destructive focus:text-destructive"
              onClick={onDelete}
            >
              <Trash2 /> Delete slide
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

/**
 * Horizontally virtualized: with many slides, only the thumbnails near the
 * current scroll position (plus a small overscan buffer) are ever mounted.
 * Off-screen slides are represented by two flex spacers instead of real
 * nodes, keeping the scrollable width correct without paying for DOM/React
 * overhead on slides nobody's looking at.
 */
export function SlideStrip() {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const setActiveSlide = useEditorStore((s) => s.setActiveSlide);
  const addSlide = useEditorStore((s) => s.addSlide);
  const removeSlide = useEditorStore((s) => s.removeSlide);
  const moveSlide = useEditorStore((s) => s.moveSlide);

  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const [scrollLeft, setScrollLeft] = React.useState(0);
  const [viewportWidth, setViewportWidth] = React.useState(0);

  React.useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setViewportWidth(entry.contentRect.width);
    });
    observer.observe(node);
    setViewportWidth(node.clientWidth);
    return () => observer.disconnect();
  }, []);

  // If adding/selecting a slide lands on one that's scrolled out of view
  // (new slides are always appended at the end — see editor-store's
  // addSlide), bring it into view instead of leaving it unrendered off the
  // visible/virtualized window with no feedback that anything happened.
  React.useEffect(() => {
    const node = scrollRef.current;
    if (!node || viewportWidth === 0) return;
    const index = doc.slides.findIndex((s) => s.id === activeSlideId);
    if (index === -1) return;
    const next = scrollOffsetToReveal({ index, itemSize: ITEM_WIDTH, viewportSize: viewportWidth, scrollOffset: node.scrollLeft });
    if (next !== null) {
      node.scrollLeft = next;
      // Also update the state that drives the virtualized window directly,
      // rather than waiting on the native `scroll` event to round-trip back
      // through the `onScroll` handler — setting `scrollLeft` here doesn't
      // reliably fire (or fires too late relative to this render) when
      // several slides are added back-to-back, which left the newly active
      // slide computed as out of the rendered window despite the DOM
      // element itself having actually scrolled.
      setScrollLeft(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to the active slide changing, not every scroll
  }, [activeSlideId, doc.slides.length, viewportWidth]);

  const { startIndex, endIndex } = computeVirtualWindow({
    scrollOffset: scrollLeft,
    viewportSize: viewportWidth,
    itemSize: ITEM_WIDTH,
    itemCount: doc.slides.length,
    overscan: OVERSCAN,
  });

  const canvasSize = { width: doc.canvas.width, height: doc.canvas.height };

  return (
    <div
      ref={scrollRef}
      onScroll={(e) => setScrollLeft(e.currentTarget.scrollLeft)}
      className="flex h-20 shrink-0 items-center gap-3 overflow-x-auto border-t border-border bg-surface px-4"
    >
      {startIndex > 0 && (
        <div aria-hidden style={{ width: startIndex * ITEM_WIDTH - 12, flexShrink: 0 }} />
      )}
      {doc.slides.slice(startIndex, endIndex).map((slide, localIndex) => {
        const index = startIndex + localIndex;
        return (
          <SlideThumb
            key={slide.id}
            slide={slide}
            index={index}
            isActive={slide.id === activeSlideId}
            isFirst={index === 0}
            isLast={index === doc.slides.length - 1}
            canDelete={doc.slides.length > 1}
            onSelect={() => setActiveSlide(slide.id)}
            onMove={(dir) => moveSlide(slide.id, dir)}
            onDelete={() => removeSlide(slide.id)}
            canvasSize={canvasSize}
          />
        );
      })}
      {endIndex < doc.slides.length && (
        <div aria-hidden style={{ width: (doc.slides.length - endIndex) * ITEM_WIDTH - 12, flexShrink: 0 }} />
      )}
      <Button variant="outline" size="sm" onClick={addSlide} className="shrink-0">
        <Plus /> Slide
      </Button>
    </div>
  );
}
