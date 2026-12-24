"use client";

import { RichTextEditor } from "@editorcn/editor";
import { Placeholder } from "@tiptap/extension-placeholder";
import { useEditor } from "@tiptap/react";
import { LockIcon, MessageSquareTextIcon, SendIcon } from "lucide-react";
import { Suspense, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

import type { SupportReplyProps } from "./types";
import { ITEM, STARTER_KIT, cannedToContent } from "./utils";

import "@editorcn/editor/style.css";

// Quiet ghost buttons on the gray footer, as in the other templates.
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

const MODES = [
  { internal: false, label: "Reply" },
  { internal: true, label: "Internal note" },
] as const;

const SupportReplyInner = ({
  cannedReplies = [],
  className,
  customer,
  onSend,
}: SupportReplyProps) => {
  const headingId = useId();
  const form = useRef<HTMLFormElement>(null);
  const [internal, setInternal] = useState(false);
  const internalRef = useRef(false);
  const [isEmpty, setIsEmpty] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const mod = /Mac|iPhone|iPad/.test(globalThis.navigator?.userAgent ?? "")
    ? "⌘"
    : "Ctrl";

  const editor = useEditor({
    editorProps: {
      handleKeyDown: (_, event) => {
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          form.current?.requestSubmit();
          return true;
        }
        return false;
      },
    },
    extensions: [
      STARTER_KIT,
      Placeholder.configure({
        placeholder: () =>
          internalRef.current
            ? "Add a note for your team…"
            : `Reply to ${customer.name}…`,
      }),
    ],
    immediatelyRender: false,
    onCreate: ({ editor: e }) => setIsEmpty(e.isEmpty),
    onUpdate: ({ editor: e }) => setIsEmpty(e.isEmpty),
    shouldRerenderOnTransaction: false,
  });

  const switchMode = (next: boolean) => {
    setInternal(next);
    internalRef.current = next;
    if (editor && !editor.isDestroyed) {
      // Redraw the placeholder for the new mode.
      editor.view.dispatch(editor.state.tr);
      editor.commands.focus();
    }
  };

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editor || editor.isDestroyed || isEmpty || sending) {
      return;
    }
    setSending(true);
    setError(false);
    try {
      await onSend?.({
        // ProseMirror keeps attrs in null-prototype objects, which React
        // can't send to a server action. structuredClone makes them plain.
        content: structuredClone(editor.getJSON()),
        internal,
      });
      editor.commands.clearContent(true);
    } catch {
      setError(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      ref={form}
      aria-labelledby={headingId}
      className={cn(
        "border-border/60 bg-muted/50 flex flex-col overflow-hidden rounded-xl border p-1",
        className
      )}
      onSubmit={send}
    >
      <header className="flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-2 px-1.5 pb-1">
        <fieldset className="m-0 flex min-w-0 gap-0.5 border-0 p-0">
          <legend className="sr-only" id={headingId}>
            Reply type
          </legend>
          {MODES.map((item) => (
            <button
              key={item.label}
              aria-pressed={item.internal === internal}
              className="text-muted-foreground hover:bg-background hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium aria-pressed:shadow-xs"
              onClick={() => switchMode(item.internal)}
              type="button"
            >
              {item.internal && <LockIcon className="size-3" />}
              {item.label}
            </button>
          ))}
        </fieldset>
        {error ? (
          <p
            className="rounded-full bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-700 dark:text-rose-400"
            role="alert"
          >
            Couldn’t send. Try again.
          </p>
        ) : (
          <p className="text-muted-foreground truncate px-1 text-xs">
            {internal ? (
              "Only your team sees notes"
            ) : (
              <>
                To <span className="text-foreground">{customer.name}</span>
                {customer.email && ` · ${customer.email}`}
              </>
            )}
          </p>
        )}
      </header>
      <RichTextEditor
        className="flex min-h-0 flex-1 flex-col rounded-none! border-0! bg-transparent!"
        editable={!sending}
        editor={editor}
        variant="compact"
      >
        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col rounded-lg border transition-colors",
            internal
              ? "border-amber-500/30 bg-amber-50 dark:bg-amber-500/10"
              : "border-border/60 bg-card dark:bg-background/60"
          )}
        >
          <RichTextEditor.Content className="[&_.ProseMirror]:min-h-32! [&_.ProseMirror]:px-4! [&_.ProseMirror]:py-3! [&_.ProseMirror]:text-base [&_.ProseMirror]:leading-relaxed sm:[&_.ProseMirror]:text-sm" />
        </div>
        <footer className="@container flex shrink-0 items-center gap-2 px-0.5 pt-1">
          <div className={`flex min-w-0 items-center ${BUTTONS}`}>
            <RichTextEditor.ControlsGroup className="max-sm:hidden!">
              <RichTextEditor.Bold />
              <RichTextEditor.Italic />
              <RichTextEditor.Link />
              <RichTextEditor.BulletList />
            </RichTextEditor.ControlsGroup>
            {cannedReplies.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger className="text-muted-foreground hover:bg-background hover:text-foreground inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium">
                  <MessageSquareTextIcon className="size-4" />
                  Canned replies
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64 p-1">
                  <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
                    Insert a saved reply
                  </DropdownMenuLabel>
                  {cannedReplies.map((reply) => (
                    <DropdownMenuItem
                      key={reply.id}
                      className={cn(ITEM, "flex-col items-start gap-0.5")}
                      onClick={() =>
                        editor
                          ?.chain()
                          .focus()
                          .insertContent(cannedToContent(reply, customer))
                          .run()
                      }
                    >
                      <span className="font-medium">{reply.title}</span>
                      <span className="text-muted-foreground line-clamp-1 text-xs">
                        {reply.text}
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <KbdGroup className="text-muted-foreground hidden @[30rem]:inline-flex">
              <Kbd suppressHydrationWarning>{mod}</Kbd>
              <Kbd>Enter</Kbd>
            </KbdGroup>
            <Button
              aria-keyshortcuts="Control+Enter Meta+Enter"
              className="rounded-lg"
              disabled={isEmpty || sending}
              size="sm"
              type="submit"
            >
              {internal ? <LockIcon /> : <SendIcon />}
              {internal ? "Add note" : "Send reply"}
            </Button>
          </div>
        </footer>
      </RichTextEditor>
    </form>
  );
};

// Tiptap's useEditor reads Math.random(), which Next.js `cacheComponents`
// rejects during prerender unless the component sits under a Suspense boundary.
export const SupportReply = (props: SupportReplyProps) => (
  <Suspense fallback={null}>
    <SupportReplyInner {...props} />
  </Suspense>
);

export type {
  CannedReply,
  Customer,
  SupportMessage,
  SupportReplyProps,
} from "./types";
