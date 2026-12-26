"use client";

import { useLiveblocksExtension } from "@liveblocks/react-tiptap";
import { useRoom, useUpdateMyPresence } from "@liveblocks/react/suspense";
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

const DEFAULT_FIELD = "default";

const fillEmptyRoom = (
  editor: Editor,
  content: Content,
  field = DEFAULT_FIELD
) => {
  const { doc, provider } =
    (editor.storage as { liveblocksExtension?: LiveblocksStorage })
      .liveblocksExtension ?? {};
  if (!(doc && provider)) {
    return;
  }
  const marker =
    field === DEFAULT_FIELD ? "hasContentSet" : `hasContentSet:${field}`;
  const apply = () => {
    const config = doc.getMap("liveblocks_config");
    if (
      editor.isDestroyed ||
      config.get(marker) ||
      doc.getXmlFragment(field).length > 0
    ) {
      return;
    }
    if (
      editor.commands.setContent(content) &&
      doc.getXmlFragment(field).length > 0
    ) {
      config.set(marker, true);
    }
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
  return () => provider.off("sync", onSync);
};

interface Session {
  cleanups: (() => void)[];
  editor: Editor | null;
}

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
  const room = useRoom();
  const updateMyPresence = useUpdateMyPresence();
  const [carets] = useState(createCaretActivity);
  const [session] = useState<Session>(() => ({ cleanups: [], editor: null }));
  const { avatar, color, name } = user;

  const applyUser = (editor: Editor | null) => {
    if (!editor || editor.isDestroyed || room.getSelf()?.info) {
      return;
    }
    (editor.commands as UpdateUserCommands).updateUser?.({ color, name });
  };

  useEffect(() => {
    updateMyPresence({ user: toPresenceUser({ avatar, color, name }) });
    applyUser(session.editor);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  return Extension.create({
    addExtensions: () => [withCarets],
    name: "collaborationSession",
    onCreate() {
      session.editor = this.editor;
      applyUser(this.editor);
      const { doc, provider } =
        (this.editor.storage as { liveblocksExtension?: LiveblocksStorage })
          .liveblocksExtension ?? {};
      if (doc && provider) {
        session.cleanups.push(
          carets.attach(provider.awareness, doc, this.editor.view.dom)
        );
      }
      if (initialContent !== undefined) {
        const stop = fillEmptyRoom(this.editor, initialContent, field);
        if (stop) {
          session.cleanups.push(stop);
        }
      }
    },
    onDestroy() {
      for (const cleanup of session.cleanups.splice(0)) {
        cleanup();
      }
      session.editor = null;
    },
  });
};
