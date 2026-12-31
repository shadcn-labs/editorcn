"use client";

import { RichTextEditor } from "@editorcn/editor";
import type { JSONContent } from "@tiptap/core";
import { Placeholder } from "@tiptap/extension-placeholder";
import { useEditor } from "@tiptap/react";
import { Suspense, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Properties } from "./properties";
import { Toolbar } from "./toolbar";
import type { Task, TaskCardProps } from "./types";
import { TASK_EXTENSIONS, countChecklist } from "./utils";

import "@editorcn/editor/style.css";

const RADIUS = 6;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const Progress = ({ done, total }: { done: number; total: number }) => (
  <span className="text-muted-foreground flex items-center gap-1.5 text-xs tabular-nums">
    <svg aria-hidden className="size-4 -rotate-90" viewBox="0 0 16 16">
      <circle
        className="stroke-border"
        cx="8"
        cy="8"
        fill="none"
        r={RADIUS}
        strokeWidth="2.5"
      />
      <circle
        className={cn(
          "transition-[stroke-dashoffset] duration-200 ease-out motion-reduce:transition-none",
          done === total ? "stroke-emerald-500" : "stroke-primary"
        )}
        cx="8"
        cy="8"
        fill="none"
        r={RADIUS}
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={CIRCUMFERENCE * (1 - done / total)}
        strokeWidth="2.5"
      />
    </svg>
    {done} of {total} done
  </span>
);

const CONTENT = [
  "[&_.ProseMirror]:min-h-40!",
  "[&_.ProseMirror]:px-5!",
  "[&_.ProseMirror]:pt-2!",
  "[&_.ProseMirror]:pb-4!",
  "[&_.ProseMirror]:text-base",
  "sm:[&_.ProseMirror]:text-sm",
  "[&_.rte-task-list]:my-3!",
  "[&_.rte-task-list]:pl-0!",
  "[&_.rte-task-list_li]:my-0!",
  "[&_.rte-task-list_li]:py-0.5!",
  "[&_.rte-task-list_p]:my-0!",
].join(" ");

const TaskCardInner = ({
  className,
  id,
  initialTask,
  labels = [],
  onChange,
  people = [],
  placeholder = "Add a description, or a checklist with [ ]…",
}: TaskCardProps) => {
  const [task, setTask] = useState<Omit<Task, "description">>({
    assigneeId: initialTask?.assigneeId ?? null,
    labelIds: initialTask?.labelIds ?? [],
    priority: initialTask?.priority ?? "none",
    status: initialTask?.status ?? "todo",
    title: initialTask?.title ?? "",
  });
  const latest = useRef(task);
  const [checklist, setChecklist] = useState({ done: 0, total: 0 });

  const editor = useEditor({
    content: initialTask?.description ?? "",
    extensions: [...TASK_EXTENSIONS, Placeholder.configure({ placeholder })],
    immediatelyRender: false,
    onCreate: ({ editor: e }) => setChecklist(countChecklist(e.getJSON())),
    onUpdate: ({ editor: e }) => {
      const description = structuredClone(e.getJSON()) as JSONContent;
      setChecklist(countChecklist(description));
      onChange?.({ ...latest.current, description });
    },
    shouldRerenderOnTransaction: false,
  });

  const update = (patch: Partial<Omit<Task, "description">>) => {
    latest.current = { ...latest.current, ...patch };
    setTask(latest.current);
    if (editor && !editor.isDestroyed) {
      onChange?.({
        ...latest.current,
        description: structuredClone(editor.getJSON()) as JSONContent,
      });
    }
  };

  return (
    <article
      aria-label={task.title.trim() || "Task"}
      className={cn(
        "border-border/60 bg-muted/50 @container flex w-full flex-col overflow-hidden rounded-[14px] border p-[3px]",
        className
      )}
    >
      <RichTextEditor
        className="flex min-h-0 flex-1 flex-col rounded-none! border-0! bg-transparent!"
        editor={editor}
        variant="compact"
      >
        <header className="flex h-10 shrink-0 items-center justify-between gap-2 pr-3 pl-5">
          <span className="text-muted-foreground font-mono text-xs">
            {id ?? "Task"}
          </span>
          {checklist.total > 0 && <Progress {...checklist} />}
        </header>
        <div className="border-border/60 bg-card dark:bg-background/60 flex min-h-0 flex-1 flex-col rounded-[10px] border shadow-xs @xl:flex-row dark:shadow-none">
          <div className="flex min-w-0 flex-1 flex-col">
            <textarea
              aria-label="Title"
              className="placeholder:text-muted-foreground/60 field-sizing-content w-full shrink-0 resize-none overflow-hidden bg-transparent px-5 pt-5 text-lg leading-snug font-semibold tracking-tight outline-none"
              onChange={(event) =>
                update({ title: event.target.value.replaceAll("\n", " ") })
              }
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  editor?.commands.focus("start");
                }
              }}
              placeholder="Task title"
              rows={1}
              value={task.title}
            />
            <RichTextEditor.Content className={CONTENT} />
            <div className="mt-auto px-3 pb-2">
              <Toolbar />
            </div>
          </div>
          <Properties
            labels={labels}
            onChange={update}
            people={people}
            task={task}
          />
        </div>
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

export type {
  Task,
  TaskCardProps,
  TaskLabel,
  TaskPerson,
  TaskPriority,
  TaskStatus,
} from "./types";
