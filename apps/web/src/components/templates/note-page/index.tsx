"use client";

import {
  BlockEditor,
  SlashCommand,
  getSlashCommandSuggestion,
} from "@editorcn/block-editor";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Selection } from "@tiptap/pm/state";
import { useEditor } from "@tiptap/react";
import { FileTextIcon } from "lucide-react";
import { Suspense, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Title } from "./title";
import type { NotePageProps } from "./types";
import { NOTE_EXTENSIONS, SLASH_ITEMS, countWords } from "./utils";

import "@editorcn/block-editor/style.css";
import "@editorcn/extensions/toggle/style.css";

const NotePageInner = ({
  className,
  initialContent,
  initialTitle = "",
  onChange,
  placeholder = "Type / for commands…",
  titlePlaceholder = "Untitled",
}: NotePageProps) => {
  const titleInput = useRef<HTMLTextAreaElement>(null);
  const latestTitle = useRef(initialTitle);
  const [title, setTitle] = useState(initialTitle);
  const [words, setWords] = useState(0);

  const editor = useEditor({
    content: initialContent ?? "",
    editorProps: {
      attributes: { "aria-label": "Page content" },
      handleKeyDown: (view, event) => {
        const { selection } = view.state;
        const atStart =
          selection.empty &&
          selection.from === Selection.atStart(view.state.doc).from;
        if (event.key === "ArrowUp" && atStart) {
          const input = titleInput.current;
          input?.focus();
          input?.setSelectionRange(input.value.length, input.value.length);
          return true;
        }
        return false;
      },
    },
    extensions: [
      ...NOTE_EXTENSIONS,
      Placeholder.configure({ placeholder }),
      SlashCommand.configure({
        suggestion: getSlashCommandSuggestion(SLASH_ITEMS),
      }),
    ],
    immediatelyRender: false,
    onCreate: ({ editor: e }) => setWords(countWords(e.getText())),
    onUpdate: ({ editor: e }) => {
      setWords(countWords(e.getText()));
      onChange?.({ content: e.getJSON(), title: latestTitle.current });
    },
    shouldRerenderOnTransaction: false,
  });

  const changeTitle = (value: string) => {
    latestTitle.current = value;
    setTitle(value);
    if (editor && !editor.isDestroyed) {
      onChange?.({ content: editor.getJSON(), title: value });
    }
  };

  const enterBody = (start: number, end: number) => {
    if (!editor || editor.isDestroyed) {
      return;
    }
    const rest = title.slice(end).trim();
    const first = editor.state.doc.firstChild;
    if (!rest && first?.type.name === "paragraph" && first.childCount === 0) {
      editor.commands.focus("start");
      return;
    }
    if (rest) {
      changeTitle(title.slice(0, start).trimEnd());
    }
    editor
      .chain()
      .insertContentAt(0, {
        content: rest ? [{ text: rest, type: "text" }] : undefined,
        type: "paragraph",
      })
      .focus(1)
      .run();
  };

  return (
    <article
      className={cn(
        "border-border/60 bg-muted/50 flex flex-col rounded-xl border p-1",
        className
      )}
    >
      <header className="text-muted-foreground flex min-h-9 items-center justify-between gap-3 px-2.5 pb-1 text-xs">
        <div className="flex min-w-0 items-center gap-1.5">
          <FileTextIcon aria-hidden className="size-3.5 shrink-0" />
          <span className="text-foreground truncate font-medium">
            {title.trim() || titlePlaceholder}
          </span>
        </div>
        <span className="shrink-0 tabular-nums">
          {words} {words === 1 ? "word" : "words"}
        </span>
      </header>
      <div
        className="border-border/60 bg-card dark:bg-background/60 min-h-0 flex-1 cursor-text overflow-y-auto rounded-lg border"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
            editor?.commands.focus("end");
          }
        }}
      >
        <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col gap-4 px-3 py-10 sm:px-10 sm:py-14 [@media(hover:none)_and_(pointer:coarse)]:pb-0">
          <Title
            ref={titleInput}
            onChange={changeTitle}
            onEnter={enterBody}
            onExit={() => editor?.commands.focus("start")}
            placeholder={titlePlaceholder}
            value={title}
          />
          <BlockEditor className="min-h-64 flex-1" editor={editor} />
        </div>
      </div>
    </article>
  );
};

// Tiptap's useEditor reads Math.random(), which Next.js `cacheComponents`
// rejects during prerender unless the component sits under a Suspense boundary.
export const NotePage = (props: NotePageProps) => (
  <Suspense fallback={null}>
    <NotePageInner {...props} />
  </Suspense>
);

export type { Note, NotePageProps } from "./types";
