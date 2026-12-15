"use client";

import {
  BlockEditor,
  SlashCommand,
  getSlashCommandSuggestion,
} from "@editorcn/block-editor";
import {
  CollaborationRoom,
  createGuestUser,
  useCollaboration,
} from "@editorcn/extensions/collaboration";
import type { CollaborationUser } from "@editorcn/extensions/collaboration";
import type { Content } from "@tiptap/core";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Selection } from "@tiptap/pm/state";
import { useEditor } from "@tiptap/react";
import { Suspense, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Header } from "./header";
import { Title } from "./title";
import type { CollaborativeNotesProps } from "./types";
import { NOTE_EXTENSIONS, SLASH_ITEMS } from "./utils";

import "@editorcn/block-editor/style.css";
import "@editorcn/extensions/collaboration/style.css";
import "@editorcn/extensions/toggle/style.css";

interface NotesProps {
  initialContent?: Content;
  onShare?: () => void;
  placeholder: string;
  titlePlaceholder: string;
  user: CollaborationUser;
}

const Notes = ({
  initialContent,
  onShare,
  placeholder,
  titlePlaceholder,
  user,
}: NotesProps) => {
  const titleInput = useRef<HTMLTextAreaElement>(null);
  const collaboration = useCollaboration({ initialContent, user });

  const editor = useEditor({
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
      collaboration,
      Placeholder.configure({ placeholder }),
      SlashCommand.configure({
        suggestion: getSlashCommandSuggestion(SLASH_ITEMS),
      }),
    ],
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
  });

  return (
    <>
      <Header onShare={onShare} titlePlaceholder={titlePlaceholder} />
      <div
        className="min-h-0 flex-1 cursor-text overflow-y-auto rounded-lg border border-border/60 bg-card dark:bg-background/60"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
            editor?.commands.focus("end");
          }
        }}
      >
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-3 py-10 sm:px-10 sm:py-14">
          <Title
            ref={titleInput}
            onExit={() => editor?.commands.focus("start")}
            placeholder={titlePlaceholder}
          />
          <BlockEditor className="min-h-64" editor={editor} />
        </div>
      </div>
    </>
  );
};

const Loading = () => (
  <>
    <div className="h-9" />
    <div className="min-h-96 flex-1 animate-pulse rounded-lg border border-border/60 bg-card dark:bg-background/60 motion-reduce:animate-none" />
  </>
);

const CollaborativeNotesInner = ({
  className,
  initialContent,
  onShare,
  placeholder = "Type / for commands…",
  titlePlaceholder = "Untitled",
  user: userProp,
  ...room
}: CollaborativeNotesProps) => {
  const [guest] = useState(createGuestUser);
  const user = userProp ?? guest;

  return (
    <article
      className={cn(
        "flex flex-col rounded-xl border border-border/60 bg-muted/50 p-1",
        className
      )}
    >
      <CollaborationRoom {...room} fallback={<Loading />} user={user}>
        <Notes
          initialContent={initialContent}
          onShare={onShare}
          placeholder={placeholder}
          titlePlaceholder={titlePlaceholder}
          user={user}
        />
      </CollaborationRoom>
    </article>
  );
};

export const CollaborativeNotes = (props: CollaborativeNotesProps) => (
  <Suspense fallback={null}>
    <CollaborativeNotesInner {...props} />
  </Suspense>
);

export type { CollaborativeNotesProps } from "./types";
