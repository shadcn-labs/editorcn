"use client";

import { RichTextEditor } from "@editorcn/editor";
import { StaticRenderer } from "@editorcn/static-renderer";
import type { JSONContent } from "@tiptap/core";
import { Placeholder } from "@tiptap/extension-placeholder";
import { useEditor } from "@tiptap/react";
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

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "border-border/60 bg-muted/50 flex flex-col overflow-hidden rounded-xl border p-1",
        className
      )}
    >
      <header className="flex min-h-9 shrink-0 items-center justify-between gap-2 px-2.5 pb-1">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold" id={headingId}>
            {title}
          </h3>
          {used.length > 0 && (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs tabular-nums",
                missing
                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                  : "bg-background text-muted-foreground border-border/60 border"
              )}
            >
              {missing
                ? `${missing} of ${used.length} fields empty`
                : `${used.length} ${used.length === 1 ? "field" : "fields"} filled`}
            </span>
          )}
        </div>
        <fieldset className="m-0 flex min-w-0 gap-0.5 border-0 p-0">
          <legend className="sr-only">Mode</legend>
          {MODES.map((item) => (
            <button
              key={item}
              aria-pressed={item === mode}
              className="text-muted-foreground hover:bg-background hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground h-7 rounded-md px-2 text-xs font-medium aria-pressed:shadow-xs"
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
        <div className="border-border/60 bg-card dark:bg-background/60 flex min-h-0 flex-1 flex-col rounded-lg border">
          <div hidden={mode !== "Edit"}>
            <RichTextEditor.Content className="[&_.ProseMirror]:min-h-40! [&_.ProseMirror]:px-4! [&_.ProseMirror]:py-3! [&_.ProseMirror]:text-base [&_.ProseMirror]:leading-relaxed sm:[&_.ProseMirror]:text-sm" />
          </div>
          {mode === "Preview" && (
            <StaticRenderer
              className="min-h-40 px-4 py-3 text-base leading-relaxed sm:text-sm"
              content={fillFields(content, fields)}
              extensions={CLAUSE_EXTENSIONS}
            />
          )}
        </div>
        <footer
          className="flex shrink-0 items-center gap-2 px-0.5 pt-1"
          hidden={mode !== "Edit"}
        >
          <Toolbar fields={fields} />
        </footer>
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
