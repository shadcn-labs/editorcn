"use client";

import { RichTextEditor } from "@editorcn/editor";
import type { JSONContent } from "@tiptap/core";
import { Placeholder } from "@tiptap/extension-placeholder";
import { useEditor } from "@tiptap/react";
import { CheckIcon } from "lucide-react";
import { Suspense, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import { Toolbar } from "./toolbar";
import type { Task, TaskCardProps } from "./types";
import {
  ITEM,
  PRIORITIES,
  STATUSES,
  TASK_EXTENSIONS,
  countChecklist,
} from "./utils";

import "@editorcn/editor/style.css";

const PropertyMenu = <T extends string>({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: T) => void;
  options: {
    className: string;
    Icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: T;
  }[];
  value: T;
}) => {
  const current =
    options.find((option) => option.value === value) ?? options[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label={`${label}: ${current.label}`}
          className="h-7 gap-1.5 rounded-md px-2 text-xs font-medium shadow-none"
          size="sm"
          variant="outline"
        >
          <current.Icon className={cn("size-3.5", current.className)} />
          {current.label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-40 p-1">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            className={ITEM}
            onClick={() => onChange(option.value)}
          >
            <option.Icon className={option.className} />
            {option.label}
            {option.value === value && <CheckIcon className="ml-auto" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const TaskCardInner = ({
  className,
  id,
  initialTask,
  onChange,
  placeholder = "Add a description, or a checklist with [ ]…",
}: TaskCardProps) => {
  const headingId = useId();
  const [title, setTitle] = useState(initialTask?.title ?? "");
  const [status, setStatus] = useState(initialTask?.status ?? "todo");
  const [priority, setPriority] = useState(initialTask?.priority ?? "none");
  const [checklist, setChecklist] = useState({ done: 0, total: 0 });
  const task = useRef<Omit<Task, "description">>({
    priority: initialTask?.priority ?? "none",
    status: initialTask?.status ?? "todo",
    title: initialTask?.title ?? "",
  });

  const editor = useEditor({
    content: initialTask?.description ?? "",
    extensions: [...TASK_EXTENSIONS, Placeholder.configure({ placeholder })],
    immediatelyRender: false,
    onCreate: ({ editor: e }) => setChecklist(countChecklist(e.getJSON())),
    onUpdate: ({ editor: e }) => {
      const description = structuredClone(e.getJSON()) as JSONContent;
      setChecklist(countChecklist(description));
      onChange?.({ ...task.current, description });
    },
    shouldRerenderOnTransaction: false,
  });

  const update = (patch: Partial<Omit<Task, "description">>) => {
    task.current = { ...task.current, ...patch };
    if (editor && !editor.isDestroyed) {
      onChange?.({
        ...task.current,
        description: structuredClone(editor.getJSON()) as JSONContent,
      });
    }
  };

  const progress = checklist.total ? checklist.done / checklist.total : 0;

  return (
    <article
      aria-labelledby={headingId}
      className={cn(
        "border-border/60 bg-muted/50 flex flex-col overflow-hidden rounded-xl border p-1",
        className
      )}
    >
      <header className="flex min-h-9 shrink-0 items-center justify-between gap-2 px-2.5 pb-1">
        <span className="text-muted-foreground font-mono text-xs">
          {id ?? "Task"}
        </span>
        {checklist.total > 0 && (
          <span className="bg-background border-border/60 text-muted-foreground flex items-center gap-2 rounded-full border px-2 py-0.5 text-xs tabular-nums">
            <span
              aria-hidden
              className="bg-muted relative h-1.5 w-10 overflow-hidden rounded-full"
            >
              <span
                className="bg-primary absolute inset-y-0 left-0 rounded-full transition-[width]"
                style={{ width: `${progress * 100}%` }}
              />
            </span>
            {checklist.done}/{checklist.total}
          </span>
        )}
      </header>
      <RichTextEditor
        className="flex min-h-0 flex-1 flex-col rounded-none! border-0! bg-transparent!"
        editor={editor}
        variant="compact"
      >
        <div className="border-border/60 bg-card dark:bg-background/60 flex min-h-0 flex-1 flex-col rounded-lg border">
          <div className="flex flex-col gap-3 px-4 pt-4">
            <textarea
              aria-label="Title"
              className="placeholder:text-muted-foreground/60 field-sizing-content w-full resize-none overflow-hidden bg-transparent text-lg leading-snug font-semibold outline-none"
              id={headingId}
              onChange={(event) => {
                const next = event.target.value.replaceAll("\n", " ");
                setTitle(next);
                update({ title: next });
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  editor?.commands.focus("start");
                }
              }}
              placeholder="Task title"
              rows={1}
              value={title}
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <PropertyMenu
                label="Status"
                onChange={(next) => {
                  setStatus(next);
                  update({ status: next });
                }}
                options={STATUSES}
                value={status}
              />
              <PropertyMenu
                label="Priority"
                onChange={(next) => {
                  setPriority(next);
                  update({ priority: next });
                }}
                options={PRIORITIES}
                value={priority}
              />
            </div>
          </div>
          <RichTextEditor.Content className="[&_.ProseMirror]:min-h-32! [&_.ProseMirror]:px-4! [&_.ProseMirror]:py-3! [&_.ProseMirror]:text-base sm:[&_.ProseMirror]:text-sm" />
        </div>
        <footer className="flex shrink-0 items-center gap-2 px-0.5 pt-1">
          <Toolbar />
        </footer>
      </RichTextEditor>
    </article>
  );
};

// Tiptap's useEditor reads Math.random(), which Next.js `cacheComponents`
// rejects during prerender unless the component sits under a Suspense boundary.
export const TaskCard = (props: TaskCardProps) => (
  <Suspense fallback={null}>
    <TaskCardInner {...props} />
  </Suspense>
);

export type { Task, TaskCardProps, TaskPriority, TaskStatus } from "./types";
