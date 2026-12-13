"use client";

import { RichTextEditor } from "@editorcn/editor";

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

export const Toolbar = ({ disabled }: { disabled?: boolean }) => (
  <fieldset
    className={`border-input flex min-w-0 items-center gap-1 border-b px-1 py-1 ${BUTTONS}`}
    disabled={disabled}
  >
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Bold />
      <RichTextEditor.Italic />
      <RichTextEditor.Link />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.BulletList />
      <RichTextEditor.OrderedList />
    </RichTextEditor.ControlsGroup>
  </fieldset>
);
