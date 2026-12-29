"use client";

import { RichTextEditor } from "@editorcn/editor";
import { StaticRenderer } from "@editorcn/static-renderer";
import type { JSONContent } from "@tiptap/core";
import { Placeholder } from "@tiptap/extension-placeholder";
import { useEditor } from "@tiptap/react";
import { CheckIcon } from "lucide-react";
import { Suspense, useEffect, useId, useState } from "react";

import { cn } from "@/lib/utils";

import { Field, setFields } from "./field";
import { Toolbar } from "./toolbar";
import type { ContractClauseProps } from "./types";
import {
  CLAUSE_EXTENSIONS,
  STARTER_KIT,
  fillFields,
  usedFieldIds,
} from "./utils";

import "@editorcn/editor/style.css";
import "@editorcn/extensions/mention/style.css";
import "@editorcn/static-renderer/style.css";

const MODES = ["Edit", "Preview"] as const;

const CONTENT = [
  "[&_.ProseMirror]:min-h-48!",
  "[&_.ProseMirror]:px-3!",
  "[&_.ProseMirror]:py-4!",
  "[&_.ProseMirror]:text-base",
  "[&_.ProseMirror]:leading-7!",
  "sm:[&_.ProseMirror]:px-5!",
  "sm:[&_.ProseMirror]:text-[15px]",
].join(" ");

const ContractClauseInner = ({
  className,
  fields,
  initialContent,
  onChange,
  placeholder = "Write the clause. Type [ to add a field…",
  title = "Clause",
}: ContractClauseProps) => {
  const headingId = useId();
  const [mode, setMode] = useState<(typeof MODES)[number]>("Edit");
  const [content, setContent] = useState<JSONContent>(
    initialContent ?? { type: "doc" }
  );

  const editor = useEditor({
    content: initialContent ?? "",
    extensions: [STARTER_KIT, Field, Placeholder.configure({ placeholder })],
    immediatelyRender: false,
    onCreate: ({ editor: e }) => {
      setFields(e, fields);
      setContent(structuredClone(e.getJSON()) as JSONContent);
    },
    onUpdate: ({ editor: e }) => {
      const next = structuredClone(e.getJSON()) as JSONContent;
      setContent(next);
      onChange?.(next);
    },
    shouldRerenderOnTransaction: false,
  });

  useEffect(() => {
    if (editor && !editor.isDestroyed) {
      setFields(editor, fields);
    }
  }, [editor, fields]);

  const used = usedFieldIds(content);
  const missing = used.filter(
    (id) => !fields.find((field) => field.id === id)?.value?.trim()
  ).length;

  const goToEmpty = () => {
    if (!editor || editor.isDestroyed) {
      return;
    }
    const empty: number[] = [];
    editor.state.doc.descendants((node, pos) => {
      if (
        node.type.name === "field" &&
        !fields.find((field) => field.id === node.attrs.id)?.value?.trim()
      ) {
        empty.push(pos);
      }
    });
    const next =
      empty.find((pos) => pos > editor.state.selection.from) ?? empty[0];
    if (next !== undefined) {
      setMode("Edit");
      editor.chain().setNodeSelection(next).focus().scrollIntoView().run();
    }
  };

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "border-border/60 bg-muted/50 flex flex-col overflow-hidden rounded-[14px] border p-[3px]",
        className
      )}
    >
      <header className="flex min-h-11 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-1.5 pr-1.5 pl-3 sm:pl-5">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="truncate text-sm font-medium" id={headingId}>
            {title}
          </h3>
          {missing > 0 && (
            <button
              className="focus-visible:ring-ring/50 inline-flex h-5 shrink-0 items-center rounded-md border border-amber-500/15 bg-amber-500/10 px-1.5 text-xs font-medium text-amber-800 tabular-nums transition-colors outline-none hover:bg-amber-500/20 focus-visible:ring-2 motion-reduce:transition-none dark:text-amber-300"
              onClick={goToEmpty}
              title="Go to the next empty field"
              type="button"
            >
              {missing} {missing === 1 ? "field" : "fields"} empty
            </button>
          )}
          {used.length > 0 && missing === 0 && (
            <span className="inline-flex h-5 shrink-0 items-center gap-1 rounded-md border border-emerald-500/15 bg-emerald-500/10 px-1.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
              <CheckIcon className="size-3" />
              Ready
            </span>
          )}
        </div>
        <fieldset className="bg-muted dark:bg-background m-0 flex min-w-0 rounded-lg border-0 p-0.5">
          <legend className="sr-only">Mode</legend>
          {MODES.map((item) => (
            <button
              key={item}
              aria-pressed={item === mode}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:border-border/60 focus-visible:ring-ring/50 dark:aria-pressed:bg-accent h-7 rounded-md border border-transparent px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 motion-reduce:transition-none aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.06)] dark:aria-pressed:shadow-none"
              onClick={() => setMode(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </fieldset>
      </header>
      <RichTextEditor
        className="flex min-h-0 flex-1 flex-col rounded-none! border-0! bg-transparent!"
        editor={editor}
        variant="compact"
      >
        <div className="border-border/60 bg-card dark:bg-background/60 flex min-h-0 flex-1 flex-col rounded-[10px] border shadow-xs dark:shadow-none">
          <div className="flex flex-1 flex-col" hidden={mode !== "Edit"}>
            <RichTextEditor.Content className={CONTENT} />
            <div className="border-border/60 mt-auto border-t px-1.5 py-1.5 sm:px-3.5">
              <Toolbar fields={fields} />
            </div>
          </div>
          {mode === "Preview" && (
            <StaticRenderer
              className="min-h-48 px-3 py-4 text-base leading-7 sm:px-5 sm:text-[15px]"
              content={fillFields(content, fields)}
              extensions={CLAUSE_EXTENSIONS}
            />
          )}
        </div>
      </RichTextEditor>
    </section>
  );
};

// Tiptap's useEditor reads Math.random(), which Next.js `cacheComponents`
// rejects during prerender unless the component sits under a Suspense boundary.
export const ContractClause = (props: ContractClauseProps) => (
  <Suspense fallback={null}>
    <ContractClauseInner {...props} />
  </Suspense>
);

export type { ClauseField, ContractClauseProps } from "./types";
