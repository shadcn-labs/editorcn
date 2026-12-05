"use client";

import { Smile } from "lucide-react";
import { useState } from "react";

import { useToolbar, useToolbarEditor } from "../core/context";
import { useEditorState } from "../core/editor-state";
import type { ToolbarComponentProps } from "../core/types";
import { Button } from "../ui/button";
import { Popover } from "../ui/popover";
import { PopoverContent } from "../ui/popover-content";
import { EmojiPicker } from "./picker";

export const EmojiToolbar = ({
  className,
  editor: editorProp,
}: ToolbarComponentProps) => {
  const { labels } = useToolbar();
  const editor = useToolbarEditor(editorProp);
  const [open, setOpen] = useState(false);

  const disabled =
    useEditorState(editor, (edit) => edit.isDestroyed || !edit.isEditable) ??
    true;

  const insert = (emoji: string) => {
    setOpen(false);
    if (editor && !editor.isDestroyed && editor.isEditable) {
      editor.chain().focus().insertContent(emoji).run();
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      side="bottom"
      align="start"
      sideOffset={6}
      trigger={
        <Button
          aria-label={labels.emoji}
          className={className}
          size="icon-sm"
          disabled={disabled}
          tooltip={labels.emoji}
        >
          <Smile />
        </Button>
      }
    >
      <PopoverContent
        role="dialog"
        aria-label={labels.emoji}
        className="ec-ext-emoji-popover"
      >
        <EmojiPicker onSelect={insert} />
      </PopoverContent>
    </Popover>
  );
};
