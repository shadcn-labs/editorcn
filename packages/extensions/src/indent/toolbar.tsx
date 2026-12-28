"use client";

import { IndentDecrease, IndentIncrease } from "lucide-react";

import { useToolbar, useToolbarEditor } from "../core/context";
import { extensionPresent } from "../core/detection";
import { useEditable, useEditorState } from "../core/editor-state";
import type { ToolbarComponentProps } from "../core/types";
import { Button } from "../ui/button";

const useIndentState = (
  editorProp: ToolbarComponentProps["editor"],
  direction: "indent" | "outdent"
) => {
  const editor = useToolbarEditor(editorProp);
  const editable = useEditable(editor);
  const disabled =
    useEditorState(
      editor,
      (edit) =>
        edit.isDestroyed ||
        !extensionPresent(edit, "indent") ||
        !edit.can()[direction]()
    ) ?? true;

  return {
    disabled: disabled || !editable,
    run: () => {
      if (editor?.isEditable) {
        editor.chain().focus()[direction]().run();
      }
    },
  };
};

export const IndentControl = ({ className, editor }: ToolbarComponentProps) => {
  const { labels } = useToolbar();
  const { disabled, run } = useIndentState(editor, "indent");

  return (
    <Button
      aria-label={labels.indent}
      className={className}
      disabled={disabled}
      onClick={run}
      size="icon-sm"
      tooltip={labels.indent}
    >
      <IndentIncrease />
    </Button>
  );
};

export const OutdentControl = ({
  className,
  editor,
}: ToolbarComponentProps) => {
  const { labels } = useToolbar();
  const { disabled, run } = useIndentState(editor, "outdent");

  return (
    <Button
      aria-label={labels.outdent}
      className={className}
      disabled={disabled}
      onClick={run}
      size="icon-sm"
      tooltip={labels.outdent}
    >
      <IndentDecrease />
    </Button>
  );
};
