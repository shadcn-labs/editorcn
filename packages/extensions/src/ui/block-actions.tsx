import { useLayoutEffect, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";

const useAnchorRect = (ref: RefObject<HTMLElement | null>, active: boolean) => {
  const [rect, setRect] = useState<DOMRect | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!active || !el) {
      setRect(null);
      return;
    }
    const update = () => setRect(el.getBoundingClientRect());
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [active, ref]);

  return rect;
};

export interface BlockActionsProps {
  align?: "left" | "right";
  anchorRef: RefObject<HTMLElement | null>;
  children: ReactNode;
  open: boolean;
}

export const BlockActions = ({
  align = "right",
  anchorRef,
  children,
  open,
}: BlockActionsProps) => {
  const anchor = useAnchorRect(anchorRef, open);

  if (!open || !anchor) {
    return null;
  }

  return createPortal(
    <div
      className="ext-embed-actions fixed z-60 flex ec-ext-embed-actions items-center"
      style={{
        top: anchor.bottom + 8,
        ...(align === "left"
          ? { left: Math.max(anchor.left, 8) }
          : { right: window.innerWidth - anchor.right }),
      }}
    >
      {children}
    </div>,
    document.body
  );
};
