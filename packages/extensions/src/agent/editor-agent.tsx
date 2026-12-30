"use client";

import type { Editor } from "@tiptap/core";
import { usePart, usePrimitive } from "@ui-sdk/react/primitive";
import type { PartProps } from "@ui-sdk/react/primitive";

import { editorAgent } from ".";
import type { EditorAgentOptions } from ".";

export interface EditorAgentProps extends PartProps<
  "div",
  { readOnly: boolean }
> {
  editor: Editor | null;
  label: string;
  onValueChange?: EditorAgentOptions["onValueChange"];
}

export const EditorAgent = ({
  editor,
  label,
  onValueChange,
  ...props
}: EditorAgentProps) => {
  const handle = usePrimitive(editorAgent, { editor, onValueChange });
  return usePart(handle, "root", {}, { "aria-label": label, ...props }, "div");
};
