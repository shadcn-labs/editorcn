"use client";

import { Sparkles } from "lucide-react";

import { useToolbar, useToolbarEditor } from "../core/context";
import { extensionPresent } from "../core/detection";
import { useEditable, useEditorState } from "../core/editor-state";
import type { ToolbarComponentProps } from "../core/types";
import { Button } from "../ui/button";

export interface AiToolbarProps extends ToolbarComponentProps {
  label?: string;
}

export const AiToolbar = ({
  className,
  editor: editorProp,
  label: labelProp,
}: AiToolbarProps) => {
  const { labels } = useToolbar();
  const label = labelProp ?? labels.aiAsk;
  const editor = useToolbarEditor(editorProp);
  const editable = useEditable(editor);

  const unavailable =
    useEditorState(
      editor,
      (edit) =>
        edit.isDestroyed ||
        !extensionPresent(edit, "ai") ||
        !edit.can().aiOpen()
    ) ?? true;
  const disabled = unavailable || !editable;

  return (
    <Button
      className={className}
      size="icon-sm"
      disabled={disabled}
      tooltip={label}
      onClick={() => {
        if (editor && !editor.isDestroyed && !disabled) {
          editor.commands.aiOpen();
        }
      }}
    >
      <Sparkles />
    </Button>
  );
};
