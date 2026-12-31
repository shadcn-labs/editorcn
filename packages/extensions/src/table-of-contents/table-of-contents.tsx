"use client";

import type { Editor } from "@tiptap/core";
import type { TableOfContentData } from "@tiptap/extension-table-of-contents";
import { useCallback, useState, useSyncExternalStore } from "react";

import { cn } from "../ui/utils";

const BAR_WIDTHS = ["w-5", "w-3.5", "w-2"];

const empty: TableOfContentData = [];
const serverSnapshot = () => empty;

export interface TableOfContentsProps {
  align?: "center" | "start";
  className?: string;
  editor: Editor | null;
  side?: "left" | "right";
}

export const TableOfContents = ({
  align = "start",
  className,
  editor,
  side = "left",
}: TableOfContentsProps) => {
  const [open, setOpen] = useState(false);
  const storage = editor?.storage.documentOutline;
  const subscribe = useCallback(
    (notify: () => void) => {
      storage?.listeners.add(notify);
      return () => storage?.listeners.delete(notify);
    },
    [storage]
  );
  const anchors = useSyncExternalStore(
    subscribe,
    () => storage?.anchors ?? empty,
    serverSnapshot
  );
  if (!anchors.length) {
    return null;
  }

  const topLevel = Math.min(...anchors.map((anchor) => anchor.level));
  const show = () => setOpen(true);
  const hide = () => setOpen(false);

  return (
    <nav
      aria-label="Table of contents"
      className={cn("relative w-5", className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          hide();
        }
      }}
      onFocus={show}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          hide();
        }
      }}
      onMouseEnter={show}
      onMouseLeave={hide}
    >
      <div
        aria-hidden
        className={cn(
          "flex max-h-[50svh] flex-col gap-2.5 overflow-hidden py-2 transition-opacity duration-150 ease-out motion-reduce:transition-none",
          side === "right" && "items-end",
          open && "opacity-0"
        )}
      >
        {anchors.map((anchor) => (
          <span
            className={cn(
              "h-0.5 shrink-0 rounded-full bg-muted-foreground/30 transition-colors duration-150 ease-out motion-reduce:transition-none",
              BAR_WIDTHS[Math.min(anchor.level - topLevel, 2)],
              anchor.isActive && "bg-foreground"
            )}
            key={anchor.id}
          />
        ))}
      </div>
      <ul
        className={cn(
          "absolute z-20 max-h-[70svh] w-56 overflow-y-auto overscroll-contain ec-ext-popover-content animate-none p-1 [scrollbar-width:none]",
          "transition-[opacity,translate] duration-150 ease-out motion-reduce:transition-none",
          align === "center" ? "top-1/2 -translate-y-1/2" : "top-0",
          side === "left" ? "left-0" : "right-0",
          !open && "pointer-events-none opacity-0",
          !open && (side === "left" ? "-translate-x-1" : "translate-x-1")
        )}
      >
        {anchors.map((anchor) => (
          <li key={anchor.id}>
            <a
              aria-current={anchor.isActive ? "location" : undefined}
              className="block truncate rounded-md py-1 pr-2 text-[0.8125rem] leading-5 text-muted-foreground no-underline outline-none hover:bg-primary/6 hover:text-foreground focus-visible:bg-primary/6 focus-visible:text-foreground aria-[current=location]:font-medium aria-[current=location]:text-foreground"
              href={`#${encodeURIComponent(anchor.id)}`}
              onClick={(event) => {
                if (
                  event.metaKey ||
                  event.ctrlKey ||
                  event.altKey ||
                  event.shiftKey
                ) {
                  return;
                }
                event.preventDefault();
                storage?.scrollToAnchor(anchor.id);
              }}
              style={{
                paddingInlineStart: `${0.5 + (anchor.level - topLevel) * 0.75}rem`,
              }}
              title={anchor.textContent}
            >
              {anchor.textContent}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
