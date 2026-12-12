"use client";

import { BlockEditor } from "@editorcn/block-editor";
import { RichTextEditor } from "@editorcn/editor";
import {
  CollaborationRoom,
  CollaboratorAvatars,
  createGuestUser,
  useCollaboration,
} from "@editorcn/extensions/collaboration";
import type { CollaborationUser } from "@editorcn/extensions/collaboration";
import { useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { CheckIcon, ExternalLinkIcon, LinkIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useRoomUrl } from "@/hooks/use-room-url";

import "@editorcn/block-editor/style.css";
import "@editorcn/editor/style.css";
import "@editorcn/extensions/collaboration/style.css";

const PUBLIC_KEY = process.env.NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY;

let guest: CollaborationUser | undefined;

const getGuest = () => {
  guest ??= createGuestUser();
  return guest;
};

const INITIAL_CONTENT =
  "<p>Open this page in a second tab, or send the link to someone, and type in both. Each tab joins the same room, so you'll see the other cursor with its name, its selection, and an avatar in the header.</p><p></p>";

const ToolbarEditor = ({ user }: { user: CollaborationUser }) => {
  const collaboration = useCollaboration({
    initialContent: INITIAL_CONTENT,
    user,
  });
  const editor = useEditor({
    extensions: [StarterKit.configure({ undoRedo: false }), collaboration],
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
  });

  return (
    <RichTextEditor editor={editor}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Undo />
          <RichTextEditor.Redo />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>
      <RichTextEditor.Content />
    </RichTextEditor>
  );
};

const BlockEditorPreview = ({ user }: { user: CollaborationUser }) => {
  const collaboration = useCollaboration({
    initialContent: INITIAL_CONTENT,
    user,
  });
  const editor = useEditor({
    extensions: [StarterKit.configure({ undoRedo: false }), collaboration],
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
  });

  return (
    <div className="rounded-md border border-border">
      <BlockEditor className="px-4 py-2" editor={editor} />
    </div>
  );
};

const RoomBar = ({ url }: { url: URL }) => {
  const { copyToClipboard, isCopied } = useCopyToClipboard();

  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <CollaboratorAvatars />
      <div className="flex items-center gap-1">
        <Button
          onClick={() => copyToClipboard(url.toString())}
          size="sm"
          variant="ghost"
        >
          {isCopied ? <CheckIcon /> : <LinkIcon />}
          {isCopied ? "Copied" : "Copy link"}
        </Button>
        <Button asChild size="sm" variant="outline">
          <a href={url.toString()} rel="noopener" target="_blank">
            <ExternalLinkIcon />
            Open in new tab
          </a>
        </Button>
      </div>
    </div>
  );
};

export const CollaborationPreviewClient = ({
  editor = "toolbar",
}: {
  editor?: "toolbar" | "block";
}) => {
  const room = useRoomUrl();
  const [user] = useState(getGuest);

  if (!PUBLIC_KEY) {
    return (
      <p className="rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
        Set <code>NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY</code> to run this preview.
      </p>
    );
  }

  if (!room) {
    return null;
  }

  const roomId = `editorcn-docs-${editor}-${room.id}`;

  return (
    <CollaborationRoom publicApiKey={PUBLIC_KEY} roomId={roomId} user={user}>
      <RoomBar url={room.url} />
      {editor === "block" ? (
        <BlockEditorPreview user={user} />
      ) : (
        <ToolbarEditor user={user} />
      )}
    </CollaborationRoom>
  );
};
