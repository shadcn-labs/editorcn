"use client";

import dynamic from "next/dynamic";
import { toast } from "sonner";

import { useRoomUrl } from "@/hooks/use-room-url";
import { cn } from "@/lib/utils";

const CollaborativeNotes = dynamic(
  async () => {
    const mod = await import("@/components/templates/collaborative-notes");
    return mod.CollaborativeNotes;
  },
  { ssr: false }
);

const PUBLIC_KEY = process.env.NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY;

const INITIAL_CONTENT =
  '<p>This page is live. Click <strong>Share</strong> to copy its link, open it in a second tab or send it to someone, and edit together. Everyone sees each other\'s cursors, and the title syncs too.</p><ul data-type="taskList"><li data-type="taskItem" data-checked="false"><p>Type / for the slash menu</p></li><li data-type="taskItem" data-checked="false"><p>Drag a block by its handle to move it</p></li></ul><p></p>';

export const CollaborativeNotesDemo = ({
  className,
}: {
  className?: string;
}) => {
  const room = useRoomUrl();

  if (!PUBLIC_KEY) {
    return (
      <p
        className={cn(
          "rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground",
          className
        )}
      >
        Set <code>NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY</code> to run this demo.
      </p>
    );
  }

  if (!room) {
    return null;
  }

  return (
    <CollaborativeNotes
      className={className}
      initialContent={INITIAL_CONTENT}
      onShare={async () => {
        try {
          await navigator.clipboard.writeText(room.url.toString());
          toast.success("Link copied. Open it in another tab.");
        } catch {
          toast.error("Couldn't copy the link");
        }
      }}
      publicApiKey={PUBLIC_KEY}
      roomId={`editorcn-template-notes-${room.id}`}
    />
  );
};
