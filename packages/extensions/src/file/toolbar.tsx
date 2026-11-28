"use client";

import { PaperclipIcon } from "lucide-react";

import { useToolbarEditor } from "../core/context";
import { extensionPresent } from "../core/detection";
import { useEditable, useEditorState } from "../core/editor-state";
import type { ToolbarComponentProps } from "../core/types";
import { Button } from "../ui/button";

export interface FileToolbarProps extends ToolbarComponentProps {
  label?: string;
}

export const FileToolbar = ({
  className,
  editor: editorProp,
  label = "File",
}: FileToolbarProps) => {
  const editor = useToolbarEditor(editorProp);
  const editable = useEditable(editor);

  const unavailable =
    useEditorState(
      editor,
      (edit) =>
        edit.isDestroyed ||
        !extensionPresent(edit, "file") ||
        !edit.can().setFile({ id: null })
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
          editor
            .chain()
            .focus()
            .setFile({
              id: null,
              name: "file.pdf",
              size: 0,
              type: "application/pdf",
            })
            .run();
        }
      }}
    >
      <PaperclipIcon />
    </Button>
  );
};
