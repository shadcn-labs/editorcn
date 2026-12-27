import type { Editor } from "@tiptap/react";
import { useEffect, useRef } from "react";

import { TextAlignSelector } from "./bubble-menu/align-selector";
import { ColorSelector } from "./bubble-menu/color-selector";
import { LinkSelector } from "./bubble-menu/link-selector";
import { NodeSelector } from "./bubble-menu/node-selector";
import { TextButtons } from "./bubble-menu/text-buttons";
import { useOptionalBlockEditorContext } from "./core/context";
import { IconPlaceholder } from "./icons/icon-placeholder";
import { Button, Separator } from "./ui";

export interface BottomBarProps {
  editor: Editor;
}

const SCROLLABLE = /auto|scroll|overlay|hidden/;

const findScrollParent = (element: HTMLElement) => {
  for (
    let parent = element.parentElement;
    parent && parent !== document.body && parent !== document.documentElement;
    parent = parent.parentElement
  ) {
    if (SCROLLABLE.test(getComputedStyle(parent).overflowY)) {
      return parent;
    }
  }
  return null;
};

export const BottomBar = ({ editor }: BottomBarProps) => {
  const barRef = useRef<HTMLDivElement>(null);
  const items = useOptionalBlockEditorContext()?.bubbleMenuItems;

  useEffect(() => {
    const viewport = window.visualViewport;
    const bar = barRef.current;
    if (!viewport || !bar) {
      return;
    }
    const scroller = findScrollParent(bar);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bottom = scroller
          ? scroller.getBoundingClientRect().top +
            scroller.clientTop +
            scroller.clientHeight
          : window.innerHeight;
        const inset = bottom - viewport.offsetTop - viewport.height;
        bar.style.setProperty(
          "--block-editor-keyboard-inset",
          `${Math.max(0, inset)}px`
        );
      });
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    window.addEventListener("scroll", update, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      window.removeEventListener("scroll", update, { capture: true });
    };
  }, []);

  const handleAdd = () => {
    const { $from } = editor.state.selection;
    const chain = editor.chain().focus();
    if ($from.depth > 0 && $from.parent.textContent) {
      const pos = $from.after();
      chain
        .insertContentAt(pos, { type: "paragraph" })
        .setTextSelection(pos + 1);
    }
    chain.insertContent("/").run();
  };

  const hasTextAlign = editor.extensionManager.extensions.some(
    (ext) => ext.name === "textAlign"
  );

  return (
    <div
      ref={barRef}
      data-editor-dock
      className="block-editor-bottom-bar sticky bottom-(--block-editor-keyboard-inset,0px) z-20 hidden ec-block-editor-bottom-bar before:pointer-events-none before:absolute before:top-0 before:bottom-0 before:left-0 before:z-1 before:content-[''] after:pointer-events-none after:absolute after:top-0 after:right-0 after:bottom-0 after:z-1 after:content-[''] [@media(hover:none)_and_(pointer:coarse)]:block [&_.block-editor-bubble-dropdown]:top-auto [&_.block-editor-bubble-dropdown]:bottom-full [&_.block-editor-bubble-dropdown]:left-2 [&_.block-editor-bubble-dropdown]:origin-bottom-left [&_.block-editor-bubble-dropdown]:overflow-y-auto"
    >
      <div className="block-editor-bottom-bar-scroll flex ec-block-editor-bottom-bar-scroll items-center overflow-x-auto [&::-webkit-scrollbar]:hidden [&>div]:static!">
        {items && (
          <>
            {items}
            <Separator />
          </>
        )}
        <Button
          aria-label="Add block"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleAdd}
        >
          <IconPlaceholder
            lucide="Plus"
            tabler="IconPlus"
            hugeicons="PlusSignIcon"
            phosphor="PlusIcon"
            remixicon="RiAddLine"
          />
        </Button>
        <NodeSelector editor={editor} />
        <Separator />
        <TextButtons editor={editor} />
        <Separator />
        <ColorSelector editor={editor} />
        <LinkSelector editor={editor} />
        {hasTextAlign && (
          <>
            <Separator />
            <TextAlignSelector editor={editor} />
          </>
        )}
      </div>
    </div>
  );
};
