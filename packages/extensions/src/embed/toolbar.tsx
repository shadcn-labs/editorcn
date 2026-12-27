"use client";

import { SquarePlay } from "lucide-react";

import { useToolbarEditor } from "../core/context";
import { extensionPresent } from "../core/detection";
import { useEditable, useEditorState } from "../core/editor-state";
import type { ToolbarComponentProps } from "../core/types";
import { Button } from "../ui/button";

export interface EmbedToolbarProps extends ToolbarComponentProps {
  label?: string;
}

export const EmbedToolbar = ({
  className,
  editor: editorProp,
  label = "Embed",
}: EmbedToolbarProps) => {
  const editor = useToolbarEditor(editorProp);
  const editable = useEditable(editor);

  const unavailable =
    useEditorState(
      editor,
      (edit) =>
        edit.isDestroyed ||
        !extensionPresent(edit, "embed") ||
        !edit.can().setEmbed("youtube")
    ) ?? true;
  const disabled = unavailable || !editable;

  return (
    <Button
      aria-label={label}
      className={className}
      size="icon-sm"
      disabled={disabled}
      tooltip={label}
      onClick={() => {
        if (editor && !editor.isDestroyed && !disabled) {
          editor.chain().focus().setEmbed("youtube").run();
        }
      }}
    >
      <SquarePlay />
    </Button>
  );
};
