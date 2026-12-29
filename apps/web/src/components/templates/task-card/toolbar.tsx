"use client";

import { RichTextEditor, useRichTextEditorContext } from "@editorcn/editor";
import { useEditorState } from "@tiptap/react";
import { ListChecksIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const BUTTONS = [
  "[&_.rte-controls-group>button]:size-7!",
  "[&_.rte-controls-group>button]:rounded-md!",
  "[&_.rte-controls-group>button:hover]:bg-muted!",
  "[&_.rte-controls-group>button[aria-pressed=true]]:bg-muted!",
  "[&_.rte-controls-group>button[aria-pressed=true]]:text-foreground!",
  "[&_.rte-controls-group>button[aria-pressed=true]]:shadow-none!",
  "[&_.rte-controls-group>button[data-state=on]]:bg-muted!",
  "[&_.rte-controls-group>button[data-state=on]]:text-foreground!",
  "[&_.rte-controls-group>button[data-state=on]]:shadow-none!",
  "[&_.rte-editor-icon]:size-4!",
].join(" ");

const ChecklistButton = () => {
  const { editor } = useRichTextEditorContext();
  const active =
    useEditorState({
      editor,
      selector: ({ editor: e }) => e?.isActive("taskList") ?? false,
    }) ?? false;
  return (
    <button
      aria-label="Checklist"
      aria-pressed={active}
      className={cn(
        "text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 inline-flex size-7 items-center justify-center rounded-md outline-none focus-visible:ring-2",
        active && "bg-muted text-foreground"
      )}
      onClick={() => editor?.chain().focus().toggleTaskList().run()}
      onMouseDown={(event) => event.preventDefault()}
      title="Checklist"
      type="button"
    >
      <ListChecksIcon className="size-4" />
    </button>
  );
};

export const Toolbar = () => (
  <div className={`flex min-w-0 items-center ${BUTTONS}`}>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Bold />
      <RichTextEditor.Italic />
      <RichTextEditor.Code />
      <RichTextEditor.Link />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.BulletList />
      <ChecklistButton />
    </RichTextEditor.ControlsGroup>
  </div>
);
