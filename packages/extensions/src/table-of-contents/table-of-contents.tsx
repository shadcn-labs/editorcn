"use client";

import type { Editor } from "@tiptap/core";
import type { TableOfContentData } from "@tiptap/extension-table-of-contents";
import { useCallback, useSyncExternalStore } from "react";

const empty: TableOfContentData = [];
const serverSnapshot = () => empty;

export const TableOfContents = ({ editor }: { editor: Editor | null }) => {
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
  return (
    <nav aria-label="Table of contents">
      <ul className="space-y-1 text-sm">
        {anchors.map((anchor) => (
          <li
            key={anchor.id}
            style={{ paddingInlineStart: `${anchor.level - 1}rem` }}
          >
            <a
              aria-current={anchor.isActive ? "location" : undefined}
              className="text-muted-foreground hover:underline aria-current:font-medium aria-current:text-foreground"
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
                anchor.dom.scrollIntoView({
                  behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                  ).matches
                    ? "instant"
                    : "smooth",
                  block: "start",
                });
              }}
            >
              {anchor.textContent}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
