import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, RefObject } from "react";

import { cn } from "./utils";

export interface BlockResizeOptions {
  blockRef: RefObject<HTMLElement | null>;
  centered: boolean;
  minWidth: number;
  onResize: (width: number | string) => void;
}

export const useBlockResize = ({
  blockRef,
  centered,
  minWidth,
  onResize,
}: BlockResizeOptions) => {
  const dragRef = useRef<{
    side: number;
    startWidth: number;
    startX: number;
  } | null>(null);
  const [dragWidth, setDragWidth] = useState<number | null>(null);

  const start =
    (side: number) => (event: ReactPointerEvent<HTMLDivElement>) => {
      const el = blockRef.current;
      if (!el) {
        return;
      }
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = {
        side: centered ? side * 2 : side,
        startWidth: el.offsetWidth,
        startX: event.clientX,
      };
      setDragWidth(el.offsetWidth);
    };

  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const parent = blockRef.current?.parentElement;
    if (!drag || !parent) {
      return;
    }
    const next = drag.startWidth + (event.clientX - drag.startX) * drag.side;
    setDragWidth(Math.min(Math.max(next, minWidth), parent.clientWidth));
  };

  const end = (event: ReactPointerEvent<HTMLDivElement>) => {
    const parent = blockRef.current?.parentElement;
    event.currentTarget.releasePointerCapture(event.pointerId);
    if (dragRef.current && dragWidth !== null && parent) {
      onResize(
        dragWidth >= parent.clientWidth ? "100%" : Math.round(dragWidth)
      );
    }
    dragRef.current = null;
    setDragWidth(null);
  };

  return { dragWidth, end, move, start };
};

export interface BlockResizeHandlesProps {
  resize: ReturnType<typeof useBlockResize>;
  selected: boolean;
}

export const BlockResizeHandles = ({
  resize,
  selected,
}: BlockResizeHandlesProps) => {
  const active = resize.dragWidth !== null;

  return [-1, 1].map((side) => (
    <div
      aria-hidden
      className={cn(
        "ext-embed-resize absolute inset-y-0 z-10 flex ec-ext-embed-resize cursor-col-resize touch-none items-center",
        side < 0 ? "left-0 justify-start" : "right-0 justify-end",
        active && "ext-embed-resize--active"
      )}
      key={side}
      onPointerCancel={resize.end}
      onPointerDown={resize.start(side)}
      onPointerMove={resize.move}
      onPointerUp={resize.end}
    >
      <div
        className={cn(
          "ext-embed-resize-bar ec-ext-embed-resize-bar",
          (selected || active) &&
            "ext-embed-resize-bar--visible ec-ext-embed-resize-bar-visible"
        )}
      />
    </div>
  ));
};
