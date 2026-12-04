import { useLayoutEffect, useRef } from "react";

import { useRichTextEditorContext } from "../core/context";
import type { RichTextEditorToolbarProps } from "../core/types";
import { cn } from "../ui/utils";

// Groups draw their separator before themselves, so when the toolbar wraps,
// the first group on each new row would start with a stray separator. CSS
// can't tell which flex item starts a line, so mark those groups here. The
// marker only makes the separator invisible (it keeps its width), so marking
// never changes the layout it was computed from and can't oscillate.
const GROUPS = ":scope > .rte-controls-group";

const useMarkLineStarts = (enabled: boolean) => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const toolbar = ref.current;
    if (!enabled || !toolbar || typeof ResizeObserver === "undefined") {
      return;
    }
    const mark = () => {
      let previous: DOMRect | null = null;
      for (const group of toolbar.querySelectorAll<HTMLElement>(GROUPS)) {
        if (group.getClientRects().length === 0) {
          continue;
        }
        const rect = group.getBoundingClientRect();
        const startsLine = previous !== null && rect.top >= previous.bottom - 1;
        group.toggleAttribute("data-line-start", startsLine);
        previous = rect;
      }
    };
    // Watch the toolbar and every group, so controls appearing or resizing
    // inside a group re-mark rows even when the toolbar's size stays the same.
    const resize = new ResizeObserver(mark);
    const observeAll = () => {
      resize.disconnect();
      resize.observe(toolbar);
      for (const group of toolbar.querySelectorAll<HTMLElement>(GROUPS)) {
        resize.observe(group);
      }
    };
    // Only child list changes: the marker attribute never re-triggers this.
    const mutation = new MutationObserver(() => {
      observeAll();
      mark();
    });
    mutation.observe(toolbar, { childList: true });
    observeAll();
    mark();
    return () => {
      resize.disconnect();
      mutation.disconnect();
    };
  }, [enabled]);

  return ref;
};

export const Toolbar = ({
  children,
  className,
  sticky,
  stickyOffset = 0,
}: RichTextEditorToolbarProps) => {
  const { variant, editable } = useRichTextEditorContext();
  const ref = useMarkLineStarts(editable);

  if (!editable) {
    return null;
  }

  return (
    <div
      ref={ref}
      className={cn(
        "rte-toolbar ec-rte-toolbar top-[var(--rte-sticky-offset,0px)] z-1 flex flex-wrap items-center justify-center",
        "[@media(max-width:640px)]:justify-start [@media(max-width:640px)]:flex-nowrap [@media(max-width:640px)]:overflow-x-auto [@media(max-width:640px)]:[--rte-toolbar-fade-end:1.5rem] [@media(max-width:640px)]:[-ms-overflow-style:none] [@media(max-width:640px)]:[-webkit-overflow-scrolling:touch] [@media(max-width:640px)]:[mask-image:linear-gradient(to_right,transparent,black_var(--rte-toolbar-fade-start),black_calc(100%-var(--rte-toolbar-fade-end)),transparent)] [@media(max-width:640px)]:[scrollbar-width:none] [@media(max-width:640px)]:[&::-webkit-scrollbar]:hidden [@media(max-width:640px)]:supports-[animation-timeline:scroll()]:[--rte-toolbar-fade-end:0px] [@media(max-width:640px)]:supports-[animation-timeline:scroll()]:animate-rte-toolbar-fade [@media(max-width:640px)]:supports-[animation-timeline:scroll()]:[animation-timeline:scroll(self_inline)]",
        variant !== "default" && `rte-toolbar--${variant}`,
        variant === "default" && "ec-rte-toolbar-variant-default",
        variant === "subtle" && "ec-rte-toolbar-variant-subtle",
        variant === "compact" && "ec-rte-toolbar-variant-compact",
        sticky && "ec-rte-toolbar-sticky sticky",
        sticky && variant === "default" && "ec-rte-toolbar-sticky-default",
        className
      )}
      data-sticky={sticky ? "" : undefined}
      style={sticky ? { top: stickyOffset } : undefined}
    >
      {children}
    </div>
  );
};
