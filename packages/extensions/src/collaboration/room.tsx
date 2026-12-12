"use client";

import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
} from "@liveblocks/react/suspense";
import { useEffect } from "react";
import type { ComponentProps, ReactNode } from "react";

import { toPresenceUser } from "./user";
import type { CollaborationUser } from "./user";

type ClientProps<T = ComponentProps<typeof LiveblocksProvider>> =
  T extends unknown ? Omit<T, "children"> : never;

export type CollaborationRoomProps = ClientProps & {
  children: ReactNode;
  fallback?: ReactNode;
  roomId: string;
  user: CollaborationUser;
};

let openRooms = 0;

const useBadgeCleanup = () => {
  useEffect(() => {
    openRooms += 1;
    return () => {
      openRooms -= 1;
      if (openRooms === 0) {
        document.querySelector("#liveblocks-badge")?.remove();
      }
    };
  }, []);
};

const DefaultFallback = () => (
  <div
    aria-busy
    aria-label="Connecting"
    className="ext-collaboration-fallback ec-ext-collaboration-fallback"
  />
);

export const CollaborationRoom = ({
  children,
  fallback = <DefaultFallback />,
  roomId,
  user,
  ...client
}: CollaborationRoomProps) => {
  useBadgeCleanup();
  return (
    <LiveblocksProvider {...client}>
      <RoomProvider
        key={roomId}
        id={roomId}
        initialPresence={{ user: toPresenceUser(user) }}
      >
        <ClientSideSuspense fallback={fallback}>{children}</ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  );
};
