"use client";

import { VideoIcon } from "lucide-react";

import { useToolbarEditor } from "../core/context";
import { extensionPresent } from "../core/detection";
import { useEditable, useEditorState } from "../core/editor-state";
import type { ToolbarComponentProps } from "../core/types";
import { Button } from "../ui/button";

export interface VideoToolbarProps extends ToolbarComponentProps {
  label?: string;
}

export const VideoToolbar = ({
  className,
  editor: editorProp,
  label = "Video",
}: VideoToolbarProps) => {
  const editor = useToolbarEditor(editorProp);
  const editable = useEditable(editor);

  const unavailable =
    useEditorState(
      editor,
      (edit) =>
        edit.isDestroyed ||
        !extensionPresent(edit, "video") ||
        !edit.can().setVideo("")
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
            .setVideo(
              "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
            )
            .run();
        }
      }}
    >
      <VideoIcon />
    </Button>
  );
};
