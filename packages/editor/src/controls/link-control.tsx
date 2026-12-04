import { useEditorState } from "@tiptap/react";
import * as React from "react";
import { useCallback, useState } from "react";

import { useRichTextEditorContext } from "../core/context";
import { Button } from "../primitives/base/button";
import { Input } from "../primitives/base/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../primitives/base/popover";
import { Toggle } from "../primitives/base/toggle";
import { TooltipTrigger } from "../primitives/base/tooltip";

export const LinkControl = () => {
  const { editor, icons, labels, tooltip } = useRichTextEditorContext();
  const [url, setUrl] = useState("");
  const [open, setOpen] = useState(false);

  const active = useEditorState({
    editor: editor ?? null,
    selector: (ctx) =>
      ctx.editor && !ctx.editor.isDestroyed
        ? ctx.editor.isActive("link")
        : false,
  });

  const handleOpen = useCallback(
    (isOpen: boolean) => {
      if (isOpen) {
        const linkData = editor?.getAttributes("link");
        setUrl(linkData?.href || "");
      } else {
        setUrl("");
      }
      setOpen(isOpen);
    },
    [editor]
  );

  const handleSave = () => {
    if (!editor || editor.isDestroyed || !editor.isEditable) {
      setOpen(false);
      return;
    }
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: url })
        .run();
    }
    setOpen(false);
    setUrl("");
  };

  const handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void = (
    e
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    }
  };

  React.useEffect(() => {
    const handler = () => handleOpen(true);
    window.addEventListener("edit-link", handler);
    return () => window.removeEventListener("edit-link", handler);
  }, [handleOpen]);

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <TooltipTrigger
        handle={tooltip}
        payload={labels.linkControlLabel}
        render={
          <PopoverTrigger
            render={
              <Toggle
                size="sm"
                pressed={active ?? false}
                aria-label={labels.linkControlLabel}
                className="ec-rte-link-trigger"
              />
            }
            onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
          >
            {icons.linkControlIcon}
          </PopoverTrigger>
        }
      />
      <PopoverContent className="ec-rte-link-popover">
        <div className="rte-link-editor flex items-center ec-rte-link-editor">
          <Input
            type="url"
            placeholder={labels.linkEditorInputPlaceholder}
            aria-label={labels.linkEditorInputLabel}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            className="rte-link-editor-input ec-rte-link-editor-input flex-1"
          />
          <Button
            size="sm"
            variant="default"
            onClick={handleSave}
            className="rte-link-editor-save ec-rte-link-editor-save"
          >
            {labels.linkEditorSave}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
