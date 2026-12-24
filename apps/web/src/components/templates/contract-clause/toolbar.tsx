"use client";

import { RichTextEditor, useRichTextEditorContext } from "@editorcn/editor";
import { BracesIcon } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { ClauseField } from "./types";

// Quiet ghost buttons on the gray footer: size-8 squares, size-4 icons, and a
// plain white fill for hover and the active format instead of a tinted ring.
const BUTTONS = [
  "[&_.rte-controls-group>button]:size-8!",
  "[&_.rte-controls-group>button]:rounded-md!",
  "[&_.rte-controls-group>button:hover]:bg-background!",
  "[&_.rte-controls-group>button[aria-pressed=true]]:bg-background!",
  "[&_.rte-controls-group>button[aria-pressed=true]]:text-foreground!",
  "[&_.rte-controls-group>button[aria-pressed=true]]:shadow-none!",
  "[&_.rte-controls-group>button[data-state=on]]:bg-background!",
  "[&_.rte-controls-group>button[data-state=on]]:text-foreground!",
  "[&_.rte-controls-group>button[data-state=on]]:shadow-none!",
  "[&_.rte-editor-icon]:size-4!",
].join(" ");

const ITEM =
  "rounded-md py-1 text-[13px] [&_svg:not([class*='size-'])]:size-3.5";

const InsertField = ({ fields }: { fields: ClauseField[] }) => {
  const { editor } = useRichTextEditorContext();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="text-muted-foreground hover:bg-background hover:text-foreground inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium">
        <BracesIcon className="size-4" />
        Insert field
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48 p-1">
        <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
          Fields
        </DropdownMenuLabel>
        {fields.map((field) => (
          <DropdownMenuItem
            key={field.id}
            className={ITEM}
            onClick={() =>
              editor
                ?.chain()
                .focus()
                .insertContent([
                  {
                    attrs: { id: field.id, label: field.label },
                    type: "field",
                  },
                  { text: " ", type: "text" },
                ])
                .run()
            }
          >
            {field.label}
            <span className="text-muted-foreground ml-auto truncate pl-4 text-xs">
              {field.value || "Empty"}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const Toolbar = ({ fields }: { fields: ClauseField[] }) => (
  <div className={`flex min-w-0 items-center ${BUTTONS}`}>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Bold />
      <RichTextEditor.Italic />
      <RichTextEditor.Underline />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.OrderedList />
      <RichTextEditor.BulletList />
    </RichTextEditor.ControlsGroup>
    <InsertField fields={fields} />
  </div>
);
