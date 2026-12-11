"use client";

import { useLiveblocksExtension } from "@liveblocks/react-tiptap";
import { useUpdateMyPresence } from "@liveblocks/react/suspense";
import { Extension } from "@tiptap/core";
import type { Content, Editor } from "@tiptap/core";
import { useEffect, useState } from "react";
import type { Doc } from "yjs";

import { createCaretActivity } from "./carets";
import { toPresenceUser } from "./user";
import type { CollaborationUser } from "./user";

export { CollaboratorAvatars } from "./avatars";
export type { CollaboratorAvatarsProps } from "./avatars";
export { CollaborationRoom } from "./room";
export type { CollaborationRoomProps } from "./room";
export { COLLABORATION_COLORS, createGuestUser, getInitials } from "./user";
export type { CollaborationUser } from "./user";

export interface CollaborationOptions {
  field?: string;
  initialContent?: Content;
  user: CollaborationUser;
}

interface UpdateUserCommands {
  updateUser?: (attributes: { color: string; name: string }) => boolean;
}

interface LiveblocksStorage {
  doc?: Doc;
  provider?: {
    awareness: Parameters<ReturnType<typeof createCaretActivity>["attach"]>[0];
    off: (event: "sync", handler: (synced: boolean) => void) => void;
    on: (event: "sync", handler: (synced: boolean) => void) => void;
    synced: boolean;
  };
}

const fillEmptyRoom = (editor: Editor, content: Content) => {
  const { doc, provider } =
    (editor.storage as { liveblocksExtension?: LiveblocksStorage })
      .liveblocksExtension ?? {};
  if (!(doc && provider)) {
    return;
  }
  const apply = () => {
    const config = doc.getMap("liveblocks_config");
    if (editor.isDestroyed || config.get("hasContentSet")) {
      return;
    }
    config.set("hasContentSet", true);
    editor.commands.setContent(content);
  };
  if (provider.synced) {
    apply();
    return;
  }
  const onSync = (synced: boolean) => {
    if (synced) {
      provider.off("sync", onSync);
      apply();
    }
  };
  provider.on("sync", onSync);
};

export const useCollaboration = ({
  field,
  initialContent,
  user,
}: CollaborationOptions) => {
  const liveblocks = useLiveblocksExtension({
    comments: false,
    field,
    mentions: false,
  });
  const updateMyPresence = useUpdateMyPresence();
  const [carets] = useState(createCaretActivity);
  const { avatar, color, name } = user;

  useEffect(() => {
    updateMyPresence({ user: toPresenceUser({ avatar, color, name }) });
  }, [avatar, color, name, updateMyPresence]);

  const withCarets = liveblocks.extend({
    addExtensions() {
      return (this.parent?.() ?? []).map((extension) =>
        extension.name === "collaborationCaret"
          ? extension.configure({
              render: carets.render,
              selectionRender: carets.selectionRender,
            })
          : extension
      );
    },
  });

  let detach: (() => void) | undefined;

  return Extension.create({
    addExtensions: () => [withCarets],
    name: "collaborationSession",
    onCreate() {
      (this.editor.commands as UpdateUserCommands).updateUser?.({
        color,
        name,
      });
      const { doc, provider } =
        (this.editor.storage as { liveblocksExtension?: LiveblocksStorage })
          .liveblocksExtension ?? {};
      if (doc && provider) {
        detach = carets.attach(provider.awareness, doc, this.editor.view.dom);
      }
      if (initialContent !== undefined) {
        fillEmptyRoom(this.editor, initialContent);
      }
    },
    onDestroy() {
      detach?.();
    },
  });
};
