"use client";

import { RichTextEditor } from "@editorcn/editor";
import type { Editor } from "@tiptap/core";
import { Placeholder } from "@tiptap/extension-placeholder";
import { useEditor } from "@tiptap/react";
import { LockIcon, MessageSquareTextIcon, SendIcon } from "lucide-react";
import { Suspense, useRef, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

import type { SupportReplyProps } from "./types";
import { ITEM, STARTER_KIT, cannedToContent } from "./utils";

import "@editorcn/editor/style.css";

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

const noteEditors = new WeakSet<Editor>();

const SupportReplyInner = ({
  cannedReplies = [],
  className,
  customer,
  lastMessage,
  onSend,
}: SupportReplyProps) => {
  const form = useRef<HTMLFormElement>(null);
  const [internal, setInternal] = useState(false);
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
        placeholder: ({ editor: e }) =>
          noteEditors.has(e)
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
    if (editor && !editor.isDestroyed) {
      if (next) {
        noteEditors.add(editor);
      } else {
        noteEditors.delete(editor);
      }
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
      aria-label={`Reply to ${customer.name}`}
      className={cn(
        "border-border/60 bg-muted/50 flex flex-col overflow-hidden rounded-[14px] border p-[3px]",
        className
      )}
      onSubmit={send}
    >
      <header className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 py-1.5 pr-1.5 pl-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar className="size-7">
            {customer.avatar && <AvatarImage alt="" src={customer.avatar} />}
            <AvatarFallback className="text-xs font-medium">
              {customer.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[13px] font-medium">{customer.name}</p>
            {customer.email && (
              <p className="text-muted-foreground truncate text-xs">
                {customer.email}
              </p>
            )}
          </div>
        </div>
        <fieldset className="bg-muted dark:bg-background m-0 flex min-w-0 rounded-lg border-0 p-0.5">
          <legend className="sr-only">Reply type</legend>
          {MODES.map((item) => (
            <button
              key={item.label}
              aria-pressed={item.internal === internal}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:border-border/60 focus-visible:ring-ring/50 dark:aria-pressed:bg-accent inline-flex h-7 items-center gap-1.5 rounded-md border border-transparent px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 motion-reduce:transition-none aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.06)] dark:aria-pressed:shadow-none"
              onClick={() => switchMode(item.internal)}
              type="button"
            >
              {item.internal && <LockIcon className="size-3" />}
              {item.label}
            </button>
          ))}
        </fieldset>
      </header>
      <RichTextEditor
        className="flex min-h-0 flex-1 flex-col rounded-none! border-0! bg-transparent!"
        editable={!sending}
        editor={editor}
        variant="compact"
      >
        <div className="border-border/60 bg-card dark:bg-background/60 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] border shadow-xs dark:shadow-none">
          {lastMessage && (
            <div className="border-border/60 border-b px-4 py-3">
              <p className="text-muted-foreground text-xs">
                {customer.name} wrote
                {lastMessage.time && ` · ${lastMessage.time}`}
              </p>
              <p className="mt-1 text-sm leading-relaxed whitespace-pre-line">
                {lastMessage.text}
              </p>
            </div>
          )}
          <div
            className={cn(
              "flex flex-1 flex-col transition-colors motion-reduce:transition-none",
              internal && "bg-amber-500/8"
            )}
          >
            {internal && (
              <p className="flex items-center gap-1.5 px-4 pt-3 text-xs font-medium text-amber-800 dark:text-amber-300">
                <LockIcon className="size-3" />
                Only your team sees this note
              </p>
            )}
            <RichTextEditor.Content className="[&_.ProseMirror]:min-h-32! [&_.ProseMirror]:px-4! [&_.ProseMirror]:py-3! [&_.ProseMirror]:text-base [&_.ProseMirror]:leading-relaxed sm:[&_.ProseMirror]:text-sm" />
          </div>
        </div>
        <footer className="@container flex shrink-0 items-center gap-2 p-1.5">
          <div className={`flex min-w-0 items-center ${BUTTONS}`}>
            <RichTextEditor.ControlsGroup className="max-sm:hidden!">
              <RichTextEditor.Bold />
              <RichTextEditor.Italic />
              <RichTextEditor.Link />
              <RichTextEditor.BulletList />
            </RichTextEditor.ControlsGroup>
            {cannedReplies.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  className="text-muted-foreground hover:bg-background hover:text-foreground inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
                  disabled={sending}
                >
                  <MessageSquareTextIcon className="size-4" />
                  Canned replies
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64 p-1">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
                      Insert a saved reply
                    </DropdownMenuLabel>
                    {cannedReplies.map((reply) => (
                      <DropdownMenuItem
                        key={reply.id}
                        className={cn(ITEM, "flex-col items-start gap-0.5")}
                        onClick={() => {
                          if (sending) {
                            return;
                          }
                          editor
                            ?.chain()
                            .focus()
                            .insertContent(cannedToContent(reply, customer))
                            .run();
                        }}
                      >
                        <span className="font-medium">{reply.title}</span>
                        <span className="text-muted-foreground line-clamp-1 text-xs">
                          {reply.text}
                        </span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          <div className="ml-auto flex items-center gap-2">
            {error && (
              <p
                className="text-xs font-medium text-rose-700 dark:text-rose-400"
                role="alert"
              >
                Couldn’t send. Try again.
              </p>
            )}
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
