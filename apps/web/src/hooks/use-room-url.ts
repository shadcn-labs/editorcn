"use client";

import { useEffect, useState } from "react";

const ROOM_PARAM = "room";

export const useRoomUrl = () => {
  const [roomUrl, setRoomUrl] = useState<URL | null>(null);

  useEffect(() => {
    const url = new URL(globalThis.location.href);
    if (!url.searchParams.get(ROOM_PARAM)) {
      url.searchParams.set(ROOM_PARAM, crypto.randomUUID().slice(0, 8));
      globalThis.history.replaceState(null, "", url);
    }
    setRoomUrl(url);
  }, []);

  return roomUrl && { id: roomUrl.searchParams.get(ROOM_PARAM), url: roomUrl };
};
