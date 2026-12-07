"use client";

import type { Editor } from "@tiptap/core";
import { ReactRenderer } from "@tiptap/react";
import { useEffect, useRef } from "react";

import { PopoverContent } from "../ui/popover-content";
import { EmojiPicker } from "./picker";

interface EmojiPickerMenuProps {
  editor: Editor;
  onClose: () => void;
  position: number;
}

const MARGIN = 8;
const OFFSET = 6;

const clamp = (value: number, size: number, limit: number) =>
  Math.max(MARGIN, Math.min(value, limit - size - MARGIN));

const EmojiPickerMenu = ({
  editor,
  onClose,
  position,
}: EmojiPickerMenuProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const place = () => {
      const node = ref.current;
      if (node?.isConnected && !editor.isDestroyed) {
        const caret = editor.view.coordsAtPos(position);
        const { offsetHeight: height, offsetWidth: width } = node;
        const below = window.innerHeight - caret.bottom - OFFSET - MARGIN;
        const above = caret.top - OFFSET - MARGIN;
        const top =
          below < height && above > below
            ? caret.top - OFFSET - height
            : caret.bottom + OFFSET;
        node.style.left = `${clamp(caret.left, width, window.innerWidth)}px`;
        node.style.top = `${clamp(top, height, window.innerHeight)}px`;
        node.style.opacity = "1";
      }
      frame = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(frame);
  }, [editor, position]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) {
        onClose();
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      data-ext-floating
      style={{
        left: 0,
        opacity: 0,
        position: "fixed",
        top: 0,
        zIndex: 60,
      }}
    >
      <PopoverContent
        role="dialog"
        aria-label="Emoji"
        className="ec-ext-emoji-popover"
      >
        <EmojiPicker
          onSelect={(emoji) => {
            onClose();
            editor.chain().focus().insertContentAt(position, emoji).run();
          }}
        />
      </PopoverContent>
    </div>
  );
};

export const openEmojiPicker = (editor: Editor) => {
  const position = editor.state.selection.from;
  let renderer: ReactRenderer<unknown, EmojiPickerMenuProps> | null = null;

  const close = () => {
    if (!renderer) {
      return;
    }
    editor.off("destroy", close);
    renderer.element.remove();
    renderer.destroy();
    renderer = null;
    if (!editor.isDestroyed) {
      editor.commands.focus();
    }
  };

  renderer = new ReactRenderer(EmojiPickerMenu, {
    editor,
    props: { editor, onClose: close, position },
  });
  document.body.append(renderer.element);
  editor.on("destroy", close);
};
